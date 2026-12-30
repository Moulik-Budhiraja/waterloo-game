import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Bounds} from '../src/physics.ts'
import {random} from '../src/geo.ts'
import {widths,lengths} from '../src/road-contact.ts'
import {worlds} from '../src/things/resident-model/bodies.ts'
import {links} from '../src/things/game-clock/live.ts'
import {Optics} from '../src/things/night-light-rendering/occlusion.ts'
import {cabins} from '../src/things/perception/cabins.ts'
import {crossedBarriers,crosses,liveScene,personBlocks,rayLayers} from '../src/things/perception/scene.ts'

const point=(x,z,y=1.2)=>({x,y,z})
const layer=(id,kind)=>({id,kind})
const context=()=>({city:{},people:{},rooms:{},physics:{},ground:{at:()=>0}})

test('finite wall faces and round ends include tangencies and exclude the ray endpoints',()=>{
 const w={a:[0,0],b:[3,0],base:1,top:2,r:.25}
 assert(crosses(point(1,-1),point(1,1),w))
 assert(crosses(point(-.25,-1),point(-.25,1),w))
 assert(crosses(point(3.25,-1),point(3.25,1),w))
 assert(!crosses(point(3.251,-1),point(3.251,1),w))
 assert(!crosses(point(1,-1),point(1,-.25),w))
 assert(!crosses(point(1,.25),point(1,1),w))
 assert(crosses(point(1,0,0),point(1,0,3),w))
 assert(!crosses(point(1,0,2),point(1,0,3),w))
 assert(crosses(point(1,0,1),point(1,0,1),w))
 assert(!crosses(point(1,0,.999),point(1,0,.999),w))
})

test('projected wall bounds keep every crossing in cell order for sun, lamp and level rays',()=>{
 const rand=random(19246),walls=new Bounds(),jitter=n=>(2*rand()-1)*n
 for(let i=0;i<260;i++){
  const x=jitter(42),z=jitter(42),base=jitter(4),r=rand()*.4
  const end=i%3?[x+jitter(18),z+jitter(18)]:[x,z]
  const wall=walls.line([x,z],end,r,base,base+rand()*8)
  if(i%9===0)wall.railCabin=true
  if(i%11===0)wall.traffic=true
 }
 const {grid}=walls
 for(let i=0;i<600;i++){
  const a=point(jitter(26),jitter(26),jitter(3))
  const b=i%3?point(a.x+jitter(30),a.z+jitter(30),i%3===1?a.y:jitter(7)):
   point(a.x-26.884,a.z+22.925,a.y+18.753)
  const skip=!!(i%2),reach=Math.max(Math.abs(a.x-b.x),Math.abs(a.z-b.z))/2
  const expected=new Set()
  for(const wall of grid.around((a.x+b.x)/2,(a.z+b.z)/2,reach)){
   if(skip&&(wall.railCabin||wall.traffic&&wall.camera))continue
   if(crosses(a,b,wall))expected.add(wall)
  }
  const got=[...crossedBarriers(grid,a,b,skip)??[]]
  assert.equal(got.length,expected.size)
  let k=0
  for(const wall of expected)assert.equal(got[k++],wall)
 }
})

test('the wall filter preserves tangencies, vertical and tiny rays and live custom queries',()=>{
 const walls=new Bounds(),{grid}=walls
 const edge=walls.circle(20,.1+1e-14,.1,0,2)
 const face=walls.line([9,-3],[9,3],.25,1,2)
 const tiny=walls.line([0,0],[Number.MIN_VALUE,0],.001,0,2)
 const post=walls.circle(0,0,.125,0,2)
 let active=[face,edge,face,tiny,post]
 grid.around=()=>active
 function check(a,b){
  const expected=new Set(active.filter(w=>crosses(a,b,w)))
  assert.deepEqual([...crossedBarriers(grid,a,b)??[]],[...expected])
 }
 check(point(0,0),point(40,0))
 check(point(0,0,1),point(40,0,5))
 check(point(40,0,5),point(0,0,1))
 check(point(9.25,0,0),point(9.25,0,3))
 check(point(.125,0),point(.125,0))
 check(point(.125,0),point(.125,1e-120))
 check(point(.2,.25),point(.4,.25))
 active=[edge,face]
 edge.top=1
 check(point(0,0),point(40,0))
})

test('the player and bystanders block like standing cylinders except at the receiver',()=>{
 const rng=random(49)
 const position=()=>point(10*rng()-5,10*rng()-5,4*rng()-1)
 for(let i=0;i<6000;i++){
  const a=position(),b=position(),p=position()
  if(i%4===0){p.x=(a.x+b.x)/2;p.z=(a.z+b.z)/2}
  if(i%7===0)p.x=b.x
  if(i%11===0)p.z=b.z
  const at=[p.x,p.z]
  const expected=Math.hypot(p.x-b.x,p.z-b.z)>=.22&&crosses(a,b,{a:at,b:at,r:.21,base:p.y,top:p.y+1.72})
  assert.equal(personBlocks(a,b,p),expected)
 }
 const a=point(-1,0),b=point(0,0)
 assert(!personBlocks(a,b,point(-.219,0,0)))
 assert(personBlocks(a,b,point(-.22,0,0)))
 assert(!personBlocks(a,b,point(-.5,0,1.201)))
})

test('a ray preserves cell order, every face of a shared partition and the lifetime of IDs',()=>{
 const ctx=context(),{physics}=ctx
 for(const key of ['walls','closure','vehicles','outdoor'])physics[key]=new Bounds()
 const wall=physics.walls.line([0,-15],[0,15],.1,0,3)
 physics.walls.box(5,0,2,2,0,0,3)
 physics.closure.circle(2,0,.1,0,3)
 const car=physics.vehicles.circle(-2,0,.4,0,2)
 car.traffic=true
 physics.vehicles.circle(1,0,.25,0,2).railCabin=true
 physics.outdoor.circle(11,0,.2,0,2)
 const scene=liveScene(ctx,{},cabins)
 const a=point(-17,0),b=point(17,0)
 const layers=[layer('walls/1','wall'),layer('walls/2','wall'),layer('walls/2','wall'),
  layer('closure/3','door'),layer('outdoor/4','post')]
 assert.deepEqual(scene.hits(a,b),layers)
 assert.deepEqual(scene.hits(b,a),layers)
 wall.top=.5
 car.camera=false
 assert.deepEqual(scene.hits(a,b),[...layers.slice(1,-1),layer('vehicles/5','panel'),layers.at(-1)])
 physics.walls.grid.cells.clear()
 physics.walls.circle(0,0,.1,0,2)
 assert.equal(scene.hits(a,b)[0].id,'walls/6')
})

test('terrain follows x, z and diagonal crossings, including the final midpoint',()=>{
 const ctx=context(),samples=[]
 ctx.ground.at=(x,z)=>{samples.push([x,z]);return 0}
 const scene=liveScene(ctx,{})
 assert.deepEqual(scene.hits(point(0,0),point(4,4)),[])
 assert.deepEqual(samples,[[2,2],[2,2],[1,1],[2,2],[3,3],[2,2]])
 ctx.ground.at=(x,z)=>x===3&&z===3?1.2:0
 assert.deepEqual(scene.hits(point(4,4),point(0,0)),[layer('ground','terrain')])
})

test('optical walls keep window edges, skip the starting surface and count a header once',()=>{
 const optics=new Optics(),walls=new Bounds(),headers=new Bounds(),owner={b:{id:7}}
 walls.line([-20,0],[20,0],.08,0,3,true,owner)
 walls.line([-20,-12],[20,-12],.08,0,3)
 headers.line([-20,5],[20,5],.08,1,3)
 optics.reset(new Map([[7,[{a:[-1,0],b:[1,0],base:1,top:2}]]]),[])
 const trace=(x,y)=>{
  const layers=[layer('body','person')]
  optics.trace(point(x,-12,y),point(x,12,y),{walls,headers},layers)
  return layers
 }
 const clear=[layer('body','person'),layer('envelope/1','clear'),layer('envelope/2','wall')]
 assert.deepEqual(trace(1,2),clear)
 assert.deepEqual(trace(-1,1),clear)
 assert.deepEqual(trace(1.001,1),[clear[0],layer('envelope/1','wall'),clear[2]])
 optics.reset(new Map(),[])
 assert.deepEqual(trace(0,1),[clear[0],layer('envelope/1','wall'),clear[2]])
})

test('a custom grid query controls wall selection and order on every call',()=>{
 const ctx=context(),walls=new Bounds()
 const a=walls.circle(0,0,.1,0,3),b=walls.circle(2,0,.1,0,3)
 let active=[b,a,b]
 walls.grid.around=()=>active
 ctx.physics.walls=walls
 const scene=liveScene(ctx,{})
 const trace=()=>scene.hits(point(-2,0),point(3,0))
 assert.deepEqual(trace(),[layer('walls/1','wall'),layer('walls/2','wall')])
 active=[a]
 assert.deepEqual(trace(),[layer('walls/2','wall')])
})

test('a single light probe owns its results and reads the current room and barriers',()=>{
 const ctx=context(),walls=ctx.physics.walls=new Bounds(),a=point(-1,0),b=point(1,0)
 ctx.ground.at=()=>3
 ctx.rooms.active={y:0,h:4,holes:[],floorVoids:[],toRoom:p=>p,outer:[[-2,-2],[2,-2],[2,2],[-2,2]]}
 walls.circle(0,0,.1,0,3)
 const first=rayLayers(ctx,a,b,cabins)
 assert.deepEqual(first,[layer('walls/1','wall')])
 first.push(layer('body','person'))
 ctx.rooms.active=undefined
 walls.grid.cells.clear()
 walls.circle(.5,0,.1,0,3)
 const next=rayLayers(ctx,a,b,cabins)
 assert.deepEqual(next,[layer('walls/1','wall'),layer('ground','terrain')])
 assert.deepEqual(next,liveScene(ctx,{},cabins).hits(a,b))
 assert.equal(first.at(-1).id,'body')
})

test('a floor can hide terrain without masking interior walls, slab gaps or changes to live rooms',()=>{
 const ctx=context(),floors=new Map()
 ctx.ground.at=()=>5
 const scene=liveScene(ctx,{},cabins,floors)
 const a=point(-2,0),b=point(2,0)
 assert.deepEqual(scene.hits(a,b),[layer('ground','terrain')])
 const sight=new Bounds(),barriers=new Bounds()
 barriers.line([0,-3],[0,3],.1,0,3)
 floors.set('inside',{sight,barriers,rect:[-3,-3,3,3],toRoom:p=>p,y:0,h:3,
  contains:(x,z)=>Math.abs(x)<=3&&Math.abs(z)<=3,floorVoids:[[[-1,-1],[1,-1],[1,1],[-1,1]]]})
 assert.deepEqual(scene.hits(a,b),[layer('interior/1','wall')])
 ctx.physics.furniture=barriers
 assert.deepEqual(scene.hits(a,b),[layer('interior/1','wall')])
 barriers.grid.cells.clear()
 ctx.ground.at=()=>-5
 assert.deepEqual(scene.hits(point(0,0,-1),point(0,0,4)),[])
 assert.deepEqual(scene.hits(point(2,0,-1),point(2,0,4)),[layer('slab/0','floor'),layer('slab/3','floor')])
 floors.clear()
 assert.deepEqual(scene.hits(point(2,0,-1),point(2,0,4)),[])
})

test('cabin glass, coincident corner faces and changing ION doors use the current pose on every query',()=>{
 const ctx=context(),d={id:47,x:0,z:0,a:0,body:0}
 worlds.set(ctx.people,{traffic:{cars:[d]}})
 const scene=liveScene(ctx,{},cabins)
 const side=y=>scene.hits(point(-2,0,y),point(2,0,y))
 const pair=kind=>[layer('car/47/true/-1',kind),layer('car/47/true/1',kind)]
 assert.deepEqual(side(.944),pair('panel'))
 assert.deepEqual(side(.94401),pair('clear'))
 const x=widths[0]*2,z=lengths[0]*2
 assert.deepEqual(scene.hits(point(-x,-z),point(x,z)).map(h=>h.id),
  ['car/47/true/-1','car/47/false/-1','car/47/true/1','car/47/false/1'])
 d.x=200
 assert.deepEqual(side(1.2),[])
 const train={dir:1,state:{open:0},run:{active:true},poses:[
  {x:-100,y:0,z:0,a:0,grade:0},{x:0,y:0,z:0,a:0,grade:0}]}
 links.set(ctx.city,{transit:{trains:[train]}})
 const beam=()=>scene.hits(point(0,-2),point(0,2))
 const front=layer('rail/1/1/false/-1','tinted'),back=layer('rail/1/1/false/1','tinted')
 assert.deepEqual(beam(),[front,back])
 train.state.open=1
 assert.deepEqual(beam(),[back])
 train.run.active=false
 assert.deepEqual(beam(),[])
})
