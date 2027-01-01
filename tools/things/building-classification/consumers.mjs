// Milestone 3: account for every source outline, compare the published city with
// the census, and read the whole revision as each of its eight consumers would.
import fs from 'node:fs'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {WorldStreaming,select} from '../../../src/things/world-streaming/index.ts'
import {buildings} from '../../../src/things/building-classification/index.ts'
import {intersects} from '../../../src/things/placement-data/spatial.ts'
import {pack} from '../../../src/things/placement-data/packed.ts'
import {hash,json} from '../placement-data/records.mjs'
import {readBuildings} from './survey.mjs'
import {base,read} from './pages.mjs'
import {bands} from './classify.mjs'
import {home,open} from './citywide.mjs'
import {prepare,Index,shared} from './crosswalk.mjs'

const fields=['type','era','style','storeys','roof','cladding','unitCount']
const layer='building-classification/footprints'
// What each consumer in the spec reads. None of them exists yet, so these stand in.
export const clients={
 'building-shell-generator':['parts','levels','roof','cladding','style'],
 'building-occupancy-registry':['unitCount','businessUnits','collective','uses','parts'],
 'housing-registry':['addresses','type','unitCount','basis'],
 'residential-lot-layout':['parts'],
 'per-house-facade-fitting':['levels','facing','basis'],
 'neighbourhood-variety-control':['style','seed'],
 'renovation-and-construction-states':['condition','era'],
 'city-map-data':['addresses']
}
// Left out where no survey records it. A reader sees null and surveys it itself.
export const optional={'building-shell-generator':['edge'],'residential-lot-layout':['entrances','frontage'],'per-house-facade-fitting':['references'],
 'neighbourhood-variety-control':['neighbourhood','group'],'renovation-and-construction-states':['phases'],'city-map-data':['name','code']}
const key=c=>c.x+'_'+c.z
const fetchLocal=async url=>new Response(fs.readFileSync(join('public',url)))
function connect(version){
 const world=new WorldStreaming(version),ctrl=new AbortController()
 return {...buildings(world,ctrl.signal),world,signal:ctrl.signal,version,stop(){ctrl.abort();world.stop()}}
}
const stage=(api,k)=>api.provider.stage({version:api.version,key:k},api.signal,{onCleanup(){}})
// Every client reads the same five values, so view() writes those once.
const common=r=>[r.id,[r.geometry.type,r.geometry.coordinates],r.support,r.city,r.aliases]
function own(r,client){
 const a=r.attributes
 for(const k of clients[client])if(a[k]===undefined)assert.fail(client+' has to guess '+k+' of '+r.id)
 return [...clients[client],...optional[client]??[]].map(k=>a[k]??null)
}
export const project=(r,client)=>[...common(r),...own(r,client)]
const view=r=>[common(r),...Object.keys(clients).map(c=>own(r,c))].map(v=>JSON.stringify(v))

// Census 2021: dwellings by structure (characteristics 41 to 49) and by period
// of construction (1426 to 1434). The first value of each list is its own total.
export const census={
 Waterloo:[[47040,23145,2125,5375,1015,4945,10330,20,95],[47040,4530,10955,8310,7715,4830,2410,3065,5215]],
 Kitchener:[[99810,47405,5420,12900,3185,15470,15330,90,15],[99815,19090,29425,12795,10355,7510,6865,6025,7755]]
}
const structures=['detached','semi','row','duplex','apartment below 5 storeys','apartment of 5 or more','other-attached','mobile']
const structure=({type,storeys})=>type==='apartment'||type==='mixed'?structures[storeys<5?4:5]:type==='accessory-dwelling'?'detached':type
const add=(t,k,n=1)=>{t[k]=(t[k]??0)+n}
export function frequency(rows,city){
 const table=Object.fromEntries([...fields.flatMap(f=>[f,f+'.confidence',f+'.source']),'summary'].map(k=>[k,{}]))
 const all={structure:{},period:{}},confirmed={structure:{},period:{}},later={},separate={collective:0,business:0,unfinished:0}
 for(const r of rows){
  const a=r.attributes
  for(const f of fields){
   const b=a.basis[f]
   assert.equal(b.decision,a[f],r.id+' '+f)
   add(table[f],b.decision);add(table[f+'.confidence'],b.confidence);add(table[f+'.source'],b.source)
  }
  add(table.summary,a.confidence)
  if(a.collective)separate.collective++
  if(a.businessUnits)separate.business+=a.businessUnits
  if(a.condition!=='standing')separate.unfinished++
  const n=a.unitCount,group=structure(a)
  if(!n)continue
  // Homes built after the census day are counted on their own.
  if(a.era===bands.at(-1)){add(later,group,n);continue}
  add(all.structure,group,n);add(all.period,a.era,n)
  const sure=f=>a.basis[f].confidence!=='inferred'
  if(sure('unitCount')&&sure('type'))add(confirmed.structure,group,n)
  if(sure('unitCount')&&sure('era'))add(confirmed.period,a.era,n)
 }
 const sum=t=>Object.values(t).reduce((x,y)=>x+y,0)
 for(const [k,t] of Object.entries(table))assert.equal(sum(t),rows.length,k)
 const [types,ages]=census[city],mode=bands[ages.indexOf(Math.max(...ages.slice(1)))-1]
 assert.equal(types[5]+types[6],city==='Waterloo'?15275:30800)
 assert.equal(mode,'1961-1980')
 const compare=(names,counts,k)=>names.map((name,i)=>({group:name,census:counts[i+1],published:all[k][name]??0,
  difference:(all[k][name]??0)-counts[i+1],confirmed:confirmed[k][name]??0}))
 const structureRows=compare(structures,types,'structure'),periodRows=compare(bands.slice(0,-1),ages,'period')
 const through2021=sum(all.structure)
 assert.equal(through2021,sum(all.period))
 assert.equal(structureRows.reduce((n,r)=>n+r.published,0),through2021,'homes outside every census group')
 return {footprints:rows.length,dwellings:{through2021,later:sum(later),census:types[0],difference:through2021-types[0]},
  structure:structureRows,period:periodRows,later,...separate,
  // No open source says which homes are occupied.
  unknownOccupancy:through2021+sum(later),table}
}

// Every outline of every source has one disposition, and the published records
// say the same. Returns the counts.
export function account(db){
 const links=open(fs.readFileSync(new URL('links.json.gz',home))),tally={},seen=new Set()
 const pending=new Set(JSON.parse(fs.readFileSync(new URL('pending.json',home))).map(p=>p.sources[0]+'/'+p.observation.feature))
 const held=new Set()
 for(const [source,feature,how,homes] of links){
  const id=source+'/'+feature
  assert(!seen.has(id),'two dispositions '+id)
  seen.add(id)
  add(tally[source]??={},how)
  if(['superseded','pending','excluded'].includes(how)){
   assert(!homes,id)
   assert.equal(db.byAlias(source,feature),undefined,'held outline is published '+id)
   if(how==='pending')held.add(id)
  }else if(how!=='active'){
   assert(homes.length)
   for(const [to,part] of homes)assert.equal(db.byAlias(source,feature,part)?.id,layer+'/'+to,id)
  }else assert.equal(db.byAlias(source,feature).evidence[0].feature,feature)
 }
 assert.deepEqual([...held].sort(),[...pending].sort())
 // Each published record stands on an outline that is accounted for.
 for(const r of db.rows())for(const e of r.evidence)
  assert(!Object.hasOwn(tally,e.source)||seen.has(e.source+'/'+e.feature)||e.source==='osm'&&r.attributes.legacy!=null||e.source==='kitchener',e.source+'/'+e.feature)
 return {identities:seen.size,tally}
}
// Two footprints that each cover 80% of the other would be one building twice.
export function twins(rows){
 const index=new Index(),found=[]
 const cm=v=>typeof v[0]==='number'?v.map(n=>Math.round(n*100)):v.map(cm)
 const items=rows.map(r=>{const g=cm(r.geometry.coordinates),parts=r.geometry.type==='Polygon'?[g]:g;return {id:r.id,parts,...prepare(parts)}})
 for(const a of items){
  for(const b of index.near(a.box)){
   const ratio=a.area/b.area
   if(ratio<.8||ratio>1.25)continue
   const [w,h]=[0,1].map(i=>Math.min(a.box[i+2],b.box[i+2])-Math.max(a.box[i],b.box[i]))
   if(w*h<.8*Math.max(a.area,b.area))continue
   const s=shared(a,b)
   if(s>=.8*a.area&&s>=.8*b.area)found.push([a.id,b.id])
  }
  index.add(a)
 }
 return found
}
export function complete(db){
 const audit=JSON.parse(fs.readFileSync(new URL('audit/'+db.revision+'.json',home)))
 const sources=new Set(Object.keys(audit.sources)),held=new Set(audit.pending.map(p=>p.id))
 let crossings=0,holes=0,parts=0,only=0
 for(const r of db.rows()){
  const a=r.attributes
  for(const f of fields){
   const b=a.basis[f]
   assert(a[f]!=null&&a[f]!==''&&!['yes','unknown'].includes(a[f]),r.id+' lacks '+f)
   assert(b.reason&&b.date&&b.meaning&&b.extent&&Array.isArray(b.alternatives),r.id+' '+f+' lacks evidence')
   assert(['observed','interpreted','inferred'].includes(b.confidence),r.id+' '+f)
   if(a.legacy==null&&b.confidence!=='inferred')assert(sources.has(b.source),r.id+' '+f+' cites '+b.source)
   // An estimate from neighbours names them, and none of those is itself a guess.
   for(const id of b.donors??[]){
    const d=db.get(id)
    assert(d&&d.id!==r.id,r.id+' '+f+' cites '+id)
    if(a.legacy==null)assert.notEqual(d.attributes.basis[f].confidence,'inferred',r.id+' '+f+' repeats the guess of '+id)
   }
  }
  assert(!held.has(r.id.split('/').at(-1)),'published plan '+r.id)
  if(a.legacy==null){
   assert(a.basis.unitCount.source!=='waterloo-permits'||a.area*a.storeys/a.unitCount>=45,'homes of a whole site on '+r.id)
   assert(a.storeys<6||a.era!==bands[0]||a.basis.era.confidence!=='inferred'||a.basis.era.reason.startsWith('Register'),'prewar tower '+r.id)
   if(a.type==='mixed')assert.equal(a.storeyUses.length,a.storeys,'floors of '+r.id)
  }
  const counted=a.parts.filter(p=>p.units!=null)
  if(counted.length){parts+=counted.length;assert.equal(counted.reduce((n,p)=>n+p.units,0),a.unitCount,'homes on the parts of '+r.id)}
  if((r.geometry.type==='Polygon'?[r.geometry.coordinates]:r.geometry.coordinates).some(p=>p.length>1))holes++
  if(r.city==='both')crossings++
  if(r.id.startsWith(layer+'/osm-'))only++
 }
 return {crossings,holes,parts,only}
}

const digest=()=>Object.fromEntries(['shared',...Object.keys(clients)].map(c=>[c,createHash('sha256')]))
const close=sums=>Object.fromEntries(Object.entries(sums).map(([c,h])=>[c,h.digest('hex')]))
export async function joins(out,db=readBuildings('.')){
 const manifest=read('manifest.json'),version=read('pages/0_0.json').payload.version
 const rows=db.rows(),original=global.fetch,api=connect(version)
 assert.equal(db.revision,manifest.revision)
 const populations=Object.fromEntries(Object.keys(census).map(city=>[city,frequency(rows.filter(r=>r.city===city||city==='Kitchener'&&r.city==='both'),city)]))
 assert.equal(Object.values(populations).reduce((n,c)=>n+c.footprints,0),rows.length)
 const ledger=account(db),shape=complete(db)
 assert.deepEqual(twins(rows),[])
 // Find each footprint's cells from its polygon alone.
 const memberships=new Map(),reads=new Map()
 const scale=p=>typeof p[0]==='number'?p.map(x=>Math.round(x*100)):p.map(scale)
 for(const r of rows){
  const coordinates=scale(r.geometry.coordinates),g={...r.geometry,coordinates}
  const [x0,z0,x1,z1]=prepare(r.geometry.type==='Polygon'?[coordinates]:coordinates).box.map(v=>Math.floor(v/25600))
  for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++)if(intersects(g,[x,z,x+1,z+1].map(v=>v*25600))){
   const k=x+'_'+z
   if(!memberships.has(k))memberships.set(k,[])
   memberships.get(k).push(r.id)
   reads.set(r.id,(reads.get(r.id)??0)+1)
  }
 }
 assert.deepEqual([...memberships.keys()].sort(),manifest.cells.map(key).sort())
 // What the offline reader gives every client for every building.
 const offline=digest(),sums=Object.values(offline),wanted=new Map()
 for(const r of rows){
  const texts=view(r)
  texts.forEach((t,i)=>sums[i].update(t))
  wanted.set(r.id,hash(texts.join('\n')))
 }
 const expected=close(offline)
 global.fetch=fetchLocal
 try{
  for(const order of [manifest.cells,manifest.cells.toReversed()]){
   const left=new Map(reads)
   for(const c of order){
    const batch=await stage(api,key(c)),list=batch.snapshot()
    try{
     batch.publish()
     assert.deepEqual(list.map(r=>r.id),memberships.get(key(c)))
     for(const r of list){
      // A record split across cells is the same in each of them.
      assert.equal(hash(view(r).join('\n')),wanted.get(r.id),r.id)
      left.set(r.id,left.get(r.id)-1)
     }
    }finally{batch.dispose()}
    for(const id of memberships.get(key(c)))assert.equal(api.refs(id),0)
   }
   // Every building arrived from every one of its cells.
   assert(left.size===rows.length&&[...left.values()].every(n=>n===0))
  }
 }finally{api.stop();global.fetch=original}
 const result={revision:db.revision,coverage:db.coverage.map(c=>c.state),active:rows.length,cells:manifest.cells.length,...shape,...ledger,clients:expected}
 if(out)fs.writeFileSync(out+'.json',json({...result,populations}))
 return result
}

export async function locality(){
 const manifest=read('manifest.json'),version=read('pages/0_0.json').payload.version
 const local=select(57.8,58.1),xs=manifest.cells.map(c=>c.x),shift=Math.max(...xs)-Math.min(...xs)+1+25
 assert.equal(local.length,25)
 const remote=new Map(manifest.cells.map(c=>[(c.x+shift)+'_'+c.z,c]))
 const original=global.fetch
 async function run(expanded){
  const api=connect(version),off=api.world.register(api.provider),trace=[],ids=new Set(),pages=new Map()
  let missing=false
  global.fetch=async url=>{
   const name=url.split('/').pop(),k=name.slice(0,-5)
   if(url.includes('world-streaming')){
    const [x,z]=k.split('_').map(Number)
    return Response.json({schema:1,version,key:k,bounds:[x,z,x+1,z+1].map(v=>v*256),covered:local.includes(k)||expanded&&remote.has(k),ground:{bytes:0}})
   }
   if(missing&&name.startsWith('18_-4_'))return new Response(null,{status:404})
   if(pages.has(name))return new Response(pages.get(name))
   if(expanded&&remote.has(k)){
    const c=remote.get(k),data=structuredClone(read(c.file))
    data.x+=shift
    const move=p=>typeof p[0]==='number'?[p[0]+shift*25600,p[1]]:p.map(move)
    for(const r of data.rows){
     r.id=r.id.replace('/footprints/','/footprints/copy-')
     for(const e of r.evidence)e.fields={...e.fields,anchor:move(e.fields.anchor),geometry:{...e.fields.geometry,coordinates:move(e.fields.geometry.coordinates)}}
     r.anchor=move(r.anchor)
     r.geometry={...r.geometry,coordinates:move(r.geometry.coordinates)}
    }
    const bytes=manifest.packed?JSON.stringify(pack(data,layer))+'\n':json(data),digest=hash(bytes),file=k+'_'+digest+'.json'
    pages.set(file,bytes)
    const payload={key:k,revision:manifest.revision,version,bytes:Buffer.byteLength(bytes),cell:{x:data.x,z:c.z,digest,file}}
    return new Response(json({payload,digest:hash(json(payload))}))
   }
   const response=await fetchLocal(url)
   trace.push([url,(await response.clone().arrayBuffer()).byteLength])
   return response
  }
  try{
   await api.world.prepare({x:57.8,z:58.1},'move').commit()
   for(const k of local)for(const r of api.service.inArea(k))ids.add(r.id)
   const lib=[...ids].find(id=>api.service.get(id).attributes.legacy===43250626)
   assert(lib)
   const requests=trace.toSorted(),cells=requests.filter(([url])=>!url.includes('/pages/'))
   const keys=cells.map(([url])=>url.split('/').pop().split('_').slice(0,2).join('_'))
   assert(cells.length<=25&&new Set(keys).size===keys.length&&keys.every(k=>local.includes(k)))
   const apt=await stage(api,'18_-4')
   try{assert.equal(apt.snapshot().filter(r=>r.aliases.some(a=>a.source==='kitchener'&&a.feature==='2166381')).length,1)}finally{apt.dispose()}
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
   return {ids:[...ids].sort(),requests}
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
 const cells=a.requests.filter(([url])=>!url.includes('/pages/'))
 return {shift,ids:a.ids.length,payloads:cells.length,requests:a.requests.length,bytes:cells.reduce((s,[,n])=>s+n,0)}
}
