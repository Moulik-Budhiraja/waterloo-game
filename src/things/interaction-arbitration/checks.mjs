import test from 'node:test'
import assert from 'node:assert/strict'
import {createActivity} from '../player-activity-state/index.ts'
import {registerOwners} from '../player-activity-state/live.ts'
import {createResolver,LocalIndex} from './index.ts'
import {intersects} from './geometry.ts'
const zero={x:0,y:0,z:0}
const view={actor:'me',item:'fists',lens:zero,feet:zero,width:960,height:540,fov:55,yaw:0,
  matrix:[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],clear:()=>true}
const space={base:{x:0,y:.79,z:-1.77},aim:zero,reach:1.77,allowance:.79,radius:0}
const offer={id:'a',generation:1,verb:'sit',revision:1,slot:'interact',label:'Sit',kind:'seat',priority:0,space,
  intent:'sit',context:{owner:'life'}}
const fist={...offer,slot:'primary',space:undefined,self:'fists',item:'fists',intent:'fight',context:{owner:'combat'}}
function setup(){
  const activity=createActivity()
  registerOwners(activity)
  const s=createResolver(activity),events=[]
  s.subscribe(e=>events.push(e))
  const edge=(down=true,slot='interact',control='k')=>s.input({slot,device:'keyboard',control,down})
  return {s,events,activity,edge}
}
test('closed reach, height, clip and assist limits, finite priorities and geometry',()=>{
  const {s}=setup()
  let o
  s.register({id:'p',query:()=>[o]})
  const valid=(geometry={},fields={},v=view)=>{
    o={...offer,space:{...space,...geometry},...fields}
    return !!s.resolve(v).interact
  }
  assert(valid())
  for(const change of [{reach:1.769},{allowance:.789},{radius:-1},{reach:Infinity},{aim:{...zero,x:NaN}}])assert(!valid(change))
  for(const priority of [-1,256,3.5])assert(!valid({},{priority}))
  for(const duration of [0,NaN,Infinity])assert(!valid({},{policy:{duration,on:'release'}}))
  assert(valid({aim:{...zero,y:.5,z:1}}))
  assert(!valid({aim:{...zero,y:.5001}}))
  assert(!valid({aim:{...zero,z:1.01}}))
  assert(!valid({},{},{...view,width:0}))
  assert(valid({aim:{...zero,x:3/480}},{directOnly:true}))
  assert(!valid({aim:{...zero,x:3.01/480}},{directOnly:true}))
  assert(!valid({},{},{...view,clear:()=>false}))
})
test('order, duplicates, registration lifetime and isolated failure',()=>{
  const {s,events}=setup()
  let cleaned=0
  const copy={...offer,id:'b',priority:255,space:{...space,aim:{...zero,x:.1}}}
  const stop=s.register({id:'x/y',query:()=>[copy,offer,offer]})
  assert.throws(()=>s.register({id:'x/y'}))
  s.register({id:'bad',*query(){yield {...offer,priority:250};throw Error()},dispose(){cleaned++}})
  s.register({id:'dup',query:()=>[offer,{...offer,priority:255}]})
  assert.equal(s.present(view).interact.key,'x%2Fy/a/sit')
  assert.equal(cleaned,1)
  assert(events.some(e=>e.event==='failure'))
  stop();stop()
  assert.equal(s.present(view).interact,undefined)
})
test('slots stay independent, a fresh denial and a revised offer never fall through',()=>{
  const {s,activity,edge}=setup()
  const calls=[]
  let revision=1
  s.register({id:'p',query:()=>[{...offer,revision}],begin(){calls.push('e');edge();return true}})
  s.register({id:'item',query:()=>[fist],begin(){calls.push('mouse');return true}})
  s.present(view);edge();edge(true,'interact','other');edge(true,'primary');edge(false)
  revision++;edge();edge(false)
  activity.sync('walker',{physical:'swimming'})
  assert.deepEqual(s.present(view),{interact:undefined,primary:undefined})
  edge()
  assert.deepEqual(calls,['e','mouse'])
})
test('threshold, tap, cancellation, stale handler and duplicate terminal reports',()=>{
  const {s,events,edge,activity}=setup()
  let handle
  const provider={id:'p',query:()=>[{...offer,policy:{duration:.4,on:'crossing',tap:true}}],
    begin(h){handle=h;return true},hold(h,_,cross){if(cross)h.report('commit','held')},
    release(h,_,tap){if(tap)h.report('commit','tap')}}
  const stop=s.register(provider)
  s.present(view);edge();s.advance(.399);edge(false)
  s.advance(.6);edge();s.advance(1);edge(false)
  assert.equal(handle.report('finish'),false)
  edge();stop();s.register(provider)
  assert.equal(handle.report('commit'),false)
  assert.deepEqual(events.filter(e=>e.event==='commit').map(e=>e.reason),['tap','held'])
  assert.equal(events.filter(e=>e.event==='cancel').length,1)
  s.dispose();s.dispose();assert.equal(activity.subscriptions(),0)
})
test('thin intersecting and tangent barriers, endpoint heights and moving cells',()=>{
  const wall={a:[-1,-1],b:[1,-1],r:.005,base:0,top:1}
  assert(intersects(zero,{...zero,z:-2},wall))
  assert(!intersects(zero,{...zero,z:-2,y:3},wall))
  assert(intersects(zero,{...zero,z:-1}, {...wall,r:0}))
  const index=new LocalIndex()
  index.put(wall,zero,1);assert.equal(index.near(zero).length,1)
  index.put(wall,{...zero,x:120},1);assert.equal(index.near(zero).length,0)
})
test('primary refreshes the target under the presented ray but cannot change equipment',()=>{
  const activity=createActivity()
  registerOwners(activity)
  let live=view,target=true
  const s=createResolver(activity,()=>live),hits=[]
  s.register({id:'item',query:()=>[fist],begin(h){hits.push(h.winner.target?.key);return true}})
  s.register({id:'target',query:()=>target?[{...fist,space,self:undefined}]:[],begin(){throw Error('wrong owner')}})
  assert.equal(s.present(view).primary.target.key,'target/a/sit')
  const edge=down=>s.input({device:'mouse',control:'Mouse0',down,slot:'primary'})
  target=false;edge(true);edge(false)
  live={...view,item:'coffee'};edge(true)
  assert.deepEqual(hits,[undefined])
})
test('an animated owner keeps its own reservation through contact and recovery',()=>{
  const {s,activity,events,edge}=setup()
  let token,handle
  s.register({id:'melee',query:()=>[fist],begin(h){
    handle=h;token=activity.begin('fight',fist.context);return 'pending'
  }})
  s.present(view);edge(true,'primary');edge(false,'primary')
  assert(token)
  assert(handle.report('contact'))
  assert(!handle.report('contact'))
  assert(activity.commit(token))
  assert(handle.report('commit'))
  activity.recover(token);activity.finish(token)
  assert(handle.report('finish'))
  assert.deepEqual(events.map(e=>e.event),['selection','begin','contact','commit','finish'])
})

import {choices,pointKey,adapter} from './live.ts'
test('every authored site placement has one durable key across grid cells',async()=>{
  const {site}=await import('../../../tests/world.mjs')
  const points=[...new Set([...site.points.cells.values()].flat())]
  const keys=points.map(p=>pointKey(p))
  assert.equal(new Set(keys).size,points.length)
  assert(points.length>=3281)
})
test('desktop click at a projected lecture seat swings and E selects the published seat once',()=>{
  const {s,edge}=setup(),seen=[]
  const build=choices()
  const seat=build({label:'Sit down',point:{x:0,y:-.616,z:0,seat:0,radius:1.77}},false,()=>seen.push('sit'))
  s.register(adapter('life',()=>[seat],()=>{}))
  s.register({id:'equipment',query:()=>[fist],begin(){seen.push('swing');return true}})
  s.present(view);edge(true,'primary');edge(false,'primary')
  assert.deepEqual(seen,['swing'])
  s.present(view);edge();edge();edge(false)
  assert.deepEqual(seen,['swing','sit'])
})
test('tap binds independently of centre and never falls through to fists on replacement',()=>{
  const {s}=setup(),seen=[]
  let valid=true
  const b={...offer,id:'b',space:{...space,aim:{...zero,x:.2}}}
  s.register({id:'seat',query:()=>valid?[offer,b]:[offer],begin:h=>!!seen.push(h.winner.key)})
  s.register({id:'equipment',query:()=>[fist],begin:()=>!!seen.push('swing')})
  s.present(view)
  const up=s.tap(.2,0,'finger','7')
  valid=false;up(.2,0)
  assert.deepEqual(seen,[])
  valid=true;s.tap(.2,0,'finger','8')(.2,0)
  assert.deepEqual(seen,['seat/b/sit'])
})
import {chairBack,clear} from './geometry.ts'
test('a lecture seat can be targeted through its own back, never through the next row',()=>{
  const back={a:[-.207,-.199],b:[.207,-.199],base:.336,top:.988,r:.038}
  const other={...back,a:[-.207,-.9],b:[.207,-.9]}
  const walls=[other,back],grid={at:()=>walls,around:()=>walls}
  const phys={walls:{grid},sight:{grid}}
  const terminal=chairBack(phys,zero)
  assert.equal(terminal,back)
  assert.equal(chairBack(phys,{...zero,y:3}),undefined)
  const aim={...zero,y:.616}
  assert(clear(phys,{...aim,z:-.5},aim,terminal))
  assert(!clear(phys,{...aim,z:-1},aim,terminal))
})
test('live adapters preserve one owner per input and cannot fall through on refusal',()=>{
  const {s,edge}=setup(),seen=[]
  const owners=['exchange','custody','repairs','station','neighbours','practice','picnic','satchel','vehicle','lift','life','equipment']
  const cleanup=owners.map(id=>s.register(adapter(id,()=>[{...offer,run:()=>{seen.push(id);return false}}],()=>{})))
  assert.equal(s.registered,owners.length)
  assert.throws(()=>s.register(adapter('life',()=>[],()=>{})))
  s.present(view);edge();edge();edge(false)
  assert.deepEqual(seen,['custody'])
  cleanup.reverse().forEach(dispose=>dispose())
  assert.equal(s.registered,0)
})

test('one lost press ends alone and a stale token does nothing',()=>{
  const {s,events}=setup()
  const cancelled=[],effects=[]
  const policy={duration:.4,on:'crossing',tap:true}
  const provider=(id,o)=>s.register({id,query:()=>[{...o,policy}],begin:()=>true,cancel(h,reason){cancelled.push([id,reason])},
    hold(h,_,crossed){if(crossed&&h.report('commit'))effects.push(id)},release(h,_,tap){if(tap&&h.report('commit'))effects.push(id+'-tap')}})
  provider('near',offer);provider('hand',fist)
  const at=ms=>{s.advance(ms/1000);s.present(view)}
  const press=(slot,control,down=true)=>s.input({slot,device:'touch',control,down})
  at(0)
  assert.equal(s.current().interact.timed,true)
  press('interact','1');at(40);press('primary','2');at(200)
  assert.equal(s.current().interact.progress,.5)
  assert.equal(s.cancelControl('interact','touch','2','pointer'),false)
  assert.equal(s.cancelControl('interact','pen','1','pointer'),false)
  assert.equal(s.cancelControl('interact','touch','1','pointer'),true)
  assert.equal(s.cancelControl('interact','touch','1','pointer'),false)
  assert.deepEqual(cancelled,[['near','pointer']])
  press('interact','1',false);at(440)
  assert.deepEqual(effects,['hand'])
  // The committed hold keeps its effect when its contact is lost.
  assert.equal(s.cancelControl('primary','touch','2','pointer'),true)
  assert.deepEqual(cancelled,[['near','pointer']])
  assert.equal(events.filter(e=>e.event==='finish').length,1)
  press('interact','3');at(480);press('interact','3',false)
  assert.deepEqual(effects,['hand','near-tap'])
  assert.deepEqual(events.filter(e=>e.event==='cancel').map(e=>e.slot),['interact'])
})
test('an action that clears its own controls while starting still completes',()=>{
  const {s,events,edge}=setup()
  s.register({id:'p',query:()=>[offer],begin(){assert.equal(s.cancelControl('interact','keyboard','k','pointer'),true);return true}})
  s.present(view);edge();edge(false);edge()
  assert.deepEqual(events.filter(e=>e.event!=='selection').map(e=>e.event),['begin','commit','finish','begin','commit','finish'])
})
