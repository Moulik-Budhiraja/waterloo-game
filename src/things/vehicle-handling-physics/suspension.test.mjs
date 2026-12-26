import test from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4,Vector3} from 'three'
import {Grid} from '../../geo.ts'
import {Driving} from '../../driving.ts'
import {Bounds,Walker} from '../../physics.ts'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {Body} from '../physics-and-ragdoll/body.ts'
import {chassis,centre} from '../physics-and-ragdoll/wheels.ts'
import {rowFor,rows,properties} from './rows.ts'
import {initial,requested} from './model.ts'
import {steering} from './steering.ts'
import {playerWheels} from './thing.ts'

function setup(powered=false){
  const s=new PhysicsService(),plan={floor:()=>0,blocks:new Grid(),terrain:{at:()=>0},data:{drives:[]}}
  const physics={bodies:s,plan,vehicles:new Bounds(),outdoor:new Bounds(),blocked:()=>false,wet:()=>false,height:()=>0}
  const drive=new Driving(new Grid(52),physics),cam={yaw:0,distance:5,place(){}},player=new Walker()
  const cars=s.connectCars({physics,plan,ground:{},city:{drive,cam},player,checkpoint(){}})
  const c={x:0,y:0,z:0,body:0,a:0,coat:123,matrix:new Matrix4(),parking:{key:'0/0/0',half:.907,len:2.368,top:1.493,walls:[]}}
  rowFor(c,'sedan')
  const stop=cars.useWheels(playerWheels(()=>drive.car,()=>!!drive.moving?.brake,powered?()=>drive.demand:undefined))
  drive.map.add(c,0,0);player.teleport(-1.52,0,0,0)
  assert(drive.enter(c,player,cam))
  s.advance(1)
  return {s,cars,c,drive,player,cam,stop}
}
test('player throttle uses driven tyres and continues the shift through lift-off',()=>{
  const {s,c,drive,player,cam,stop}=setup(true)
  try{
    const frame=forward=>{
      drive.step(1/60,player,{forward,right:0},cam,[])
      s.advance(1/60)
    }
    for(let i=0;i<180;i++)frame(1)
    assert(Math.abs(drive.speed*3.6-41)<3)
    const state=steering.get(c.matrix)
    assert(state.driveTorque>0&&state.gear===1)
    for(let i=0;i<200&&!state.shifting;i++)frame(1)
    assert(state.shifting>0&&state.gear===2)
    for(let i=0;i<12;i++)frame(0)
    assert(state.shifting>.27&&state.shifting<.31)
    for(let i=0;i<19;i++)frame(1)
    assert.equal(state.shifting,0)
    assert(state.driveTorque>0)
  }finally{stop()}
})
test('player takes the row springs, moves on driver requests and saves at the original chassis centre',()=>{
  const {s,cars,c,drive,stop}=setup()
  const state=s.read(cars.handle(c))
  assert.equal(state.mass,1305)
  assert(Math.abs(cars.save()[0].position[1]-centre(0))<1e-6)
  assert(Math.abs(cars.save()[0].position[2])<1e-6)
  assert(Math.abs(cars.wheels(c)[0].load-3840.615)<.01)
  cars.control(c,{forward:1,right:0})
  s.advance(1)
  assert(drive.speed>3)
  cars.control(c,{forward:1,right:1})
  s.advance(.3)
  assert(c.a<0)
  stop()
})
test('airborne corner unloads, bar transfers force, hard stop caps at twelve static loads',()=>{
  const r=rows.sedan,p=properties(r),s=initial(r,0)
  const b=new Body(chassis('test',0,p.centre,0,r.m),1)
  const run=(z,v=0)=>{
    b.v.y=v
    let i=0
    return requested(r,p.centre,s,b,hub=>({compression:.2+z[i++],part:'floor',world:'pad',
      point:new Vector3(hub.x,0,hub.z),normal:new Vector3(0,1,0)}),{acceleration:0,yaw:0,grip:1.35}).samples
  }
  const weight=r.m*9.81*r.front/2
  const samples=run([0,-.101,0,0])
  assert.equal(samples[1],null)
  assert(samples[0].force[1]>weight)
  assert.equal(s.wheels[1].z,-r.droop)
  assert.equal(s.wheels[1].load,0)
  run([.15,.15,.15,.15],-10)
  assert(Math.abs(s.wheels[0].load-12*weight)<1e-6)
  run([0,0,0,0],10)
  assert(s.wheels.every(w=>w.load===0))
})
