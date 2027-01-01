import {Euler,Quaternion,Vector3 as V,type Box3} from 'three'
import type {Context} from '../feature-modules/index.ts'
import type {Car} from '../../stalls.ts'
import type {Driver,Traffic} from '../../traffic.ts'
import type {Barrier,Input} from '../../physics.ts'
import {handling} from '../../road-contact.ts'
import {wrap} from '../../geo.ts'
import {dt,freeze,idOf,type Body,type Handle} from './body.ts'
import type {Solver,Event} from './solver.ts'
import type {PhysicsService} from './service.ts'
import type {Space} from './space.ts'
import type {Parked} from './product.ts'
import {clamp,vec,type Vec,type Pose} from './shapes.ts'
import {TyreScratch,centre,chassis,masses,radius,suspension,tyreForces,wheelSet,wheelSupport,type Frame,type Supplied,type WheelInput,type Wheel,type Request} from './wheels.ts'
import {nearbySupports,Road} from './road.ts'
import {progress,steer} from './lane.ts'

export type WheelModel=(body:Body,sample:(hub:V,radius?:number)=>ReturnType<Road['sample']>,
  request:Request,car:Car)=>{samples:readonly WheelInput[],force?:Vec,torque?:Vec}|undefined
type Row={
  car:Car,b:Body,driver?:Driver,parked:boolean,goal:number,wheels:Wheel[],supplied?:Supplied[],remove:()=>void
}
const frame=(c:Car)=>c.build??c.body
function reference(family:Frame,p:V,q:Quaternion,b:Body,out=new V()){
  return out.set(0,-centre(family),0).sub(b.center).applyQuaternion(q).add(p)
}
const offset=new V()
function pose(c:Car,b:Body){
  const {x:cx,y:cy,z:cz}=reference(frame(c),b.p,b.q,b,offset)
  c.x=cx;c.y=cy;c.z=cz
  // The same YXZ yaw as Euler.setFromQuaternion, including the vertical limit.
  const {x,y,z,w}=b.q,x2=x+x,y2=y+y,z2=z+z
  c.a=Math.abs(y*z2-w*x2)<.9999999?Math.atan2(x*z2+w*y2,1-(x*x2+y*y2)):
    Math.atan2(-(x*z2-w*y2),1-(y*y2+z*z2))
}
function project(c:Car,s:Pose,b:Body){
  const q=new Quaternion().fromArray(s.orientation!)
  c.matrix.makeRotationFromQuaternion(q).setPosition(reference(frame(c),new V().fromArray(s.position),q,b))
}
const direction=new V()
function forward(b:Body){return direction.set(0,0,-1).applyQuaternion(b.q)}
// Keys of vehicles somebody built start like this.
export const made='made/'
const keyOf=(c:Car)=>c.parking?.key
const temporary=(key:string)=>key.startsWith('driver/')

// Own only the physical state. Keys, seating, route decisions, incident
// policy and the meshes stay with their existing owners.
export class Cars{
  traffic?:Traffic
  private ctx:Context
  private service:PhysicsService
  private space:Space
  private road:Road
  private tyres=new TyreScratch()
  // Only the built-in suspension copies this record straight away. Its
  // point and normal always belong to the newly sampled wheel.
  private contact={point:new V(),normal:new V(),part:'',world:'',compression:0}
  private rows=new Map<Car,Row>()
  private handles=new Map<Handle,Row>()
  private walls=new WeakSet<Barrier>()
  private doors=new WeakMap<Barrier,Car>()
  private saved=new Map<string,Parked>()
  private waiting=new Set<string>()
  private commands?:Pick<Input,'forward'|'right'>
  private dirty=false
  private checkpoint=false
  private unsubscribe:()=>void
  private trial=false
  constructor(ctx:Context,service:PhysicsService,space:Space,saved:Parked[]=[]){
    this.ctx=ctx;this.service=service;this.space=space;this.road=new Road(ctx)
    for(const r of saved){this.saved.set(r.key,r);this.waiting.add(r.key)}
    this.unsubscribe=service.on('impact',e=>this.impact(e))
    // Listener queries can still see the original parking walls. A queued
    // body registration cannot replace them until the following step.
    space.reach=box=>{if(!service.notifying)this.reach(box)}
  }
  fixture(){this.trial=true}
  owns(car:Car){return this.rows.has(car)}
  // An unattended chassis can still be rolling or settling on its springs.
  // Motors uses the matrix as the shared identity of body and glass.
  movingParked(out:Set<Car['matrix']>){
    for(const {car,b,parked} of this.rows.values())
      if(parked&&b.moving&&!b.suspended)out.add(car.matrix)
  }
  handle(car:Car){return this.rows.get(car)?.b.handle}
  wheels(car:Car){
    return freeze((this.rows.get(car)?.wheels??[]).map(w=>({
      index:w.index,compression:w.compression,load:w.load,...wheelSupport(w)
    })))
  }
  private model?:WheelModel
  useWheels(model:WheelModel){
    if(this.model)throw Error('wheel model already installed')
    this.model=model
    return ()=>{if(this.model===model)this.model=undefined}
  }
  supplyWheels(handle:Handle,samples:readonly WheelInput[]){
    const row=this.handles.get(handle)
    if(!row)return {ok:false,reason:'stale chassis'}
    try{
      row.supplied=wheelSet(samples,h=>h===handle?undefined:this.space.bodies.get(idOf(h)))
      return {ok:true}
    }catch(error){return {ok:false,reason:error instanceof Error?error.message:'invalid wheels'}}
  }
  speed(car:Car){
    const b=this.rows.get(car)?.b
    return b?Math.hypot(b.v.x,b.v.z):0
  }
  door(car:Car,wall:Barrier){this.doors.set(wall,car)}
  walkerProxy(car:Car,wall:Barrier){if(this.owns(car))this.walls.add(wall)}
  proxy(wall:Barrier,moving?:Body){
    return this.walls.has(wall)||!!moving&&this.doors.has(wall)&&this.doors.get(wall)===this.handles.get(moving.handle)?.car
  }
  private forget(row:Row){
    this.rows.delete(row.car);this.handles.delete(row.b.handle)
    for(const w of row.car.parking?.walls??[])this.walls.delete(w)
    row.remove()
  }
  private attach(c:Car,d?:Driver,prior?:Parked){
    const old=this.rows.get(c)
    if(old)return old
    const key=d?'driver/'+d.id:keyOf(c)
    if(!key)return
    // Cabins switches between a Driver and a parked Car around the same
    // matrix. Keep its physical identity and continuing contact episodes.
    if(temporary(key))for(const row of this.rows.values()){
      if(row.car.matrix!==c.matrix||row.b.handle.id!==key)continue
      this.rows.delete(row.car)
      row.car=c;row.driver=d;row.parked=!d;row.goal=0
      this.rows.set(c,row)
      pose(c,row.b)
      return row
    }
    const parked=!d&&this.ctx.city.drive.car!==c
    const q=new Quaternion().setFromRotationMatrix(c.matrix).normalize()
    if(d&&!this.trial){
      const floor=(x:number,z:number)=>this.ctx.plan.floor(x,z)
      const a=floor(c.x+1.36*d.rx,c.z+1.36*d.rz),b=floor(c.x-1.36*d.rx,c.z-1.36*d.rz)
      c.y=(a+b)/2
      const slope=floor(c.x-.8*d.rz,c.z+.8*d.rx)-floor(c.x+.8*d.rz,c.z-.8*d.rx)
      q.setFromEuler(new Euler(Math.atan2(a-b,2.72),c.a,Math.atan2(slope,1.6),'YXZ'))
    }
    const mass=!c.build&&(this.trial||d)?masses[c.body]:handling(c).mass
    const point=new V(0,centre(frame(c)),0).applyQuaternion(q).add(new V(c.x,c.y,c.z))
    const def=chassis(key,frame(c),point.toArray(),c.a,mass)
    def.orientation=q.toArray()
    if(!temporary(key))def.persistenceOwner='driving'
    if(prior){
      const {position,orientation,velocity,spin}=prior
      Object.assign(def,{position,orientation,velocity,spin})
    }
    else if(parked)def.mode='sleeping'
    else def.velocity=new V(0,0,-1).applyQuaternion(q).multiplyScalar(d?.velocity??this.ctx.city.drive.speed).toArray()
    for(const wall of c.parking?.walls??[])this.walls.add(wall)
    const result=this.service.registerBody(def)
    if(!result.ok){
      for(const wall of c.parking?.walls??[])this.walls.delete(wall)
      return
    }
    const b=this.space.bodies.get(idOf(result.handle))!
    b.wheelGrounded=parked
    const row:Row={car:c,b,driver:d,parked,wheels:[],remove:result.remove,goal:0}
    b.wheelSupport=()=>{
      const w=row.wheels.find(w=>w.load>0)
      if(w)return wheelSupport(w)
    }
    this.rows.set(c,row);this.handles.set(b.handle,row)
    if(d||prior){pose(c,b);project(c,b.pose(),b)}
    return row
  }
  private reach(box:Box3){
    const {min,max}=box,r=Math.max(max.x-min.x,max.z-min.z)/2+2.9
    for(const car of this.ctx.city.drive.map.around((min.x+max.x)/2,(min.z+max.z)/2,r)){
      if(!car.parking||this.rows.has(car)||car.x<min.x-2.9||car.x>max.x+2.9||
        car.z<min.z-2.9||car.z>max.z+2.9||car.y>max.y+.3||car.y<min.y-2.1)continue
      this.attach(car)
    }
  }
  unstore(car:Car){
    const row=this.rows.get(car)
    if(row)row.parked=false
    this.dirty=true
  }
  store(car:Car){
    const key=keyOf(car)!
    const old=this.rows.get(car)
    const row=old??this.attach(car)
    if(row){
      row.parked=true
      for(const w of car.parking!.walls)this.walls.add(w)
      if(!temporary(key))this.remember(row)
    }
    this.dirty=true
    if(!old||this.ctx.city.drive.car===car)this.checkpoint=true
  }
  enter(car:Car){
    const row=this.attach(car)
    if(row){
      row.parked=false
      this.service.wake(row.b.handle)
      if(!temporary(row.b.handle.id))this.remember(row)
    }
    this.checkpoint=true
  }
  control(c:Car,input:Input){
    if(!this.trial&&this.waiting.size)this.restore()
    const row=this.attach(c)
    if(!row)return false
    row.parked=false
    this.commands={forward:clamp(input.forward,-1,1),right:clamp(input.right,-1,1)}
    return true
  }
  // Ground loads nearer than streets do, and a body hangs where it ends.
  // Past there traffic moves its own cars, as it does without physics. Cars
  // are drawn within 274 m, so beyond 300 m a body is only work.
  private grounded(d:Driver){
    const {regions}=this.service,{player}=this.ctx
    if(!regions)return true
    if(Math.hypot(player.x-d.x,player.z-d.z)>(this.rows.has(d)?300:280))return false
    if(this.rows.get(d)?.b.suspended)return false
    // The chassis, and how far it can go in a long frame.
    const r=4+d.velocity*.25
    for(const x of [d.x-r,d.x+r])for(const z of [d.z-r,d.z+r])if(!regions.ready(x,z))return false
    return true
  }
  route(t:Traffic,d:Driver,prior:number,slices=1){
    this.traffic=t
    if(!this.grounded(d)){
      const row=this.rows.get(d)
      if(row)this.forget(row)
      return false
    }
    const goal=d.velocity
    d.velocity=prior
    const row=this.attach(d,d)
    if(!row){d.velocity=goal;return false}
    // Traffic divides long frames into planning slices. Each plans from
    // the last solved velocity. Request their full interval of acceleration.
    row.goal=Math.max(0,prior+(goal-prior)*slices)
    return true
  }
  // Where a built vehicle last stood. The caller owns it from here.
  recall(key:string){this.waiting.delete(key);return this.saved.get(key)}
  discard(key:string){this.waiting.delete(key);this.saved.delete(key)}
  private restore(){
    const drive=this.ctx.city.drive
    for(const key of this.waiting){
      // Its maker rebuilds the vehicle and asks for the pose.
      if(key.startsWith(made))continue
      const [x,z]=key.split('/').map(Number)
      if(!Number.isSafeInteger(Math.floor(x))||!Number.isSafeInteger(Math.floor(z))){
        this.waiting.delete(key);this.saved.delete(key);continue
      }
      const car=drive.car?.parking?.key===key?drive.car:
        [...drive.map.around(x,z,1),...drive.obstacles].find(c=>keyOf(c)===key)
      if(!car)continue
      const [east,,south]=this.saved.get(key)!.position
      if(this.service.regions&&!this.service.regions.ready(east,south))continue
      this.waiting.delete(key)
      const parked=drive.car!==car
      if(parked&&!drive.unstore(car))continue
      const row=this.attach(car,undefined,this.saved.get(key))
      if(parked)drive.store(car)
      if(!row)this.saved.delete(key)
    }
  }
  prepare(seconds:number){
    const {drive}=this.ctx.city
    this.space.road.clear()
    if(!this.trial&&this.waiting.size)this.restore()
    const live=new Set(this.traffic?.cars)
    for(const row of this.rows.values()){
      const {car,driver,parked}=row
      if(driver?!live.has(driver):parked?!drive.map.at(car.x,car.z)?.includes(car):car!==drive.car)
        this.forget(row)
    }
    // Query the parked index by swept reach, including fast throws and
    // off-screen drivers. Stationary lots have no per-wheel update cost.
    for(const b of this.space.bodies.values())if(!b.suspended&&b.moving&&(!b.accepts||b.accepts.has('car')))
      for(const l of b.lobes)this.reach(b.swept(l,seconds).expandByScalar(.1))
  }
  private impact(e:Event){
    if(!e.b||!e.normal||!e.closing)return
    for(const h of [e.a,e.b]){
      const row=this.handles.get(h)
      if(!row)continue
      if(row.driver&&e.closing>.75){
        row.driver.stunned=Math.min(1.6,e.closing*.12)
        row.driver.brake=1
      }
      const drive=this.ctx.city.drive
      if(row.car!==drive.car)continue
      const other=h===e.a?e.b:e.a
      // drive.speed already includes this hit, so the contact says whether the car was standing.
      const [vx,,vz]=e.incoming?.[h===e.a?0:1]??[Infinity,0,0]
      if(other.owner==='cars'&&e.closing>.75&&Math.hypot(vx,vz)<.5)drive.shoved=this.ctx.player.elapsed
      const r=this.service.falls?.resident(other)??this.service.throws?.targets.hit(other)
      const direction=h===e.a?1:-1
      if(r)drive.impact?.(r,direction*e.closing*e.normal[0],direction*e.closing*e.normal[2])
    }
  }
  private request(row:Row):Request{
    const {b,driver,parked}=row,speed=b.v.dot(forward(b))
    const grip=1.35
    if(driver){
      const acceleration=clamp(((driver.stunned?0:row.goal)-speed)/dt,-5.12,driver.acceleration)
      return {acceleration,yaw:steer(driver,this.traffic!),grip}
    }
    const drive=this.ctx.city.drive,tune=drive.profile
    if(parked||!this.commands)return {acceleration:-speed/dt,yaw:0,grip}
    const {forward:throttle,right}=this.commands
    // A few mm/s of suspension settling on a grade must not trap
    // the accelerator in the reverse-direction braking branch.
    const braking=drive.braking||Math.abs(speed)>.03&&speed*throttle<0
    drive.moving!.brake=+braking
    const coast=1.23+.0015*speed**2+(tune.electric?.76:0)
    const power=throttle<0?4.6:tune.acceleration*(1-.71*(Math.abs(speed)/tune.top)**1.7)
    const limit=braking?tune.brake:coast
    const acceleration=braking||Math.abs(throttle)<.05?-clamp(speed/dt,-limit,limit):
      clamp(power*throttle,(-10-speed)/dt,(tune.top-speed)/dt)
    return {acceleration,yaw:-speed*right*tune.steer/(1+.0045*speed**2),grip}
  }
  before(space:Space,solver:Solver){
    if(this.rows.size)this.roll(space,solver)
    this.ctx.physics.ground?.settle()
  }
  private roll(space:Space,solver:Solver){
    const {ground}=this.ctx.physics
    const supports=nearbySupports(space.bodies.values())
    const apply=(b:Body,v:V,point:V)=>{
      if(b.mode==='sleeping')solver.wake(b)
      b.loads.push({point,v,steps:1})
    }
    for(const row of this.rows.values()){
      const {b,car}=row
      if(b.suspended)continue
      let supplied=row.supplied,request:Request|undefined,neighbours:Body[]|undefined
      if(!supplied&&this.model&&b.mode==='awake'){
        const {x,y,z}=b.p,near=supports(b)
        request=this.request(row)
        try{
          const result=this.model(b,(hub,r)=>this.road.sample(hub,near,r??car.build?.radius),{...request},car)
          if(result){
            const force=vec(result.force),torque=vec(result.torque)
            supplied=wheelSet(result.samples,h=>h===b.handle?undefined:space.bodies.get(idOf(h)))
            if(force.lengthSq())apply(b,force,b.p.clone())
            if(torque.lengthSq())b.loads.push({v:torque,steps:1})
          }
        }catch{ /* Reject the whole step before applying any model load. */ }
        // A model can decline the car or move its centre while fitting it.
        // Both suspension paths use the same support snapshot at a given point.
        if(x===b.p.x&&y===b.p.y&&z===b.p.z)neighbours=near
      }
      if(supplied){
        row.supplied=undefined
        if(supplied.every(w=>!w.support||space.bodies.get(w.support.key)===w.support&&w.support.revision===w.revision)){
          if(b.mode==='sleeping')solver.wake(b)
          row.wheels=supplied
          b.wheelPlane=undefined
          if(b.lobes.some(l=>l.clearance)){
            const loaded=supplied.filter(w=>w.load>0)
            if(loaded.length>=2){
              const point=new V(),normal=new V()
              for(const w of loaded){point.add(w.point);normal.add(w.normal)}
              b.wheelPlane={point:point.divideScalar(loaded.length),normal:normal.normalize()}
            }
          }
          b.wheelGrounded=supplied.some(w=>w.load>0&&!w.support?.mobile&&!w.support?.moving)
          for(const w of supplied){
            const {support,point,force}=w
            w.slip=b.pointVelocity(point)
            if(support)w.slip.sub(support.pointVelocity(point))
            apply(b,force,point)
            if(support?.im)apply(support,force.clone().negate(),point)
          }
          // Its owner has already put the ground into these forces.
          ground?.rolled(b.handle,supplied)
          continue
        }
      }
      if(b.mode==='sleeping'){
        const throttle=row.parked?0:row.driver?row.goal:this.commands?.forward??0
        const changed=row.wheels.some(({point,support,revision})=>support?
          support.moving||support.revision!==revision||space.bodies.get(support.key)!==support:
          Math.abs(this.ctx.plan.floor(point.x,point.z)-point.y)>1e-5)
        if(!throttle&&!changed&&row.wheels.length)continue
        if(throttle||changed)solver.wake(b)
      }
      const near=neighbours??supports(b)
      b.wheelPlane=undefined
      row.wheels=suspension(b,frame(car),hub=>this.road.sample(hub,near,car.build?.radius,this.contact),this.tyres)
      b.wheelGrounded=row.wheels.some(w=>w.load>0&&!w.support?.mobile&&!w.support?.moving)
      if(b.mode==='sleeping'){
        if(b.wheelGrounded||b.support)continue
        solver.wake(b)
      }
      tyreForces(b,row.wheels,request??this.request(row),apply,ground?.treads(b.handle,row.wheels),this.tyres)
      ground?.rolled(b.handle,row.wheels)
    }
  }
  after(){
    for(const {car,b,driver:d,parked} of this.rows.values()){
      if(parked||b.suspended)continue
      const {x,z}=car
      pose(car,b)
      const v=b.v.dot(forward(b))
      const dx=car.x-x,dz=car.z-z,distance=Math.hypot(dx,dz)
      if(d){
        d.rx=-Math.sin(car.a);d.rz=-Math.cos(car.a)
        d.velocity=Math.max(0,v);d.wheel=wrap(d.wheel-Math.sign(v)*distance/radius)
        const t=this.traffic!
        if(!progress(d,t,dx,dz)){
          const i=t.cars.indexOf(d)
          if(i>=0)t.cars.splice(i,1)
        }
      }else{
        const drive=this.ctx.city.drive
        if(car!==drive.car)continue
        drive.speed=Math.abs(v)<1e-6?0:v
        drive.distance+=distance
        drive.moving!.wheel=wrap(drive.moving!.wheel-Math.sign(v)*distance/(car.build?.radius??radius))
        if(Math.abs(v)<.005)drive.braking=false
      }
    }
  }
  finish(seconds:number){
    this.ctx.physics.ground?.publish()
    const {city,player:p}=this.ctx,{drive,cam}=city
    for(const row of this.rows.values()){
      const {car,b,parked,driver}=row
      if(b.suspended)continue
      if(parked){
        const point=reference(frame(car),b.p,b.q,b)
        if(Math.hypot(point.x-car.x,point.y-car.y,point.z-car.z)<1e-7&&b.mode==='sleeping'){
          // The parking survey sinks tyres 12 mm until we know the actual
          // wheel contacts. On ordinary grades, show the same stance as an
          // awake chassis without moving its walls or saving a new pose.
          if(car.suspension||car.build||car.matrix.elements[13]!==car.y-.012||
            (car.x-p.x)**2+(car.z-p.z)**2>=43**2||
            car.matrix.elements[5]<.99||row.wheels.length!==4||
            row.wheels.some(w=>!w.world||Math.abs(w.compression-.2)>.025))continue
          this.dirty=true
        }else{
          if(!drive.unstore(car))continue
          pose(car,b);drive.store(car)
        }
      }
      project(car,b.interpolate(this.service.remaining),b)
      const travel=car.suspension??=[0,0,0,0]
      travel.fill(-.2)
      for(const w of row.wheels)travel[w.index]=clamp(w.compression-.2,-.2,.2)
      if(!driver&&!parked&&drive.car===car){
        const m=drive.moving!
        Object.assign(m,{x:car.x,y:car.y,z:car.z,rx:-Math.sin(car.a),rz:-Math.cos(car.a),suspension:travel})
        if(this.commands){
          p.teleport(car.x,car.y,car.z,car.a)
          p.vx=b.v.x;p.vz=b.v.z
          cam.yaw+=wrap(car.a-cam.yaw)*(1-Math.exp(-seconds*5))
        }
      }
    }
    this.commands=undefined
    if(this.traffic){
      this.traffic.cells.cells.clear()
      for(const d of this.traffic.cars)this.traffic.cells.add(d,d.x,d.z,10)
      this.traffic.observed(p.elapsed)
      this.traffic.refreshVehicles(p)
    }
    if(this.dirty){city.motors.update(p.x,p.z);this.dirty=false}
    if(this.checkpoint){this.checkpoint=false;if(!this.trial)this.ctx.checkpoint()}
  }
  private remember({b}:Row){
    const key=b.handle.id
    // Saves still use the original chassis centre. A handling model can
    // move the CG again on restore without shifting the mesh a second time.
    const origin=b.center.clone().negate().applyQuaternion(b.q).add(b.p)
    this.saved.set(key,{key,position:origin.toArray(),orientation:b.q.toArray(),velocity:b.pointVelocity(origin).toArray(),spin:b.w.toArray()})
  }
  save(){
    for(const row of this.rows.values())if(this.saved.has(row.b.handle.id))this.remember(row)
    return [...this.saved.values()]
  }
  dispose(){
    this.model=undefined;this.unsubscribe();this.space.reach=undefined;this.space.road.clear()
    this.rows.clear();this.handles.clear();this.traffic=undefined
  }
}
