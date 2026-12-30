import {Matrix4,Quaternion,Vector3 as V} from 'three'
import type {Context} from '../feature-modules/index.ts'
import type {Car,Build} from '../../stalls.ts'
import type {Cabins} from '../../cabins.ts'
import type {RoadCar} from '../../motors.ts'
import {Lane,Traffic,type Driver} from '../../traffic.ts'
import {widths,lengths,roofs} from '../../road-contact.ts'
import {centre,chassis} from './wheels.ts'
import {check,type Vec} from './shapes.ts'
import type {Handle,PhysicsService} from './service.ts'

export type CarFixture={car:'free'|'player'|'traffic'|'parked',id:string,family:number,build?:Build,position:Vec,yaw:number,speed:number}
type TestCar={car:Car,handle:Handle,driver?:Driver,draw:RoadCar}
export function carLab(ctx:Context,s:PhysicsService,origin:V,cabins:Cabins){
  const {city:{drive,cam,motors},player:p,physics}=ctx
  const vehicles=new Map<string,TestCar>()
  const distance=cam.distance,travel=drive.distance
  let traffic:Traffic|undefined
  let throttle=0,steer=0,brake=false
  const visible=ctx.avatar.group.visible
  function draw(){
    if(!vehicles.size)return
    const rows:RoadCar[]=[]
    for(const v of vehicles.values()){
      const c=v.car
      if(c.build)continue
      rows.push(v.driver??(drive.car===c?drive.moving:undefined)??Object.assign(v.draw,{
        x:c.x,y:c.y,z:c.z,suspension:c.suspension,rx:-Math.sin(c.a),rz:-Math.cos(c.a)}))
    }
    // Use the ordinary seat owner, with only the fixture drivers visible.
    cabins.update(traffic??{visible:[]},p,ctx.city,ctx.avatar,false)
    motors.parked.fill(0);motors.shadows=0
    motors.drive(rows,p.x,p.z,p.elapsed)
  }
  return {
    place(f:CarFixture){
      const {family:k,id,yaw,speed}=f
      check(!vehicles.has(id)&&Number.isInteger(k)&&k>=0&&k<4,'bad car')
      const pos=new V(...f.position).add(origin)
      const q=new Quaternion().setFromAxisAngle(new V(0,1,0),yaw)
      let car:Car={build:f.build,x:pos.x,y:pos.y,z:pos.z,body:k,a:yaw,coat:vehicles.size?0x923132:0x285986,
        matrix:new Matrix4().makeRotationFromQuaternion(q).setPosition(pos)}
      let handle:Handle|undefined,driver:Driver|undefined
      if(f.car==='free'){
        const def=chassis(id,f.build??k,pos.toArray(),yaw,f.build?.mass)
        def.gravity=false;def.velocity=new V(0,0,-speed).applyQuaternion(q).toArray()
        def.writePose=pose=>{
          const rotation=new Quaternion().fromArray(pose.orientation!)
          const foot=new V(0,-centre(f.build??k),0).sub(new V(...s.read(handle!)!.center)).applyQuaternion(rotation).add(new V(...pose.position))
          car.matrix.makeRotationFromQuaternion(rotation).setPosition(foot)
          car.x=foot.x;car.z=foot.z;car.y=foot.y
        }
        const registered=s.registerBody(def)
        if(!registered.ok)return registered
        handle=registered.handle
        def.writePose(def)
      }else if(f.car==='traffic'){
        // Use the normal queue and steering code on one isolated straight lane.
        const plan=Object.assign(Object.create(ctx.plan),{data:{drives:[]}})
        traffic=new Traffic(Object.assign(Object.create(physics),{plan}))
        const lane=new Lane({p:[[pos.x,pos.z+10],[pos.x,pos.z-40]],speed,name:'plate',stops:[]},0)
        lane.entering=Infinity
        traffic.lanes.push(lane)
        driver=Object.assign(traffic.spawn(lane,10),car,{velocity:speed,half:lengths[k],ratio:1,wheel:0})
        car=driver
        traffic.visible.push(driver)
        p.teleport(origin.x-4,origin.y+.4,origin.z,0)
        ctx.avatar.pose(p,()=>p.y)
        check(s.cars!.route(traffic,driver,speed),'traffic placement')
        handle=s.cars!.handle(car)
      }else{
        car.parking={key:id,half:widths[k],len:lengths[k],top:roofs[k],walls:[]}
        if(f.car==='player'){
          check(!drive.car,'driver already seated')
          drive.map.add(car,car.x,car.z)
          p.teleport(car.x-1.52,car.y,car.z,car.a)
          drive.speed=speed
          check(drive.enter(car,p,cam),'player placement')
          ctx.avatar.group.visible=false
          cam.tick(0,p,physics,true)
        }else drive.store(car)
        handle=s.cars!.handle(car)
      }
      check(handle,'missing chassis')
      vehicles.set(id,{car,driver,handle,draw:{...car,priority:0,blinker:0,rx:-Math.sin(yaw),rz:-Math.cos(yaw),
        half:lengths[k],gap:0,forward:21,brake:0,wheel:0}})
      draw()
      return {ok:true as const,handle}
    },
    keyboard:false,
    vehicle(id:string){return vehicles.get(id)?.car},
    handle(id:string){return vehicles.get(id)?.handle},
    input(forward:number,right=0,stop=false){throttle=forward;steer=right;brake=stop},
    wheels(id:string){
      return s.cars!.wheels(vehicles.get(id)!.car).map(w=>({index:w.index,load:w.load,compression:w.compression,part:w.part}))
    },
    prepare(dt:number){
      if(drive.car){
        const elapsed=p.elapsed
        const keys=ctx.controls.keys
        const forward=this.keyboard&&keys.has('KeyW')?1:this.keyboard&&keys.has('KeyS')?-1:throttle
        drive.step(dt,p,{forward,right:steer,jump:brake,run:false},cam,[])
        p.elapsed=elapsed
      }
      if(traffic){
        physics.vehicles.grid.cells.clear()
        traffic.tick(dt,p,{closed:()=>false})
      }
    },
    finish(dt:number){
      if(drive.car)cam.tick(dt,p,physics)
      draw()
    },
    clear(){
      if(!vehicles.size)return
      if(drive.car&&[...vehicles.values()].some(v=>v.car===drive.car))drive.park(p,cam,true)
      for(const {car} of vehicles.values())if(car.parking)drive.unstore(car)
      vehicles.clear();traffic=undefined
      cabins.update({visible:[]},p,ctx.city,ctx.avatar,false)
      ctx.avatar.group.visible=visible
      cam.distance=distance;drive.distance=travel
      motors.update(p.x,p.z)
    }
  }
}
