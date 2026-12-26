import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,PlaneGeometry} from 'three'
import {Cover} from './cover.ts'
import {count,length,profile,seeds} from './profile.ts'
import {falling} from '../wind-field/transport.ts'
import {lines} from './lines.ts'
import {transmission} from '../surface-weather-layer/film.ts'

const near=(x,y)=>assert(Math.abs(x-y)<1e-5,x+' != '+y)
const p=(x,y,z=0)=>({x,y,z})
function panel(y,vertical=false,width=4){
  const m=new Mesh(new PlaneGeometry(width,width))
  if(!vertical)m.rotation.x=-Math.PI/2
  m.position.y=y
  m.updateMatrixWorld()
  return m
}
test('liquid gates, fractional tail and gained strength',()=>{
  const rates=[0,.125,.25,2.125,4,8,12,1000]
  assert.deepEqual(rates.map(r=>profile('rain',r,.888).D),[0,.0625,.125,.3125,.5,.75,1,1])
  for(const kind of ['hail','snow','none','icePellets'])assert.equal(profile(kind,4,1).weight,0)
  for(const kind of ['mixed','freezingRain','drizzle','rain'])assert.equal(profile(kind,4,.888).weight,9300)
  near(profile('drizzle',.25,.375).F*.152,.09348)
  near(profile('rain',4,.444,.5).F,.5)
  near(length(.5,.125),.0819375)
  near(length(.5,1),.19)
  assert.throws(()=>profile('rain',1000.001,1),RangeError)
  assert.equal(seeds().length,4*count)
  const w=profile('rain',.025,1).weight
  assert.equal(w,232.5)
})
test('first physical face wins, thin pane crosses between endpoints, clearance is strict',()=>{
  const g=new Cover(0,0)
  g.mesh(panel(1))
  g.mesh(panel(2))
  near(g.first(p(0,3),p(0,0)).t,1/3)
  assert.equal(g.first(p(0,3),p(0,2)).t,1)
  assert.equal(g.first(p(0,2),p(0,1.1)),null)
  assert.equal(g.covered(p(0,1.65)),false)
  assert.equal(g.covered(p(0,1.649)),true)
  const wire=new Cover(0,0)
  wire.mesh(panel(2,false,.1))
  assert.equal(wire.covered(p(0,1)),false)
  assert(wire.first(p(0,3),p(0,1)))
  const glass=new Cover(0,0)
  glass.mesh(panel(2,true))
  near(glass.first(p(0,2,-.01),p(0,1,.01)).t,.5)
  assert.equal(glass.covered(p(0,1)),false)
})
test('direct crown draw, side entry, exact rim, overlap and independent coating',()=>{
  const tree={x:0,y:0,z:0,sx:1,sz:1,type:1,row:16018,h:6,turn:0}
  const a=p(0,5)
  for(const [foliage,draw,stop] of [[0,0,false],[.5,.499,true],[.5,.5,false],[1,.999,true]]){
    const g=new Cover(0,0)
    g.tree({...tree,foliage})
    assert.equal(g.blocked(a,a,0,0,draw),stop)
    assert.equal(g.blocked(p(-4,5),p(4,5),0,0,draw),stop)
    assert.equal(g.blocked(p(3,7),p(3,5),0,0,draw),false)
    assert.equal(g.blocked(p(0,7),p(0,6),0,0,draw),stop)
    g.tree({...tree,foliage,row:9})
    near(g.transmission(a),(1-foliage)**2)
  }
  near(transmission(p(.5,5),[{...tree,sx:.4108998}]),.373392)
})
function simulate(east,frames,grid){
  const seed=seeds()
  seed.set([0,2.6/23,0,.5])
  const state=lines(seed,()=>grid,{},()=>profile('rain',12,1),()=>true)
  const field=falling(seed,state.observer)
  const frame={m:Math.abs(east),east:Math.sign(east),south:0,steady:true,gain:()=>1}
  for(let i=0;i<=frames;i++)field.advance({x:0,y:0,z:0,time:i*.1/frames,frame,snow:false})
  return state.trace()
}
test('local velocities at 30 and 60 Hz, death persists past the struck face',()=>{
  for(const east of [5,25,-5,0])for(const frames of [3,6]){
    const {slot}=simulate(east,frames,new Cover(0,0))
    near(slot.tip[0],.0234*east)
    near(slot.tip[1],1.3)
    near(slot.velocity[0],.234*east)
    assert(!slot.dead)
  }
  const g=new Cover(0,0)
  g.mesh(panel(2))
  const state=simulate(5,6,g)
  assert(state.slot.dead)
  assert.equal(state.stops,1)
})

test('closing a pane intercepts the approaching life only, reopening waits for wrap',()=>{
  let g=new Cover(0,0)
  const seed=seeds(),offset=new Float64Array(2),data=new Float32Array(4)
  seed.set([0,2.6/23,0,.5])
  const state=lines(seed,()=>g,{},()=>profile('rain',12,1),()=>true)
  const advance=(time,z)=>{
    offset[1]=z
    state.observer.step({x:0,y:0,z:0,time},offset,data)
    return state.trace()
  }
  assert(!advance(0,-.01).slot.dead)
  g.mesh(panel(2,true))
  assert(advance(.01,.01).slot.dead)
  g=new Cover(0,0)
  assert(advance(.02,.03).slot.dead)
  for(let i=3;i<=82;i++)advance(i/100,.03)
  assert.deepEqual([state.trace().wraps,state.trace().stops,state.trace().slot.life,state.trace().slot.dead],[1,1,1,false])
  const held=state.trace()
  assert.deepEqual(advance(.82,.03),held)
})
test('room volume respects aperture, level and adjacent outdoor air',()=>{
  const g=new Cover(0,0)
  const room={outer:[[-2,-2],[2,-2],[2,2],[-2,2]],world:(x,z)=>[x,z],toRoom:p=>p,
    y:4,h:3,inside:(x,z)=>x<1&&Math.abs(z)<2}
  g.load(new Set(),null,[],[room])
  for(const [pos,blocked] of [[p(0,5),true],[p(1,5),false],[p(0,7),false],[p(0,3.5),false]])
    assert.equal(g.blocked(pos,pos,0,0),blocked)
})
