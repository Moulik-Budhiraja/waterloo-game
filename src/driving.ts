import {Euler} from 'three'
import {clamp,local,wrap,type Grid} from './geo.ts'
import type {Car} from './stalls.ts'
import type {Walker,Physics,Input} from './physics.ts'
import type {Chase} from './camera.ts'
import type {RoadCar} from './motors.ts'

export class Driving {
  car?:Car
  moving?:RoadCar
  speed=0
  braking=false
  distance=0
  private rotation=new Euler()
  private zoom=0
  map:Grid<Car>
  phys:Physics
  constructor(map:Grid<Car>,phys:Physics){this.map=map;this.phys=phys}
  nearby(p:Walker){
    let best:Car|undefined,range=2.41
    for(const c of this.map.around(p.x,p.z,3)){
      if(!c.parking||Math.abs(c.y-p.y)>.54)continue
      const dx=p.x-c.x,dz=p.z-c.z,d=Math.hypot(dx,dz)
      if(d>=range||Math.abs(Math.sin(c.a)*dx+Math.cos(c.a)*dz)>1.66)continue
      const [x,z]=local(c.x,c.z,c.a,Math.sign(dx*Math.cos(c.a)-dz*Math.sin(c.a))*1.18,0)
      if(this.phys.blocked((p.x+x)/2,p.y+.35,(p.z+z)/2,.08,.86))continue
      range=d;best=c
    }
    return best
  }
  enter(c:Car,p:Walker,cam:Chase){
    if(this.car||!c.parking||this.nearby(p)!==c)return false
    const row=this.map.at(c.x,c.z)!
    row.splice(row.indexOf(c),1)
    // Remove every copy from the spatial index, including cells across a grid boundary.
    const gone=new Set(c.parking.walls)
    for(const cell of this.phys.outdoor.grid.cells.values()){
      for(let i=cell.length-1;i>=0;i--)if(gone.has(cell[i]))cell.splice(i,1)
    }
    this.car=c;this.braking=false
    this.zoom=cam.distance;cam.distance=7.15;cam.place(c.a,.31)
    this.moving={...c,priority:0,blinker:0,rx:-Math.sin(c.a),rz:-Math.cos(c.a),half:c.parking.len,gap:0,forward:21,brake:0,wheel:0}
    p.teleport(c.x,c.y,c.z,c.a)
    return true
  }
  park(p:Walker,cam:Chase,travel=false){
    const c=this.car
    if(!c)return true
    if(!travel&&Math.abs(this.speed)>.55)return false
    const {x,y,z,a,parking}=c,{half,len,top}=parking!
    let exit=false
    for(const u of [-1.55,1.55,-1.31,1.31]){
      const [px,pz]=local(x,z,a,u,0),h=this.phys.height(px,pz)
      if(Math.abs(h-y)>.4||this.phys.blocked(px,h+.13,pz)||this.phys.wet(px,pz))continue
      p.teleport(px,h,pz,a);exit=true;break
    }
    if(!exit&&!travel)return false
    const b=this.phys.outdoor
    parking!.walls=b.box(x,z,2*half,2*len,a,y-.19,top+.216)
    parking!.walls.push(b.line(local(x,z,a,0,-len+half),local(x,z,a,0,len-half),half,y-.19,y+top+.026))
    this.map.add(c,x,z)
    this.car=this.moving=undefined;this.speed=0;cam.distance=this.zoom
    return true
  }
  step(dt:number,p:Walker,input:Input,cam:Chase,people:{x:number,y:number,z:number}[]){
    p.vx=p.vz=0
    const c=this.car!,m=this.moving!,{half,len,top}=c.parking!
    p.elapsed+=dt
    if(input.jump)this.braking=true
    const throttle=clamp(input.forward,-1,1),braking=this.braking||this.speed*throttle<0
    const decel=braking?10:1.85
    if(this.braking||Math.abs(throttle)<.05)this.speed-=clamp(this.speed,-decel*dt,decel*dt)
    else this.speed=clamp(this.speed+throttle*dt*(braking?10:4.1),-5,16)
    m.brake=+braking
    if(!this.speed){this.braking=false;return}
    const ds=this.speed*dt,a=c.a-ds*clamp(input.right,-1,1)*.218/(1+.009*this.speed**2)
    const x=c.x-ds*Math.sin(a),z=c.z-ds*Math.cos(a),phys=this.phys
    const floor=(u:number,v:number)=>phys.plan.floor(...local(x,z,a,u,v))
    const front=floor(0,-1.36),rear=floor(0,1.36),y=(front+rear)*.5
    if(Math.abs(y-c.y)>.24||Math.abs(front-rear)>.64){this.speed=0;return}
    for(const v of [-len+.48,-.94,0,.94,len-.48])for(const u of [half-.48,.48-half]){
      const [px,pz]=local(x,z,a,u,v)
      if(phys.blocked(px,y+.16,pz,.535,top-.17)||phys.wet(px,pz)||phys.plan.at(px,pz)||
          people.some(r=>Math.abs(y-r.y)<1.7&&(r.x-px)**2+(r.z-pz)**2<.8**2)){
        this.speed=0;m.brake=1;return
      }
    }
    this.distance+=Math.abs(ds)
    c.x=m.x=x;c.z=m.z=z;c.y=m.y=y;c.a=a
    m.rx=-Math.sin(a);m.rz=-Math.cos(a);m.wheel+=ds/.34
    c.matrix.makeRotationFromEuler(this.rotation.set(Math.atan2(front-rear,2.72),a,Math.atan2(floor(.8,0)-floor(-.8,0),1.6),'YXZ')).setPosition(x,y-.01,z)
    p.teleport(x,y,z,a)
    p.vx=m.rx*this.speed;p.vz=m.rz*this.speed
    cam.yaw+=wrap(a-cam.yaw)*(1-Math.exp(-dt*5))
  }
}
