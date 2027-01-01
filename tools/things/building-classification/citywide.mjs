// Publish both cities. gather.mjs froze the collected evidence beside each outline.
// `compose` derives every attribute from that evidence again, so a check needs
// nothing outside the repository.
import fs from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {compare} from '../placement-data/records.mjs'
import {pack,unpack} from '../../../src/things/placement-data/packed.ts'
import {city} from './city.mjs'

export const home=new URL('./placements/footprints/',import.meta.url),layer='building-classification/footprints'
export const source={kitchener:'kitchener',waterloo:'waterloo-outlines',osm:'osm'},size=10000
export const packed=value=>gzipSync(JSON.stringify(pack(value,layer)),{level:9})
export const open=bytes=>unpack(JSON.parse(gunzipSync(bytes)))
const metres=v=>typeof v[0]==='number'?v.map(n=>n/100):v.map(metres)
export const geometry=parts=>parts.length>1?{type:'MultiPolygon',coordinates:metres(parts)}:{type:'Polygon',coordinates:metres(parts[0])}
const centimetres=v=>typeof v[0]==='number'?v.map(n=>Math.round(n*100)):v.map(centimetres)
const partsOf=g=>centimetres(g.type==='Polygon'?[g.coordinates]:g.coordinates)
const gaps=['Faces, floor divisions and finishes that no survey records remain estimates']
const columns=['source','feature','city','hood','land','register','tags','links','flights','civic','permits','heritage','place','run','move']
export const evidenceOf=({id,anchor,geometry:g,evidence})=>({id,parts:partsOf(g),anchor:centimetres(anchor),...evidence})

// The published first survey supplies donors, never the other way round.
export function published(files,places){
  return files.campus.map(({anchor,properties:{id,attributes:a}})=>{
    const own=k=>a.basis[k].confidence==='inferred'?undefined:a[k],[hood,land]=places[id]??[]
    return {id:layer+'/'+id,city:'Waterloo',anchor,area:a.area,aspect:a.aspect,neighbourhood:hood??undefined,land:land??undefined,basis:a.basis,
      type:own('type'),era:own('era'),year:own('era')&&a.year,storeys:own('storeys'),unitCount:own('unitCount'),roof:own('roof'),cladding:own('cladding'),style:own('style')}
  }).filter(d=>d.type||d.roof)
}
export function compose(rows,donors){
  return city(rows,donors).map(decide=>()=>{
    const {e,r,attributes:a,result}=decide()
    const {basis}=result
    if(r.typo)basis.era.alternatives.push({year:r.typo,rejected:'Impossible original year'})
    if(basis.era.reason.startsWith('Census'))Object.assign(basis.era,{source:'census-2021',date:'2022-09-21',meaning:'publication',characteristic:'1427-1434',city:r.city})
    if(basis.type.reason.startsWith('Census'))Object.assign(basis.type,{source:'census-2021',date:'2022-04-27',meaning:'publication',characteristic:'42-49',city:r.city})
    if(result.type==='row'&&basis.unitCount.cm)a.frontage={cm:r.frontage,confidence:'interpreted',reason:'Outline run or individual bay width'}
    if(r.type==='mixed')a.storeyUses=r.levels.map(l=>l.use)
    if(!a.uses.length)a.uses=result.unitCount?['residential']:[result.type]
    const attributes={...a,...result,year:basis.era.confidence==='inferred'?null:basis.era.originalYear??null,levels:result.storeys?[1,result.storeys]:[],gaps}
    if(a.parts.length)assert.equal(a.parts.reduce((n,p)=>n+p.units,0),result.unitCount,e.id+' homes on parts')
    const k=e.register,record=k&&{subcategory:k.sub,occupancy:k.occupancy,storeys:k.storeys,units:k.units,year:k.year,yearNote:k.yearNote,edited:k.edited}
    return {id:e.feature,geometry:geometry(e.parts),anchor:metres(e.anchor),properties:{id:e.id,city:e.city??r.city,attributes,...record&&{record}},
      evidence:Object.fromEntries(columns.map(c=>[c,e[c]]))}
  })
}
export const order=rows=>rows.sort((a,b)=>compare(a.source,b.source)||compare(a.id,b.id))
const meta=()=>JSON.parse(fs.readFileSync(new URL('city.json',home)))
// Add the citywide inputs to the first survey's files, already compressed. The
// result is the whole declared input of the production family.
export function extend(files,rows=frozen(),links=open(fs.readFileSync(new URL('links.json.gz',home)))){
  const {sources,coverage,places}=meta(),c=files.family
  c.packed=true
  c.links='links.json.gz'
  files[c.links]=packed(links)
  Object.assign(c.sources,sources)
  c.coverage=coverage
  c.review=JSON.parse(fs.readFileSync(new URL('pending.json',home)))
  const decided=compose(rows,published(files,places))
  for(const [from,key] of Object.entries(source)){
    const own=decided.filter((_,i)=>rows[i].source===from)
    for(let i=0;i*size<own.length;i++){
      const list=own.slice(i*size,(i+1)*size),name=key+'-'+i+'.json.gz'
      files[name]=packed(list.map(f=>f()))
      c.inputs.push({source:key,file:name,adapter:'survey',count:list.length,map:{id:'id',city:'city',attributes:'attributes'},
        defaults:{support:{kind:'ground',offset:0},variant:'footprint',confidence:'interpreted'}})
    }
  }
  return files
}
export function frozen(){
  const names=fs.readdirSync(home).filter(f=>/-\d+\.json\.gz$/.test(f))
  return order(names.flatMap(f=>open(fs.readFileSync(new URL(f,home))).map(r=>({...evidenceOf(r),id:r.properties.id}))))
}
