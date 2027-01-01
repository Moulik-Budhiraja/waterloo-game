// Publish both cities. gather.mjs froze the collected evidence beside each outline,
// and the inputs hold nothing else. The placement compiler calls `derive` to turn
// it into attributes, so a check needs nothing outside the repository.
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
const columns=['source','feature','city','hood','land','census','register','tags','links','flights','civic','permits','heritage','place','run','move']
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
    if(basis.era.reason.startsWith('Census'))Object.assign(basis.era,{source:basis.era.area?'census-2021-areas':'census-2021',date:'2022-09-21',meaning:'publication',characteristic:'1427-1434',city:r.city})
    if(basis.type.reason.startsWith('Census'))Object.assign(basis.type,{source:'census-2021',date:'2022-04-27',meaning:'publication',characteristic:'42-49',city:r.city})
    if(result.type==='row'&&basis.unitCount.cm)a.frontage={cm:r.frontage,confidence:'interpreted',reason:'Outline run or individual bay width'}
    if(r.type==='mixed')a.storeyUses=r.levels.map(l=>l.use)
    if(!a.uses.length)a.uses=result.unitCount?['residential']:[result.type]
    const attributes={...a,...result,year:basis.era.confidence==='inferred'?null:basis.era.originalYear??null,levels:result.storeys?[1,result.storeys]:[],gaps}
    if(a.parts.length)assert.equal(a.parts.reduce((n,p)=>n+p.units,0),result.unitCount,e.id+' homes on parts')
    const k=e.register,record=k&&{subcategory:k.sub,occupancy:k.occupancy,storeys:k.storeys,units:k.units,year:k.year,yearNote:k.yearNote,edited:k.edited}
    return {id:e.feature,geometry:geometry(e.parts),anchor:metres(e.anchor),properties:{id:e.id,city:e.city??r.city,attributes,...record&&{record}}}
  })
}
export const order=rows=>rows.sort((a,b)=>compare(a.source,b.source)||compare(a.id,b.id))
const read=name=>JSON.parse(fs.readFileSync(new URL(name,home)))
// Every input file by name, compressed: the evidence rows and the crosswalk.
export function freeze(rows,links){
  const files={'links.json.gz':packed(links)}
  for(const [from,key] of Object.entries(source)){
    const own=rows.filter(r=>r.source===from)
    for(let i=0;i*size<own.length;i++)files[key+'-'+i+'.json.gz']=packed(own.slice(i*size,(i+1)*size).map(e=>
      ({id:e.feature,geometry:geometry(e.parts),anchor:metres(e.anchor),properties:{id:e.id},evidence:Object.fromEntries(columns.map(c=>[c,e[c]]))})))
  }
  return files
}
const numbered=/^(.+)-\d+\.json\.gz$/
const frozen=()=>Object.fromEntries(fs.readdirSync(home).filter(f=>f.endsWith('.gz')).sort().map(f=>[f,fs.readFileSync(new URL(f,home))]))
// The neighbourhood, land use and census area of each building of the first survey.
export const places=()=>read('city.json').places
// Add the citywide inputs to the first survey's files. The result is the whole
// declared input of the production family.
export function extend(files,inputs=frozen()){
  const c=files.family,{sources,coverage}=files.city=read('city.json')
  Object.assign(c,{packed:true,derive:'citywide.mjs',links:'links.json.gz',coverage,review:read('pending.json')})
  Object.assign(c.sources,sources)
  Object.assign(files,inputs)
  for(const [file,bytes] of Object.entries(inputs)){
    const [,key]=file.match(numbered)??[]
    if(key)c.inputs.push({source:key,file,adapter:'survey',count:open(bytes).length,map:{id:'id',city:'city',attributes:'attributes'},
      defaults:{support:{kind:'ground',offset:0},variant:'footprint',confidence:'interpreted'}})
  }
  return files
}
// Decide every footprint from the evidence of both cities, then hand over one input
// at a time. Packing each one makes its equal values shared objects.
export function derive(config,load){
  const held=new Map(config.inputs.filter(i=>numbered.test(i.file)).map(i=>[i.file,load(i.file).map(r=>({...evidenceOf(r),id:r.properties.id}))]))
  const decided=compose([...held.values()].flat(),published({campus:load('campus.json')},load('city.json').places))
  let next=0
  const slots=new Map([...held].map(([file,rows])=>[file,[next,next+=rows.length]]))
  return ({file})=>slots.has(file)?unpack(JSON.parse(JSON.stringify(pack(decided.slice(...slots.get(file)).map(f=>f()),layer)))):undefined
}
