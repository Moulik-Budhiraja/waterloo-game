import {driverInput} from './things/vehicle-handling-physics/steering.ts'
import type {Sample} from './things/environment-state/local.ts'
import {trafficKey} from './city-state.ts'
import {handling,overlap} from './road-contact.ts'
import type {Driver} from './traffic.ts'
import type {Resident} from './crowd.ts'
import {Euler} from 'three'
import {clamp,local,wrap,type Grid} from './geo.ts'
import type {Car} from './stalls.ts'
import type {Walker,Physics,Input} from './physics.ts'
import type {Chase} from './camera.ts'
import type {RoadCar} from './motors.ts'

export type LandingCheck=(x:number,y:number,z:number)=>boolean

export class Driving {
  road?:ReturnType<Sample>
  car?:Car
  moving?:RoadCar
  obstacles=new Set<Car>()
  profile=handling({body:0,coat:0})
  impact?:(r:Resident,vx:number,vz:number)=>boolean
  private touching=new Set<number>()
  speed=0
  braking=false
  demand=0
  // When the accelerator was last down, and when another car last hit this one as it stood still.
  pressed=-1
  shoved?:number
  distance=0
  get brakeBeforeExit(){return this.exitSpeed>.55+1e-9}
  get exitSpeed(){
    return Math.max(Math.abs(this.speed),this.car&&this.phys.bodies?.cars?.speed(this.car)||0)
  }
  // Whoever ran into a standing car moved it, until its driver pulls away or has had time to brake.
  pushed(t:number){return this.shoved!==undefined&&this.shoved>this.pressed&&t-this.shoved<3}
  private rotation=new Euler()
  private zoom=0
  map:Grid<Car>
  phys:Physics
  constructor(map:Grid<Car>,phys:Physics){this.map=map;this.phys=phys}
  nearby(p:Walker,only?:Car,visit?:(c:Car,x:number,z:number)=>void){
    let best:Car|undefined,range=2.41
    for(const c of this.map.around(p.x,p.z,3)){
      if(only&&only!==c||!c.parking||Math.abs(c.y-p.y)>.54)continue
      const dx=p.x-c.x,dz=p.z-c.z,d=Math.hypot(dx,dz)
      if(d>=(visit?2.41:range)||Math.abs(Math.sin(c.a)*dx+Math.cos(c.a)*dz)>1.66)continue
      if(trafficKey(c.parking.key)){
        const [u,v]=local(0,0,-c.a,dx,dz)
        if(u>-.87||u< -2.12||Math.abs(v)>1.1)continue
      }
      const [x,z]=local(c.x,c.z,c.a,Math.sign(dx*Math.cos(c.a)-dz*Math.sin(c.a))*1.18,0)
      if(this.phys.blocked((p.x+x)/2,p.y+.35,(p.z+z)/2,.08,.86))continue
      visit?.(c,x,z)
      if(d<range){range=d;best=c}
    }
    return best
  }
  unstore(c:Car){
    const row=this.map.at(c.x,c.z)
    if(!row)return false
    const index=row.indexOf(c)
    if(index<0)return false
    row.splice(index,1)
    // Remove every copy from the spatial index, including cells across a grid boundary.
    const gone=new Set(c.parking!.walls)
    const grid=this.phys.outdoor.grid
    const reach=Math.hypot(c.parking!.half,c.parking!.len)+.7
    for(let x=Math.floor((c.x-reach)/grid.size);x<=Math.floor((c.x+reach)/grid.size);x++){
      for(let z=Math.floor((c.z-reach)/grid.size);z<=Math.floor((c.z+reach)/grid.size);z++){
        const cell=grid.at(x*grid.size,z*grid.size)
        if(cell)for(let i=cell.length-1;i>=0;i--)if(gone.has(cell[i]))cell.splice(i,1)
      }
    }
    this.obstacles.delete(c)
    this.phys.bodies?.cars?.unstore(c)
    return true
  }
  powered?:(c:Car)=>boolean
  operable?:(c:Car)=>boolean
  enter(c:Car,p:Walker,cam:Chase,authorize?:()=>boolean,blend=false){
    if(this.car||!c.parking||this.operable&&!this.operable(c)||this.nearby(p,c)!==c)return false
    if(!this.unstore(c))return false
    if(authorize&&!authorize()){this.store(c);return false}
    this.obstacles.add(c)
    this.profile=handling(c)
    this.touching.clear()
    this.car=c;this.braking=false;this.demand=0
    this.zoom=cam.distance;if(!blend){cam.distance=7.15;cam.place(c.a,.31)}
    this.moving={...c,priority:0,blinker:0,rx:-Math.sin(c.a),rz:-Math.cos(c.a),half:c.parking.len,gap:0,forward:21,brake:0,wheel:0}
    p.teleport(c.x,c.y,c.z,c.a)
    this.phys.bodies?.cars?.enter(c)
    return true
  }
  landing(side?:number,c=this.car,offset=0,slide=false,standY?:Walker['standY'],reserved?:number,
    clear?:(spot:{x:number,y:number,z:number,sign:number,v:number})=>boolean){
    if(!c)return
    const {x,y,z,a}=c
    for(const sign of side?[side]:[-1,1]){
      // Keep the sweep of the front door and the path out of the seat clear.
      const sweep=[[-.88,1.49],[-.48,1.64],[-.12,1.41]]
      if(!slide&&sweep.some(([v,u])=>{
        const [px,pz]=local(x,z,a,sign*u,v+offset)
        return this.phys.blocked(px,y+.22,pz,.22,1.27)
      }))continue
      for(const v of [.16,.47,.78]){
        // Once the door and footpath are reserved, only that landing was checked for people.
        if(reserved!==undefined&&v!==reserved)continue
        const [px,pz]=local(x,z,a,sign*1.61,v+offset),h=this.phys.height(px,pz)
        if(Math.abs(h-y)>.4+1e-9||this.phys.blocked(px,h+.13,pz,.33,1.79)||this.phys.wet(px,pz))continue
        // The wall grid can miss a solver body or a floor the walker cannot use.
        // Try the other footholds before giving up on this door.
        const floor=standY?standY(px,h,pz):h
        if(floor===undefined)continue
        const spot={x:px,z:pz,y:floor,sign,v}
        // A person beside the first foothold can leave a later one free.
        if(!clear||clear(spot))return spot
      }
    }
  }
  park(p:Walker,cam:Chase,travel=false,side?:number,reserved?:number,clear?:LandingCheck){
    const c=this.car
    if(!c)return true
    if(!travel&&this.brakeBeforeExit)return false
    const exit=this.landing(side,c,0,false,p.standY,reserved)
    const floor=exit&&(p.standY?p.standY(exit.x,exit.y,exit.z):exit.y)
    if(exit&&floor!==undefined&&clear?.(exit.x,floor,exit.z)!==false)p.teleport(exit.x,floor,exit.z,c.a)
    else if(!travel)return false
    this.store(c)
    this.road=undefined;this.car=this.moving=undefined;this.speed=0;cam.distance=this.zoom
    return true
  }
  store(c:Car){
    const {x,y,z,a,parking}=c,{half,len,top}=parking!
    this.obstacles.add(c)
    const b=this.phys.outdoor
    parking!.walls=b.box(x,z,2*half,2*len,a,y-.19,top+.216)
    parking!.walls.push(b.line(local(x,z,a,0,-len+half),local(x,z,a,0,len-half),half,y-.19,y+top+.026))
    this.map.add(c,x,z)
    this.phys.bodies?.cars?.store(c)
  }
  step(dt:number,p:Walker,input:Input,cam:Chase,people:Resident[],cars:Driver[]=[],sample?:Sample){
    const c=this.car!,m=this.moving!,{half,len,top}=c.parking!,tune=this.profile,phys=this.phys
    this.road=sample?.('driver',{x:c.x,y:c.y,z:c.z})
    p.elapsed+=dt
    p.vx=p.vz=0
    if(this.operable&&!this.operable(c))input={...input,forward:0,jump:true}
    if(this.powered&&!this.powered(c)&&input.forward*this.speed>=0)input={...input,forward:0}
    if(input.jump)this.braking=true
    this.demand=this.braking||input.forward*this.speed<0?0:clamp(input.forward,-1,1)
    if(this.demand)this.pressed=p.elapsed
    if(phys.bodies?.cars?.control(c,input)){
      const right=clamp(input.right,-1,1)
      if(right!==driverInput.get(c)){
        driverInput.set(c,right)
        const handle=phys.bodies.cars.handle(c)
        if(handle)phys.bodies.wake(handle)
      }
      return
    }
    const throttle=clamp(input.forward,-1,1),braking=this.braking||this.speed*throttle<0
    const coast=1.23+.0015*this.speed**2+(tune.electric?.76:0)
    if(this.braking||Math.abs(throttle)<.05||braking){
      const decel=(braking?tune.brake:coast)*dt
      this.speed-=clamp(this.speed,-decel,decel)
    }else{
      const power=throttle<0?4.6:tune.acceleration*(1-.71*(this.speed/tune.top)**1.7)
      this.speed=clamp(this.speed+throttle*dt*power,-10,tune.top)
    }
    m.brake=+braking
    if(!this.speed){this.braking=false;return}
    const ds=this.speed*dt,steer=clamp(input.right,-1,1)
    let a=c.a-ds*steer*tune.steer/(1+.0045*this.speed**2)
    let dx=-ds*Math.sin(a),dz=-ds*Math.cos(a)
    // A contact constrains only motion into the other body. Keep tangential
    // travel and allow backing out of an already intersecting pose.
    for(const o of cars){
      if(Math.abs(o.x-c.x)>7||Math.abs(o.z-c.z)>7||Math.abs(o.y-c.y)>1.5)continue
      const old=overlap(c,o).depth
      const hit=overlap({x:c.x+dx,z:c.z+dz,a,body:c.body},o)
      if(hit.depth<=Math.max(0,old)+1e-7)continue
      const {nx,nz}=hit,inward=Math.max(0,-dx*nx-dz*nz)
      const closing=inward/dt+o.velocity*(o.rx*nx+o.rz*nz)
      if(closing>0){
        const mass=[1480,1980,1150,1380][o.body]
        const impulse=1.14*closing*tune.mass/(tune.mass+mass)
        o.velocity=clamp(o.velocity-impulse*(nx*o.rx+nz*o.rz),0,23)
        o.stunned=Math.min(1.6,closing*.12)
        o.brake=1
        this.speed+=impulse*mass/tune.mass*(-Math.sin(a)*nx-Math.cos(a)*nz)
      }
      dx+=inward*nx;dz+=inward*nz
      if(overlap({x:c.x+dx,z:c.z+dz,a,body:c.body},o).depth>Math.max(0,old)+1e-6)a=c.a
      if(overlap({x:c.x+dx,z:c.z+dz,a,body:c.body},o).depth>Math.max(0,old)+1e-6)return
    }
    const probe=(x:number,z:number,angle:number)=>{
      const floor=(u:number,v:number)=>phys.plan.floor(...local(x,z,angle,u,v))
      const front=floor(0,-1.36),rear=floor(0,1.36),y=(front+rear)*.5
      if(Math.abs(y-c.y)>.24+Math.abs(ds)*.3||Math.abs(front-rear)>.64)return
      for(const v of [-len+.48,-.94,0,.94,len-.48])for(const u of [half-.48,.48-half]){
        const [px,pz]=local(x,z,angle,u,v)
        if(phys.blocked(px,y+.16,pz,.535,top-.17,false,true)||phys.wet(px,pz)||phys.plan.at(px,pz))return
      }
      return {x,z,y,angle,front,rear,floor}
    }
    let next=probe(c.x+dx,c.z+dz,a)
    if(!next){
      // Slide along a kerb or wall when one component remains clear.
      for(const [u,v] of Math.abs(dx)>Math.abs(dz)?[[dx,0],[0,dz]]:[[0,dz],[dx,0]]){
        if(Math.hypot(u,v)<.19*Math.abs(ds))continue
        next=probe(c.x+u,c.z+v,c.a)
        if(next){this.speed*=Math.max(.55,Math.hypot(u,v)/Math.abs(ds));break}
      }
      if(!next){this.speed=Math.abs(this.speed)>2?-this.speed*.18:0;m.brake=1;return}
    }
    const {x,y,z,angle,front,rear,floor}=next
    for(const o of cars)if(Math.abs(o.x-x)<7&&Math.abs(o.z-z)<7&&Math.abs(o.y-y)<1.5&&
      overlap({x,z,a:angle,body:c.body},o).depth>Math.max(0,overlap(c,o).depth)+1e-6)return
    const contacts=new Set<number>()
    for(const r of people){
      if(r.seat||Math.abs(y-r.y)>1.55||Math.abs(x-r.x)>4||Math.abs(z-r.z)>4)continue
      const [u,v]=local(0,0,-angle,r.x-x,r.z-z)
      if(Math.abs(u)>half+.27||Math.abs(v)>len+.27)continue
      if(!this.impact){this.speed=0;return}
      if(this.touching.has(r.id)){contacts.add(r.id);continue}
      if(this.impact(r,(x-c.x)/dt,(z-c.z)/dt)){contacts.add(r.id);this.speed*=.91}
    }
    this.touching=contacts
    const moved=Math.hypot(x-c.x,z-c.z)
    this.distance+=moved
    c.x=m.x=x;c.z=m.z=z;c.y=m.y=y;c.a=angle
    m.rx=-Math.sin(angle);m.rz=-Math.cos(angle);m.wheel+=Math.sign(ds)*moved/.34
    c.matrix.makeRotationFromEuler(this.rotation.set(Math.atan2(front-rear,2.72),angle,Math.atan2(floor(.8,0)-floor(-.8,0),1.6),'YXZ')).setPosition(x,y-.01,z)
    p.teleport(x,y,z,angle)
    p.vx=m.rx*this.speed;p.vz=m.rz*this.speed
    cam.yaw+=wrap(angle-cam.yaw)*(1-Math.exp(-dt*5))
  }
}
