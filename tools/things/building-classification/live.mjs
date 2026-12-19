import assert from 'node:assert/strict'
import fs from 'node:fs'
import {join} from 'node:path'
import {createService} from '../../../src/things/placement-data/service.ts'
import {WorldStreaming} from '../../../src/things/world-streaming/index.ts'
import {buildings} from '../../../src/things/building-classification/index.ts'
import {json,hash} from '../placement-data/records.mjs'
import {readBuildings,survey,fixture,polygon} from './survey.mjs'
import {register,testSource} from './reconcile.mjs'
import {base,pages} from './pages.mjs'
import {classify} from './classify.mjs'
import {driver} from './driver.mjs'

const owner='building-classification',layer=owner+'/footprints'
const file=(root,url)=>fs.readFileSync(join(root,'public',url))
const load=(root,key)=>JSON.parse(fs.readFileSync(join(root,base,'pages',key+'.json'))).payload
const fields=['type','era','style','storeys','roof','cladding','unitCount']
export async function surveyReads(){
 const db=readBuildings('.',true),seen=new Set()
 assert.equal(db.rows().length,2392)
 for(const row of db.rows()){
  const a=row.attributes
  for(const key of fields){
   const b=a.basis[key]
   assert(b.source&&b.date&&b.meaning&&b.reason&&b.extent&&b.confidence&&Array.isArray(b.alternatives))
   assert.equal(b.decision,a[key])
   for(const id of b.donors??[])assert(db.get(id))
  }
  if(a.legacy!=null){
   assert.equal(db.byAlias('campus',a.legacy),row)
   seen.add(a.legacy)
  }
 }
 assert.equal(seen.size,2391)
 const lib=db.byAlias('waterloo',34807),apt=db.byAlias('kitchener',2166381)
 assert.deepEqual(fields.map(k=>lib.attributes[k]),['library','1961-1980','campus-modernism',10,'flat','concrete',0])
 assert.equal(lib.attributes.basis.style.confidence,'interpreted')
 assert.equal(lib.attributes.basis.storeys.alternatives[0].value,'2')
 assert(lib.attributes.equipment)
 assert.deepEqual(['type','era','storeys','unitCount'].map(k=>apt.attributes[k]),['apartment','2016-2021',10,127])
 const original=global.fetch,ctrl=new AbortController(),service=createService({signal:ctrl.signal})
 const unregister=service.register(owner,'footprints')
 global.fetch=async url=>new Response(file('.',url))
 const version=load('.','0_0').version
 const world=new WorldStreaming(version),{provider}=buildings(world,ctrl.signal)
 try{
  for(const [row,key,bounds] of [[lib,'0_0',[-60,-10,15,65]],[apt,'18_-4',[4608,-1024,4864,-768]]]){
   const handle=await service.query(layer,bounds,ctrl.signal)
   try{
    assert.equal(handle.revision,db.revision)
    assert.deepEqual(handle.get(row.id),row)
    const batch=await provider.stage({key,version},ctrl.signal,{onCleanup(){}})
    try{assert.deepEqual(batch.snapshot().find(r=>r.id===row.id),row)}finally{batch.dispose()}
   }finally{handle.release()}
   assert.throws(()=>handle.rows)
  }
  assert.equal(service.inspect()[0].readers,0)
 }finally{global.fetch=original;unregister();ctrl.abort();world.stop()}
 return {active:db.rows().length,legacy:seen.size,decisions:7*db.rows().length}
}

export async function lifetime(root){
 const f=fixture(),geometry=polygon([[-10,-10],[10,-10],[10,10],[-10,10]],[[1,1],[1,4],[4,4],[4,1]])
 const attributes=classify({id:'court',type:'education',source:'survey',city:'Waterloo',roof:'flat',cladding:'brick',year:1970,storeys:2},{})
 register(f,'survey',[{id:'court',geometry,attributes}],testSource)
 const {revision}=survey('build',root,f)
 const version='a'.repeat(64),keys=['-1_-1','-1_0','0_-1','0_0','-4_-4']
 pages(root,version,keys)
 const id=layer+'/court',original=global.fetch,gate=driver()
 let fault,aborts=0,held,started,ready=0,failed=0
 const bad=load(root,'0_0')
 const data=JSON.parse(fs.readFileSync(join(root,base,bad.cell.file)))
 data.rows[0].attributes.name='inconsistent'
 const changed=json(data)
 bad.cell.digest=hash(changed)
 bad.cell.file='0_0_'+bad.cell.digest+'.json'
 bad.bytes=Buffer.byteLength(changed)
 global.fetch=async(url,{signal})=>{
  const name=url.split('/').pop(),key=name.slice(0,-5)
  if(url.includes('world-streaming'))return Response.json({schema:1,version,key,covered:keys.includes(key),bounds:[0,0,256,256],ground:{bytes:0}})
  if(held&&key==='0_0'){
   const cancelled=()=>aborts++
   signal.addEventListener('abort',cancelled,{once:true})
   started.resolve()
   try{await held}finally{signal.removeEventListener('abort',cancelled)}
  }
  if(fault==='duplicate'){
   if(key==='0_0')return new Response(json({payload:bad,digest:hash(json(bad))}))
   if(name===bad.cell.file)return new Response(changed)
  }
  if(name.startsWith('0_0_')){
   if(fault==='missing')return new Response(null,{status:404})
   if(fault==='digest')return new Response(Buffer.alloc(file(root,url).length))
  }
  return new Response(file(root,url))
 }
 const start=()=>{
  const world=new WorldStreaming(version),ctrl=new AbortController()
  const {provider,service,refs}=buildings(world,ctrl.signal)
  const off=world.register(provider)
  world.on('ready',()=>ready++)
  world.on('failed',()=>failed++)
  return {world,service,refs,stop(){ctrl.abort();off();world.stop()}}
 }
 let s=start()
 const ticket=(x=128)=>s.world.prepare({x,z:x},'move')
 const move=x=>ticket(x).commit()
 try{
  await move()
  const row=s.service.get(id)
  assert(Object.isFrozen(row.attributes.basis))
  for(const key of keys.slice(0,4))assert.equal(s.service.inArea(key)[0],row)
  assert.equal(s.refs(id),4)
  await move(-640)
  assert.equal(s.refs(id),1)
  assert.equal(s.service.get(id),row)
  assert.equal(s.service.inArea('0_0'),undefined)
  await move(-896)
  assert.equal(s.refs(id),0)
  assert.equal(s.service.get(id),undefined)
  assert.deepEqual(s.service.inArea('-4_-4'),[])
  for(const type of ['one','both','late-success','late-failure']){
   gate.setCase(type)
   held=gate.hold(type);started=Promise.withResolvers()
   const before=aborts,errors=failed
   const a=ticket(),b=ticket()
   await started.promise
   a.cancel()
   await assert.rejects(a.ready)
   assert.equal(aborts,before)
   if(type==='one'){
    gate.deliver(type);await b.commit()
    assert.equal(aborts,before)
    await move(-896)
   }else{
    if(type==='both')b.cancel()
    else{s.stop();s.stop();s=start()}
    await assert.rejects(b.ready)
    assert.equal(aborts,before+1)
    if(type==='late-failure')gate.reject(type,Error('late'))
    else gate.deliver(type)
    await new Promise(resolve=>setImmediate(resolve))
    assert(!s.service.get(id))
    assert.equal(failed,errors)
   }
   held=null
  }
  await move(-640)
  for(const issue of ['digest','missing','duplicate']){
   const before=s.world.current(),prior=s.service.get(id),n=failed,p=ready
   fault=issue
   await assert.rejects(move(),issue==='duplicate'?/Unequal/:issue==='digest'?/digest/:/404/)
   assert.equal(failed,n+1)
   assert.equal(ready,p)
   assert.equal(s.world.current(),before)
   assert.equal(s.refs(id),1)
   assert.equal(s.service.get(id),prior)
   assert.equal(s.service.inArea('0_0'),undefined)
   fault=null
   const retry=ticket()
   await retry.staged
   assert.equal(s.refs(id),1)
   await retry.commit();await retry.ready
   assert.equal(ready,p+1)
   assert.equal(s.refs(id),4)
   await move(-640)
  }
  s.stop()
  assert.equal(s.refs(id),0)
  s=start()
  assert.equal(s.world.stats().handles,0)
  assert(!s.service.get(id))
  await move()
  assert.deepEqual(s.service.get(id),row)
  assert.equal(load(root,'0_0').revision,revision)
  return {failed,aborts,refs:[4,1,0],trace:gate.trace()}
 }finally{s.stop();global.fetch=original}
}
