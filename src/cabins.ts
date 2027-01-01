import {importSeat} from './things/sitting-leaning-lying-poses/city.ts'
import {hosts} from './things/vehicle-framework/providers.ts'
import type {Fitting} from './things/vehicle-enter-and-exit/fittings.ts'
import {mask,paneCut,bumperCut} from './things/vehicle-framework/projection.ts'
import {label as words} from './things/localized-text-system/city.ts'
import {clearPull,extract,canOpen,latch,opened,openPanel,openingStep} from './driver-contact.ts'
import type {Reaction} from './encounters.ts'
import type {Motors} from './motors.ts'
import {Quaternion,Vector3,Vector4,Group,Color,Mesh,MeshPhongMaterial,MixOperation,DoubleSide,type Object3D} from 'three'
import {Person} from './people.ts'
import {reach} from './gestures.ts'
import {local,smooth,wrap} from './geo.ts'
import {roofs,widths,lengths} from './road-contact.ts'
import type {Traffic,Driver} from './traffic.ts'
import type {Walker,Physics} from './physics.ts'
import type {Connections} from './connections.ts'
import type {Car} from './stalls.ts'

export class Cabins {
  group=new Group()
  private pool=new Map<number,Person[]>()
  pulling?:{driver:Driver,start:number,x:number,z:number,y:number,reverseAt?:number,origin?:{x:number,z:number},phase:'open'|'remove'|'vacant'|'enter',car?:Car}
  private displaced=new WeakMap<Car,Driver>()
  returning?:{car:Car,driver:Driver,start:number,actor:Reaction}
  exiting?:{car:Car,start:number,sign:number,x:number,y:number,z:number,v:number}
  exit(city:Connections){
    if(city.activity&&!city.activity.can('exit',{owner:'transport',speed:city.drive.brakeBeforeExit?city.drive.exitSpeed:0}).allowed)return
    const car=city.drive.car
    const landing=car&&city.drive.landing(undefined,car,0,false,city.p.standY,undefined,exit=>
      this.clearExit(city,car,exit)&&!this.stepOccupied(city,car,exit))
    if(!car||!landing){city.notify(words('cabins.notice.stop-where-there-is-room-by-a-door'));return}
    if(city.transfers&&!city.transfers.exit(car,landing.sign))return
    city.drive.halt()
    this.exiting={car,start:city.p.elapsed,...landing}
  }
  // Choose a foothold whose whole step from the sill avoids people, so a
  // later spot beside someone does not take the player through them.
  stepOccupied(city:Connections,car:Car,landing:{x:number,y:number,z:number,sign:number},offset=0){
    const [x,z]=local(car.x,car.z,car.a,landing.sign*.9,offset)
    return this.landingOccupied(city,landing,{x,z})
  }
  landingOccupied(city:Connections,landing:{x:number,y:number,z:number},from:{x:number,z:number}=landing){
    const dx=landing.x-from.x,dz=landing.z-from.z,span=dx*dx+dz*dz
    const gap=(x:number,z:number)=>{
      const k=span?Math.max(0,Math.min(1,((x-from.x)*dx+(z-from.z)*dz)/span)):1
      return Math.hypot(x-from.x-dx*k,z-from.z-dz*k)
    }
    // The station cast and the waiting motorcycle guest are drawn outside the crowd.
    const station=city.crowd?.station,guest=hosts.get(city)?.cycles?.waitingGuest
    if(guest&&gap(guest.x,guest.z)<.62&&
      Math.abs(city.drive.phys.height(guest.x,guest.z)-landing.y)<1.6)return true
    if(station?.residents.some(r=>(r!==station.officer||station.onFoot)&&gap(r.x,r.z)<.62&&
      Math.abs(city.drive.phys.plan.floor(r.x,r.z)-landing.y)<1.6))return true
    const near=({x,y,z}:{x:number,y:number,z:number})=>
      Math.abs(y-landing.y)<1.6&&gap(x,z)<.33+.29
    return city.crowd?.selected?.some(r=>!r.seat&&r.action!=='seated'&&r.actor?.person?.group?.visible&&near(r))||
      [...city.crowd?.encounters?.active?.values()??[]].some(near)
  }
  clearExit(city:Connections,car:Car,exit:{sign:number,v:number}){
    // Include people on foot in the sweep and sill check, even when
    // their traffic driver has already been removed from the queue.
    for(const f of city.crowd?.encounters?.active?.values()??[]){
      const [u,v]=local(0,0,-car.a,f.x-car.x,f.z-car.z)
      if(Math.abs(f.y-car.y)<1.6&&u*exit.sign>0&&u*exit.sign<2.28&&v> -1.47&&v<exit.v+.69)return false
    }
    return true
  }
  private doors=new Map<number,ReturnType<typeof opening>>()
  showDoor(motors:Motors,time:number,entry?:{car:Car,sign:number,fraction:number,tug:number,rear:boolean,slide:boolean,fit?:Fitting,trim?:Object3D,closed?:boolean}){
    for(const d of this.doors.values())d.root.visible=false
    const driver=entry?.car||this.exiting?.car||this.returning?.car||this.pulling?.driver
    // An open frame has no door to swing.
    if(!driver||driver.build)return
    const side=entry?.sign??this.exiting?.sign??-1,rear=!!entry?.rear,fit=entry?.fit
    const key=(fit?.slide?512:0)+(entry?.closed?256:0)+(fit?.body??driver.body)+(side>0?4:0)+(rear?8:0)+(entry?.slide?16:0)+(fit?32+64*fit.treads.length:0)
    let d=this.doors.get(key)
    if(!d){
      d=opening(driver,motors,side,rear,fit,entry?.trim,entry?.closed)
      this.doors.set(key,d)
      motors.group.add(d.root)
    }
    const age=entry?0:this.exiting?time-this.exiting.start:this.returning?time-this.returning.start:this.elapsed(time)
    d.tug.value=entry?.tug??0
    d.root.matrix.copy(driver.matrix);d.root.matrixWorldNeedsUpdate=true
    d.root.visible=true;d.paint.setHex(driver.coat)
    d.conditionMask.copy(mask(driver.matrix))
    d.travel.fromArray(driver.suspension??[0,0,0,0])
    if(entry){
      d.hinge.rotation.y=entry.slide?0:side*1.14*entry.fraction
      d.hinge.position.z=(rear?.18:-.92)+(entry.slide?entry.fraction:0)
      d.hinge.position.x=side*(widths[fit?.body??driver.body]+(entry.slide?.14*smooth(0,.16,entry.fraction):0))
      return driver
    }
    if(this.exiting){
      d.hinge.rotation.y=side*1.14*smooth(0,.34,age)*smooth(1.3,.92,age)
      return driver
    }
    if(this.returning){
      d.hinge.rotation.y=-1.14*smooth(0,.35,age)*smooth(1.46,1.16,age)
      return driver
    }
    const phase=this.pulling!.phase
    d.hinge.rotation.y=-1.14*(phase==='open'?smooth(0,.36,age-latch):smooth(-.36,0,age)*(phase==='enter'?smooth(1.05,.79,age):1))
    return driver
  }
  models:Object3D[]
  constructor(street:Object3D[],student:Object3D){
    this.models=[...street,student]
  }
  *eligibleDoors(traffic:Traffic,p:Walker,phys:Physics){
    if(this.pulling||this.returning)return
    for(const d of traffic.visible){
      if(d===traffic.handoff||d.velocity>.85||Math.abs(p.y-d.y)>.63||Math.abs(d.x-p.x)>3||Math.abs(d.z-p.z)>3)continue
      const [u,v]=local(0,0,-d.a,p.x-d.x,p.z-d.z)
      if(u>-.87||u< -2.12||Math.abs(v)>1.1)continue
      const [x,z]=local(d.x,d.z,d.a,-1.87,v>.34?-.68:1.02)
      if(phys.blocked(x,d.y+.18,z,.32,1.52)||phys.wet(x,z)||Math.abs(phys.height(x,z)-d.y)>.42)continue
      if(!canOpen(d,p,phys))continue
      yield {driver:d,start:p.elapsed,x,z,y:phys.height(x,z)}
    }
  }
  nearby(traffic:Traffic,p:Walker,phys:Physics){return this.eligibleDoors(traffic,p,phys).next().value||undefined}
  start(traffic:Traffic,p:Walker,phys:Physics,driver?:NonNullable<ReturnType<Cabins["nearby"]>>["driver"]){
    const q=driver?[...this.eligibleDoors(traffic,p,phys)].find(q=>q.driver===driver):this.nearby(traffic,p,phys)
    if(!q)return
    this.pulling={...q,phase:'open',origin:{x:p.x,z:p.z}}
    q.driver.velocity=0;q.driver.stunned=1.5
    p.heading=q.driver.a-Math.PI/2
  }
  resume(car:Car,city:Connections){
    const driver=this.displaced.get(car),p=city.p
    if(!driver||this.returning||this.pulling||city.drive.nearby(p,car)!==car)return false
    // The same car may have been driven and parked elsewhere since removal.
    Object.assign(driver,car)
    this.pulling={driver,car,x:p.x,z:p.z,y:p.y,start:p.elapsed+.36,phase:'enter'}
    p.heading=car.a-Math.PI/2
    city.motors.openDoor=car
    city.motors.update(p.x,p.z)
    return true
  }
  // Retrace the same poses. Negative time closes the door after the
  // occupant reaches the seat or the player reaches the pavement.
  private elapsed(time:number){
    const q=this.pulling!
    return (q.reverseAt===undefined?time:2*q.reverseAt-time)-q.start
  }
  retreat(time:number){
    const q=this.pulling
    if(!q||q.reverseAt!==undefined)return
    if(q.phase==='open')q.start=Math.max(q.start,time-opened)
    if(q.phase==='vacant')q.start=time
    q.reverseAt=time
  }
  prompt(time:number){
    const q=this.pulling
    if(!q||q.reverseAt!==undefined)return
    if(q.phase==='open'&&time-q.start>=opened)return 'Pull driver out'
    if(q.phase==='vacant')return 'Get in car'
  }
  advance(time:number){
    const q=this.pulling
    if(!q||!this.prompt(time))return
    q.phase=q.phase==='open'?'remove':'enter'
    q.start=time
  }
  cancel(city:Connections){
    city.transfers?.cancel()
    this.exiting=undefined
    if(!this.pulling)return
    this.pulling.driver.stunned=0
    this.pulling=undefined
    if(city.motors.openDoor){
      city.motors.openDoor=undefined
      city.motors.update(city.p.x,city.p.z)
    }
  }
  private returnDriver(traffic:Traffic,p:Walker,city:Connections){
    const r=this.returning
    if(r){
      if(p.elapsed-r.start<1.46)return
      this.latch?.(r.car,-1)
      if(city.drive.unstore(r.car)){
        this.displaced.delete(r.car)
        r.driver.stunned=0
        traffic.cars.push(r.driver)
      }else{
        r.actor.walking=r.car.a
        city.crowd.encounters.active.set(r.actor.id,r.actor)
        city.crowd.next=0
      }
      this.returning=undefined
      city.motors.openDoor=undefined
      city.motors.update(p.x,p.z)
      return
    }
    if(city.drive.car||!city.crowd)return
    const active=city.crowd.encounters.active
    for(const [id,f] of active){
      const car=f.vehicle
      if(!car||f.walking!==undefined)continue
      const driver=this.displaced.get(car)
      if(!driver){
        f.walking=car.a
        continue
      }
      if(f.mode!=='return'||Math.hypot(f.x-f.home.x,f.z-f.home.z)>=.14)continue
      const phys=city.drive.phys
      // Check the swept door and the standing position against current traffic.
      if([[-1.5,-.82],[-1.72,-.38],[-1.51,.03]].some(([u,v])=>{
        const [x,z]=local(car.x,car.z,car.a,u,v)
        const queued=traffic.visible.some(d=>{
          if(Math.abs(d.x-x)>4||Math.abs(d.z-z)>4||Math.abs(d.y-car.y)>1.5)return false
          const [side,along]=local(0,0,-d.a,x-d.x,z-d.z)
          return Math.abs(side)<widths[d.body]+.29&&Math.abs(along)<lengths[d.body]+.29
        })
        return queued||phys.blocked(x,car.y+.18,z,.27,1.51)||phys.wet(x,z)||
          Math.abs(phys.height(x,z)-car.y)>.42||Math.hypot(p.x-x,p.z-z)<.61
      }))continue
      this.returning={car,driver,start:p.elapsed,actor:f}
      active.delete(id)
      city.crowd.next=0
      city.motors.openDoor=car
      city.motors.update(p.x,p.z)
      return
    }
  }
  latch?:(car:Car,sign:number)=>void
  step(traffic:Traffic,p:Walker,city:Connections){
    const exit=this.exiting
    if(exit){
      const t=p.elapsed-exit.start,c=exit.car
      const k=smooth(.26,.92,t)
      p.x=c.x+(exit.x-c.x)*k;p.z=c.z+(exit.z-c.z)*k;p.y=c.y+(exit.y-c.y)*k
      if(t<1.3){
        // The transient vehicle grid is rebuilt before each cabin step.
        const at=(v:number)=>local(c.x,c.z,c.a,exit.sign*1.61,v)
        const grid=city.drive.phys.vehicles
        if(grid){
          const door=grid.line(at(-.88),at(exit.v),.37,c.y-.1,c.y+1.55,false)
          const sill=grid.line(local(c.x,c.z,c.a,exit.sign*.9,0),at(exit.v),.37,c.y-.1,c.y+1.55,false)
          // Reserve the exit for pedestrians and other vehicles, without
          // pushing the car away from its own door during the exit.
          city.drive.phys.bodies?.cars?.door(c,door)
          city.drive.phys.bodies?.cars?.door(c,sill)
        }
      }else{
        this.latch?.(c,exit.sign)
        this.exiting=undefined
        // A bump can move the reserved spot. Recheck it before releasing
        // the seat and at the exact floor that park uses for the transfer.
        const landing=city.drive.landing(exit.sign,c,0,false,p.standY,exit.v)
        if(landing&&!this.landingOccupied(city,landing))
          city.leave(false,exit.sign,exit.v,(x,y,z)=>!this.landingOccupied(city,{x,y,z}))
        if(city.drive.car){city.transfers?.cancel();p.teleport(c.x,c.y,c.z,c.a)}
      }
      return
    }
    const q=this.pulling
    if(!q)return this.returnDriver(traffic,p,city)
    const d=q.driver,t=this.elapsed(p.elapsed)
    if(city.activity&&city.activity.read().action?.subtype!=='door'&&!city.canDrive()||city.out||city.open||Math.hypot(q.x-p.x,q.z-p.z)>2||(!q.car&&!traffic.cars.includes(d))){
      this.cancel(city)
      return
    }
    d.stunned=1
    if(q.phase==='open'&&q.origin){
      const phys=city.drive.phys
      const [x,z]=openingStep(d,q.origin,t)
      if(phys.blocked(x,p.y+.15,z,.3,1.55)||phys.wet(x,z)){
        this.retreat(p.elapsed)
      }else{
        p.x=x;p.z=z;p.y=phys.height(x,z)
      }
    }
    if(q.reverseAt!==undefined){
      if(t<=(q.phase==='open'?0:-.36))this.cancel(city)
      return
    }
    if(t>5){this.retreat(p.elapsed);return}
    if(q.phase==='remove'&&!clearPull(d,p,city.drive.phys,local(0,0,-d.a,q.x-d.x,q.z-d.z)[1])){
      this.retreat(p.elapsed)
      return
    }
    if(q.phase==='remove'&&t+1e-9>=.84){
      const evidence=city.perception?.prepare('driver',{x:q.x,y:q.y,z:q.z,id:800000+d.id})
      const key='driver/'+d.id
      q.car={x:d.x,y:d.y,z:d.z,a:d.a,body:d.body,coat:d.coat,matrix:d.matrix,
        parking:{key,half:widths[d.body],len:lengths[d.body],top:roofs[d.body],walls:[]}}
      traffic.cars.splice(traffic.cars.indexOf(d),1)
      const i=traffic.visible.indexOf(d)
      if(i>=0)traffic.visible.splice(i,1)
      this.displaced.set(q.car,d)
      city.motors.openDoor=q.car
      city.drive.store(q.car)
      const actor=city.crowd.encounters.strike({id:800000+d.id,x:q.x,z:q.z,y:q.y,a:d.a+Math.PI/2,rank:-12,action:'walk'},p.elapsed,false,undefined,true)
      if(actor){
        actor.vehicle=q.car
        // Return to the front handle, clear of the arc of the opening door.
        const [x,z]=local(d.x,d.z,d.a,-1.53,.29)
        actor.home={x,z,y:q.y}
      }
      city.crowd.next=0
      city.state.incident('Assault',15,evidence?.()??city.witnesses(),800000+d.id)
      q.phase='vacant';q.start=p.elapsed
    }else if(q.phase==='enter'&&q.car&&t+1e-9>=1.05){
      this.latch?.(q.car,-1)
      const key=q.car.parking!.key
      const theft=!city.state.data.custody&&!city.state.data.keys.includes(key)&&!city.state.data.taken.includes(key)
      const evidence=theft?city.perception?.entry(q.car):undefined
      const gesture=city.activity?.read().action
      if(gesture?.target==='gesture'&&gesture.subtype==='door')city.activity!.finish(gesture.token)
      const authorize=()=>city.state.access(key,false,evidence?.()??city.witnesses())
      if(city.transfers?city.boardCar(q.car,authorize):city.drive.enter(q.car,p,city.cam,authorize)){
        const owner=city.crowd.encounters.active.get(800000+d.id)
        if(owner)owner.walking=d.a
        city.life.product=undefined
      }
      this.cancel(city)
      return
    }
  }
  update(traffic:Pick<Traffic,'visible'>,p:Walker,city:Connections,avatar:Person,mobile:boolean){
    const q=this.pulling
    if(q&&!q.car&&q.phase==='open'){
      const t=this.elapsed(p.elapsed)
      const door=this.doors.get(q.driver.body)
      if(door&&q.origin)openPanel(avatar,q.driver,q.origin,city.drive.phys,t,door.hinge.children[0])
    }
    for(const list of this.pool.values())for(const person of list)person.group.visible=false
    const near=traffic.visible.filter(d=>Math.abs(p.x-d.x)<32&&Math.abs(p.z-d.z)<32)
    const dist=(d:Driver)=>(p.x-d.x)**2+(p.z-d.z)**2
    near.sort((a,b)=>dist(a)-dist(b))
    const show=(car:Car,id?:number,t=0)=>{
      const seatX=car.build?0:-.374,seatY=car.build?car.build.top-.99:city.passage?.driverFit(car)?.seatY??(.12+(roofs[car.body]-1.46)*.79)
      const role=id===undefined?this.models.length-1:city.crowd.outfit({id,action:'walk',x:0,y:0,z:0,a:0,rank:0})
      const look=id===undefined?{palette:-1,scale:1,width:1}:city.crowd.appearance(role,id)
      let list=this.pool.get(role)
      if(!list)this.pool.set(role,list=[])
      let person=list.find(v=>!v.group.visible)
      if(!person){
        person=new Person(this.models[role],look.palette)
        this.group.add(person.group);list.push(person)
      }
      if(id!==undefined)person.outfit(look.palette)
      const entering=id===undefined&&q?.phase==='enter'
      const exit=id===undefined?this.exiting:undefined
      const removing=q?.driver===car&&q.phase==='remove'
      const k=removing?smooth(.19,.75,t):smooth(.07,.69,t),stand=removing?smooth(.25,.71,t):smooth(.4,.82,t)
      const back=id!==undefined&&this.returning?.car===car?this.returning.actor:undefined
      const [u,v]=back?local(0,0,-car.a,back.x-car.x,back.z-car.z):exit?[1.61*exit.sign,exit.v]:entering?local(0,0,-car.a,p.x-car.x,p.z-car.z):q?.driver===car?local(0,0,-car.a,q.x-car.x,q.z-car.z):[-1.7,.39]
      // Clear the front door opening before turning along the pavement.
      const along=removing?smooth(.43,.8,t):smooth(.53,1,k)
      const [x,z]=local(car.x,car.z,car.a,seatX+(u-seatX)*k,-.11*Math.sin(Math.PI*k)+.04+(v-.04)*along)
      const pavement=back?.y??exit?.y??(entering?p.y:q?.driver===car?q.y:car.y)
      const y=car.y+(pavement-car.y)*stand+seatY*(1-stand)
      person.resident(id===undefined?['player','car']:['city',id])
      person.group.userData.resident=id
      person.group.visible=true
      person.group.scale.setScalar(.83+(look.scale-.83)*stand)
      person.group.scale.x*=look.width
      let heading=car.a+(exit?.sign??-1)*Math.PI*.5*k*(exit?smooth(1.28,.85,p.elapsed-exit.start):1)
      if(removing)heading=car.a+Math.PI*.5*smooth(.19,.5,t)
      if(back)heading+=wrap(back.a-heading)*smooth(.86,1.16,t)
      person.group.rotation.set(0,0,0)
      person.pose({x,y,z,heading,elapsed:p.elapsed,land:0,moving:0,phase:0,running:0,vy:0,grounded:true},()=>y,false,'seated')
      if(!k&&!stand)importSeat(person,10,p.elapsed)
      // The restrained driver belongs to the interpolated seat frame.
      // Blend out its roll and pitch as the cabin owner crosses the sill.
      if(city.drive.phys.bodies?.cars?.owns(car)&&k<1){
        const seat=new Vector3(seatX,seatY,.04).applyMatrix4(car.matrix)
        const rotation=new Quaternion().setFromRotationMatrix(car.matrix)
        person.group.position.lerp(seat,1-k)
        person.group.quaternion.slerp(rotation,1-k)
      }
      person.bones.Hips.position.y+=.34*stand
      for(const side of ['L','R']){
        person.bones['Thigh'+side].rotation.x*=1-stand
        person.bones['Shin'+side].rotation.x*=1-stand
        person.bones['Foot'+side].rotation.x*=1-stand
      }
      person.bones.Spine.rotation.z=-.34*Math.sin(k*Math.PI)
      for(const right of [true,false])reach(person,right,right?.17:-.17,1.16,-.59,1-k)
      if(back){
        const grip=smooth(1.16,.96,t)*smooth(.51,.82,t)
        reach(person,false,-.36,1.01,-.56,grip)
      }
      if(removing)extract(person,avatar,car,p,city.drive.phys,t,v)
      person.footShade.visible=false
    }
    const r=this.returning
    if(r)show(r.car,800000+r.driver.id,1.16-(p.elapsed-r.start))
    if(q&&!q.car)show(q.driver,800000+q.driver.id,q.phase==='remove'?this.elapsed(p.elapsed):0)
    for(const d of near.slice(0,mobile?5:10))if(d!==q?.driver)show(d,800000+d.id)
    if(q?.phase==='enter'&&q.car)show(q.car,undefined,.84-this.elapsed(p.elapsed))
    if(city.drive.car&&!city.passage?.active)show(city.drive.car,undefined,this.exiting?p.elapsed-this.exiting.start-.21:0)
    for(const list of this.pool.values())for(const person of list)if(!person.group.visible&&person.body)person.releaseRig()
  }
}

// During an extraction, split the same Blender shell and glazing along the
// driver's door reveals. All other vehicles stay in their instanced batches.
function opening(car:Car,motors:Motors,side:number,rear:boolean,fit?:Fitting,trim?:Object3D,closed=false){
  const root=new Group(),hinge=new Group(),k=fit?.body??car.body
  root.matrixAutoUpdate=false
  hinge.position.set(side*widths[k],0,rear?.18:-.92)
  root.add(hinge)
  if(fit&&trim){
    const add=(name:string,leaf=false)=>{
      const mesh=trim.getObjectByName(name)!.clone() as Mesh
      mesh.material=new MeshPhongMaterial({vertexColors:true})
      if(leaf)mesh.position.copy(hinge.position).negate()
      ;(leaf?hinge:root).add(mesh)
    }
    if(fit.treads.length)add('rises'+fit.treads.length)
    if(fit.rear){add('bench');add('pull',rear&&side<0)}
    if(fit.slide)add('rail')
  }
  const tug={value:0},belt=[.944,1.089,.972,.917][k]
  const conditionMask=new Vector4(),paint=new Color(car.coat),travel=new Vector4(0,0,0,0)
  for(const leaf of closed?[false]:[false,true])for(const glass of [false,true]){
    const geometry=(glass?motors.panes:motors.bins)[k].geometry
    const mat=new MeshPhongMaterial({side:DoubleSide,vertexColors:!glass,transparent:glass,
      opacity:glass?.245:1,depthWrite:!glass,color:glass?0x7190a0:0xffffff,
      envMap:motors.sky.renderTarget.texture,reflectivity:glass?.32:.073,combine:MixOperation})
    mat.customProgramCacheKey=()=>[leaf,glass,side,rear,fit?.lift,closed].join('/')
    mat.onBeforeCompile=shader=>{
      // The weather layer identifies the same motor geometry while the
      // door is open. Preserve its material ID and the solved wheel travel.
      const surface=glass?'':'flat varying float typeID; '
      shader.uniforms.conditionMask={value:conditionMask}
      shader.uniforms.travel={value:travel}
      shader.uniforms.coat={value:paint}
      shader.uniforms.belt={value:belt}
      // Keep the underside of the Blender roof loft on the fixed shell.
      shader.uniforms.roof={value:[1.473,1.772,1.574,1.421][k]-.084}
      shader.uniforms.handleTug=tug
      shader.vertexShader=surface+'varying vec3 panelPos; '+(glass?'':'attribute float _surface; attribute vec2 _axle; uniform vec3 coat; uniform vec4 travel; uniform float handleTug,belt; ')+'\n'+shader.vertexShader
        .replace('#include <begin_vertex>','#include <begin_vertex>\npanelPos=position;'+(fit?.lift?'transformed.y+='+fit.lift+'*smoothstep(0.76,1.17,position.y);':'')+(glass?'':`
          typeID=_surface;
          if (_surface==3. && abs(position.z-.033)<.10 && abs(position.y-belt+.124)<.025)
            transformed.x+=sign(position.x)*handleTug;
          if(_axle.x>0.){
            vec2 pairTravel=_axle.y<0.?travel.xy:travel.zw;
            transformed.y+=position.x<0.?pairTravel.x:pairTravel.y;
          }
        `))
        .replace('#include <color_vertex>','#include <color_vertex>\n'+(glass?'':'if (_surface==1.) vColor.rgb*=coat;'))
      shader.fragmentShader=surface+'varying vec3 panelPos; uniform vec4 conditionMask; uniform float belt,roof;\n'+shader.fragmentShader
        .replace('#include <clipping_planes_fragment>',`
          ${glass?paneCut:bumperCut}
          vec3 q=panelPos;
          float top=smoothstep(belt,roof,q.y);
          bool door=q.x*${side.toFixed(1)}>.53 && q.y>.22 && q.y<roof && ${rear?'q.z>.18 && q.z<1.21-.18*top && (q.z<.99 || q.y>.78)':'q.z<.18 && q.z>-.92+.53*top'};
          if(${closed?'false':leaf?'!door':'door'})discard;
        `)
    }
    const part=new Mesh(geometry,mat)
    if(leaf)part.position.copy(hinge.position).negate()
    ;(leaf?hinge:root).add(part)
  }
  return {root,hinge,paint,travel,conditionMask,tug}
}
