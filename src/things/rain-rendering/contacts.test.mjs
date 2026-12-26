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
