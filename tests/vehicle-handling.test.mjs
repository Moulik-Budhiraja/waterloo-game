import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3,Quaternion,Matrix4} from 'three'
import {rows,register,properties,lookup} from '../src/things/vehicle-handling-physics/rows.ts'
import {bench} from '../src/things/vehicle-handling-physics/bench.ts'
import {PhysicsService} from '../src/things/physics-and-ragdoll/service.ts'
import {chassis,centre} from '../src/things/physics-and-ragdoll/wheels.ts'
import {Grid} from '../src/geo.ts'
import {Driving} from '../src/driving.ts'
import {Walker,Bounds} from '../src/physics.ts'

const near=(x,y,tol=1e-8)=>assert(Math.abs(x-y)<tol,x+' vs '+y)
test('eleven frozen profiles, copies and malformed rows',()=>{
  assert.equal(Object.keys(rows).length,11)
  for(const r of Object.values(rows)){
    assert(Object.isFrozen(r)&&Object.isFrozen(r.gears)&&Object.isFrozen(r.f))
    assert(properties(r).inertia.every(x=>x>0))
  }
  for(const change of [{m:NaN},{front:1.2},{gears:[2,3]},{gears:[1,1]},{gears:[Infinity]},
    {f:[NaN,1]},{bump:.201},{droop:.19,bump:.18},{I:-1},{track:undefined}]){
    const a=register('invalid',{...rows.sedan,...change})
    assert(!a.ok&&a.reason)
  }
  const gears=[3,2,1]
  assert(register('demo',{...rows.sedan,gears}).ok)
  gears[0]=0
  assert.equal(lookup('demo').gears[0],3)
  assert(!register('demo',rows.ev).ok)
})
test('offset impulse and atomic mass update preserve the moving modelling origin',()=>{
  const s=new PhysicsService(),p=properties(rows.sedan)
  const def=chassis('a',0,p.centre,0,p.mass)
  def.parts[0].offset=[0,centre(0),0]
  def.gravity=false;def.massProperties=p
  for(const bad of [{inertia:[1,0,1]},{centre:[0,Infinity,0]}]){
    assert(!s.registerBody({...def,massProperties:{...p,...bad}}).ok)
  }
  const {handle}=s.registerBody(def)
  assert(s.impulseAt(handle,[0,.54,-2],[2000,0,0]).ok)
  s.advance(1)
  const before=s.read(handle)
  near(before.velocity[0],2000/1305);near(before.spin[1],-3456/p.inertia[1])
  near(before.position[0],2000/1305)
  const origin=state=>{
    const offset=new Vector3(...state.center).negate().applyQuaternion(new Quaternion(...state.orientation))
    return [offset.clone().add(new Vector3(...state.position)),new Vector3(...state.spin).cross(offset).add(new Vector3(...state.velocity))]
  }
  assert(!s.setMassProperties(handle,{...p,inertia:[NaN,1,1]}).ok)
  assert.deepEqual(s.read(handle),before)
  const loaded=properties(rows.sedan,[{id:'test',kg:1000,at:[.2,1,1]}])
  near(loaded.mass,p.mass*1.4)
  assert(s.setMassProperties(handle,loaded,loaded.mass).ok)
  const actual=origin(s.read(handle))
  origin(before).forEach((v,i)=>near(v.distanceTo(actual[i]),0))
})
test('single wheel owner, radius, torque, total rejection and built-in fallback',()=>{
  const s=new PhysicsService(),plan={floor:()=>0,blocks:new Grid(),terrain:{at:()=>0},data:{drives:[]}}
  const physics={bodies:s,plan,vehicles:new Bounds(),outdoor:new Bounds(),blocked:()=>false,wet:()=>false,height:()=>0}
  const drive=new Driving(new Grid(52),physics),cam={yaw:0,distance:5,place(){}},player=new Walker()
  const cars=s.connectCars({physics,plan,ground:{},city:{drive,cam},player,checkpoint(){}})
  cars.fixture()
  const c={x:0,y:0,z:0,body:0,a:0,coat:123,matrix:new Matrix4(),parking:{key:'test',half:.907,len:2.368,top:1.493,walls:[]}}
  drive.map.add(c,0,0);player.teleport(-1.52,0,0,0)
  assert(drive.enter(c,player,cam))
  let calls=0
  const off=cars.useWheels((b,sample,request)=>{
    calls++
    near(sample(new Vector3(0,.45,0),.45).compression,.2)
    return {samples:[null,null,null,null],force:[1480,1480*9.81,0],torque:[0,1000,0]}
  })
  assert.throws(()=>cars.useWheels(()=>{}))
  s.advance(1/120)
  assert.equal(calls,1)
  const state=s.read(cars.handle(c))
  near(state.velocity[0],1/120);near(state.velocity[1],0);assert(state.spin[1]>0)
  off()
  const remove=cars.useWheels(()=>({samples:[null],force:[1e9,0,0]}))
  off();s.advance(1/120)
  assert.equal(cars.wheels(c).length,4)
  assert(Math.abs(s.read(cars.handle(c)).velocity[0])<1)
  remove()
})
test('analytic sedan pad runs the profile on all six exercises',()=>{
  const result=bench('sedan')
  assert(Object.values(result).every(Number.isFinite))
  near(result.t100,10.3,.51)
  near(result.roll,3.5,.175)
  near(result.top,205,10)
})
