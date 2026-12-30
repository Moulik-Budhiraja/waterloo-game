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
test('midnight closure clears demand before lunch, continuous service keeps it',t=>{
 const world=isolated({},config)
 t.after(world.stop)
 const {reader,time}=world
 const id='site-node-974207040'
 const late=(date,minute)=>reader.availability(id,'bar',time.boundary(date,minute)).late
 assert.equal(late('2026-09-13',1439),true)
 assert.equal(late('2026-09-14',0),false)
 assert.equal(late('2026-09-14',690),false)
 assert.equal(late('2026-09-19',30),true)
})
test('posted service may outlast the common route without admitting a visitor',t=>{
 const world=isolated({},config)
 t.after(world.stop)
 const {reader,time}=world
 const place=reader.children('conestoga-mall').find(p=>p.name==='Manchu Wok')
 const closing=time.boundary('2026-09-13',1020)
 assert.equal(reader.availability(place.id,'restaurant',closing-1).open,true)
 const v=reader.availability(place.id,'restaurant',closing)
 assert.equal(v.posted,true)
 assert.equal(v.open,false)
 assert.equal(v.reason,'route closed')
 assert.deepEqual(reader.approaches(place.id,'restaurant',closing),[])
})
test('only people with a duty at a recorded place cost a look at every building',t=>{
 const id='waterloo-public-library-main',town=JSON.parse(readFileSync('public/assets/population.json'))
 const world=isolated({},{...config,batch:town}),r=world.residents,[one,two]=town.people.map(p=>p.id).filter(p=>!r.get(p).assignments.length)
 t.after(world.stop)
 const batches=[]
 world.reader.subscribe(undefined,b=>batches.push(b.ids))
 const commit=(serial,who,change)=>r.commit('t',serial,{[who]:r.get(who).revision??0},[{id:who,...change}]).status
 assert.equal(commit(1,one,{kind:'skill',key:'sport/basketball',value:40}),'committed')
 assert.deepEqual(batches,[])
 const value=place=>({provider:'t',key:'job',start:r.minute(),end:null,primary:false,duty:'desk',place})
 assert.equal(commit(2,one,{kind:'assignment',value:value('elsewhere')}),'committed');assert.deepEqual(batches,[])
 assert.equal(commit(3,one,{kind:'assignment',value:value(id)}),'committed');assert.deepEqual(batches,[[id]])
 assert.equal(commit(4,two,{kind:'skill',key:'sport/basketball',value:40}),'committed');assert.deepEqual(batches,[[id]])
 assert.equal(commit(5,one,{kind:'skill',key:'sport/basketball',value:41}),'committed');assert.deepEqual(batches,[[id],[id]])
})

test('a shared mall closing notifies a tenant even when its own schedule stays open',t=>{
 const closing=Date.parse('2026-09-13T17:00:00-04:00')
 const world=isolated({},{...config,clock:closing-20})
 t.after(world.stop)
 const {reader,time}=world
 const place=reader.children('conestoga-mall').find(p=>p.name==='Manchu Wok')
 const notices=[]
 reader.subscribe(place.id,b=>notices.push(b))
 time.step(.019)
 assert.equal(notices.length,0)
 const before=reader.availability(place.id,'restaurant')
 assert.equal(before.open,true)
 time.step(.001)
 const after=reader.availability(place.id,'restaurant')
 assert.equal(after.reason,'route closed')
 assert.equal(after.posted,true)
 assert.equal(notices.length,1)
 const [notice]=notices
 assert.deepEqual(notice.ids,[place.id])
 const restaurant=rows=>rows.find(r=>r.service==='restaurant')
 assert.deepEqual(restaurant(notice.old),before)
 assert.deepEqual(restaurant(notice.current),after)
 assert.deepEqual(restaurant(notice.crossed),{...after,instant:closing})
 time.step(.017)
 assert.equal(notices.length,1)
})
