import {createClock} from '../../../src/things/game-clock/index.ts'
import {createStore} from '../../../src/things/save-state/store.ts'
import {createResidents} from '../../../src/things/resident-model/index.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {join,resolve} from 'node:path'
import {assets,inputs,publish,survey} from './import.mjs'
import {createLandmarks,load} from '../../../src/things/landmark-register/index.ts'
import {createService} from '../../../src/things/placement-data/service.ts'
import thing from '../../../src/things/landmark-register/thing.ts'
import {readFamily,run} from '../placement-data/cli.mjs'

const read=f=>JSON.parse(fs.readFileSync(f))
const header=root=>read(join(root,assets,'placements/sites/manifest.json'))
const catalogue=root=>read(join(root,assets,header(root).revision+'.json'))
const main='waterloo-public-library-main'
function tree(root){
  return [assets,inputs].flatMap(folder=>fs.readdirSync(join(root,folder),{recursive:true})
    .map(f=>join(folder,f)).filter(f=>fs.statSync(join(root,f)).isFile()).sort()
    .map(f=>[f,fs.readFileSync(join(root,f),'utf8')]))
}
test('rebuild, reversed source order, repeated mention and rollback',t=>{
  const scratch=fs.mkdtempSync(resolve('..','offline-'))
  t.after(()=>fs.rmSync(scratch,{recursive:true,force:true}))
  const root=join(scratch,'output')
  const build=(data,callback)=>publish(data,root,scratch,callback)
  const revision=build(survey())
  const first=tree(root)
  const reversed=survey()
  for(const field of ['ways','parts','places','mentions'])reversed[field].reverse()
  assert.equal(build(reversed),revision)
  assert.deepEqual(tree(root),first)
  const duplicate=survey()
  duplicate.mentions.push({...duplicate.mentions[0],key:'second-mention'})
  duplicate.total++
  const more=build(duplicate)
  assert.notEqual(more,revision)
  assert.equal(catalogue(root).records.length,3)
  assert.equal(catalogue(root).records.find(r=>r.id===main).mentions.length,2)
  assert.equal(build(survey()),revision)
  const baseline=tree(root)
  for(const mutate of [
    d=>d.ways[0].ring.splice(1,1),
    d=>d.ways[0].ring.at(-1)[0]++,
    d=>d.parts[0].key=d.parts[1].key,
    d=>delete d.ways[0].timestamp,
    d=>d.mentions.pop()
  ]){
    const data=survey()
    mutate(data)
    assert.throws(()=>build(data))
    assert.deepEqual(tree(root),baseline)
  }
  assert.throws(()=>build(duplicate,()=>{throw Error('cancelled')}),/cancelled/)
  assert.deepEqual(tree(root),baseline)
  assert.equal(build(survey()),revision)
  assert.equal(run('check','landmark-register','sites',{root}).revision,revision)
  assert.equal(readFamily('landmark-register','sites',{root}).rows().length,4)
  assert.deepEqual(fs.readdirSync(scratch),['output'])
})

test('joins, text normalization, protected snapshots, stale revisions and cleanup',async t=>{
  const controller=new AbortController(),signal=controller.signal
  const placement=createService({signal})
  const root=fs.mkdtempSync(resolve('..','controls-'))
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}))
  publish(survey(),root,root)
  const original=globalThis.fetch
  t.after(()=>{globalThis.fetch=original;controller.abort()})
  let fail=false,stale=false,requests=0
  globalThis.fetch=async url=>{
    const bytes=fs.readFileSync(join(root,'public'+url))
    if(url.includes('/sites/')&&!url.endsWith('manifest.json')){
      requests++
      if(fail)return new Response(null,{status:500})
    }
    if(stale&&!url.includes('/sites/'))return Response.json({...JSON.parse(bytes),revision:'bad'})
    return new Response(bytes)
  }
  const cleanup=[]
  const deps={'placement-data':placement,'game-clock':createClock(Date.UTC(2026,11,19)),
    'save-state':createStore([thing],()=>({getItem:()=>null})).connect(signal),'resident-model':createResidents(0)}
  const ctx={id:thing.id,signal,get:id=>deps[id],onCleanup:fn=>cleanup.push(fn)}
  stale=true
  await assert.rejects(thing.setup(ctx),/Stale/)
  assert.deepEqual(placement.layers(),[])
  stale=false
  const {service:s}=await thing.setup(ctx)
  assert.equal(s.get('missing'),undefined)
  assert.deepEqual(s.children(main),[])
  assert.equal(s.forItem(main)[0],s.get(main))
  assert.equal(s.bySource('way',165512577)[0],s.bySource('way',165513426)[0])
  assert.equal(s.search('  ＷＰＬ    Main ')[0].id,main)
  assert.equal(s.search('35 Albert St.')[0].id,main)
  assert.equal(s.search('king st e','kitchener')[0].id,'kitchener-market')
  assert.deepEqual(s.search('king st e','Waterloo'),[])
  assert.deepEqual(s.search('king').map(p=>p.id),['conestoga-mall','kitchener-market'])
  assert.throws(()=>s.get(main).parts[0].entrances.pop())
  assert.equal(requests,0)
  const rect=[1360,420,1450,490]
  await assert.rejects(s.near([1,1,0,0]),/rectangle/)
  fail=true
  await assert.rejects(s.near([0,-4000,5000,3000]),/500/)
  assert.equal(placement.inspect()[0].readers,0)
  assert.equal(s.get(main).address.number,'35')
  fail=false
  const h=await s.near(rect)
  assert.equal(h.places[0].id,main)
  assert.equal(h.supportY(h.rows[0].id,false),undefined)
  h.release();h.release()
  assert.throws(()=>h.places)
  const {data,count}=await load(signal)
  const different=createLandmarks(placement,{...data,revision:'other'},count,signal)
  await assert.rejects(different.near(rect),/Stale/)
  assert.equal(placement.inspect()[0].readers,0)
  assert.equal(different.get(main).id,main)
  controller.abort()
  cleanup.reverse().forEach(fn=>fn())
  assert.throws(()=>s.get(main))
})

test('startup indexes the fetched catalogue in place but callers keep independent writable copies',async t=>{
  const {isolated}=await import('./world.mjs')
  const clock=Date.UTC(2026,11,19,17),storage={getItem:()=>null,setItem(){}}
  const controller=new AbortController(),signal=controller.signal,cleanup=[]
  const placement=createService({signal})
  const deps={'placement-data':placement,'game-clock':createClock(clock),
    'save-state':createStore([thing],()=>storage).connect(signal),'resident-model':createResidents(0)}
  t.after(()=>{controller.abort();cleanup.reverse().forEach(fn=>fn())})
  t.mock.method(globalThis,'fetch',async url=>new Response(fs.readFileSync(new URL('../../../public'+url,import.meta.url))))
  const parse=t.mock.method(Response.prototype,'json'),clone=t.mock.method(globalThis,'structuredClone')
  const {service}=await thing.setup({id:thing.id,signal,get:id=>deps[id],onCleanup:fn=>cleanup.push(fn)})
  const fetched=await parse.mock.calls[0].result
  assert.equal(clone.mock.calls.filter(c=>c.arguments[0]===fetched).length,0)
  assert.ok(service.get(main)===fetched.records.find(p=>p.id===main))
  assert.throws(()=>service.get(main).address.number='0',TypeError)

  const {data,count}=await load(signal)
  const spatial=createLandmarks(placement,data,count,signal)
  const world=isolated({},{clock,storage,catalogue:data,batch:{people:[],households:[],fleet:[],edges:[]}})
  t.after(world.stop)
  const input=data.records.find(p=>p.id===main)
  input.address.number='0'
  input.services.length=0
  data.records.length=0
  for(const reader of [spatial,world.reader]){
    assert.equal(reader.get(main).address.number,'35')
    assert.throws(()=>reader.get(main).services.pop(),TypeError)
  }
  assert.equal(world.reader.availability(main,'library').open,true)
})
