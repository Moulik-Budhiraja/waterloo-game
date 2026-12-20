import fs from 'node:fs'
import outlines from './outlines.json' with {type:'json'}
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {run,readFamily} from '../placement-data/cli.mjs'
import {hash,json,compare} from '../placement-data/records.mjs'
import {owner,validate,reader} from './census.mjs'

const read=file=>JSON.parse(fs.readFileSync(file))
const write=(file,value)=>fs.writeFileSync(file,json(value))
const order=(a,b)=>compare(a.id,b.id)
const source={publisher:'Waterloo Walk',credit:'© OpenStreetMap contributors and Waterloo Walk',
 licence:'https://www.openstreetmap.org/copyright',url:'https://world.moulik.dev/assets/campus.json',
 locator:'blocks by id, entries by block and index',kind:'owner',date:'2026-12-13',meaning:'snapshot',retrieved:'2026-12-19'}

function build(root,family,rows){
 const dir=join(root,'tools/things',owner,'placements',family)
 fs.mkdirSync(dir,{recursive:true})
 const inputs=[{adapter:'survey',source:'campus',file:'campus.json',count:rows.length,
  map:{id:'key',attributes:'attributes',city:'city',variant:'variant'},
  defaults:{support:{kind:'ground',offset:0},confidence:'interpreted'}}]
 const coverage=[{city:'Waterloo',state:'partial',date:source.date,sources:['campus'],gaps:['Only selected controls'],
  geometry:{type:'Polygon',coordinates:[[[-220,-410],[260,-410],[260,80],[-220,80],[-220,-410]]]}}]
 const sources={campus:source}
 const remote=rows.filter(r=>r.properties.municipal)
 if(remote.length){
  rows=rows.filter(r=>!r.properties.municipal)
  inputs[0].count=rows.length
  sources.kitchener={publisher:'City of Kitchener',credit:'City of Kitchener Building Outlines',url:outlines.query,
   locator:'BUILDINGID and UPDATE_DATE in attributes.municipal',kind:'municipal',date:outlines.retrieved,
   meaning:'snapshot',retrieved:outlines.retrieved,licence:'No licence assumed'}
  inputs.push({...inputs[0],source:'kitchener',file:'kitchener.json',count:remote.length})
  write(join(dir,'kitchener.json'),remote.sort(order))
  coverage.push({city:'Kitchener',state:'partial',date:outlines.retrieved,sources:['kitchener'],gaps:['City outline controls only'],
   geometry:{type:'Polygon',coordinates:[[[3072,1792],[3584,1792],[3584,2304],[3072,2304],[3072,1792]]]}})
 }
 if(rows.some(r=>r.properties.attributes.block===43250590)||rows.some(r=>r.id.startsWith('43250590-'))){
  coverage[0].geometry.coordinates=[[[-1100,-512],[300,-512],[300,140],[-1100,140],[-1100,-512]]]
 }
 const fixtures=rows.filter(r=>r.properties.fixture)
 if(fixtures.length){
  rows=rows.filter(r=>!r.properties.fixture)
  inputs[0].count=rows.length
  sources.fixture={...source,publisher:'Waterloo Walk',credit:'Synthetic controls',locator:'Private spatial controls',licence:'Synthetic fixture'}
  const map={...inputs[0].map}
  if(family==='entrances')map.support='support'
  inputs.push({...inputs[0],map,source:'fixture',file:'fixture.json',count:fixtures.length})
  write(join(dir,'fixture.json'),fixtures.sort(order))
  for(const f of fixtures)if(f.geometry.type==='Polygon')coverage.push({city:f.properties.city,state:'partial',date:source.date,sources:['fixture'],geometry:f.geometry,gaps:['Fixture only']})
 }
 write(join(dir,'family.json'),{version:1,owner,family,inputs,sources,coverage,decisions:{}})
 write(join(dir,'campus.json'),rows.sort(order))
 run('build',owner,family,{root})
 return run('check',owner,family,{root}).revision
}

function open(root,revision){
 assert(/^[a-f0-9]{64}$/.test(revision))
 const manifest=read(join(root,'release.json'))
 assert.equal(hash(json(manifest)),revision)
 const data=read(join(root,'directory.json'))
 assert.equal(hash(json(data)),manifest.directory)
 const places=readFamily(owner,'places',{root}),entries=readFamily(owner,'entrances',{root})
 assert.equal(places.revision,manifest.places)
 assert.equal(entries.revision,manifest.entrances)
 const api=reader(data.directory)
 return {...api,revision,data,places,entries,byFootprint:(...args)=>places.byAlias(...args)?.attributes,
  local:id=>places.get(id)?.attributes,inArea:rect=>places.query(rect).map(p=>p.attributes),
  levels:id=>api.lookup(id).record?.levels,
  entrances:(id,level)=>entries.rows().filter(e=>e.attributes.parent===id&&(level==null||String(level)===e.attributes.level))}
}
export function current(root){
 const revision=read(join(root,'current.json'))
 return open(join(root,revision),revision)
}

export async function publish(root,input,beforeSwitch=()=>{}){
 const lock=join(root,'.registry-writer'),stage=join(root,'.registry-stage'),pointer=join(root,'current.json'),next=join(root,'.registry-next')
 if(fs.existsSync(lock)){
  const pid=read(lock)
  assert(Number.isSafeInteger(pid)&&pid>0)
  try{process.kill(pid,0);throw Error('writer busy')}catch(e){if(e.code!=='ESRCH')throw e}
  fs.unlinkSync(lock)
 }
 fs.writeFileSync(lock,String(process.pid),{flag:'wx'})
 const discard=()=>fs.rmSync(stage,{recursive:true,force:true})
 try{
  discard()
  const data=structuredClone(input)
  validate(data)
  const {places,entrances,directory,audit,version}=data
  directory.sort(order)
  for(const rows of [audit.rows,audit.parking])rows.sort((a,b)=>a[0]-b[0])
  if(fs.existsSync(pointer)){
   const prior=current(root)
   const incoming=new Map(directory.map(r=>[r.id,r]))
   for(const row of prior.places.rows())assert(places.some(p=>p.properties.key===row.id.split('/').pop()),'missing footprint')
   for(const row of prior.entries.rows())assert(entrances.some(p=>p.properties.key===row.id.split('/').pop()),'missing entrance')
   for(const r of prior.data.directory){
    const replacement=incoming.get(r.id)
    assert(replacement&&replacement.source===r.source,'missing or reused identity')
    assert(r.status!=='retired'||replacement.status==='retired','retired id reuse')
   }
  }
  fs.mkdirSync(stage)
  const payload={version,directory,audit}
  const manifest={places:build(stage,'places',places),entrances:build(stage,'entrances',entrances),directory:hash(json(payload))}
  const revision=hash(json(manifest))
  write(join(stage,'directory.json'),payload)
  write(join(stage,'release.json'),manifest)
  write(next,revision)
  await beforeSwitch(stage)
  open(stage,revision)
  const destination=join(root,revision)
  if(!fs.existsSync(destination))fs.renameSync(stage,destination)
  const result=open(destination,revision)
  fs.renameSync(next,pointer)
  return result
 }finally{
  discard()
  fs.rmSync(next,{force:true})
  fs.unlinkSync(lock)
 }
}
