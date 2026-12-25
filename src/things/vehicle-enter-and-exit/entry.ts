import type {Cabins} from '../../cabins.ts'
import {exitClock,clearSweep} from './exit.ts'
import {residents} from './residents.ts'
import {ref,literal} from '../localized-text-system/index.ts'
import {widths,roofs} from '../../road-contact.ts'
import {Vector3} from 'three'
import {local,smooth,wrap} from '../../geo.ts'
import {reach} from '../../gestures.ts'
import type {Car} from '../../stalls.ts'
import type {Person} from '../../people.ts'
import type {Context} from '../feature-modules/index.ts'
import type {VehicleService} from '../vehicle-framework/index.ts'
import {vehicleLabs} from '../vehicle-framework/lab.ts'
import {sequence,type Event} from './sequence.ts'
import type {PlayerActivity} from '../player-activity-state/index.ts'
import type {TextService} from '../localized-text-system/index.ts'
import {clear} from '../interaction-arbitration/geometry.ts'

type Choice=NonNullable<ReturnType<Entry['preview']>>
type Track=NonNullable<ReturnType<typeof sequence>>
type Attempt={choice:Choice,track:Track,token:string,authorize:()=>boolean,release:()=>void,age:number,stance?:number,neutral:boolean}
export class Entry{
  private exit?:ReturnType<Entry['planExit']>
  private leaf?:import('../../physics.ts').Barrier
  // Transit rebuilds the dynamic grid once per frame. Retire only this
  // lease before the next landing check, leaving other traffic in place.
  private releaseLeaf(){
    if(this.leaf)this.leaf.breached=true
    this.leaf=undefined
  }
  presentExit(){
    const e=this.exit
    if(!e||e.clock.fraction<=0)return
    const {car:c,sign}=e,{physics}=this.ctx,a=1.14*e.clock.fraction
    const x=sign*widths[c.body]
    this.leaf=physics.vehicles.line(local(c.x,c.z,c.a,x,-.92),
      local(c.x,c.z,c.a,x+sign*1.1*Math.sin(a),1.1*Math.cos(a)-.92),.07,c.y+.22,c.y+1.49,false)
    physics.bodies?.cars?.door(c,this.leaf)
  }
  private blendEnd=0
  private failedArrival=false
  rejectArrival(){
    const result=this.failedArrival
    this.failedArrival=false
    return result
  }
  get continuation(){
    const e=this.exit
    return e?.clock.available?{token:e.token,id:e.id,
      prompt:ref('interaction.action.original',{action:literal(this.words('Exit faster','Sortir plus vite'))})}:undefined
  }
  hurry(device:string){
    const e=this.exit
    return !!e&&this.service.read(e.id)?.generation===e.generation&&e.clock.hurry(device)
  }
  private planExit(car:Car,cabins:Cabins,device:string){
    const {city,physics,player:p}=this.ctx,seat=this.service.occupant('player')
    if(!seat||!car.parking||city.transfers?.identify(car.parking.key)!==seat.id)return
    const {id,place}=seat,unit=this.service.read(id),driver=place==='driver'
    if(!unit||!unit.leases.length)return
    const handle=this.service.handle(id,unit.leases[0])
    if(!handle)return
    const near=driver?-1:1,generation=unit.generation
    for(const sign of [near,-near]){
      const across=sign!==near,passage=sign<0?'front-left':'front-right'
      const free=()=>!across||!this.service.manifest(id).occupants.some(o=>o.place===(driver?'passenger':'driver'))
      const landing=city.drive.landing(sign,car)
      const grip=this.service.socket(handle,'handle-'+passage),root=this.service.socket(handle,'actor-'+seat.passage)
      if(!landing||!grip||!root)continue
      const valid=()=>{
        const l=city.drive.landing(sign,car),u=this.service.read(id)
        return !!u?.leases.length&&u.generation===generation&&this.service.occupant('player')===seat&&
          !city.out&&!city.open&&!city.state.data.custody&&free()&&
          (driver?city.drive.exitSpeed:physics.bodies?.cars?.speed(car)??0)<=.550000001&&
          !!l&&l.v===landing.v&&cabins.clearExit(city,car,l)&&clearSweep(physics,car,sign,l.v)&&
          !city.crowd.selected.some(f=>{
            if(f.seat||!f.actor?.person.group.visible||Math.abs(f.y-l.y)>=1.6)return false
            const [u,v]=local(0,0,-car.a,f.x-car.x,f.z-car.z)
            return u*sign>.53&&u*sign<2.36&&v> -1.28&&v<l.v+.62
          })&&
          ![...city.crowd.encounters.active.values()].some(f=>Math.abs(f.y-l.y)<1.6&&Math.hypot(f.x-l.x,f.z-l.z)<.62)
      }
      const move={id,place,passage,actor:'player',exit:true}
      const held=this.service.reserve(move,valid)
      if(!held)continue
      const token=this.activity.begin('exit',{owner:'transport',target:car.parking.key})
      if(!token){this.service.cancel(held);return}
      if(driver){city.drive.speed=0;city.drive.braking=true}
      const clock=exitClock(across,device,this.locked),release=city.motors.split(car)
      city.motors.update(p.x,p.z)
      const emit=(event:string,time:number)=>{
        const {sound}=this.ctx
        if(event==='closed'&&sound.roadAdapter?.latch)sound.roadAdapter.latch(car,sign)
        else if(event==='rattle'||!sound.roadAdapter?.latch&&(event==='open'||event==='closed')){
          const [x,y,z]=grip.world
          sound.engine?.door(false,{x,y,z})
        }
        this.publish({event,time,id,token,place,passage,elapsed:p.elapsed})
      }
      return {id,car,sign,near,driver,clock,valid,held,move,token,release,emit,generation,landing,grip,root,locked:this.locked}
    }
  }
  beginExit(car:Car,cabins:Cabins,device:string){
    if(this.active)return false
    if((this.ctx.physics.bodies?.cars?.speed(car)??0)>.550000001){
      this.ctx.city.notify(ref('interaction.action.original',{action:literal(this.words('Stop first','Arrêtez d’abord'))}))
      return false
    }
    const e=this.exit=this.planExit(car,cabins,device)
    if(!e){this.ctx.city.notify(ref('cabins.notice.stop-where-there-is-room-by-a-door',{}));return false}
    e.emit('reserved',0)
    e.clock.advance(0,e.emit)
    return true
  }
  private finishExit(ok:boolean){
    const e=this.exit!
    this.releaseLeaf()
    this.exit=undefined
    const {city,player:p,avatar}=this.ctx
    if(!ok){this.service.cancel(e.held);this.activity.cancel(e.token,'exit ended')}
    if(e.driver)city.drive.braking=false
    avatar.group.scale.setScalar(1)
    e.release();city.motors.update(p.x,p.z)
    e.emit('released',e.clock.time)
    e.emit(ok||e.locked&&!e.clock.returning?'finished':'cancelled',e.clock.time)
  }
  private stepExit(dt:number){
    const e=this.exit!,{clock,car,driver,token,sign,id}=e
    const {city,player:p}=this.ctx,cam=city.cam
    this.releaseLeaf()
    if(driver)city.drive.braking=true
    if(!clock.returning&&(!e.valid()||this.activity.read().action?.token!==token)){
      city.notify(ref('cabins.notice.stop-where-there-is-room-by-a-door',{}))
      this.cancel()
    }
    if(!clock.advance(dt,e.emit))return
    if(clock.returning||e.locked){
      if(e.locked)city.notify(ref('interaction.action.original',{action:literal(this.words('Door locked','Portière verrouillée'))}))
      return this.finishExit(false)
    }
    const l=city.drive.landing(sign,car),floor=l&&p.standY?.(l.x,l.y,l.z)
    if(!l||floor===undefined||!e.valid()){this.cancel();return}
    const finish=driver?this.service.prepare(id,car,true):undefined
    if(driver&&!finish){this.cancel();return}
    let ok=false
    try{
      ok=!!this.activity.commit(token,{finish:true,support:null,seat:null,effect:()=>this.service.commit(e.held,()=>{
        if(driver)return city.drive.park(p,cam,false,sign)
        this.restoreCamera?.();this.restoreCamera=undefined
        this.passenger=undefined
        p.teleport(l.x,floor,l.z,car.a)
        cam.distance=this.zoom
        return true
      })})
    }finally{finish?.(ok)}
    if(!ok){this.cancel();return}
    const state=driver&&this.service.read(id)?.condition
    if(state)this.service.apply(id,{producer:'transport',serial:this.service.next(id,'transport'),revision:state.revision,time:p.elapsed,op:'stop'})
    const start=p.elapsed,yaw=cam.yaw,pitch=cam.pitch
    this.blendEnd=start+.2
    cam.transportPivot=()=>p.y+1.38+(car.y+roofs[car.body]+.1-p.y-1.38)*smooth(this.blendEnd,start,p.elapsed)
    cam.transport=frame=>{
      const k=smooth(start,this.blendEnd,p.elapsed)
      frame.distance=7.15+(cam.distance-7.15)*k
      frame.side*=k
      frame.yaw+=wrap(car.a-yaw)*k
      frame.pitch+=(.18-pitch)*k
    }
    if(cam.follow?.look.reduced){
      this.blendEnd=0
      cam.transport=cam.transportPivot=undefined
      cam.place(car.a,.18)
    }
    e.emit('contact',clock.time);e.emit('committed',clock.time)
    this.finishExit(true)
    city.clear()
  }
  private poseExit(person:Person){
    const {car,near,sign,clock,landing:l,root,grip,locked}=this.exit!
    const t=clock.phase,k=locked?0:smooth(.26,.92,t),cross=smooth(-.4,0,t)
    const seat=new Vector3(...root.local)
    seat.x=Math.abs(seat.x)*(near+(sign-near)*cross)
    seat.y+=.045*Math.sin(2*Math.PI*cross)**2
    seat.applyMatrix4(car.matrix)
    const x=seat.x+(l.x-seat.x)*k,z=seat.z+(l.z-seat.z)*k,y=seat.y+(l.y-seat.y)*k
    const heading=car.a-sign*Math.PI*.5*Math.sin(Math.PI*k)
    person.group.visible=true
    person.group.scale.setScalar(1)
    person.pose({x,y,z,heading,elapsed:this.ctx.player.elapsed,land:0,moving:0,phase:0,running:0,vy:0,grounded:true},()=>y,false,'seated')
    person.group.scale.setScalar(1-.17*(1-k))
    const b=person.bones
    // Rise from the seated pelvis to the walk rig, keeping both soles
    // level through the final pull instead of inheriting the seat pitch.
    b.Hips.position.y+=.389*k
    b.Hips.rotation.x*=1-k
    b.Spine.rotation.x-=.4*Math.sin(Math.PI*k)
    b.Spine.rotation.z=-sign*(.28*Math.sin(Math.PI*k)+.15*Math.sin(Math.PI*cross))
    for(const side of ['L','R']){
      const bend=locked?1:side===(sign<0?'L':'R')?smooth(.75,.26,t):smooth(.92,.46,t)
      for(const part of ['Thigh','Shin','Foot'])b[part+side].rotation.x*=bend
    }
    const hinge=new Vector3(sign*widths[car.body],0,-.92)
    const target=new Vector3(...grip.local)
    target.x+=sign*(clock.tug-.17)
    target.sub(hinge).applyAxisAngle(new Vector3(0,1,0),sign*clock.fraction*1.14).add(hinge).applyMatrix4(car.matrix)
    person.group.worldToLocal(target)
    const weight=locked?smooth(0,.2,t)*smooth(.54,.44,t):smooth(-.12,0,t)*smooth(.44,.25,t)+smooth(.72,.92,t)*smooth(1.3,1.22,t)
    reach(person,sign>0,target.x,target.y,target.z,weight)
    if(k===1){
      const soles=['L','R'].flatMap(side=>[.074,-.204].map(z=>
        b['Foot'+side].localToWorld(new Vector3(side==='L'?-.004:.004,-.094,z)).y))
      person.group.position.y+=l.y-Math.min(...soles)
    }
    person.footShade.visible=k===1
  }
  private attempt?:Attempt
  private restoreCamera?:()=>void
  private cameraWalls?:NonNullable<Car['parking']>['walls']
  // The solver can re-store a parked car with new wall objects as it
  // settles. Bind only the current passenger's own walls before an arm cast.
  private followPassenger(car:Car){
    const walls=car.parking!.walls
    if(this.cameraWalls===walls)return
    this.restoreCamera?.()
    this.cameraWalls=walls
    const flags=walls.map(w=>w.camera)
    for(const w of walls)w.camera=false
    this.restoreCamera=()=>{
      walls.forEach((w,i)=>w.camera=flags[i])
      this.cameraWalls=undefined
    }
  }
  private passenger?:Choice
  private zoom=0
  private locked=false
  private pane=false
  private log:unknown[]=[]
  private observers=new Set<(event:unknown)=>void>()
  readonly residents:ReturnType<typeof residents>
  private ctx:Context
  private service:VehicleService
  private activity:PlayerActivity
  private text:TextService
  constructor(ctx:Context){
    this.ctx=ctx
    this.service=ctx.get('vehicle-framework')
    this.residents=residents(this.service,e=>this.publish(e))
    this.activity=ctx.get('player-activity-state')
    this.text=ctx.get('localized-text-system')
  }
  words(en:string,fr:string){return this.text.read().locale==='fr-CA'?fr:en}
  get active(){return !!this.attempt||!!this.exit}
  get passengerCar(){return this.passenger?.car}
  get passengerSpeed(){
    const car=this.passengerCar
    return car?this.ctx.physics.bodies?.cars?.speed(car)??0:0
  }
  get support(){const q=this.passenger;return q&&{role:'passenger' as const,id:q.id,seat:'passenger'}}
  get door(){
    const e=this.exit
    if(e)return {car:e.car,sign:e.sign,fraction:e.clock.fraction,tug:e.clock.tug}
    const a=this.attempt
    return a&&{car:a.choice.car,sign:a.choice.sign,fraction:a.track.fraction,tug:a.track.tug}
  }
  bound(c:Car){return !c.build&&!!c.parking&&!!this.service.read(this.ctx.city.transfers!.identify(c.parking.key))}
  preview(car:Car){
    const {player:p,city,physics}=this.ctx
    if((physics.bodies?.cars?.speed(car)??0)>.550000001||!this.bound(car)||this.active||this.passenger||this.pane||city.drive.operable?.(car)===false)return
    const key=car.parking!.key,id=city.transfers!.identify(key),unit=this.service.read(id)!
    const handle=this.service.handle(id,unit.leases[0])
    if(!handle||unit.alias!==key||this.service.protected(id)||city.drive.nearby(p,car)!==car)return
    const sign=local(0,0,-car.a,p.x-car.x,p.z-car.z)[0]<0?-1:1
    const passage=sign<0?'front-left':'front-right',row=this.service.definition(unit.model)!
    const place=row.places.find(s=>s.passage===passage),door=row.passages.find(d=>d.key===passage)
    if(!place||!door)return
    const landing=city.drive.landing(sign,car)
    if(!landing)return
    const socket=this.service.socket(handle,door.handle),seat=this.service.socket(handle,place.pose)
    if(!socket||!seat)return
    const [x,y,z]=socket.world,grip={x,y,z}
    const move={actor:'player',id,place:place.key,passage,exit:false}
    if(this.service.preview(move,()=>true)||!clear(physics,{...landing,y:landing.y+1.374},grip))return
    const distance=Math.hypot(p.x-landing.x,p.z-landing.z)
    if(distance>3)return
    for(let i=0;i<distance;i+=.05){
      const x=p.x+(landing.x-p.x)*i/distance,z=p.z+(landing.z-p.z)*i/distance,h=physics.height(x,z)
      if(physics.wet(x,z)||Math.abs(h-p.y)>.4||physics.blocked(x,h+.14,z,.29,1.6))return
    }
    return {car,move,id,key,sign,grip,localGrip:socket.local,seat:seat.local,landing,generation:unit.generation,locked:this.locked,revision:unit.revision}
  }
  private moving(){
    const {keys,stickX,stickY}=this.ctx.controls
    return ['KeyW','KeyA','KeyS','KeyD'].some(k=>keys.has(k))||Math.abs(stickX)>.2||Math.abs(stickY)>.2
  }
  start(q:Choice,authorize:()=>boolean,seated?:()=>void){
    const {city,player:p,physics,sound}=this.ctx,{car,sign,id,key,locked}=q
    const fresh=this.preview(car)
    if(!fresh||fresh.sign!==sign||fresh.id!==id||fresh.generation!==q.generation||fresh.locked!==locked||fresh.revision!==q.revision)return
    const token=this.activity.begin('enter',{owner:'transport',target:key})
    if(!token)return
    const driver=sign<0,role=driver?'driver':'passenger'
    const valid=()=>{
      const unit=this.service.read(id)
      if(!unit?.leases.length||unit.generation!==q.generation||city.out||city.state.data.custody||this.pane)return false
      if(this.attempt?.track.committed)return true
      return this.activity.read().action?.token===token&&this.locked===locked&&
        (physics.bodies?.cars?.speed(car)??0)<=.550000001&&city.drive.operable?.(car)!==false&&
        city.drive.landing(sign,car)?.v===q.landing.v&&city.drive.nearby(p,car)===car
    }
    const effect=(commit:()=>boolean)=>{
      const finish=driver?this.service.prepare(id,car,false):undefined
      if(driver&&!finish)return false
      let ok=false
      try{
        ok=!!this.activity.commit(token,{support:{id,role,seat:role},seat:role,effect:commit})
      }finally{finish?.(ok)}
      if(!ok)return false
      if(driver){
        const state=this.service.read(id)?.condition
        if(state)this.service.apply(id,{producer:'transport',serial:this.service.next(id,'transport'),revision:state.revision,time:p.elapsed,op:'start',permission:true,ready:true})
      }else {
        this.passenger=q
        this.followPassenger(car)
        p.teleport(car.x,car.y,car.z,car.a)
      }
      seated?.()
      return true
    }
    const emit=(event:Event,time:number)=>{
      if(sound.roadAdapter?.latch){
        if(event==='closed')sound.roadAdapter.latch(car,sign)
      }else if(event==='rattle'||event==='open'||event==='closed')sound.engine?.door(false,q.grip)
      if(event==='miss')city.notify(ref('interaction.action.original',{action:literal(this.words('Door locked','Portière verrouillée'))}))
      this.publish({event,time,id,role,token,elapsed:p.elapsed})
    }
    const track=sequence(this.service,q.move,locked,valid,effect,emit)
    if(!track){this.activity.cancel(token,'blocked');return}
    const release=city.motors.split(car)
    city.motors.update(p.x,p.z)
    this.attempt={choice:q,track,token,release,age:0,neutral:!this.moving(),authorize:()=>{
      this.zoom=city.cam.distance
      return driver?city.drive.enter(car,p,city.cam,authorize,true):authorize()
    }}
  }
  private publish(data:object){
    const event=Object.freeze(data)
    if(vehicleLabs.has(this.ctx.city))this.log.push(event)
    for(const fn of this.observers)try{fn(event)}catch{console.warn('Passage observer failed')}
  }
  subscribePassage(fn:(event:unknown)=>void){this.observers.add(fn);return ()=>this.observers.delete(fn)}
  previewPassage(q:Parameters<typeof this.residents.previewPassage>[0]){return this.residents.previewPassage(q)}
  beginPassage(q:Parameters<typeof this.residents.beginPassage>[0]){return this.residents.beginPassage(q)}
  cancelPassage(token:string){
    if(token===this.attempt?.token||token===this.exit?.token)this.cancel()
    else this.residents.cancelPassage(token)
  }
  readPassage(actor:string){
    const e=this.exit
    if(actor==='player'&&e)return Object.freeze({...e.move,token:e.token,time:e.clock.time,fast:e.clock.fast,
      returning:e.clock.returning,fraction:e.clock.fraction,generation:e.generation})
    if(actor!=='player')return this.residents.read(actor)??this.service.occupant(actor)
    const a=this.attempt
    return actor==='player'&&a?Object.freeze({...a.choice.move,token:a.token,time:a.track.time,stance:a.stance,
      fraction:a.track.fraction,committed:a.track.committed,generation:a.choice.generation}):this.service.occupant(actor)
  }
  cancel(immediate=false){
    if(this.exit){
      this.service.cancel(this.exit.held)
      this.exit.clock.reverse()
      if(immediate)this.finishExit(false)
      return
    }
    this.attempt?.track.cancel(immediate)
    this.cleanup()
  }
  private cleanup(){
    const a=this.attempt
    if(!a?.track.done)return
    this.attempt=undefined
    this.ctx.avatar.group.scale.setScalar(1)
    const {city,player:p}=this.ctx
    a.release();city.motors.update(p.x,p.z)
    if(a.track.committed)this.activity.finish(a.token)
    else this.activity.cancel(a.token,'entry ended')
    city.cam.transport=undefined
    p.speed=p.moving=0
  }
  step(dt:number){
    const a=this.attempt
    if(this.exit){this.ctx.player.elapsed+=dt;this.stepExit(dt);return true}
    if(!a&&!this.passenger){
      const {city,player:p}=this.ctx
      if(this.blendEnd&&p.elapsed>=this.blendEnd-1e-9){
        this.blendEnd=0
        city.cam.transport=undefined
        city.cam.place(p.heading,.18)
      }
      if(!city.drive.car&&!this.blendEnd)city.cam.transportPivot=undefined
      return false
    }
    const {player:p,physics,city,controls}=this.ctx
    p.elapsed+=dt
    if(!a)return true
    const {choice:q,track}=a,{landing:l,car}=q
    if(!this.moving())a.neutral=true
    if(!track.committed&&(a.neutral&&this.moving()||controls.input.jumpHeld||city.open))this.cancel()
    if(track.done)return true
    a.age+=dt
    if(a.stance===undefined){
      const dx=l.x-p.x,dz=l.z-p.z,d=Math.hypot(dx,dz)
      if(d>.005){
        const k=Math.min(1,Math.min(1.93,a.age*12)*dt/d)
        p.assistedStep(physics,dx*k,dz*k,dt,(x,_,z)=>!physics.wet(x,z))
        if(a.age>2.5||this.activity.read().action?.token!==a.token)this.cancel(true)
        return true
      }
      p.heading=car.a+q.sign*Math.PI/2;p.speed=p.moving=0
      a.stance=p.elapsed-dt
      this.publish({event:'stance',elapsed:a.stance,x:p.x,y:p.y,z:p.z})
    }
    const before=track.committed
    track.advance(dt,a.authorize)
    if(!before&&track.committed){
      const cam=city.cam,yaw=cam.yaw,pitch=cam.pitch
      cam.distance=7.15
      cam.transportPivot=()=>{
        if(this.passenger?.car===car)this.followPassenger(car)
        else if(city.drive.car!==car)return
        return car.y+roofs[car.body]+.1
      }
      cam.transport=frame=>{
        const k=smooth(.9,1.1,track.time)
        frame.distance=this.zoom+(7.15-this.zoom)*k
        frame.side*=1-k
        frame.yaw+=wrap(car.a-yaw)*k
        frame.pitch+=(.31-pitch)*k
      }
    }
    if(track.committed&&city.cam.transport&&track.time>=1.1-1e-9){
      city.cam.transport=undefined
      city.cam.place(car.a,.31)
    }
    this.cleanup()
    return true
  }
  releaseForTravel(){
    this.blendEnd=0
    this.ctx.city.cam.transport=this.ctx.city.cam.transportPivot=undefined
    const q=this.passenger
    if(!q)return
    const {city}=this.ctx
    const seat=this.service.occupant('player')
    if(!seat||seat.id!==q.id||!this.service.eject(seat,[0,0,0],()=>{}))return false
    this.restoreCamera?.();this.restoreCamera=undefined
    city.cam.transportPivot=undefined
    this.passenger=undefined
    this.ctx.avatar.group.scale.setScalar(1)
    city.cam.distance=this.zoom
    this.activity.sync('transport',{support:null,seat:null})
    return true
  }
  pose(person:Person){
    if(this.exit&&!person.body?.controlled)return this.poseExit(person)
    const a=this.attempt,q=a?.choice??this.passenger
    if(!q||a&&a.stance===undefined||person.body?.controlled)return
    const {player:p}=this.ctx,{sign,car,landing:l}=q
    const t=a?.track.time??1.58,k=smooth(.4,.9,t)
    person.group.visible=true
    person.group.scale.setScalar(1)
    if(k>0){
      const seat=new Vector3(...q.seat).applyMatrix4(car.matrix)
      const x=l.x+(seat.x-l.x)*k,y=l.y+(seat.y-l.y)*k,z=l.z+(seat.z-l.z)*k
      person.pose({x,y,z,heading:car.a+sign*Math.PI*.5*(1-k),elapsed:p.elapsed,land:0,moving:0,phase:0,running:0,vy:0,grounded:true},()=>y,false,'seated')
      person.group.scale.setScalar(1-.17*k)
      const b=person.bones
      b.Hips.position.y+=.34*(1-k)
      b.Spine.rotation.z=-sign*.32*Math.sin(k*Math.PI)
      for(const side of ['L','R']){
        const bend=smooth(side===(sign<0?'L':'R')?.66:.4,side===(sign<0?'L':'R')?1.2:.9,t)
        for(const part of ['Thigh','Shin','Foot'])b[part+side].rotation.x*=bend
      }
      person.footShade.visible=false
    }
    if(a){
      const grip=smooth(0,.2,t)*smooth(q.locked?.54:.48,q.locked?.44:.4,t)
      const hinge=new Vector3(sign*widths[car.body],0,-.92)
      const target=new Vector3(...q.localGrip)
      target.x+=sign*a.track.tug
      target.sub(hinge).applyAxisAngle(new Vector3(0,1,0),sign*a.track.fraction*1.14)
        .add(hinge).applyMatrix4(car.matrix)
      const back=.25*a.track.fraction*(1-k)
      person.group.position.x+=back*Math.sin(car.a)
      person.group.position.z+=back*Math.cos(car.a)
      person.bones.Hips.position.y-=.09*grip
      person.bones.Spine.rotation.x-=.32*grip
      person.group.worldToLocal(target)
      reach(person,sign>0,target.x,target.y,target.z,grip)
      if(t>1)reach(person,sign>0,sign*.55,1.01,-.28,smooth(1,1.2,t)*smooth(1.58,1.48,t))
    }
  }
  get lab(){
    const base=vehicleLabs.get(this.ctx.city)
    if(!base)return
    return {reset:async()=>{this.cancel(true);this.failedArrival=this.locked=this.pane=false;this.log=[];return base.reset('A')},
      advanceTo:(t:number)=>base.advance(t-base.snapshot().time),record:base.record,trace:()=>this.log.slice(),
      force:(name:string,on=true)=>{if(name==='arrival')this.failedArrival=on;else if(name==='lock')this.locked=on;else if(name==='pane')this.pane=on},
      dispose:()=>{this.failedArrival=this.locked=this.pane=false;this.cancel(true);base.dispose()}}
  }
}
