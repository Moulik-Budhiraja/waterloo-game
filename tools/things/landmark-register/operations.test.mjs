import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {isolated} from './world.mjs'
import {cases} from './cases.mjs'
import {assets} from './import.mjs'

const read=f=>JSON.parse(readFileSync(assets+'/'+f))
const catalogue=read(read('placements/sites/manifest.json').revision+'.json')
const clock=Date.UTC(2026,11,19,17)
const config={clock,catalogue,storage:{getItem:()=>null,setItem(){}},batch:{people:[],households:[],fleet:[],edges:[]}}
for(const n of [3,4,5,6])test('operating controls '+n,async t=>{
  const live=isolated({},config)
  let world
  const original=globalThis.fetch
  globalThis.fetch=async url=>new Response(readFileSync('public'+url))
  const survey={live:live.reader,now:()=>clock,world:()=>world,dispose:()=>world?.stop(),
    prepare(c){world?.stop();world=isolated({},c)},
    observe:()=>({readers:world.sites.inspect().reduce((n,l)=>n+l.readers,0)})}
  globalThis.window={survey}
  globalThis.capture={prepare:data=>survey.prepare(data['site-probe'])}
  t.after(()=>{world?.stop();live.stop();globalThis.fetch=original;delete globalThis.window;delete globalThis.capture})
  await cases({n,catalogue})
})
test('overlapping restrictions, replay, expiry, invalid changes and disposal',t=>{
  const world=isolated({},config),r=world.reader,id='waterloo-public-library-main'
  t.after(world.stop)
  const close={place:id,kind:'close',end:clock+120000,reason:'inspection'}
  const open=()=>r.status(id,'library').open
  assert.equal(r.change('other',1,0,close).status,'invalid')
  assert.equal(r.change(id,2,0,close).status,'invalid')
  assert.equal(r.change(id,1,0,{...close,end:clock}).status,'invalid')
  assert.equal(r.change(id,1,0,{...close,zone:'missing'}).status,'invalid')
  const batches=[]
  r.subscribe(id,()=>{throw Error('isolated')})
  r.subscribe(id,b=>batches.push(b))
  assert.equal(r.change(id,1,0,close).status,'committed')
  assert.equal(r.change(id,2,1,{...close,zone:'public',end:clock+180000}).status,'committed')
  assert.equal(r.change(id,3,2,{kind:'clear',place:id,target:1,reason:'clear'}).status,'committed')
  assert.equal(open(),false)
  assert.equal(r.status(id,'library').nextOpening,clock+180000)
  assert.equal(world.time.skip({id:'1',owner:'qa',reason:'test',durationMs:180000}).status,'complete')
  assert.equal(open(),true)
  assert.equal(batches.length,4)
  assert.equal(batches.at(-1).crossed.length,1)
  world.stop()
  assert.throws(open)
})
