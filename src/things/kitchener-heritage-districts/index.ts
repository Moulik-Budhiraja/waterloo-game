import {ring,type Pair} from '../placement-data/spatial.ts'
import {freeze} from '../placement-data/decode.ts'
import {revision} from './revision.ts'
export {revision}
export const item='kitchener-heritage-districts'
type Fields=Record<string,string|number|null>
type District={id:number,raw:Fields,bylaw:string,rings:Pair[][]}
type Row={id:number,raw:Fields,aliases:string[],point:Pair,buildings:number[],inferred:number[]}
type Manifest={districts:District[],pages:string[],links:Record<number,Fields>,retrieved:string}
export type Read=(name:string,signal:AbortSignal)=>Promise<ArrayBuffer>
const words:Record<string,string>={st:'street',rd:'road',dr:'drive',ave:'avenue',blvd:'boulevard',cres:'crescent',crt:'court',ct:'court',pl:'place',ln:'lane',n:'north',s:'south',w:'west',e:'east',terr:'terrace'}
const key=(a:string)=>a.normalize('NFKC').toLowerCase().replace(/[.,']/g,'').trim().split(/\s+/).map(t=>Object.hasOwn(words,t)?words[t]:t).join(' ')
export function contains([outer,...holes]:Pair[][],p:Pair){
  return ring(outer,p)>=0&&!holes.some(h=>ring(h,p)>=0)
}
function cm(x:number,z:number):Pair{
  if(!Number.isFinite(x)||!Number.isFinite(z))throw RangeError('Invalid heritage coordinates')
  return [Math.round(x*100),Math.round(z*100)]
}
function distance([x,y]:Pair,rings:Pair[][]){
  let best=Infinity
  for(const path of rings)for(let i=1;i<path.length;i++){
    const [u,v]=path[i-1],dx=path[i][0]-u,dy=path[i][1]-v
    const t=Math.max(0,Math.min(1,((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy||1)))
    best=Math.min(best,Math.hypot(x-u-t*dx,y-v-t*dy))
  }
  return best/100
}
export const review=(metres:number,conflict:boolean)=>conflict||metres<=8
function check(ok:unknown):asserts ok{if(!ok)throw Error('Invalid heritage revision')}
const schedule='Part V index reviewed 2016-10-13, exported 2018-07-24'
export async function readDistricts(read:Read,signal=new AbortController().signal){
  async function page<T>(name:string,digest:string):Promise<T>{
    const bytes=await read(name,signal)
    signal.throwIfAborted()
    const hash=await crypto.subtle.digest('SHA-256',bytes)
    check(Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')===digest)
    return JSON.parse(new TextDecoder().decode(bytes))
  }
  const m=await page<Manifest>('manifest.json',revision)
  check(m.districts.length===4&&m.pages.length===3&&m.retrieved==='2026-12-19')
  const districts=freeze(m.districts.map((d,i)=>{
    check(d.id===[3763,3764,3766,3765][i]&&d.raw.SOURCE_DATE&&d.raw.UPDATE_DATE&&
      d.rings.length===[2,1,16,1][i]&&d.rings.flat().length===[155,113,314,72][i])
    for(const r of d.rings)check(r.length>=4&&r.flat().every(Number.isSafeInteger)&&String(r[0])===String(r.at(-1)))
    return {...d,revision,source:'Heritage_District',retrieved:m.retrieved,confidence:'City GIS ±5 m',
      parent:'site-district-'+d.id,part:'landmark-register/sites/district-'+d.id}
  }))
  const districtsAt=(x:number,z:number)=>{
    const p=cm(x,z)
    return Object.freeze(districts.filter(d=>contains(d.rings,p)).sort((a,b)=>a.id-b.id))
  }
  const rows=(await Promise.all(m.pages.map((h,i)=>page<Row[]>(i+'.json',h)))).flat()
  signal.throwIfAborted()
  check(rows.length===1359)
  const records=rows.map((r,i)=>{
    const a=r.raw,c=a.CATEGORY
    check(r.id===a.HERITAGEREGISTERID&&(!i||rows[i-1].id<r.id)&&a.STATUS==='ACTIVE'&&a.UPDATE_DATE)
    const partIV=c==='PART IV'||c==='PART IV AND V',partV=c==='PART V'||c==='PART IV AND V'
    const named=districts.find(d=>String(d.raw.HERITAGE_DISTRICT).slice(0,-4)+' HERITAGE CONSERVATION DISTRICT'===a.HERITAGE_DISTRICT)
    const mapped=districts.filter(d=>contains(d.rings,r.point)).map(d=>d.id)
    const evidence=r.id===2235?schedule+' · 32 Heins Avenue':r.id===2236?schedule+' · 57 Courtland Avenue West, now 57 Jubilee Drive':null
    const district=named?.id??(evidence?3766:null)
    check(!!district===partV)
    const conflict=mapped.join()!==String(named?.id??'')
    const metres=Math.min(...districts.filter(d=>!district||d.id===district).map(d=>distance(r.point,d.rings)))
    const reason=r.id===486?'July 2002 polygon notes exclude 560 Queen St S. Active Part V status dated 2012-01-12 retained.':
      evidence??(conflict?'Register district retained despite point outside mapped limits':null)
    const outlines=r.buildings.map(id=>{
      check(m.links[id])
      return {id,...m.links[id],confidence:r.inferred.includes(id)?'inferred from civic point inside unnamed outline':'address or property unit',contribution:null,survival:null}
    })
    return freeze({...r,revision,source:'Heritage_Properties',retrieved:m.retrieved,partIV,partV,district,mapped,conflict,reason,
      distance:metres,nearEdge:review(metres,false),review:review(metres,conflict),outlines,
      confidence:evidence?'schedule':'register ±3 m',landReason:outlines.length?null:
        (district?'No matching active outline in district extract. Register use: '+a.PRESENT_USE:'Outside district join or no matching active outline')})
  })
  type Property=typeof records[number]
  const ids=new Map(records.map(r=>[r.id,r])),addresses=new Map<string,Property[]>(),buildings=new Map<number,Property[]>()
  function add<K>(map:Map<K,Property[]>,k:K,r:Property){
    const rows=map.get(k)??[]
    if(rows.at(-1)!==r)rows.push(r)
    map.set(k,rows)
  }
  for(const r of records){
    for(const a of r.aliases)add(addresses,key(a),r)
    for(const n of r.buildings)add(buildings,n,r)
  }
  check(buildings.size===Object.keys(m.links).length&&records.filter(r=>r.conflict).length===17)
  const empty=Object.freeze([] as never[])
  return Object.freeze({revision,districts,records:freeze(records),districtsAt,property:(id:number)=>ids.get(id)??null,
    byAddress:(city:string,a:string)=>key(city)==='kitchener'?Object.freeze(addresses.get(key(a))??empty):empty,
    forBuilding:(n:number)=>Object.freeze(buildings.get(n)??empty),
    frontages:(_id:number)=>empty,trees:(_id:number)=>empty,blades:(_id:number)=>empty,corner:(_road:number,_end:string)=>empty})
}
