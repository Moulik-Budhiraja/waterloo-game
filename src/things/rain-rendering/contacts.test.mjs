import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3,Mesh,PlaneGeometry} from 'three'
import {kinds} from '../ground-material-behaviour/kinds.ts'
import {Queue,shape,bead,splashes,nearby,registry} from './contacts.ts'
import {fill,pool} from './fixtures.ts'
import {Cover} from './cover.ts'
import {receivers} from './receivers.ts'
import {lines} from './lines.ts'
import {seeds,profile} from './profile.ts'
const near=(a,b)=>assert(Math.abs(a-b)<1e-5,a+' != '+b)
const point=(x,y,z)=>new Vector3(x,y,z)
const hit={id:'1/primary/0/0',receiver:'road',point:point(0,0,0),normal:point(0,1,0),birth:1,w:.5,slot:0,kind:'hard',strength:.615}

test('material, slope, snow and wetness-only gates',()=>{
  assert.deepEqual(kinds.filter(k=>splashes(k,1,0)),['asphalt','concrete','pavers','wood','steel','ice','tile'])
  assert.equal(kinds.length,18)
  for(const y of [.49999,.5,1])assert.equal(splashes('concrete',y,0),y>=.5)
  assert(!splashes('concrete',1,.00001))
  assert(!splashes('other',1,0))
  for(const extras of [{ice:1},{wetness:1}])assert(splashes('concrete',1,0,extras))
})

test('three arcs around the actual normal, no second bounce, lifetime and immutable frame',()=>{
  for(const normal of [hit.normal,point(Math.sqrt(.75),.5,0)]){
    const h={...hit,normal}
    const sum=point(0,0,0)
    for(let i=0;i<3;i++){
      const p=bead(h,i,.1)
      near(p.dot(normal),.04905)
      const tangent=p.addScaledVector(normal,-.04905)
      near(tangent.length(),.045)
      sum.add(tangent)
    }
    near(sum.length(),0)
  }
  const q=new Queue()
  q.advance(1.1,[hit])
  const f=q.frame(1.1)
  assert(Object.isFrozen(f)&&Object.isFrozen(f[0].point))
  near(f[0].strength,.615)
  assert.deepEqual(q.frame(1.09),[])
  q.advance(1.2,[])
  assert.equal(q.active.length,0)
})

test('time then slot ordering and equal-time expiry at capacity',()=>{
  for(const [liquid,triangles,beads] of [[0,12288,6144],[2049,4096,0],[1024,8192,3072]]){
    assert.deepEqual(fill(2049,liquid),{triangles,beads,rings:Math.min(2048,liquid),overflow:1,
      retained:2048,last:2047,at120:Math.min(2048,liquid),at130:0})
  }
  const q=new Queue()
  q.advance(1.2,[...Array(2048).fill(hit),{...hit,birth:1.2}])
  assert.equal(q.overflow,0)
  assert.equal(q.active.length,1)
  assert.throws(()=>fill(NaN,0),RangeError)
})

test('ring contrast, circle rim and dry holes',()=>{
  const {alpha,radius}=shape('liquid',.15)
  near(radius,.096);near(alpha,.5)
  near(shape('liquid',0).radius,.012)
  near(shape('liquid',.3).alpha,0)
  assert(.45+radius>.5&&.45-radius<.5)
  assert(shape('liquid',.2).radius-.012>.1)
  assert.deepEqual(nearby([[0,0,0,2],[2,1,4,1]],point(.1,0,1)),[[0,0,0,2]])
  assert.throws(()=>pool(0,0,0,-1,'liquid',0),RangeError)
})

function rig(){
  const g=new Cover(0,0),water=registry(),tiles=new Map([['0_0',{}]])
  const index={tiles,revision:1,supportsAt:()=>[{level:'ground',part:'paving',code:4,y:0,revision:1,x:0,z:0}]}
  const land=receivers({plan:{floor:()=>0,data:{areas:[],streets:[]}}},index,
    {sample:()=>({snowDepthM:0,exposure:'open'})},water)
  const panel=new Mesh(new PlaneGeometry(4,4))
  panel.rotation.x=-Math.PI/2
  panel.updateMatrixWorld()
  g.mesh(panel)
  return {g,land,water,tiles}
}

test('continuous contact at a shared edge, never revive stale page or pool',()=>{
  const {g,land,water,tiles}=rig()
  const a=point(0,1,0),b=point(0,-1,0)
  const hard=land(g,a,b)
  assert.equal(hard.kind,'hard')
  const release=water.register('puddles-and-pooling',pool(0,0,.008,.5,'liquid',1))
  assert.throws(()=>water.register('puddles-and-pooling',()=>null),RangeError)
  const ring=land(g,a,b)
  near(ring.point.y,.008);assert.equal(ring.kind,'liquid')
  release();release()
  water.register('puddles-and-pooling',pool(0,0,.008,.5,'solid',2))
  assert(!ring.valid())
  assert.equal(land(g,a,b).kind,'hard')
  tiles.clear()
  assert(!hard.valid());assert.equal(land(g,a,b),null)
  tiles.set('0_0',{})
  assert(!hard.valid());assert(land(g,a,b).valid())
})

test('actual transport ages the unused step, retains paused accent and absorbs once',()=>{
  const {g,land}=rig(),seed=seeds(),queue=new Queue()
  seed.set([0,1.3/23,0,.5])
  const state=lines(seed,()=>g,{},()=>profile('rain',4,1),()=>true,{queue,land,id:'1/primary'})
  const advance=time=>state.observer.step({time,x:0,y:0,z:0},new Float64Array(2),new Float32Array(4))
  advance(0);advance(.11);advance(.2)
  assert.equal(state.trace().stops,1)
  assert.equal(queue.active.length,1)
  const frame=queue.frame(.2)
  near(frame[0].birth,.1);near(frame[0].height,.04905)
  advance(.2)
  assert.deepEqual(queue.frame(.2),frame)
  advance(.31)
  assert.equal(queue.active.length,0)
})

test('physical surface under a two-millimetre drawn topping admits all three beads',()=>{
  const {g,water,tiles}=rig()
  const panel=new Mesh(new PlaneGeometry(4,4))
  panel.rotation.x=-Math.PI/2
  panel.position.y=.002
  panel.updateMatrixWorld()
  g.mesh(panel)
  const index={tiles,revision:1,supportsAt:()=>[{level:'ground',part:'paving',code:4,y:-.107,revision:1,x:0,z:0}]}
  const land=receivers({plan:{floor:()=>0,data:{areas:[],streets:[]}}},index,
    {sample:()=>({snowDepthM:0,exposure:'open'})},water)
  const seed=seeds(),queue=new Queue()
  seed.set([0,1.3/23,0,.5])
  const state=lines(seed,()=>g,{},()=>profile('rain',4,1),()=>true,{queue,land,id:'1/primary'})
  for(let i=0;i<=12;i++)state.observer.step({time:i/60,x:0,y:0,z:0},new Float64Array(2),new Float32Array(4))
  assert.equal(queue.active.length,1)
  near(queue.active[0].birth,.1)
  near(queue.active[0].point.y,0)
  assert.equal(queue.active[0].blocked??0,0)
})

test('water readers keep their original segment, then retire on drying or revision change',()=>{
  const {g,land,water}=rig()
  const a=point(0,1,0),b=point(0,-1,0)
  let revision=1
  water.register('puddles-and-pooling',(a,b)=>pool(0,0,.008,.5,'liquid',revision)(a,b))
  const ring=land(g,a,b)
  a.x=b.x=10
  assert(ring.valid())
  revision++
  assert(!ring.valid())
})

test('held and cancelled views retain age, a committed seek discards the queue',()=>{
  const queue=new Queue()
  const eye=point(1,2,3)
  queue.begin(eye,1,1000)
  queue.advance(1,[hit])
  queue.begin(eye,1.1,1100)
  queue.advance(1.1,[])
  const prior=queue.frame(1.1)
  const preview=new Queue()
  preview.begin(point(400,5,10),1.1,18000)
  assert.deepEqual(queue.frame(1.1),prior)
  queue.begin(eye,1.1,18000)
  assert.equal(queue.active.length,0)
})

test('full queues free slots at each lifetime boundary even inside one update',()=>{
  for(const separate of [true,false]){
    const q=new Queue(),hard=.2-1e-8,liquid=.3-1e-8
    const initial=Array.from({length:2048},(_,slot)=>({...hit,birth:0,slot,kind:slot?'liquid':'hard'}))
    if(separate)q.advance(0,initial)
    const batch=[{...hit,birth:liquid,slot:2052},{...hit,birth:hard,slot:2051},
      {...hit,birth:hard,slot:2050},{...hit,birth:hard-1e-9,slot:2049}]
    q.advance(liquid,separate?batch:[...batch,...initial])
    assert.equal(q.overflow,2)
    assert.deepEqual(q.active.map(c=>c.slot),[2050,2052])
  }
})

test('each bead follows its own swept arc and retires after its first obstacle',()=>{
  const q=new Queue(),c={...hit,birth:0,normal:point(.2,.86,-.4).normalize()},segments=[]
  const grid={first(a,b){segments.push([a,b]);return segments.length===2}}
  q.advance(.06,[c],grid)
  q.advance(.13,[],grid)
  assert.equal(c.blocked,2)
  const launch=i=>bead(c,i,0).addScaledVector(c.normal,.0021)
  assert.deepEqual(segments,[
    ...[0,1,2].map(i=>[launch(i),bead(c,i,.06)]),
    ...[0,2].map(i=>[bead(c,i,.06),bead(c,i,.13)])
  ])
})

test('open air clears all ceilings in the column and respects live overrides',()=>{
  const {g,land}=rig(),a=point(.2,3,.1),b=point(.3,2,.1),gap=.000005
  const lower={outer:[[-2,-2],[2,-2],[2,2],[-2,2]],world:(x,z)=>[x,z],toRoom:p=>p,y:0,h:.5,inside:()=>true}
  const upper={...lower,y:1}
  g.load(new Set(),null,[],[lower,upper])
  assert.equal(land.clear(g,a,b,gap),true)
  upper.h=1
  assert.equal(land.clear(g,a,b,gap),true)
  upper.h+=.001
  assert.equal(land.clear(g,a,b,gap),false)
  assert.equal(g.blocked(a,b,0,0),true)
  upper.h=.5
  assert.equal(land.clear(g,a,point(.3,1.5+gap,.1),gap),false)
  for(const name of ['above','blocked']){
    const original=Cover.prototype[name]
    try{
      Cover.prototype[name]=()=>false
      assert.equal(land.clear(g,a,b,gap),false)
    }finally{Cover.prototype[name]=original}
  }
  assert.equal(land.clear(g,a,b,gap),true)
})

test('open air still checks newly registered water readers and moving room bounds',()=>{
  const {g,water,land}=rig(),seed=seeds(),queue=new Queue()
  const room={outer:[[-2,-2],[2,-2],[2,2],[-2,2]],world:(x,z)=>[x,z],toRoom:p=>p,
    y:0,h:.5,inside:()=>true}
  seed.set([0,1.3/23,0,.5])
  const state=lines(seed,()=>g,{},()=>profile('rain',4,1),()=>true,{queue,land,id:'1/primary'})
  const step=time=>state.observer.step({time,x:0,y:0,z:0},new Float64Array(2),new Float32Array(4))
  step(0)
  let calls=0
  const remove=water.register('pool',(a,b)=>{
    assert(Object.isFrozen(a)&&Object.isFrozen(b))
    calls++
    return null
  })
  step(.01)
  assert.equal(calls,1)
  assert(!state.trace().slot.dead)
  remove()
  g.load(new Set(),null,[],[room])
  room.y=.7
  step(.02)
  assert(state.trace().slot.dead)
  assert.equal(calls,1)
})

test('a drop just above the surface uses the same endpoint tolerance for cover and landing',()=>{
  for(const gap of [.000002,.000008]){
    const {g,land}=rig(),seed=seeds(),queue=new Queue()
    seed.set([0,(1.3+gap)/23,0,.5])
    const state=lines(seed,()=>g,{},()=>profile('rain',4,1),()=>true,{queue,land,id:'1/primary'})
    for(const time of [0,.1])state.observer.step({time,x:0,y:0,z:0},new Float64Array(2),new Float32Array(4))
    assert(state.trace().slot.tip[1]>0)
    assert.equal(state.trace().slot.dead,gap<.000005)
    assert.equal(queue.active.length,Number(gap<.000005))
  }
})

test('a revision read can place a nearer receiver after the rain cover check',()=>{
  const {g,water,tiles}=rig(),seed=seeds(),queue=new Queue()
  const ledge=new Mesh(new PlaneGeometry(4,4))
  ledge.rotation.x=-Math.PI/2
  ledge.position.y=.5
  ledge.updateMatrixWorld()
  let placed=false
  const index={tiles,get revision(){
    if(!placed){g.mesh(ledge);placed=true}
    return 1
  },supportsAt:()=>[{level:'ground',part:'paving',code:4,y:.5,revision:1,x:0,z:0}]}
  const land=receivers({plan:{floor:()=>.5,data:{areas:[],streets:[]}}},index,
    {sample:()=>({snowDepthM:0,exposure:'open'})},water)
  seed.set([0,1.3/23,0,.5])
  const state=lines(seed,()=>g,{},()=>profile('rain',4,1),()=>true,{queue,land,id:'1/primary'})
  for(const time of [0,.11])state.observer.step({time,x:0,y:0,z:0},new Float64Array(2),new Float32Array(4))
  assert.equal(queue.active.length,1)
  near(queue.active[0].point.y,.5)
})

test('custom cover and landing callbacks keep their arguments, receiver and order',()=>{
  for(const override of [null,'instance','prototype','blocked']){
    const {g}=rig(),seed=seeds(),calls=[]
    const target=override==='instance'?g:Cover.prototype
    const method=override==='blocked'?'blocked':'first',original=target[method]
    const contact={id:'flight',queue:new Queue(),land(...args){
      assert.equal(this,contact)
      calls.push(['land',args.length])
      return null
    }}
    contact.land.clear=function(...args){
      assert.equal(this,contact.land)
      calls.push(['clear',args.length])
      return false
    }
    seed.set([0,1.3/23,0,.5])
    const state=lines(seed,()=>g,{},()=>profile('rain',4,1),()=>true,contact)
    const step=time=>state.observer.step({time,x:0,y:0,z:0},new Float64Array(2),new Float32Array(4))
    step(0)
    if(override)target[method]=function(...args){
      assert.equal(this,g)
      calls.push([method,args.length])
      return original.apply(this,args)
    }
    try{step(.11)}finally{if(override)target[method]=original}
    const expected=override?[[method,method==='first'?2:4]]:[]
    assert.deepEqual(calls,[['clear',4],...expected,['land',3]])
  }
})

test('an open column stops taking the shortcut as soon as a reader replaces its test',()=>{
  const {g,water,land}=rig(),seed=seeds(),queue=new Queue()
  for(let k=0;k<seed.length;k+=4)seed.set([0,3/23,0,.5],k)
  let reads=0,probes=0
  water.register('pool',()=>{
    reads++
    land.clear=function(grid,a,b,gap){
      if(!probes){
        assert.equal(this,land)
        assert.equal(grid,g)
        assert.equal(arguments.length,4)
        near(a.y,3);near(b.y,2.87);near(gap,.000005)
      }
      probes++
      return true
    }
    return null
  })
  const state=lines(seed,()=>g,{},()=>profile('rain',4,1),()=>false,{queue,land,id:'flight'})
  const offset=new Float64Array(seed.length/2),data=new Float32Array(seed.length)
  for(const time of [0,.01])state.observer.step({time,x:0,y:0,z:0},offset,data)
  assert.equal(reads,1)
  assert.equal(probes,seed.length/4-1)
  assert.equal(state.trace().masked,0)
})

test('a spent drop follows its seed and velocity until it wraps into a new life',()=>{
  const {g,land}=rig(),seed=seeds()
  seed.set([0,1.3/23,0,.5])
  const state=lines(seed,()=>g,{},()=>profile('rain',4,1),()=>true,{queue:new Queue(),land,id:'flight'})
  const step=(time,x,u,v)=>{
    state.observer.step({time,x:0,y:0,z:0},new Float64Array([x,0]),new Float32Array([0,0,u,v]))
    return state.trace().slot
  }
  step(0,0,0,0)
  assert.equal(step(.11,0,0,0).dead,true)
  const spent=step(.60,.75,2,3)
  assert.equal(spent.dead,true)
  near(spent.tip[0],.75);near(spent.tip[1],-6.5)
  assert.deepEqual(spent.velocity,[2,-13,3])
  const active=step(.73,1,1,0)
  assert.equal(active.life,1)
  assert.equal(active.dead,false)
  near(active.tip[1],14.81)
  assert.deepEqual(active.velocity,[1,-13,0])
})
