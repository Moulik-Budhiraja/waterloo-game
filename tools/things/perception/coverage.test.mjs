import test from 'node:test'
import assert from 'node:assert/strict'
import {Perception} from '../../../src/things/perception/index.ts'
import {population} from '../../../src/things/perception/population.ts'
import {createResidents} from '../../../src/things/resident-model/index.ts'
import {worlds} from '../../../src/things/resident-model/bodies.ts'
import {links} from '../../../src/things/game-clock/live.ts'
import {cabins} from '../../../src/things/perception/cabins.ts'
import {interiors} from '../../../src/things/perception/rooms.ts'
import {liveScene} from '../../../src/things/perception/scene.ts'
const origin={x:0,y:1.58,z:0},world='waterloo'
const event={world,revision:0,time:0,serial:1,owner:'test',points:[{...origin,role:'movement'}],sound:{...origin,kind:'shout'}}
const scene={hits:()=>[],light:()=>1}
test('all channels use the same grid and deduplicate observers on cell boundaries',async()=>{
 const s=new Perception(),got=[]
 s.registerScene(()=>scene)
 const rows=new Map()
 for(const x of [-16,-.001,0,15.999,16,1000]){
  const id=String(x)
  rows.set(id,{x,y:0,z:0,yaw:Math.sign(x)*Math.PI/2,world})
  s.listen(id,undefined,n=>got.push([id,n]))
 }
 s.setPopulation(()=>({rows:new Map(rows),numbers:new Map()}))
 const off=s.track('0',()=>undefined)
 s.emit(event)
 assert.equal(got.length,4)
 assert.equal(s.tests,4)
 off()
 const prepared=s.prepare(event)
 const delayed=s.delayed({...event,serial:2},Promise.resolve({revision:0,scene}))
 rows.clear()
 assert.ok(prepared.commit())
 assert.equal((await delayed).status,'committed')
 assert.equal(got.length,14)
 assert.ok(got.every(([,n])=>n.visible&&n.heard))
 s.stop()
 assert.equal(s.hasPopulation,false)
})
test('streamed seats appear and retire, absent walkers and unknown positions are excluded',()=>{
 const r=createResidents(0),c={seats:{cells:new Map()},walks:{paths:[]},riders:[],selected:[],encounters:{active:new Map()}}
 const ctx={city:{},people:c,plan:{floor:()=>0}}
 const read=population(ctx,r,new Map())
 const id=r.role('seat',1),other=r.role('walk',2)
 r.alias(1,id);r.alias(2,other)
 assert.equal(read(0).rows.size,0)
 const seat={id:1,x:0,y:0,z:1,a:0,action:'seated'}
 c.seats.cells.set(1,[seat]);c.seats.cells.set(2,[seat])
 c.walks.paths.push({tag:2,absent:true})
 assert.deepEqual([...read(0).rows.keys()],[id])
 c.seats.cells.clear()
 assert.equal(read(0).rows.size,0)
})
test('an evicted floor still blocks a ray except at a stair opening',()=>{
 const room={origin:[0,0],yaw:0,outer:[[-3,-3],[3,-3],[3,3],[-3,3]],holes:[],floorVoids:[[[1,1],[2,1],[2,2],[1,2]]],
  level:1,l:{b:{id:123}},y:3,h:3,patrons:[],sight:{},barriers:{}}
 const ctx={rooms:{live:new Map([[1,room]])},ground:{at:()=>0},physics:{sight:room.sight,furniture:room.barriers}}
 const cache=interiors(ctx)
 cache.refresh();ctx.rooms.live.clear();cache.refresh()
 const s=liveScene(ctx,{altitude:45},undefined,cache.floors)
 const layers=x=>s.hits({x,y:2,z:x},{x,y:4,z:x})
 assert.equal(layers(0)[0].kind,'floor')
 assert.deepEqual(layers(1.5),[])
})
test('car belt and rail glazing distinguish panels, windows and open doors',()=>{
 const ctx={city:{},people:{},ground:{at:()=>0}}
 const cars=[{x:0,z:0,a:0,body:0,id:1}]
 worlds.set(ctx.people,{traffic:{cars}})
 const ray=(x,y,z,X,Z)=>{
  const layers=[]
  cabins(ctx,{x,y,z},{x:X,y,z:Z},layers)
  return layers.map(l=>l.kind)
 }
 assert.deepEqual(ray(0,1.2,0,3,0),['clear'])
 assert.deepEqual(ray(0,.7,0,3,0),['panel'])
 cars.length=0
 const train={dir:1,poses:[{x:0,y:0,z:0,a:0,grade:0}],state:{open:0}}
 links.set(ctx.city,{transit:{trains:[train]}})
 assert.deepEqual(ray(-1.044,1.5,0,-1.044,-3),['tinted'])
 train.state.open=1
 assert.deepEqual(ray(-1.044,1.5,0,-1.044,-3),[])
 assert.deepEqual(ray(-1.044,1.5,0,-1.044,3),['tinted'])
})
test('the ground outside does not block a ray inside one room, and still does through its wall',()=>{
 // A gym three metres down: the land around it is higher than the players' heads.
 const room={origin:[0,0],yaw:0,outer:[[-15,-9],[15,-9],[15,9],[-15,9]],holes:[],floorVoids:[],bounds:[-15,-9,15,9],
  level:0,l:{b:{id:124}},y:0,h:4.75,patrons:[],sight:{},barriers:{},toRoom:p=>p}
 const ctx={rooms:{active:room,live:new Map([[1,room]])},ground:{at:()=>3},physics:{sight:room.sight,furniture:room.barriers}}
 const see=(s,a,b)=>s.hits({x:a,y:1.6,z:0},{x:b,y:1.2,z:0}).map(h=>h.kind)
 const cache=interiors(ctx);cache.refresh()
 for(const s of [liveScene(ctx,{altitude:45}),liveScene(ctx,{altitude:45},undefined,cache.floors)]){
  assert.deepEqual(see(s,-7,8),[])
  assert.deepEqual(see(s,-7,20),['terrain'])
  assert.deepEqual(see(s,20,40),['terrain'])
 }
 // Also after the player has left the room.
 ctx.rooms.active=undefined
 assert.deepEqual(see(liveScene(ctx,{altitude:45},undefined,cache.floors),-7,8),[])
})
