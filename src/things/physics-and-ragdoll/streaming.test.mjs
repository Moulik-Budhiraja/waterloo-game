import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PhysicsService} from './service.ts'
import {dt} from './body.ts'
import {availability} from './regions.ts'
import {accepts} from './product.ts'
import {municipality} from '../held-props-and-grips/municipality.ts'

const part={id:'shell',shape:{kind:'sphere',radius:.1}}
const ball=(id,x=0,z=2)=>({owner:'prop',id,position:[x,1,z],gravity:false,parts:[part]})
const add=(s,d)=>{
  const r=s.registerBody(d)
  assert.ok(r.ok,r.reason)
  return r.handle
}
const near=(a,b)=>assert(Math.abs(a-b)<1e-7,a+' != '+b)

test('13. Swept crossing holds a connected island only, asks once, no catch-up or stale drive',()=>{
  const s=new PhysicsService(),requests=[],notices=[]
  let ready=false
  s.connectRegions({ready:key=>ready||key!=='1_0',request:k=>requests.push(k)})
  s.on('regionMissing',e=>notices.push(e.reason))
  const lead=add(s,{...ball('lead',255.8),velocity:[18,0,0]})
  const tail=add(s,ball('tail',255))
  const other=add(s,{...ball('other',2),velocity:[2,0,0]})
  const door=add(s,{...ball('door',255.5,4),mode:'driven'})
  assert(s.drive(door,s.read(door),{position:[256.5,1,4]},.5).ok)
  assert(s.joint({a:lead,b:tail,id:'loose',kind:'rope',length:2}).ok)
  for(let i=0;i<60;i++)s.advance(1/60)
  near(s.read(lead).position[0],255.8);near(s.read(door).position[0],255.5)
  near(s.read(other).position[0],4);assert.deepEqual(requests,['1_0']);assert.deepEqual(notices,requests)
  assert.deepEqual(s.regions.missing(),requests)
  ready=true;s.advance(dt)
  near(s.read(lead).position[0],255.8+18*dt);near(s.read(door).position[0],255.5+2*dt)
  assert.deepEqual(s.regions.missing(),[])
  s.dispose()
})
test('13. Holds coexist, fractional clock and generations survive delayed publication',async()=>{
  const s=new PhysicsService()
  s.connectRegions({ready:()=>true})
  const a=add(s,{...ball('a',1),velocity:[1,0,0]})
  s.advance(.004)
  const one=s.regions.suspend('0_0'),two=s.regions.suspend('0_0')
  one();one();s.advance(.5);near(s.time,.004)
  two();s.advance(.006);near(s.read(a).position[0],1+dt);near(s.time,.01)
  let finish,dispose=0,called=0
  const late=s.registerPending('prop','late',signal=>new Promise(resolve=>{
    signal.addEventListener('abort',()=>called++)
    finish=()=>resolve({definition:ball('late',3),dispose:()=>dispose++})
  }))
  assert(!s.registerBody(ball('late',2)).ok)
  s.dispose();s.dispose()
  const next=new PhysicsService(),b=add(next,ball('late',2))
  finish();assert(!(await late).ok);assert.equal(dispose,1);assert.equal(called,1)
  assert(next.read(b));assert.equal(s.read(a),null)
  const live=await next.registerPending('prop','loaded',async()=>({definition:ball('loaded',3),dispose:()=>dispose++}))
  assert(live.ok);live.remove();live.remove();next.dispose();assert.equal(dispose,2)
})
test('13. Durable joints wait for both owners, use new generations, and never revive a removed endpoint',()=>{
  const s=new PhysicsService(),box={...ball('box',2),persistenceOwner:'cargo'},tow={...ball('tow',3),persistenceOwner:'driver'}
  const a=add(s,box),b=add(s,tow),temp=add(s,ball('transient',4))
  assert(s.joint({id:'tow',a,b,kind:'rope',length:1,breakImpulse:5,anchorA:[0,0,0]}).ok)
  assert(s.joint({id:'short',a,b:temp,kind:'ball'}).ok)
  const links=s.saveLinks()
  assert.equal(links.length,1);assert.equal(links[0].a.generation,undefined)
  assert(accepts({serial:0,objects:[],links}))
  for(const bad of [{length:-1},{anchorB:[1]},{axis:[0,0,0]},{breakImpulse:NaN},{id:''},{kind:'fake'}])
    assert(!accepts({serial:0,objects:[],links:[{...links[0],...bad}]}))
  s.dispose()
  const next=new PhysicsService()
  assert.throws(()=>next.restoreLinks([...links,...links]),/invalid saved joints/)
  assert.deepEqual(next.saveLinks(),[])
  next.restoreLinks(links)
  const h=add(next,box)
  assert.deepEqual(next.saveLinks(),links)
  const k=add(next,tow)
  next.impulseAt(k,tow.position,[2,0,0]);next.advance(dt)
  near(next.read(h).velocity[0],1);near(next.read(k).velocity[0],1)
  next.remove(h);assert.deepEqual(next.saveLinks(),[])
  const third=new PhysicsService()
  third.restoreLinks(links)
  third.remove(add(third,box));add(third,tow)
  assert.deepEqual(third.saveLinks(),[])
  third.restoreLinks(links);add(third,{...box,persistenceOwner:'new owner'})
  assert.deepEqual(third.saveLinks(),[])
})
test('Waterloo and Kitchener coordinates, different storeys and negative tile seams use the same solve',()=>{
  for(const [city,x,z] of [['Waterloo',-256.1,-255.9],['Kitchener',4500,4500]]){
    assert.equal(municipality(x,z),city)
    const s=new PhysicsService(),keys=new Set()
    s.connectRegions({ready:k=>{keys.add(k);return true}})
    const a=add(s,{...ball('a',x,z),level:6,position:[x,22,z],velocity:[10,0,0]})
    add(s,{...ball('b',x+1,z),level:6,position:[x+1,22,z],mode:'static'})
    add(s,{...ball('below',x,z),level:5})
    assert.equal(s.overlap(part.shape,s.read(a))[0].body,a)
    s.advance(.1)
    near(s.read(a).velocity[0],-2)
    assert.equal(s.ray([x-1,22,z],[x+2,22,z],{level:6}).length,2)
    assert.equal(s.ray([x-1,22,z],[x+2,22,z],{level:5}).length,0)
    if(city==='Waterloo')assert(keys.has('-2_-1')&&keys.has('-1_-1'))
  }
})

test('A dropped room freezes an in-flight prop and restores only on the same storey',()=>{
  const s=new PhysicsService()
  let level=4
  s.connectRegions({ready:()=>true,locate:()=>({id:'202',level}),room:(id,l)=>id==='202'&&l===level})
  const h=add(s,{...ball('cup',55),owner:'throws',level:4,velocity:[1,0,0]})
  s.advance(.1)
  const pose=s.read(h)
  level=3;s.advance(.4)
  assert.deepEqual(s.regions.missing(),['room/202/4'])
  assert.deepEqual(pose,s.read(h))
  assert(!s.regions.canRestore(pose.position,'["building",202]',4))
  level=4;s.advance(.1)
  assert(s.regions.canRestore(pose.position,'["building",202]',4))
  near(s.read(h).position[0],55.2)
  assert.equal(s.read(h).level,4)
})

test('Independent simultaneous contacts are ordered, isolated and conserve each pair’s momentum',()=>{
  const s=new PhysicsService(),events=[]
  s.on('impact',e=>events.push(e))
  const group=[]
  for(let i=5;i>=0;i--){
    const a=add(s,{...ball('a'+i,0,4*i),velocity:[8,0,0]})
    const b=add(s,ball('b'+i,1,4*i))
    group.push([a,b])
  }
  s.advance(.25)
  assert.deepEqual(events.map(e=>e.a.id),['a0','a1','a2','a3','a4','a5'])
  for(const [a,b] of group){
    near(s.read(a).velocity[0],3.2)
    near(s.read(b).velocity[0],4.8)
  }
  for(const e of events)near(e.time,.1)
})

test('A missing collision sheet requests terrain once inside the published window, including forced motion',()=>{
  const requests=[],pages=new Map([['0_0',{}],['1_0',{}],['2_0',{}]]),tiles=new Map([['0_0',{}]])
  const terrain={all:new Set(pages.keys()),near:()=>[[0,0,0],[1,0,0]],load:async(i,j)=>{requests.push([i,j])}}
  const source=availability({page:k=>pages.get(k)},{player:{x:254,z:2},ground:{surfaces:{terrain,pages,tiles}}})
  const s=new PhysicsService()
  s.connectRegions(source)
  const h=add(s,ball('ball',255.85))
  assert(s.forceAt(h,s.read(h).position,[1800,0,0]).ok)
  s.advance(dt);s.advance(dt)
  near(s.read(h).position[0],255.85)
  assert.deepEqual(requests,[[1,0]])
  source.request('2_0')
  assert.deepEqual(requests,[[1,0]])
  tiles.set('1_0',{})
  s.advance(dt)
  near(s.read(h).position[0],255.85+.5*1800*dt*dt)
  near(s.read(h).velocity[0],15)
  s.dispose()
})

test('A callback that redirects across a missing seam runs once and holds the pre-step clock',()=>{
  const s=new PhysicsService()
  let ready=false,calls=0
  s.connectRegions({ready:k=>ready||k!=='1_0'})
  const h=add(s,ball('command',255.8))
  s.beforeStep((_,tick)=>{
    if(tick===1){calls++;s.impulseAt(h,s.read(h).position,[18,0,0])}
  })
  s.advance(.003);s.advance(.4)
  near(s.time,.003);near(s.read(h).position[0],255.8)
  ready=true;s.advance(dt)
  assert.equal(calls,1)
  near(s.read(h).velocity[0],18);near(s.read(h).position[0],255.95)
  near(s.time,dt+.003)
  s.dispose()
})
