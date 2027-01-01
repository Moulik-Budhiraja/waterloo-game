import {steering,driverInput} from './steering.ts'
import {family,widths} from '../../road-contact.ts'
import {Vector3} from 'three'
import type {Thing} from '../feature-modules/index.ts'
import {setupLab} from './lab.ts'
import {rows,register,rowFor,lookup,properties} from './rows.ts'
import {centre} from '../physics-and-ragdoll/wheels.ts'
import type {WheelModel} from '../physics-and-ragdoll/cars.ts'
import type {Car} from '../../stalls.ts'
import {roads,type RoadReader,attitude,initial,requested,righting,solve} from './model.ts'

const slips=new WeakMap<object,ReturnType<typeof initial>>()
export function playerWheels(current:()=>Car|undefined,braking=()=>false,demand?:()=>number,physics?:object):WheelModel{
  const fitted=new WeakMap<Parameters<WheelModel>[0],ReturnType<typeof initial>>()
  return (b,sample,request,car)=>{
    let state=fitted.get(b)
    if(!state&&(car!==current()||car.build))return
    const r=lookup(rowFor(car))??rows.sedan
    const props=properties(r)
    if(!state){
      const [x,y,z]=props.centre
      b.properties({centre:[x,y-centre(car.body),z],inertia:props.inertia},props.mass)
      state=initial(r,b.v.length())
      fitted.set(b,state)
    }
    const road=physics&&roads.get(physics)
    if(road)slips.set(b.handle,state)
    steering.set(car.matrix,state)
    const speed=b.v.dot(new Vector3(0,0,-1).applyQuaternion(b.q))
    const right=driverInput.get(car)??(speed?-request.yaw*(1+.0045*speed**2)/(speed*family(car).steer):0)
    // Cars still owns pedal direction and the exit latch until the input milestone.
    const driven=car===current()
    const wheels=driven&&(braking()||demand)?solve(r,props.centre,state,b,sample,
      {brake:Number(braking()),throttle:demand?.()??0,steer:right},undefined,undefined,undefined,road):
      requested(r,props.centre,state,b,sample,request,undefined,driven?right:0,road)
    const roll=righting(state,b,driven?driverInput.get(car)??0:0,widths[car.body])
    return roll?{...wheels,torque:roll.add(new Vector3(...wheels.torque??[0,0,0])).toArray()}:wheels
  }
}

export default {
  id:'vehicle-handling-physics',requires:['physics-and-ragdoll','vehicle-framework'],
  async setup(ctx){
    if(typeof location!=='undefined'&&['127.0.0.1','localhost'].includes(location.hostname)&&
      new URLSearchParams(location.search).has('qa'))await setupLab(ctx)
    const cars=ctx.physics.bodies?.cars
    if(cars)ctx.onCleanup(cars.useWheels(playerWheels(()=>ctx.city.drive.car,()=>!!ctx.city.drive.moving?.brake,()=>ctx.city.drive.demand,ctx.physics)))
    function registerRoad(reader:RoadReader){
      if(roads.has(ctx.physics))throw Error('Wheel reader already bound')
      roads.set(ctx.physics,reader)
      return ()=>{if(roads.get(ctx.physics)===reader)roads.delete(ctx.physics)}
    }
    return {service:{rows,register,rowFor,attitude,registerRoad,read:(handle:object)=>slips.get(handle)}}
  }
} satisfies Thing
