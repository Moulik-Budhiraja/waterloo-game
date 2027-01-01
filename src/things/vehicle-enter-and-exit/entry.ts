import {climb} from './climb.ts'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {examples,register,supported,verifyFittings,type Installed} from './fittings.ts'
import {roadRow} from '../vehicle-framework/models.ts'
import {resolve} from '../vehicle-framework/index.ts'
import {compare,select} from '../vehicle-framework/images.ts'
import type {Cabins} from '../../cabins.ts'
import {exitClock,clearSweep} from './exit.ts'
import {residents} from './residents.ts'
import {ref,literal} from '../localized-text-system/index.ts'
import {widths,roofs} from '../../road-contact.ts'
import {upperDoor} from '../../driving.ts'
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
// v selects a slot on the car, not a world position. Allow 2 cm of chassis settling.
function sameLanding(a:Choice['landing'],b:Choice['landing']|undefined){
  return !!b&&a.v===b.v&&Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)<=.02
}
type Track=NonNullable<ReturnType<typeof sequence>>
type Attempt={choice:Choice,track:Track,token:string,authorize:()=>boolean,release:()=>void,age:number,stance?:number,neutral:boolean}
export class Entry{
  private trim?:import('three').Object3D
  private fixture?:ReturnType<typeof register>
  private installed=new WeakMap<Car,Installed&{generation:number,layout:ReturnType<typeof register>['layout']}>()
  bindFittings(car:Car,binding:Installed){
    if(!this.bound(car)||this.installed.has(car)||this.ctx.signal.aborted)return
    const id=this.ctx.city.transfers!.identify(car.parking!.key)
    const u=this.service.unit(id),host=this.service.read(id)
    if(!u||!host?.leases.length||binding.fit.body!==car.body||!verifyFittings(u.layout,binding))return
    const row={...binding,generation:host.generation,layout:u.layout}
    this.installed.set(car,row)
    return ()=>{if(this.installed.get(car)===row)this.installed.delete(car)}
  }
  private rearLocks=0
  private host(id:string){return this.fixture?.id===id?this.ctx.city.transfers!.identify(this.fixture.car.parking!.key):id}
  private exit?:ReturnType<Entry['planExit']>
  private leaf?:import('../../physics.ts').Barrier
  // Transit rebuilds the dynamic grid once per frame. Retire only this
  // lease before the next landing check, leaving other traffic in place.
  private releaseLeaf(){
    if(this.leaf)this.leaf.breached=true
    this.leaf=undefined
  }
  private doorFrame=0
  presentExit(){
    this.doorFrame++
    const e=this.door
    if(!e||!this.exit&&!e.fit||e.fraction<=0||this.exit?.landing.climb)return
    const {car:c,sign}=e,{physics}=this.ctx,a=1.14*e.fraction
    const x=sign*widths[e.fit?.body??c.body],z=e.rear?.18:-.92,slide=e.slide?e.fraction:0
    this.leaf=physics.vehicles.line(local(c.x,c.z,c.a,x+sign*(e.slide?.14:0),z+slide),
      local(c.x,c.z,c.a,x+sign*(e.slide?.14:1.1*Math.sin(a)),z+slide+1.1*(e.slide?1:Math.cos(a))),.07,c.y+.22,c.y+1.49+(e.fit?.lift??0),false)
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
    return !!e&&this.service.read(this.host(e.id))?.generation===e.generation&&e.clock.hurry(device)
  }
  private planExit(car:Car,cabins:Cabins,device:string){
    const {city,physics,player:p}=this.ctx,seat=this.service.occupant('player')
    if(!seat||!car.parking||city.transfers?.identify(car.parking.key)!==this.host(seat.id))return
    const {id,place}=seat,unit=this.service.read(this.host(id)),driver=place==='driver'
    if(!unit||!unit.leases.length)return
    const handle=this.service.handle(this.host(id),unit.leases[0])
    if(!handle)return
    const rear=seat.passage.startsWith('rear-'),fit=this.fixture?.car===car?this.fixture.f:this.installed.get(car)?.fit
    const near=seat.passage.endsWith('-left')?-1:1,generation=unit.generation
    // Climb out of the door that faces the sky when the near one is on the ground.
    for(const climb of city.drive.ways(car))for(const sign of upperDoor(car)===-near?[-near,near]:[near,-near]){
      const across=sign!==near,passage=(rear?'rear-':'front-')+(sign<0?'left':'right')
      const free=()=>!across||!this.service.manifest(id).occupants.some(o=>o.passage===passage)
      const slide=!!(rear&&fit?.slide&&sign<0)
      const landing=city.drive.landing(sign,car,rear?.86:0,slide,p.standY,undefined,
        l=>!cabins.stepOccupied(city,car,l,rear?.86:0),[climb])
      const grip=this.socket(car,handle,'handle-'+passage),root=this.socket(car,handle,'actor-'+seat.passage)
      if(!landing||!grip||!root)continue
      const valid=()=>{
        const l=city.drive.landing(sign,car,rear?.86:0,slide,p.standY,landing.v),u=this.service.read(this.host(id))
        return !!u?.leases.length&&u.generation===generation&&this.service.occupant('player')===seat&&
          !city.out&&!city.open&&!city.state.data.custody&&free()&&
          // One that was rolling can still drop onto its wheels. It must be at rest by the last step.
          (driver?l?.climb||!city.drive.brakeBeforeExit:(physics.bodies?.cars?.speed(car)??0)<=.550000001)&&
          !!l&&cabins.clearExit(city,car,l)&&(l.climb||clearSweep(physics,car,sign,l.v,rear,slide))&&
          !city.crowd.selected.some(f=>{
            if(f.seat||!f.actor?.person.group.visible||Math.abs(f.y-l.y)>=1.6)return false
            const [u,v]=local(0,0,-car.a,f.x-car.x,f.z-car.z)
            return u*sign>.53&&u*sign<2.36&&v> -1.28&&v<l.v+.62
          })&&
          !cabins.landingOccupied(city,l)
      }
      const move={id,place,passage,actor:'player',exit:true}
      const held=this.service.reserve(move,valid)
      if(!held)continue
      const token=this.activity.begin('exit',{owner:'transport',target:car.parking.key})
      if(!token){this.service.cancel(held);return}
      if(driver){city.drive.halt();city.drive.braking=true}
      const locked=this.locked||rear&&!!(this.rearLocks&(sign<0?1:2))
      const clock=exitClock(across,device,locked,fit?.treads.length),release=city.motors.split(car)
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
      return {id,car,sign,near,driver,clock,valid,held,move,token,release,emit,generation,landing,grip,root,locked,fit,rear,slide}
    }
  }
  beginExit(car:Car,cabins:Cabins,device:string){
    if(this.active)return false
    const {city,physics}=this.ctx
    if(car===city.drive.car?city.drive.brakeBeforeExit:(physics.bodies?.cars?.speed(car)??0)>.550000001){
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
    const l=city.drive.landing(sign,car,e.rear?.86:0,e.slide,p.standY,e.landing.v)
    if(!l||!p.standY||!e.valid()){this.cancel();return}
    const finish=driver&&id!==this.fixture?.id?this.service.prepare(id,car,true):undefined
    if(driver&&id!==this.fixture?.id&&!finish){this.cancel();return}
    let ok=false
    try{
      ok=!!this.activity.commit(token,{finish:true,support:null,seat:null,effect:()=>this.service.commit(e.held,()=>{
        if(driver)return city.drive.park(p,cam,false,sign,l.v)
        this.restoreCamera?.();this.restoreCamera=undefined
        this.passenger=undefined
        p.teleport(l.x,l.y,l.z,car.a)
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
    const extra=.24*(this.exit!.fit?.treads.length??0)
    const t=clock.phase-Math.min(extra,Math.max(0,clock.phase-.68)),k=locked?0:smooth(.26,.92,t),cross=smooth(-.4,0,t)
    const seat=new Vector3(...root.local)
    seat.x=Math.abs(seat.x)*(near+(sign-near)*cross)
    seat.y+=.045*Math.sin(2*Math.PI*cross)**2
    seat.applyMatrix4(car.matrix)
    // Crouch on whatever is now underneath, not on the upturned seat.
    if(car.matrix.elements[5]<.5)seat.y=l.y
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
    const hinge=new Vector3(sign*widths[car.body],0,this.exit!.rear?.18:-.92)
    const target=new Vector3(...grip.local)
    target.x+=sign*(clock.tug-.17)
    if(this.exit!.slide)target.z+=clock.fraction
    else target.sub(hinge).applyAxisAngle(new Vector3(0,1,0),sign*clock.fraction*1.14).add(hinge)
    target.applyMatrix4(car.matrix)
    person.group.worldToLocal(target)
    const weight=locked?smooth(0,.2,t)*smooth(.54,.44,t):smooth(-.12,0,t)*smooth(.44,.25,t)+smooth(.72,.92,t)*smooth(1.3,1.22,t)
    reach(person,sign>0,target.x,target.y,target.z,weight)
    if(k===1){
      const soles=['L','R'].flatMap(side=>[.074,-.204].map(z=>
        b['Foot'+side].localToWorld(new Vector3(side==='L'?-.004:.004,-.094,z)).y))
      person.group.position.y+=l.y-Math.min(...soles)
    }
    if(extra&&!locked)climb(person,car,this.exit!.fit!,sign,.92+extra-clock.phase)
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
  get support(){const q=this.passenger;return q&&{role:'passenger' as const,id:q.id,seat:q.move.place}}
  driverFit(car:Car){
    const f=this.fixture
    return f?.car===car?{id:f.id,seatY:f.layout.places[0].at[1]}:undefined
  }
  get door(){
    const e=this.exit
    if(e)return {car:e.car,sign:e.sign,rear:e.rear,slide:e.slide,fit:e.fit,trim:this.installed.get(e.car)?.trim??this.trim,fraction:e.clock.fraction,tug:e.clock.tug}
    const a=this.attempt
    const f=this.fixture
    if(!a&&f)return {car:f.car,sign:-1,rear:false,slide:false,fit:f.f,trim:this.trim,fraction:0,tug:0,closed:true}
    return a&&{car:a.choice.car,sign:a.choice.sign,rear:a.choice.rear,slide:a.choice.slide,fit:a.choice.fit,trim:this.installed.get(a.choice.car)?.trim??this.trim,fraction:a.track.fraction,tug:a.track.tug}
  }
  bound(c:Car){return !c.build&&!!c.parking&&!!this.service.read(this.ctx.city.transfers!.identify(c.parking.key))}
  private socket(car:Car,h:NonNullable<ReturnType<VehicleService['handle']>>,name:string){
    const f=this.fixture
    const binding=this.installed.get(car)
    if(binding&&binding.generation===h.generation){
      const key=name.slice(name.indexOf('-')+1)
      const at=name.startsWith('actor-')?binding.layout.places.find(s=>s.passage===key)?.at:binding.grips[key]
      if(!at)return null
      const world=new Vector3(...at).applyMatrix4(car.matrix).toArray()
      return {local:at,world}
    }
    if(!f||f.car!==car)return this.service.socket(h,name)
    const rear=name.includes('rear-')
    const row=roadRow(f.f.body),key=name.replace('rear-','front-')
    const socket=row.sockets.find(s=>s.key===key)
    if(!socket||rear&&!f.f.rear)return null
    if(rear)socket.position[2]+=.86
    if(name.startsWith('actor-'))socket.position[1]+=f.f.lift
    else if(f.f.lift)socket.position[1]+=.5*f.f.lift
    return resolve(row,key,car.matrix)
  }
  preview(car:Car,rear=false){
    const fixture=this.fixture?.car===car?this.fixture:undefined,binding=this.installed.get(car),fit=fixture?.f??binding?.fit
    if(rear&&!fit?.rear)return
    const {player:p,city,physics}=this.ctx
    if((physics.bodies?.cars?.speed(car)??0)>.550000001||!this.bound(car)||this.active||this.passenger||this.pane||city.drive.operable?.(car)===false)return
    const key=car.parking!.key,host=city.transfers!.identify(key),id=fixture?.id??host,unit=this.service.read(host)!
    const handle=this.service.handle(this.host(id),unit.leases[0])
    if(!handle||binding&&binding.generation!==handle.generation||unit.alias!==key||this.service.protected(host)||city.drive.nearby(p,car)!==car)return
    const sign=local(0,0,-car.a,p.x-car.x,p.z-car.z)[0]<0?-1:1
    const passage=(rear?'rear-':'front-')+(sign<0?'left':'right'),row=this.service.definition(unit.model)!
    const place=(fixture?.layout??binding?.layout??row).places.find(s=>s.passage===passage),door=row.passages.find(d=>d.key===passage.replace('rear-','front-'))
    if(!place||!door)return
    const slide=!!(rear&&sign<0&&fit?.slide)
    const landing=city.drive.landing(sign,car,rear?.86:0,slide,p.standY,undefined,undefined,[false])
    if(!landing||!clearSweep(physics,car,sign,landing.v,rear,slide))return
    const socket=this.socket(car,handle,'handle-'+passage),seat=this.socket(car,handle,'actor-'+passage)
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
    return {car,move,id,key,sign,grip,fit,rear,slide,unsupported:!!fit&&!supported(fit),localGrip:socket.local,seat:seat.local,landing,generation:unit.generation,locked:this.locked||rear&&(!!unit.condition?.rear||!!(this.rearLocks&(sign<0?1:2))),revision:unit.revision}
  }
  private moving(){
    if(this.ctx.controls.suspended)return false
    const {keys,stickX,stickY,padDeflection}=this.ctx.controls
    return ['KeyW','KeyA','KeyS','KeyD'].some(k=>keys.has(k))||Math.abs(stickX)>.2||Math.abs(stickY)>.2||padDeflection>.2
  }
  start(q:Choice,authorize:()=>boolean,seated?:()=>void){
    const {city,player:p,physics,sound}=this.ctx,{car,sign,id,key,locked}=q
    const fresh=this.preview(car,q.rear)
    if(!fresh||fresh.unsupported||fresh.sign!==sign||fresh.id!==id||fresh.generation!==q.generation||fresh.locked!==locked||fresh.revision!==q.revision)return
    if(!sameLanding(q.landing,fresh.landing))return
    const token=this.activity.begin('enter',{owner:'transport',target:key})
    if(!token)return
    const driver=!q.rear&&sign<0,role=driver?'driver':'passenger'
    let checked:{frame:number,tick?:number,x:number,y:number,z:number,a:number,px:number,py:number,pz:number}|undefined
    const valid=(final=false)=>{
      const unit=this.service.read(this.host(id))
      if(!unit?.leases.length||unit.generation!==q.generation||city.out||city.state.data.custody||this.pane)return false
      if(this.attempt?.track.committed)return true
      if(this.activity.read().action?.token!==token||(this.locked||q.rear&&(!!unit.condition?.rear||!!(this.rearLocks&(sign<0?1:2))))!==locked||
        (physics.bodies?.cars?.speed(car)??0)>.550000001||city.drive.operable?.(car)===false)return false
      // Movement can run multiple substeps before the transient grid is
      // rebuilt. Never reuse that clearance for the actual transfer.
      const {x,y,z,a}=car,tick=physics.bodies?.tick,frame=this.doorFrame
      if(!final&&frame&&checked?.frame===frame&&tick===checked.tick&&
        x===checked.x&&y===checked.y&&z===checked.z&&a===checked.a&&
        p.x===checked.px&&p.y===checked.py&&p.z===checked.pz)return true
      const landing=city.drive.landing(sign,car,q.rear?.86:0,q.slide,p.standY,q.landing.v)
      if(!landing||!sameLanding(q.landing,landing))return false
      // A parked car can be pushed away from the original approach target.
      if(this.attempt?.stance!==undefined&&Math.hypot(p.x-landing.x,p.z-landing.z)>.04+1e-9)return false
      if(!clearSweep(physics,car,sign,q.landing.v,q.rear,q.slide)||city.drive.nearby(p,car)!==car)return false
      if(this.attempt?.stance!==undefined)checked={frame,tick,x,y,z,a,px:p.x,py:p.y,pz:p.z}
      return true
    }
    const effect=(commit:()=>boolean)=>{
      // Even within the stance tolerance the planted feet can be blocked.
      if(!p.grounded||physics.wet(p.x,p.z)||p.standY?.(p.x,p.y,p.z)===undefined)return false
      const finish=driver&&id!==this.fixture?.id?this.service.prepare(id,car,false):undefined
      if(driver&&id!==this.fixture?.id&&!finish)return false
      let ok=false
      try{
        ok=!!this.activity.commit(token,{support:{id,role,seat:q.move.place},seat:q.move.place,effect:commit})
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
      if(event==='closed'&&sound.roadAdapter?.latch)sound.roadAdapter.latch(car,sign)
      else if(event==='rattle'||event==='open'||event==='closed')sound.engine?.door(false,q.grip)
      if(event==='miss')city.notify(ref('interaction.action.original',{action:literal(this.words('Door locked','Portière verrouillée'))}))
      this.publish({event,time,id,role,token,place:q.move.place,elapsed:p.elapsed})
    }
    const track=sequence(this.service,q.move,locked,valid,effect,emit,q.fit?.treads.length)
    if(!track){this.activity.cancel(token,'blocked');return}
    const unsplit=city.motors.split(car),{controls}=this.ctx
    // Walking and jumping are disabled during the approach. Route a tap to
    // cancellation immediately, even if the finger lifts between frames.
    const unbind=controls.vertical?undefined:controls.bindVertical?.({
      id:token,variant:'jump',enabled:()=>this.attempt?.track===track&&this.canCancelFromJump(),
      input:e=>{if(e.phase==='down'&&this.attempt?.track===track)this.cancelFromJump()}
    })
    const release=()=>{unbind?.();unsplit()}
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
  private canCancelFromJump(){
    const a=this.attempt??this.exit,{controls}=this.ctx
    return !!a&&!controls.suspended&&!controls.blocked&&this.activity.read().action?.token===a.token&&
      !this.attempt?.track.committed&&!this.attempt?.track.done
  }
  cancelFromJump(){
    if(!this.canCancelFromJump())return false
    this.cancel()
    return true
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
    this.releaseLeaf()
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
    this.releaseLeaf()
    const {choice:q,track}=a,{landing:l,car}=q
    if(!this.moving())a.neutral=true
    if(!track.committed&&(a.neutral&&this.moving()||controls.input.jumpHeld&&this.canCancelFromJump()||city.open))this.cancel()
    if(track.done)return true
    a.age+=dt
    if(a.stance===undefined){
      const dx=l.x-p.x,dz=l.z-p.z,d=Math.hypot(dx,dz)
      if(d>.005){
        if(!sameLanding(l,city.drive.landing(q.sign,car,q.rear?.86:0,q.slide,p.standY,l.v))){this.cancel(true);return true}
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
        const k=smooth(.9,1.1,track.time-.24*(q.fit?.treads.length??0))
        frame.distance=this.zoom+(7.15-this.zoom)*k
        frame.side*=1-k
        frame.yaw+=wrap(car.a-yaw)*k
        frame.pitch+=(.31-pitch)*k
      }
    }
    if(track.committed&&city.cam.transport&&track.time-.24*(q.fit?.treads.length??0)>=1.1-1e-9){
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
    const raw=a?.track.time??Infinity,extra=.24*(q.fit?.treads.length??0)
    const t=q.locked?raw:raw-Math.min(extra,Math.max(0,raw-.4)),k=smooth(.4,.9,t)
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
      const grip=smooth(0,.2,t)*smooth(q.locked?.54:.42,q.locked?.44:.3,raw)
      const hinge=new Vector3(sign*widths[car.body],0,q.rear?.18:-.92)
      const target=new Vector3(...q.localGrip)
      target.x+=sign*a.track.tug
      if(q.slide)target.z+=a.track.fraction
      else target.sub(hinge).applyAxisAngle(new Vector3(0,1,0),sign*a.track.fraction*1.14).add(hinge)
      target.applyMatrix4(car.matrix)
      const back=.25*a.track.fraction*(1-k)
      person.group.position.x+=back*Math.sin(car.a)
      person.group.position.z+=back*Math.cos(car.a)
      person.bones.Hips.position.y-=(q.fit?.lift?0:.09)*grip
      person.bones.Spine.rotation.x-=(q.fit?.lift?.12:.32)*grip
      // Bend toward a recessed grip on narrow shells before the catch frees.
      if(grip&&widths[q.fit?.body??car.body]<.96){
        const lean=.055*grip
        person.group.position.x-=sign*Math.cos(car.a)*lean
        person.group.position.z+=sign*Math.sin(car.a)*lean
      }
      person.group.worldToLocal(target)
      reach(person,sign>0,target.x,target.y,target.z,grip)
      if(extra&&!q.locked)climb(person,car,q.fit!,sign,raw-.4)
      if(t>1)reach(person,sign>0,sign*.55,1.01,-.28,smooth(1,1.2,t)*smooth(1.58,1.48,t))
    }
  }
  clearFixture(){
    const f=this.fixture
    if(!f)return
    f.release()
    this.fixture=undefined
    this.rearLocks=0
    if(this.ctx.city.motors.openDoor===f.car)this.ctx.city.motors.openDoor=undefined
  }
  get lab(){
    const base=vehicleLabs.get(this.ctx.city)
    if(!base)return
    return {reset:async()=>{this.cancel(true);this.releaseForTravel();this.clearFixture();this.failedArrival=this.locked=this.pane=false;this.log=[];return base.reset('A')},
      fit:async(name:string,locks=0)=>{
        this.trim??=(await new GLTFLoader().loadAsync('/assets/things/vehicle-enter-and-exit/fittings.glb')).scene
        const car=this.ctx.city.drive.nearby(this.ctx.player)!
        const f=/^binding-[0-3]$/.test(name)?
          {...examples.hatch,model:name,body:Number(name.slice(-1)),sill:.22}:
          structuredClone(examples[name==='missing'?'cube':name])
        if(name==='missing')f.treads.pop()
        this.clearFixture()
        this.fixture=register(this.service,car,f);this.rearLocks=locks
        this.ctx.city.motors.openDoor=car
        this.ctx.city.motors.update(car.x,car.z)
        return this.fixture.id
      },
      compare:(draw:()=>void)=>compare((window as unknown as {walk:{renderer:import('three').WebGLRenderer}}).walk.renderer,mode=>{
        if(select(this.door?.fit?.body??this.door!.car.body,mode).level!=='full')throw Error('Unexpected LOD')
        draw()
      }),
      advanceTo:(t:number)=>base.advance(t-base.snapshot().time),record:base.record,trace:()=>this.log.slice(),
      force:(name:string,on=true)=>{if(name==='arrival')this.failedArrival=on;else if(name==='lock')this.locked=on;else if(name==='pane')this.pane=on},
      dispose:()=>{this.failedArrival=this.locked=this.pane=false;this.cancel(true);this.clearFixture();base.dispose()}}
  }
}
