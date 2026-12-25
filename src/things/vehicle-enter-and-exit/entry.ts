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
  private attempt?:Attempt
  private restoreCamera?:()=>void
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
  get active(){return !!this.attempt}
  get passengerCar(){return this.passenger?.car}
  get support(){const q=this.passenger;return q&&{role:'passenger' as const,id:q.id,seat:'passenger'}}
  get door(){
    const a=this.attempt
    return a&&{car:a.choice.car,sign:a.choice.sign,fraction:a.track.fraction,tug:a.track.tug}
  }
  bound(c:Car){return !c.build&&!!c.parking&&!!this.service.read(this.ctx.city.transfers!.identify(c.parking.key))}
  preview(car:Car){
    const {player:p,city,physics}=this.ctx
    if(!this.bound(car)||this.active||this.passenger||this.pane||city.drive.operable?.(car)===false)return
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
        // The passenger keeps the parked collider. Only their follow camera
        // starts inside it, so exempt its own walls until they leave.
        const walls=car.parking!.walls.map(w=>({w,camera:w.camera}))
        for(const {w} of walls)w.camera=false
        this.restoreCamera=()=>{for(const {w,camera} of walls)w.camera=camera}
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
    if(token===this.attempt?.token)this.cancel()
    else this.residents.cancelPassage(token)
  }
  readPassage(actor:string){
    if(actor!=='player')return this.residents.read(actor)??this.service.occupant(actor)
    const a=this.attempt
    return actor==='player'&&a?Object.freeze({...a.choice.move,token:a.token,time:a.track.time,stance:a.stance,
      fraction:a.track.fraction,committed:a.track.committed,generation:a.choice.generation}):this.service.occupant(actor)
  }
  cancel(immediate=false){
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
    if(!a&&!this.passenger){if(!this.ctx.city.drive.car)this.ctx.city.cam.transportPivot=undefined;return false}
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
      cam.transportPivot=()=>city.drive.car===car||this.passenger?.car===car?car.y+roofs[car.body]+.1:undefined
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
  leave(travel:boolean){
    const q=this.passenger
    if(!q)return
    const {city,player:p}=this.ctx
    const l=city.drive.landing(q.sign,q.car)
    if(!travel&&!l){city.notify(ref('interaction.action.original',{action:literal(this.words('Exit blocked','Sortie bloquée'))}));return false}
    const seat=this.service.occupant('player')
    if(!seat||seat.id!==q.id||!this.service.eject(seat,[0,0,0],()=>{}))return false
    this.restoreCamera?.();this.restoreCamera=undefined
    city.cam.transportPivot=undefined
    this.passenger=undefined
    this.ctx.avatar.group.scale.setScalar(1)
    if(!travel&&l)p.teleport(l.x,l.y,l.z,q.car.a)
    city.cam.distance=this.zoom
    this.activity.sync('transport',{support:null,seat:null})
    return true
  }
  pose(person:Person){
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
    return {reset:async()=>{this.cancel(true);this.locked=this.pane=false;this.log=[];return base.reset('A')},
      advanceTo:(t:number)=>base.advance(t-base.snapshot().time),record:base.record,trace:()=>this.log.slice(),
      force:(name:string,on=true)=>{if(name==='lock')this.locked=on;else if(name==='pane')this.pane=on},
      dispose:()=>{this.locked=this.pane=false;this.cancel(true);base.dispose()}}
  }
}
