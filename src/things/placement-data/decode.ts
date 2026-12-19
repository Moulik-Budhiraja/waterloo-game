import type {Placement,Geometry,Coverage,Source,Pair} from './index.ts'
import {intersects,side} from './spatial.ts'

export type Cell={x:number,z:number,file:string,digest:string}
type Manifest={cells:Cell[],revision:string,coverage:Coverage[],counts:Record<string,number|Record<string,number>>}
export const key=(s:string)=>typeof s==='string'&&s.length<=60&&/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s)
export function freeze<T>(v:T):T{
  if(v&&typeof v==='object'&&!Object.isFrozen(v)){
    Object.freeze(v)
    Object.values(v).forEach(freeze)
  }
  return v
}
async function digest(bytes:ArrayBuffer){
  const hash=await crypto.subtle.digest('SHA-256',bytes)
  return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')
}
function requireValid(ok:unknown,field:string){
  if(!ok)throw Error('Invalid '+field)
}
function parse(bytes:ArrayBuffer,layer:string){
  const data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))
  requireValid(data.version===1&&data.owner+'/'+data.family===layer&&key(data.owner)&&key(data.family),'layer or version')
  return data
}
function metres(p:any):any{
  requireValid(Array.isArray(p)&&p.length,'coordinates')
  if(Array.isArray(p[0]))return p.map(metres)
  requireValid(p.length===2&&p.every(Number.isSafeInteger),'position')
  return p.map((n:number)=>n/100)
}
function geometry(g:Geometry):Geometry{
  const coordinates=metres(g.coordinates)
  const pair=(p:Pair)=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)
  const list=(a:any[],n:number,check:(v:any)=>boolean)=>Array.isArray(a)&&a.length>=n&&a.every(check)
  const line=(a:Pair[])=>list(a,2,pair)
  const polygon=(a:Pair[][])=>list(a,1,r=>list(r,4,pair)&&String(r[0])===String(r.at(-1)))
  const valid={Point:pair,LineString:line,MultiPoint:(a:any[])=>list(a,1,pair),Polygon:polygon,
    MultiLineString:(a:any[])=>list(a,1,line),MultiPolygon:(a:any[])=>list(a,1,polygon)}
  requireValid(Object.hasOwn(valid,g.type)&&valid[g.type](coordinates),'geometry')
  return {type:g.type,coordinates}
}
export async function manifest(bytes:ArrayBuffer,layer:string):Promise<Manifest>{
  const {revision,...body}=parse(bytes,layer)
  const canonical=JSON.stringify(body,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?
    Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v)+'\n'
  requireValid(await digest(new TextEncoder().encode(canonical).buffer)===revision,'revision')
  const seen=new Set<string>()
  for(const {x,z,file,digest} of body.cells){
    const id=x+'_'+z
    requireValid(Number.isSafeInteger(x)&&Number.isSafeInteger(z)&&!seen.has(id)&&
      /^[0-9a-f]{64}$/.test(digest)&&file===id+'_'+digest+'.json','cell reference')
    seen.add(id)
  }
  requireValid(Number.isSafeInteger(body.counts.total)&&Array.isArray(body.coverage)&&Array.isArray(body.cells),'manifest')
  for(const c of body.coverage){
    requireValid(['surveyed','empty','partial','unsurveyed'].includes(c.state)&&dated(c.date)&&Array.isArray(c.sources)&&Array.isArray(c.gaps),'coverage')
    c.geometry=geometry(c.geometry)
  }
  return freeze({...body,revision} as Manifest)
}
const text=(v:unknown)=>typeof v==='string'&&v.trim()
const confidence=(v:string)=>['interpreted','observed','inferred'].includes(v)
const object=(v:unknown)=>v&&typeof v==='object'&&!Array.isArray(v)
const day=(s:string)=>typeof s==='string'&&/^(?!0000)\d{4}-\d\d-\d\d$/.test(s)&&
  Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s
function dated(d:Source['date']){
  if(typeof d==='string')return day(d)||day(d+'-01')||day(d+'-01-01')
  if(Array.isArray(d))return d.length===2&&d.every(day)&&d[0]<=d[1]
  return d&&text(d.season)&&day(d.year+'-01-01')
}
function validate(row:Placement,sources:Record<string,Source>,layer:string){
  const s=row.support
  requireValid(row.status==='active'&&row.id.startsWith(layer+'/')&&key(row.id.slice(layer.length+1))&&
    ['Waterloo','Kitchener','both'].includes(row.city)&&text(row.variant)&&confidence(row.confidence)&&
    object(row.attributes)&&object(row.fieldEvidence)&&Array.isArray(row.aliases)&&row.aliases.length&&
    (row.yaw===null||Number.isFinite(row.yaw)&&row.yaw>=-Math.PI&&row.yaw<Math.PI)&&
    (s.kind==='absolute'?Number.isFinite(s.y):Number.isFinite(s.offset)&&(s.kind==='ground'||
      s.kind==='parent'&&text(s.parent)&&Number.isInteger(s.level))),'row '+row.id)
  requireValid(Array.isArray(row.evidence)&&row.evidence.some(e=>e.source===row.positionSource&&
    JSON.stringify(e.fields.geometry)===JSON.stringify(row.geometry)&&String(e.fields.anchor)===String(row.anchor)),'position evidence')
  for(const field of ['city','variant','support',...Object.keys(row.fieldEvidence)]){
    const proof=row.fieldEvidence[field]
    requireValid(proof&&confidence(proof.confidence)&&row.evidence.some(e=>
      e.source===proof.source&&Object.hasOwn(e.fields,field)),'field evidence '+field)
  }
  for(const e of row.evidence){
    const src=sources[e.source]
    requireValid(key(e.source)&&Object.hasOwn(sources,e.source)&&text(e.feature)&&typeof e.part==='string'&&
      e.original!=null&&object(e.fields)&&confidence(e.confidence)&&dated(src.date)&&day(src.retrieved)&&
      ['osm','municipal','aerial','street-photo','owner','survey'].includes(src.kind)&&
      ['capture','observation','publication','edit','snapshot'].includes(src.meaning)&&
      text(src.publisher)&&text(src.locator)&&text(src.credit)&&new URL(src.url).protocol==='https:','source evidence')
  }
}
export async function cellRows(bytes:ArrayBuffer,layer:string,c:Cell){
  requireValid(await digest(bytes)===c.digest,'digest')
  const data=parse(bytes,layer),{x,z}=c
  requireValid(data.x===x&&data.z===z&&Array.isArray(data.rows)&&data.rows.length,'cell membership')
  const ids=new Set<string>()
  return (data.rows as Placement[]).map(row=>{
    validate(row,data.sources,layer)
    const shape=geometry(row.geometry),anchor=metres(row.anchor)
    requireValid(typeof anchor[0]==='number'&&!ids.has(row.id)&&intersects(row.geometry,[x*side,z*side,(x+1)*side,(z+1)*side]),'cell row')
    ids.add(row.id)
    const value=freeze({...row,source:data.sources[row.positionSource],geometry:shape,anchor})
    return {value,raw:row.geometry,signature:JSON.stringify([row,row.evidence.map(e=>data.sources[e.source])])}
  })
}
