import fs from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {WorldStreaming,select} from '../../../src/things/world-streaming/index.ts'
import {buildings} from '../../../src/things/building-classification/index.ts'
import {intersects} from '../../../src/things/placement-data/spatial.ts'
import {hash,json} from '../placement-data/records.mjs'
import {readBuildings} from './survey.mjs'
import {base} from './pages.mjs'
import {bands} from './classify.mjs'

const fields=['type','era','style','storeys','roof','cladding','unitCount']
export const clients={
 'building-shell-generator':['parts','levels','roof','cladding','style'],
 'building-occupancy-registry':['unitCount','businessUnits','collective','uses','parts'],
 'housing-registry':['addresses','type','unitCount','basis'],
 'residential-lot-layout':['entrances','frontage','parts'],
 'per-house-facade-fitting':['levels','facing','basis','references'],
 'neighbourhood-variety-control':['neighbourhood','group','style','seed'],
 'renovation-and-construction-states':['condition','era','phases'],
 'city-map-data':['name','code','addresses']
}
const read=file=>JSON.parse(fs.readFileSync(join(base,file)))
const manifest=read('manifest.json'),version=read('pages/0_0.json').payload.version
const key=c=>c.x+'_'+c.z
const fetchLocal=url=>new Response(fs.readFileSync(join('public',url)))
function connect(){
 const world=new WorldStreaming(version),ctrl=new AbortController()
 const api=buildings(world,ctrl.signal)
 return {...api,world,signal:ctrl.signal,stop(){ctrl.abort();world.stop()}}
}
const stage=(api,k)=>api.provider.stage({version,key:k},api.signal,{onCleanup(){}})
export const project=(r,keys)=>[r.id,r.geometry,r.support,r.city,r.aliases,...keys.map(k=>r.attributes[k]??null)]
const census={
 Waterloo:[[47040,23145,2125,5375,1015,4945,10330,20,95],[47040,4530,10955,8310,7715,4830,2410,3065,5215]],
 Kitchener:[[99810,47405,5420,12900,3185,15470,15330,90,15],[99815,19090,29425,12795,10355,7510,6865,6025,7755]]
}
export function frequency(rows,city){
 const table={}
 for(const r of rows)for(const f of fields){
  const b=r.attributes.basis[f]
  assert.equal(b.decision,r.attributes[f])
  for(const [k,v] of [[f,b.decision],[f+'.confidence',b.confidence],[f+'.source',b.source]]){
   const col=table[k]??={}
   col[v]=(col[v]??0)+1
  }
 }
 for(const col of Object.values(table))assert.equal(Object.values(col).reduce((x,y)=>x+y,0),rows.length)
 const [types,ages]=census[city]
 const apartments=types[5]+types[6],mode=bands[ages.indexOf(Math.max(...ages.slice(1)))-1]
 assert.equal(apartments,city==='Waterloo'?15275:30800)
 assert.equal(mode,'1961-1980')
 // No comparable occupancy observations in the first survey.
 assert(rows.every(r=>r.attributes.occupancy2021==null))
 return {population:rows.length,table,apartments,mode,unknownOccupancyUnits:rows.reduce((s,r)=>s+r.attributes.unitCount,0),
  collective:rows.filter(r=>r.attributes.collective).length,later:rows.filter(r=>r.attributes.era===bands.at(-1)).length,
  comparable:0,difference41to49:types.map(n=>-n),difference1426to1434:ages.map(n=>-n)}
}
export async function joins(out){
 const db=readBuildings('.'),rows=db.rows(),original=global.fetch,api=connect()
 assert.equal(db.revision,manifest.revision)
 const populations=Object.fromEntries(Object.keys(census).map(city=>[city,frequency(rows.filter(r=>r.city===city),city)]))
 assert.equal(Object.values(populations).reduce((n,c)=>n+c.population,0),rows.length)
 const memberships=new Map()
 const scale=p=>typeof p[0]==='number'?p.map(x=>Math.round(x*100)):p.map(scale)
 for(const r of rows){
  const g={...r.geometry,coordinates:scale(r.geometry.coordinates)}
  for(const c of manifest.cells)if(intersects(g,[c.x,c.z,c.x+1,c.z+1].map(v=>v*25600))){
   if(!memberships.has(key(c)))memberships.set(key(c),[])
   memberships.get(key(c)).push(r.id)
  }
 }
 global.fetch=fetchLocal
 try{
  for(const order of [manifest.cells,manifest.cells.toReversed()]){
   const seen=new Set()
   for(const c of order){
    const batch=await stage(api,key(c))
    try{
     batch.publish()
     assert.deepEqual(batch.snapshot().map(r=>r.id),memberships.get(key(c)))
     for(const r of batch.snapshot()){
      const stored=db.get(r.id)
      assert.deepEqual(r,stored)
      for(const keys of Object.values(clients))assert.deepEqual(project(r,keys),project(stored,keys))
      seen.add(r.id)
     }
    }finally{batch.dispose()}
    for(const id of memberships.get(key(c)))assert.equal(api.refs(id),0)
   }
   assert.equal(seen.size,rows.length)
  }
 }finally{api.stop();global.fetch=original}
 const result={revision:db.revision,coverage:db.coverage.map(c=>c.state),active:rows.length,cells:manifest.cells.length,clients:Object.keys(clients)}
 if(out)fs.writeFileSync(out+'.json',json({...result,populations}))
 return result
}

export async function locality(){
 const local=select(57.8,58.1),xs=manifest.cells.map(c=>c.x),shift=Math.max(...xs)-Math.min(...xs)+1+25
 assert.equal(local.length,25)
 const remote=new Map(manifest.cells.map(c=>[(c.x+shift)+'_'+c.z,c]))
 const original=global.fetch
 async function run(expanded){
  const api=connect(),off=api.world.register(api.provider),trace=[],ids=new Set()
  const pages=new Map()
  let missing=false
  global.fetch=async url=>{
   const name=url.split('/').pop(),k=name.slice(0,-5)
   if(url.includes('world-streaming')){
    const [x,z]=k.split('_').map(Number),bounds=[x,z,x+1,z+1].map(v=>v*256)
    return Response.json({schema:1,version,key:k,bounds,covered:local.includes(k)||expanded&&remote.has(k),ground:{bytes:0}})
   }
   if(missing&&name.startsWith('18_-4_'))return new Response(null,{status:404})
   if(pages.has(name))return new Response(pages.get(name))
   if(expanded&&remote.has(k)){
    const c=remote.get(k),data=read(c.file)
    data.x+=shift
    const move=p=>typeof p[0]==='number'?[p[0]+shift*25600,p[1]]:p.map(move)
    for(const r of data.rows){
     r.id=r.id.replace('/footprints/','/footprints/copy-')
     for(const e of r.evidence){
      e.fields.anchor=move(e.fields.anchor)
      e.fields.geometry.coordinates=move(e.fields.geometry.coordinates)
     }
     r.anchor=move(r.anchor)
     r.geometry.coordinates=move(r.geometry.coordinates)
    }
    const bytes=json(data),digest=hash(bytes),file=k+'_'+digest+'.json'
    pages.set(file,bytes)
    const payload={key:k,revision:manifest.revision,version,bytes:Buffer.byteLength(bytes),cell:{x:data.x,z:c.z,digest,file}}
    return new Response(json({payload,digest:hash(json(payload))}))
   }
   const response=fetchLocal(url)
   trace.push([url,Number((await response.clone().arrayBuffer()).byteLength)])
   return response
  }
  try{
   await api.world.prepare({x:57.8,z:58.1},'move').commit()
   for(const k of local)for(const r of api.service.inArea(k))ids.add(r.id)
   const lib=[...ids].find(id=>api.service.get(id).attributes.legacy===43250626)
   assert(lib)
   const result={ids:ids.size,requests:trace.toSorted(),payloads:trace.filter(([url])=>!url.includes('/pages/')).length}
   assert(result.payloads<=25)
   const apt=await stage(api,'18_-4')
   try{assert.equal(apt.snapshot().filter(r=>r.aliases.some(a=>a.feature==='2166381')).length,1)}finally{apt.dispose()}
   const empty=fs.readdirSync(join(base,'pages')).find(f=>!read('pages/'+f).payload.cell)
   const blank=await stage(api,empty.slice(0,-5))
   try{assert.deepEqual(blank.snapshot(),[])}finally{blank.dispose()}
   missing=true
   await assert.rejects(stage(api,'18_-4'),/404/)
   assert.equal(api.service.get(lib).attributes.storeys,10)
   if(expanded){
    const copy=await stage(api,[...remote.keys()][0])
    try{assert(copy.snapshot().length&&copy.snapshot().every(r=>r.id.includes('/copy-')))}finally{copy.dispose()}
   }
   return result
  }finally{
   global.fetch=original
   off();api.stop()
   for(const id of ids)assert.equal(api.refs(id),0)
   const stats=api.world.stats()
   for(const k of ['handles','subscribers','jobs','reserved'])assert.equal(stats[k],0)
  }
 }
 const a=await run(false),b=await run(true)
 assert.deepEqual(a,b)
 return {shift,ids:a.ids,payloads:a.payloads,requests:a.requests.length,bytes:a.requests.reduce((s,[url,n])=>s+(url.includes('/pages/')?0:n),0)}
}

// Bounded diagnostics for a partial release. Compare each staged batch to
// the corresponding on-disk projections without materialising a city audit.
// This does not replace the independent spatial scan in joins().
export async function inspectPages(){
 const api=connect(),original=global.fetch,unique=new Map()
 global.fetch=fetchLocal
 try{
  for(const order of [manifest.cells,manifest.cells.toReversed()]){
   const seen=new Set()
   for(const c of order){
    const batch=await stage(api,key(c))
    try{
     batch.publish()
     const disk=read(c.file).rows
     assert.equal(batch.snapshot().length,disk.length)
     const metres=p=>typeof p[0]==='number'?p.map(v=>v/100):p.map(metres)
     for(const r of batch.snapshot()){
      const ref=disk.find(d=>d.id===r.id)
      ref.geometry.coordinates=metres(ref.geometry.coordinates)
      for(const keys of Object.values(clients))assert.deepEqual(project(r,keys),project(ref,keys))
      const signature=hash(json(r))
      if(unique.has(r.id))assert.equal(unique.get(r.id),signature)
      else unique.set(r.id,signature)
      seen.add(r.id)
     }
    }finally{batch.dispose()}
    for(const r of batch.snapshot())assert.equal(api.refs(r.id),0)
   }
   assert.equal(seen.size,manifest.counts.total)
  }
 }finally{global.fetch=original;api.stop()}
 return {clients:Object.keys(clients).length,unique:unique.size,cells:manifest.cells.length}
}
