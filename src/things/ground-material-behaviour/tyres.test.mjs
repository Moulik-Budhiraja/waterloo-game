import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4} from 'three'
import {Driving} from '../../driving.ts'
import {Grid} from '../../geo.ts'
import {Walker,Bounds} from '../../physics.ts'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {liveWorld} from '../physics-and-ragdoll/world.ts'
import {combine,dry} from './feel.ts'
import {kinds} from './kinds.ts'
import {createTyres} from './tyres.ts'
import {createBodies,groundMaterial} from './bodies.ts'
import {createSkid} from './skid.ts'
import {slide} from './roller.ts'

const near=(a,b,t,note='')=>assert(Math.abs(a-b)<=t,note+' '+a+' is not '+b)
const feel=(kind,on={})=>({kind,source:'forced',part:'floor',revision:1,ready:true,...combine(kind,{...dry,...on})})
// A sedan on endless level ground. `at` names what lies under a point.
function road(at,{link=true,materials=true}={}){
  const plan={floor:()=>0,blocks:new Grid(),terrain:{at:()=>0},data:{drives:[]}}
  const physics={plan,outdoor:new Bounds(),vehicles:new Bounds(),blocked:()=>false,wet:()=>false,height:()=>0}
  const drive=new Driving(new Grid(52),physics),cam={yaw:0,distance:5,place(){}},p=new Walker()
  const ctx={plan,physics,ground:{},rooms:{live:new Map()},sound:{},player:p,checkpoint(){},
    city:{drive,cam,motors:{update(){}}}}
  const s=physics.bodies=new PhysicsService(liveWorld(ctx,(name,m)=>assert(s.material(name,m).ok,name)))
  const cars=s.connectCars(ctx),errors=[],log={reads:0,errors}
  cars.fixture()
  const tyres=createTyres({at:c=>{log.reads++;return at(c)},report:(m,e)=>errors.push([m,e])}),bodies=createBodies(at)
  // Hard braking puts the nose of today's car on the road, so what the ground
  // does to bodies is kept apart from what it does to tyres.
  if(link)physics.ground={get version(){return bodies.version},
    material:materials?bodies.material:()=>({name:'ground-plain',friction:.6,restitution:.2}),
    treads:tyres.treads,rolled:tyres.rolled,settle:tyres.settle,publish:tyres.publish}
  const c={x:0,y:0,z:0,a:0,body:0,coat:123,matrix:new Matrix4(),
    parking:{key:'0/0/0',half:.907,len:2.368,top:1.493,walls:[]}}
  drive.map.add(c,c.x,c.z);p.teleport(-1.52,0,0,0)
  assert(drive.enter(c,p,cam))
  const run=(steps,{forward=0,right=0,jump=false}={},each)=>{
    for(let i=0;i<steps;i++){
      physics.vehicles.grid.cells.clear()
      drive.step(1/120,p,{forward,right,jump},cam,[])
      cars.prepare(1/120);s.advance(1/120);cars.finish(1/120)
      each?.(i)
    }
  }
  const h=cars.handle(c)
  const speed=v=>{const o=s.read(h);s.impulseAt(h,o.position,[0,0,(-v-o.velocity[2])*o.mass]);drive.speed=v}
  return {s,physics,drive,cars,c,h,run,speed,tyres,bodies,log,ctx}
}
function stop(r){
  r.run(30);r.speed(13.89)
  const from=r.c.z
  let n=0
  while(Math.abs(r.drive.speed)>.01&&n++<3000)r.run(1,{jump:true})
  return from-r.c.z
}

test('dry asphalt drives exactly as it does without this item',()=>{
  const all=[road(()=>feel('asphalt'),{materials:false}),road(()=>feel('asphalt'),{link:false})]
  const paths=all.map(r=>{
    const path=[]
    const each=()=>{const {position,velocity,spin,orientation}=r.s.read(r.h);path.push([...position,...velocity,...spin,...orientation])}
    for(const [n,o] of [[240,{forward:1}],[120,{forward:1,right:.6}],[60,{right:-1}],[180,{jump:true}],[60,{forward:-1}]])r.run(n,o,each)
    return path
  })
  assert.deepEqual(paths[0],paths[1])
  assert(paths[0].length===660&&Math.abs(paths[0].at(-1)[2])>5)
})
test('a sedan stops in the distance its tyres allow',()=>{
  const plain=stop(road(()=>feel('asphalt'),{materials:false}))
  near(stop(road(()=>feel('asphalt'),{link:false})),plain,1e-12)
  for(const [on,far] of [[{snowDepthM:.05},24.3],[{ice:1},60.7]]){
    const r=road(()=>feel('asphalt',on)),got=stop(r)
    near(got,far,far*.06,JSON.stringify(on));assert(got>plain)
  }
})
test('loose ground drags a coasting car, and never pushes it back',()=>{
  const roll=kind=>{const r=road(()=>feel(kind));r.run(60);r.speed(8);r.run(120);return [r.drive.speed,r]}
  const [firm]=roll('asphalt'),[sand,r]=roll('sand')
  near(firm-sand,.138*9.81,.06)
  r.run(1200)
  assert(Math.abs(r.drive.speed)<.01,r.drive.speed)
  const at=r.c.z
  r.run(240);near(r.c.z,at,.002)
  const start=kind=>{const r=road(()=>feel(kind));r.run(240,{forward:1});return r.drive.speed}
  assert(start('sand')>4&&start('sand')<start('asphalt')-2)
})
test('each wheel reads its own ground, four in one step, every twelfth step',()=>{
  const r=road(({x})=>feel('asphalt',x>0?{ice:1}:{}))
  r.run(1)
  assert.equal(r.log.reads,4)
  assert.deepEqual(r.tyres.wheels(r.h).map(w=>w.grip),[1,.12,1,.12])
  assert.deepEqual(r.tyres.rolling(r.h).map(f=>f.tyre),[1,.12,1,.12])
  r.speed(10);r.log.reads=0;r.run(120)
  assert(r.log.reads>=36&&r.log.reads<=44,r.log.reads)
  // Standing still it asks twice a second.
  r.run(400,{jump:true});r.log.reads=0;r.run(240,{jump:true})
  assert(r.log.reads<=20,r.log.reads)
})
test('traffic far away shares one reading a second on each part',()=>{
  let reads=0,close=false,ice=0,x=0
  const t=createTyres({at:()=>{reads++;return feel('asphalt',{ice})},report(){},close:()=>close})
  const cars=Array.from({length:50},(_,i)=>({id:i})),step=n=>{
    for(let k=0;k<n;k++){
      x++
      for(const [i,car] of cars.entries())t.treads(car,[0,1,2,3].map(index=>({index,load:3000,part:'line-'+i%5,point:{x,y:0,z:i}})))
      t.settle()
    }
  }
  step(3);assert.equal(reads,5)
  step(240);assert(reads<=15,reads)
  ice=1;step(170);assert(cars.every(c=>t.wheels(c).every(w=>Math.abs(w.grip-.12)<1e-9)))
  t.changed();reads=0;step(24);assert.equal(reads,5)
  close=true;reads=0;step(12);assert.equal(reads,200)
})
test('grip moves by at most 4 a second across an edge',()=>{
  const r=road(({z})=>feel(z>-20?'asphalt':'ice'))
  r.run(30);r.speed(13.89)
  const seen=[]
  r.run(300,{},()=>seen.push(r.tyres.wheels(r.h)[0].grip))
  const moves=seen.slice(1).map((v,i)=>Math.abs(v-seen[i])),changing=moves.filter(Boolean).length
  assert(Math.max(...moves)<=4/120+1e-9);near(changing/120,.22,.01);near(seen.at(-1),.12,1e-9)
})
test('one skid gives one start and one end, on the wheel that slides',()=>{
  const r=road(()=>feel('asphalt',{ice:1})),events=[]
  r.tyres.onTyre('test',e=>events.push(e))
  stop(r);r.run(60,{jump:true})
  assert.deepEqual(events.map(e=>e.phase+e.wheel).sort(),[0,1,2,3].flatMap(i=>['skid-end'+i,'skid-start'+i]).sort())
  const [first]=events
  assert(Object.isFrozen(first)&&first.vehicle===r.h&&first.slip>1.2&&first.feel.ice===1)
  assert(first.slipSpeed>0&&first.slipSpeed<=first.speed+1e-9&&first.speed>13)
  assert(events.filter(e=>e.phase==='skid-end').every(e=>e.speed<.5))
  const dry=road(()=>feel('asphalt')),quiet=[]
  dry.tyres.onTyre('test',e=>quiet.push(e))
  dry.run(150,{forward:1});dry.run(120,{right:.3});dry.run(120,{right:-.3});dry.run(120,{forward:1})
  assert.deepEqual(quiet.map(e=>[e.phase,e.wheel,e.slip,e.speed]),[])
  // A dry panic stop lifts the weight off the rear pair, which chirps.
  const panic=road(()=>feel('asphalt'))
  panic.tyres.onTyre('test',e=>quiet.push(e))
  stop(panic);panic.run(60,{jump:true})
  assert.deepEqual([...new Set(quiet.map(e=>e.wheel))].sort(),[2,3])
})
test('the skid thresholds do not chatter, and the air ends a skid at once',()=>{
  const of=slips=>{const s=createSkid();return slips.map(v=>s.step(v)).flatMap((p,i)=>p?[[i,p]]:[])}
  assert.deepEqual(of([1.3,1.3,1.1,1.3,1.3]),[])
  assert.deepEqual(of([1.3,1.3,1.3,1.1,1.25,1.05,...Array(11).fill(.9),1.05,...Array(12).fill(.9)]),[[2,'skid-start'],[29,'skid-end']])
  assert.deepEqual(of([2,2,2,undefined,2,2]),[[2,'skid-start'],[3,'skid-end']])
})
test('a skid ends when its car leaves the ground, sleeps or goes away',()=>{
  const events=[],sliding=()=>{
    const r=road(()=>feel('ice'))
    r.tyres.onTyre('test',e=>events.push(e.phase))
    r.run(30);r.speed(13);r.run(30,{jump:true})
    return r
  }
  let r=sliding()
  assert.deepEqual(events.splice(0),Array(4).fill('skid-start'))
  const {position,mass}=r.s.read(r.h)
  r.s.impulseAt(r.h,position,[0,mass*4,0]);r.run(20)
  assert.deepEqual(events.splice(0),Array(4).fill('skid-end'))
  assert.deepEqual([...r.tyres.rolling(r.h)],[null,null,null,null])
  r=sliding();events.length=0
  r.s.remove(r.h);r.cars.dispose();r.tyres.settle();r.tyres.publish()
  assert.deepEqual(events,Array(4).fill('skid-end'));assert.equal(r.tyres.wheels(r.h),undefined)
})
test('a listener that throws is dropped once, and the others still hear',()=>{
  const r=road(()=>feel('ice')),heard=[]
  r.tyres.onTyre('bad',()=>{throw Error('no')});const off=r.tyres.onTyre('good',e=>heard.push(e.wheel))
  stop(r);r.run(60,{jump:true})
  assert.equal(r.log.errors.length,1);assert.equal(heard.length,8)
  off();r.speed(13);r.run(60,{jump:true});assert.equal(heard.length,8)
  assert.throws(()=>r.tyres.onTyre('',()=>{}));assert.throws(()=>r.tyres.onTyre('x'))
})
test('a wheel model keeps its own forces, and its slip decides the skids',()=>{
  const r=road(()=>feel('ice')),events=[],source={slip:.5}
  r.tyres.onTyre('test',e=>events.push([e.phase,e.wheel,e.slip,e.slipSpeed]))
  r.run(30);r.speed(10)
  const ground=r.cars.wheels(r.c).map(({body,part,point,normal,compression})=>({body,part,point,normal,compression}))
  const release=r.tyres.handling('vehicle-handling-physics',{read:()=>({wheels:[0,1,2,3].map(()=>({slip:source.slip,locked:true}))})})
  assert.throws(()=>r.tyres.handling('second',{read:()=>null}))
  const pull=-3000,step=()=>{
    const {position}=r.s.read(r.h)
    // More than ice would ever pass on. None of it may be taken away.
    assert(r.cars.supplyWheels(r.h,ground.map(w=>({...w,point:[w.point[0],0,position[2]+(w.index<2?-1.36:1.36)],force:[0,3629.7,-pull]}))).ok)
    const before=r.s.read(r.h).velocity[2]
    r.run(1)
    return (r.s.read(r.h).velocity[2]-before)*120
  }
  near(step(),-pull*4/1480,.02)
  for(let i=0;i<5;i++)step()
  assert.deepEqual(events,[])
  source.slip=2
  for(let i=0;i<5;i++)step()
  assert.deepEqual(events.map(e=>e.slice(0,3)),[0,1,2,3].map(i=>['skid-start',i,2]))
  assert(events.every(e=>e[3]>8.5),JSON.stringify(events))
  assert.deepEqual(r.tyres.rolling(r.h).map(f=>f.kind),Array(4).fill('ice'))
  // The built-in tyres take over again on the next step, on ice.
  release();events.length=0
  const v=r.s.read(r.h).velocity[2];r.run(60,{jump:true})
  near((r.s.read(r.h).velocity[2]-v)*2,1.35*.12*9.81,.12)
})
test('a car on another body keeps the grip it had, and names no ground',()=>{
  const r=road(()=>feel('ice'))
  const w=[0,1,2,3].map(index=>({index,load:3000,support:{},point:{x:0,y:0,z:0}}))
  assert.deepEqual(r.tyres.treads({},w).map(t=>[t.grip,t.drag]),Array(4).fill([1,0]))
})
test('distant cars that land together take turns to read, near ones do not',()=>{
  const land=close=>{
    let reads=0
    const t=createTyres({at:()=>{reads++;return feel('asphalt',{ice:1})},report(){},close:()=>close})
    const cars=Array.from({length:10},(_,i)=>({id:'car-'+i})),counts=[]
    const wheels=i=>[0,1,2,3].map(index=>({index,load:3000,part:'line-'+i,point:{x:100*i,y:0,z:0}}))
    for(let n=0;n<8;n++){
      const before=reads
      cars.forEach((c,i)=>t.treads(c,wheels(i)))
      t.settle();counts.push(reads-before)
      if(!n&&!close){
        assert(Math.abs(t.wheels(cars[0])[0].grip-.12)<1e-9)
        assert.equal(t.rolling(cars[9])[0],null);assert.equal(t.wheels(cars[9])[0].grip,1)
      }
    }
    for(const c of cars)assert(t.wheels(c).every(w=>Math.abs(w.grip-.12)<1e-9))
    return counts
  }
  assert.deepEqual(land(false),[2,2,2,2,2,0,0,0]);assert.equal(land(true)[0],40)
})
test('the locked bicycle wheel slides as far as friction says',()=>{
  for(const [kind,far,time] of [['asphalt',3.07,.88],['gravel',4.72,1.36],['ice',25.6,7.4]]){
    const s=slide(()=>feel(kind),6.94)
    near(s.distance,far,far*.03,kind);near(s.time,time,time*.03,kind)
    assert.deepEqual(s.events.map(e=>e.phase),['skid-start','skid-end'],kind)
    near(s.energy,45*6.94**2,2)
  }
  const mixed=slide(d=>feel(d<1.5?'asphalt':'gravel'),6.94)
  assert(mixed.distance>3.07&&mixed.distance<4.72);assert.equal(mixed.events[1].kind,'gravel')
})

test('every kind has one material, and snow and ice move it without a step',()=>{
  const numbers=(kind,on)=>{const {friction,restitution}=groundMaterial(feel(kind,on));return [friction,restitution]}
  assert.deepEqual(['asphalt','gravel','dirt','mud','grass','sand','wood','steel','tile','carpet','snow','ice'].map(k=>numbers(k)),
    [[.7,.2],[.7,.08],[.7,.1],[.8,.02],[.8,.1],[.8,.02],[.5,.3],[.4,.35],[.5,.25],[.8,.1],[.35,.03],[.08,.25]])
  const byName=new Map()
  for(const kind of kinds)for(let c=0;c<=20;c++)for(let i=0;i<=20;i++){
    const m=groundMaterial(feel(kind,{snowDepthM:.0015*c,ice:i/20})),key=m.name
    const prior=byName.get(key)??m
    near(prior.friction,m.friction,1e-12,key);near(prior.restitution,m.restitution,1e-12,key);byName.set(key,m)
  }
  assert.equal(groundMaterial(feel('grass',{snowDepthM:.05})).name,'ground-snow')
  assert.equal(groundMaterial(feel('sand')).name,'ground-sand')
  near(numbers('asphalt',{snowDepthM:.015})[0],.525,1e-12)
})
test('a ball leaves its energy in the ground it lands on',()=>{
  let kind='wood'
  const r=road(()=>feel(kind))
  const drop=x=>{
    const b=r.s.registerBody({id:'ball'+x,owner:'lab',position:[x,1.11,8],mass:.43,material:'rubber',parts:[{id:'ball',shape:{kind:'sphere',radius:.11}}]})
    assert(b.ok)
    let hit=false,top=0
    r.run(140,{jump:true},()=>{const {position:[,y],velocity:[,v]}=r.s.read(b.handle);if(v>0)hit=true;if(hit)top=Math.max(top,y-.11)})
    return top
  }
  near(drop(5),.09,.01)
  kind='sand';r.bodies.changed();assert(drop(8)<.01)
  // The weather may say so every frame. Names are looked up again twice a second.
  const {version}=r.bodies
  r.bodies.weather();r.bodies.update(10);r.bodies.weather();r.bodies.update(10.1);r.bodies.update(10.4)
  assert.equal(r.bodies.version,version+1)
  r.bodies.update(10.5);r.bodies.update(20);assert.equal(r.bodies.version,version+2)
  // Without the item the ground is what it was.
  r.physics.ground=undefined
  assert.equal(r.s.ray([5,1,31],[5,-1,30.5])[0].material,'hard')
})
