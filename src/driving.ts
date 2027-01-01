import {driverInput} from './things/vehicle-handling-physics/steering.ts'
import type {Sample} from './things/environment-state/local.ts'
import {trafficKey} from './city-state.ts'
import {handling,overlap} from './road-contact.ts'
import type {Driver} from './traffic.ts'
import type {Resident} from './crowd.ts'
import {Euler,Vector3} from 'three'
import {clamp,local,wrap,type Grid} from './geo.ts'
import type {Car} from './stalls.ts'
import type {Walker,Physics,Input} from './physics.ts'
import type {Chase} from './camera.ts'
import type {RoadCar} from './motors.ts'

// Where the driver steps down beside the door, along the car.
const steps=[.16,.47,.78]
export type LandingCheck=(x:number,y:number,z:number)=>boolean
// The side whose door faces the sky, or 0 for a car on its roof.
export const upperDoor=(c:Pick<Car,'matrix'>)=>Math.round(c.matrix?.elements[1]??0)
// The walking map picks a storey from the walker's height, and the seat of
// an upturned car on the lower level of a parkade can be nearer the one above.
function near<T>(phys:Physics,y:number,read:()=>T){
  const level=phys.walkY
  phys.walkY=y
  try{return read()}finally{phys.walkY=level}
}
const floorNear=(phys:Physics,x:number,z:number,y:number)=>near(phys,y,()=>phys.height(x,z))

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
  distance=0
  // A car on its side or roof can still rock, or roll from a held A or D.
  // That never keeps the driver in, unless the car is sliding along.
  get brakeBeforeExit(){return this.exitSpeed>(this.over?3:.55)+1e-9}
  private get over(){return (this.car?.matrix?.elements[5]??1)<.75}
  get exitSpeed(){
    return Math.max(Math.abs(this.speed),this.car&&this.phys.bodies?.cars?.speed(this.car)||0)
  }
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
  // Leaving wins over a held A or D, which would roll the car on meanwhile.
  halt(){
    this.speed=0
    if(this.over)driverInput.set(this.car!,0)
  }
  // A car on its wheels is left by a door. One on its side or roof is climbed
  // out of. So is one that leans, stands on a steep slope or hangs off the
  // road, when neither door has room.
  ways(c:Car){
    const up=c.matrix?.elements[5]??1
    return up<.5?[true]:up<.985||c.y-floorNear(this.phys,c.x,c.z,c.y)>.4?[false,true]:[false]
  }
  landing(side?:number,c=this.car,offset=0,slide=false,standY?:Walker['standY'],reserved?:number,
    clear?:(spot:{x:number,y:number,z:number,sign:number,v:number})=>boolean,
    // A reserved foothold keeps the way out its driver chose, however the car settles.
    ways=!c?[]:reserved===undefined?this.ways(c):[!steps.includes(reserved)]){
    if(!c)return
    const {x,y,z,a}=c
    for(const climb of ways){
      const lying=climb?this.lying(c):undefined
      // The shell can still creep a little after a foothold is chosen.
      const slack=climb&&reserved===undefined?.03:0
      for(const sign of side?[side]:upperDoor(c)>0?[1,-1]:[-1,1]){
        // Keep the sweep of the front door and the path out of the seat clear.
        const sweep=[[-.88,1.49],[-.48,1.64],[-.12,1.41]]
        if(!lying&&!slide&&sweep.some(([v,u])=>{
          const [px,pz]=local(x,z,a,sign*u,v+offset)
          return this.phys.blocked(px,y+.22,pz,.22,1.27)
        }))continue
        for(const [u,v] of lying?lying.spots(sign):steps.map(v=>[sign*1.61,v])){
          // Once the door and footpath are reserved, only that landing was checked for people.
          if(reserved!==undefined&&v!==reserved)continue
          const [px,pz]=local(x,z,a,u,v+offset),h=lying?lying.floor(px,pz):this.phys.height(px,pz)
          if(h===undefined||!lying&&Math.abs(h-y)>.4+1e-9||
            this.phys.blocked(px,h+.13,pz,.33+slack,1.79)||this.phys.wet(px,pz))continue
          if(this.walled(c,px,h,pz))continue
          // The wall grid can miss a solver body or a floor the walker cannot use.
          // Try the other footholds before giving up on this door.
          const floor=standY?near(this.phys,h,()=>standY(px,h,pz)):h
          if(floor===undefined)continue
          const spot={x:px,z:pz,y:floor,sign,v,climb}
          // A person beside the first foothold can leave a later one free.
          if(!clear||clear(spot))return spot
        }
      }
    }
  }
  // A shell can touch a thin wall, or lean out over one, with the cabin still on
  // this side. The driver can step over something low, but never through a wall.
  private walled(c:Car,x:number,y:number,z:number){
    const bodies=this.phys.bodies
    if(!bodies?.cars?.owns(c))return false
    const from=new Vector3(0,c.parking!.top/2,0).applyMatrix4(c.matrix)
    return bodies.sweep({kind:'sphere',radius:.1},{position:from.toArray()},{position:[x,y+.5,z]},
      {accepts:['world'],actors:false,sensors:false}).some(h=>h.normal[1]<.65)
  }
  // Footholds round the shell as it lies: along both sides, then off either end.
  private lying(c:Car){
    const {half,len,top}=c.parking!,at=new Vector3(),low=new Vector3(0,Infinity,0)
    let left=-half,right=half
    for(const i of [-half,half])for(const j of [0,top])for(const k of [-len,len]){
      at.set(i,j,k).applyMatrix4(c.matrix)
      const [u]=local(0,0,-c.a,at.x-c.x,at.z-c.z)
      if(at.y<low.y)low.copy(at)
      left=Math.min(left,u);right=Math.max(right,u)
    }
    // A shell can rest on a kerb or another car, but never a storey above
    // or below the level the walker would be put down on.
    const ground=floorNear(this.phys,low.x,low.z,low.y),known=low.y-ground>-.8&&low.y-ground<2
    return {
      // Follow the ground from the lowest corner. A slope is fine, a ledge or another storey is not.
      floor:(x:number,z:number)=>{
        if(!known)return
        const n=Math.ceil(Math.hypot(x-low.x,z-low.z)/.2)
        let h=ground
        for(let i=1;i<=n;i++){
          const next=floorNear(this.phys,low.x+(x-low.x)*i/n,low.z+(z-low.z)*i/n,h)
          if(Math.abs(next-h)>.4)return
          h=next
        }
        return h
      },
      spots:(sign:number)=>[
        ...[.2,.5,.8,-.5,-1.2].map(v=>[sign<0?left-.69:right+.69,v]),
        [sign*.4,len+.69],[sign*.4,-len-.69]
      ]}
  }
  park(p:Walker,cam:Chase,travel=false,side?:number,reserved?:number,clear?:LandingCheck){
    const c=this.car
    if(!c)return true
    if(!travel&&this.brakeBeforeExit)return false
    const exit=this.landing(side,c,0,false,p.standY,reserved)
    const floor=exit&&(p.standY?near(this.phys,exit.y,()=>p.standY!(exit.x,exit.y,exit.z)):exit.y)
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
