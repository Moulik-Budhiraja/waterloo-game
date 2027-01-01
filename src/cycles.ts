import {solve,crash,spill,frameAt,type Policy} from './things/bicycle-riding/road.ts'
import type {GroundMaterials} from './things/ground-material-behaviour/thing.ts'
import {BicycleService} from './things/bicycle-riding/index.ts'
import {fork,grip} from './things/bicycle-riding/frame.ts'
import {animated,socketsByOwner} from './things/night-light-rendering/anchors.ts'
import {ref,literal,type Reference} from './things/localized-text-system/index.ts'
import {fixed,english,phrase,revision} from './things/localized-text-system/screen.ts'
import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import type {Walker,Physics,Input} from './physics.ts'
import type {Chase} from './camera.ts'
import type {Life} from './life.ts'
import {paths} from './cycle-paths.ts'
import {batchCycleTrim} from './cycle-trim.ts'
import {distSq,type Pt} from './geo.ts'

// Tangent fillets in metres. Preserve the pump stop as a separate leg.
function round(path:number[][],r:number){
 const points:T.Vector2[]=[]
 const v=path.map(([x,z])=>new T.Vector2(x,z))
 v.forEach((b,i)=>{
  if(!i||i===v.length-1)return points.push(b)
  const a=b.clone().sub(v[i-1]).normalize(),c=v[i+1].clone().sub(b).normalize()
  const angle=Math.atan2(a.cross(c),a.dot(c))
  if(Math.abs(angle)<.001)return points.push(b)
  const start=b.clone().addScaledVector(a,-r*Math.tan(Math.abs(angle)/2))
  const centre=start.clone().addScaledVector(new T.Vector2(-a.y,a.x),r*Math.sign(angle))
  const n=Math.ceil(Math.abs(angle)*r/.09)
  for(let j=0;j<=n;j++)points.push(start.clone().rotateAround(centre,angle*j/n))
 })
 return points
}
const routes=[round(paths[0].concat(paths[1].slice(1)),1.8),round(paths[2],2.8),round(paths[3],2.8)]
const bay=(i:number)=>routes[i][0]
function waitingPosition(guest:number){
 const at=bay(guest)
 return {at,x:at.x+(guest===1?1.15:1.35),z:at.y+(guest===1?-.65:.42)}
}
const emergencyFuel={litres:.1,amount:16}
import type {CityState} from './city-state.ts'
type Journey={delivered?:number,inventory:Cycles['resident']['inventory'],licensed:boolean,lease:boolean,elapsed:number,debt:number,
  fuel:number,charge:number,leg:number,guest:number,met:boolean,hasHelmet:boolean}
// Parked cycles that keep cars out. Not saved, so a reload checks each again.
const solid=new WeakSet<object>()

export class Cycles {
 saddle=(exit:boolean,forced=false)=>true
 groundMaterials?:GroundMaterials
 checkpoint=()=>{}
 bike=new BicycleService()
 bars!:T.Group
 landingBlocked=(side:number)=>false
 station?:Pick<import('./response.ts').Response,'residents'|'officer'|'onFoot'>
 bicyclePolicy?:()=>Policy|undefined
 footSide=-1
 private lastYaw=0
 private manualUntil=0
 key:T.Object3D
 boughtAt=-Infinity
 buying=0
 messageBay=-1
 posed=false
 resetPose(){
  if(!this.posed||this.actor.body?.controlled)return
  this.posed=false
  for(const side of ['L','R']){
   for(const joint of ['Shin','Fore'])this.actor.bones[joint+side].rotation.set(0,0,0)
  }
  this.actor.group.rotation.set(0,this.p.heading,0)
 }
 transition=0
 guest=1
 hasHelmet=false
 exchange=0
 cancel(){
  this.buying=0
  if(this.exchange||this.transition>0){
   this.exchange=this.transition=0
   this.note=fixed(this.hasHelmet?'cycle.status.waiting':'cycle.status.stopped')
   this.save()
  }
 }
 met=false
 offered=false
 lateral=0
 steering=0
 nozzle=0
 delivered=0
 hose=new T.Mesh(new T.BufferGeometry(),new T.MeshStandardMaterial({color:0x171b22}))
 end=new T.Vector3()
 saveTime=0
 private journey():Journey{
  const r=this.resident
  return {delivered:this.delivered,inventory:r.inventory,licensed:r.licensed,lease:r.lease,elapsed:this.p.elapsed-r.started,debt:r.debt,
   fuel:this.fuel,charge:this.charge,leg:this.leg,guest:this.guest,met:this.met,hasHelmet:this.hasHelmet}
 }
 save(){
  const d=this.city.data as CityState['data']&{cycles?:Journey}
  d.cycles=this.journey()
  this.city.save();this.checkpoint()
 }

 resident={cents:0,inventory:{helmet:true,spare:true,bagKg:3,keys:false},title:false,licensed:true,lease:false,started:0,debt:0}
 available=true
 fuel=1.2
 charge=100
 passenger=false
 leg=1
 active=-1
 changed=()=>{}
 mounted=false
 helmet=false
 speed=0
 distance=0
 segment=0
 offset=0
 private note?:Reference
 private hold=false
 private lastPanel=''
 get message(){return this.note?english(this.note):''}
 vehicles=[0,1].map(i=>({at:bay(i).clone(),yaw:0,roll:0}))
 panel=document.createElement('button')
 extra=document.createElement('button')
 constructor(public root:T.Group,public p:Walker,public phys:Physics,public chase:Chase,public life:Life,public enabled:()=>boolean,public people:()=>{x:number,y:number,z:number}[],public city:CityState,public actor:import('./people.ts').Person){
  this.bars=fork(root.getObjectByName('bike')!)
  batchCycleTrim(root,this.bars)
  actor.bones.Head.add(root.getObjectByName('PlayerHelmet')!)
  this.key=root.getObjectByName('IgnitionKey')!
  const d=city.data as CityState['data']&{cycles?:Journey},saved=d.cycles,r=this.resident
  Object.defineProperty(r,'cents',{get:()=>Math.round(d.cash*100),set:(n:number)=>{
   if(!city.money){d.cash=n/100;return}
   const delta=n-Math.round(d.cash*100)
   if(!city.money.post(delta===-550000?'Motorcycle':r.lease?'Rental':'Fuel',delta,r.lease?'rental':'plaza'))throw Error('Payment declined')
  }})
  if(saved){
   Object.assign(r,{inventory:saved.inventory,licensed:saved.licensed,lease:saved.lease,started:p.elapsed-saved.elapsed,debt:saved.debt})
   this.available=!r.lease
   this.delivered=saved.delivered??0;this.fuel=saved.fuel;this.charge=r.lease?saved.charge:100;this.leg=saved.leg;this.guest=saved.guest;this.met=saved.met;this.hasHelmet=!!saved.hasHelmet
   this.vehicles[1].at.copy(bay(this.leg))
  }
  r.title=r.inventory.keys=d.keys.includes('plaza-motorcycle')
  root.add(this.hose)
  addEventListener('pagehide',()=>this.save())

  for(const [i,button] of [this.panel,this.extra].entries()){
   button.style.cssText='position:fixed;z-index:15;left:50%;transform:translateX(-50%);top:'+(15+i*51)+'px;background:#142c32;color:white;border:1px solid #b5d0c5;border-radius:12px;padding:10px;font:600 14px system-ui;width:max-content;max-width:90vw;touch-action:manipulation;pointer-events:auto'
   button.onclick=()=>{if(!i||!this.hold)this.act(!!i);button.blur()}
   button.dataset.uiBody=i?'cycleExtra':'cycle'
   document.body.append(button)
  }
  addEventListener('keydown',e=>{if(!this.panel.inert&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.repeat&&['KeyR','KeyF'].includes(e.code))this.act(e.code==='KeyF')})
  addEventListener('blur',()=>{this.cancel();if(this.active===0)this.bike.stop();else this.speed=0;if(this.nozzle===3)this.nozzle=4;this.save()})
  this.vehicles.forEach((v,i)=>this.face(v,i?this.leg:0,0))
  this.panel.hidden=this.extra.hidden=true
 }
 face(v:typeof this.vehicles[number],leg:number,i:number){
  const d=routes[leg][i+1].clone().sub(routes[leg][i])
  v.yaw=Math.atan2(-d.x,-d.y)
 }
 reachable(x:number,z:number,range:number){
  const p=this.p
  if(Math.hypot(x-p.x,z-p.z)>range||Math.abs(p.y-this.phys.height(x,z))>1.1)return false
  for(let t=.1;t<1;t+=.1){
   const u=p.x+t*(x-p.x),v=p.z+t*(z-p.z)
   if(this.phys.walls.blocked(u,p.y+1.2,v,.05,.1)||this.phys.outdoor.blocked(u,p.y+1.2,v,.05,.1))return false
  }
  return true
 }
 atPump(){return this.reachable(203.49,-774.67,1.05)}
 near(){
  if(this.active>=0)return this.active
  return this.vehicles.findIndex(v=>this.reachable(v.at.x,v.at.y,2.45))
 }
 feedback?:import('./things/ui-framework/index.ts').Ui['feedback']
 act(secondary=false){
  if(this.airborne||!this.enabled()||this.near()<0)return
  this.messageBay=this.near()
  const previous=this.note,leased=this.resident.lease
  this.perform(secondary)
  // A cycle menu can also initiate physical actions. Only answer the
  // displayed choices, leaving mounting, fuel and movement to their owners.
  const control=secondary?'cycleExtra':'cycle'
  if(this.note&&this.note!==previous){
   const key=this.note.key
   if(key==='cycle.status.accept'||key==='cycle.status.need'||key==='cycle.status.returned'||key==='cycle.status.returned-short'||key==='cycle.status.debt-paid'||key==='cycle.status.fuel-added')
    this.feedback?.('cycles',control,'select')
   else if(key!=='cycle.status.off'&&key!=='cycle.status.recovered')this.feedback?.('cycles',control,'error')
  }else if(!leased&&this.resident.lease)this.feedback?.('cycles',control,'select')
  this.changed()
  this.save()
 }
 // The bike's own debt and the wallet's bill clear in one commit or not at all.
 private settleDebt(){
  const r=this.resident,debt=r.debt
  if(!this.city.money&&r.cents<debt||!this.payRental({debt:0},money=>money.settleRental(debt),debt)){
   this.note=ref('cycle.status.rental-debt',{debt});return
  }
  r.debt=0
  this.note=ref('cycle.status.debt-paid',{debt})
 }
 // The wallet checkpoints city data before act() saves the live journey.
 private payRental(change:Partial<Journey>,pay:(money:NonNullable<CityState['money']>)=>boolean,cents:number){
  const r=this.resident
  if(!this.city.money){r.cents=Math.max(0,r.cents-cents);return true}
  const d=this.city.data as CityState['data']&{cycles?:Journey},previous=d.cycles,hadJourney='cycles' in d
  d.cycles={...this.journey(),...change}
  if(pay(this.city.money))return true
  if(hadJourney)d.cycles=previous
  else delete d.cycles
  return false
 }
 perform(secondary:boolean){
  const i=this.near(),r=this.resident,g=r.inventory
  if(this.bike.lifting){this.bike.lifting=0;return}
  if(this.buying){this.buying=0;return}
  if(this.exchange||this.transition>0){if(!secondary)this.cancel();return}
  if(this.transition||i<0||!this.enabled()||this.life.motion||this.life.seat||this.phys.riding)return
  const v=this.vehicles[i]
  this.note=undefined
  if(this.mounted){
   if(i===0){
    if(secondary||this.bike.air)return
    if(this.speed>.55){this.bike.stop();return}
    this.off()
    return
   }
   if(this.speed>.01){this.speed=0;return}
   if(!secondary&&this.offered&&!this.hasHelmet){
    this.offered=false;this.note=fixed('cycle.status.refuse');return
   }
   if(secondary&&i){
    if(this.passenger){
     if(this.distance&&!this.arrived){this.note=fixed('cycle.status.bay');return}
     this.transition=-.85;this.passenger=false;this.guest=this.arrived?3-this.leg:this.leg
     this.offered=false;this.note=fixed('cycle.status.off');return
    }
    if(this.distance||this.guest!==1||this.leg!==1)return
    if(!this.reachable(bay(1).x+1.15,bay(1).y-.65,2)){this.note=fixed('cycle.status.reach');return}
    if(!this.met){this.met=true;this.note=fixed('cycle.status.need');return}
    if(!g.spare&&!this.hasHelmet||!r.licensed||154+g.bagKg>162){this.note=fixed('cycle.status.spare');return}
    if(this.hasHelmet){this.transition=.85;return}
    if(!this.offered){this.offered=true;this.note=fixed('cycle.status.accept');return}
    this.exchange=.001;return
   }
   if(secondary)return
   if(this.distance&&!this.arrived){this.recover();return}
   if(this.passenger){this.note=fixed('cycle.status.first');return}
   const arrived=this.arrived
   this.off()
   if(arrived&&!this.mounted){
    this.distance=this.segment=this.offset=this.lateral=this.steering=0
    if(i)this.leg=3-this.leg
   }
   return
  }
  if(!i&&!r.lease){
   if(secondary)return
   if(r.debt){this.settleDebt();return}
   if(!this.available||r.cents<100||this.people().some(a=>Math.abs(a.y-this.p.y)<1.7&&Math.hypot(a.x-v.at.x,a.z-v.at.y)<.75)){this.note=fixed('cycle.status.rental');return}
   this.available=false;r.lease=true;r.started=this.p.elapsed;return
  }
  if(i&&!r.title){
   if(secondary||r.cents<550000){this.note=fixed('cycle.status.declined');return}
   if(!this.canTakeKey()){this.note=fixed('cycle.status.grip');return}
   this.buying=.001;return
  }
  if(secondary){
   if(!i){
    if(v.at.distanceTo(bay(0))>.25)return
    const due=100+35*Math.ceil((this.p.elapsed-r.started)/60)
    const remaining=Math.max(0,due-r.cents)
    if(!this.payRental({lease:false,debt:remaining},money=>money.rental(due),due)){this.note=fixed('cycle.status.payment');return}
    r.debt=remaining
    this.available=true;r.lease=this.helmet=false;this.charge=100
    this.note=remaining?ref('cycle.status.returned-short',{paid:due-remaining,debt:remaining}):ref('cycle.status.returned',{amount:due})
   }else if(this.canRetryFuel()){
    if(r.cents<emergencyFuel.amount)this.note=ref('cycle.status.fuel-short',{amount:emergencyFuel.amount})
    else if(!this.addEmergencyFuel())this.note=fixed('cycle.status.fuel-refused')
    else this.note=ref('cycle.status.fuel-added',emergencyFuel)
   }else if(this.leg===2){
    if(!this.atPump()){this.note=fixed('cycle.status.pump');return}
    if(!this.nozzle){this.delivered=0;this.nozzle=1}
    else if(this.nozzle===1)this.nozzle=2
    else if(this.nozzle===2)this.nozzle=3
    else if(this.nozzle===3)this.nozzle=4
    else this.nozzle=0
   }
   return
  }
  if(this.nozzle){this.nozzle=0;return}
  if(!i&&this.people().some(a=>Math.abs(a.y-this.p.y)<1.7&&Math.hypot(a.x-v.at.x,a.z-v.at.y)<.75)){this.note=fixed('cycle.status.rental');return}
  if(!g.helmet||g.bagKg>(i?84:7)||i&&(!r.licensed||!g.keys||this.fuel<=0)){this.note=fixed('cycle.status.gear');return}
  if(!this.helmet){this.helmet=true;return}
  if(!i&&this.bike.locked)return
  if(!i&&this.bike.fallen){
   if(this.bike.fallTicks>48){this.bike.lifting=48;this.bike.event('righting')}
   return
  }
  if(!i&&!this.saddle(false))return
  this.active=i;this.mounted=true
  this.segment=this.offset=this.distance=this.steering=this.lateral=0
  if(i){
   if(this.stopped)Object.assign(this,this.stopped)
   else this.face(v,this.leg,0)
   this.stopped=undefined
  }else {this.bike.carry=0;this.lastYaw=v.yaw;this.manualUntil=0}
  this.sync();this.chase.place(v.yaw,.19)
 }
 get arrived(){return this.active===0?this.distance>.25&&!this.speed&&this.vehicles[0].at.distanceTo(bay(0))<=.25:this.active>=0&&this.segment===routes[this.active?this.leg:0].length-1}
 sync(){
  const v=this.vehicles[this.active],{x,y:z}=v.at
  if(this.active===0){
   Object.assign(this.p,{x,z,y:this.bike.air&&!this.bike.bench?this.bike.height:this.phys.height(x,z),heading:v.yaw,vy:0,moving:0,running:0,grounded:true})
  }else this.p.teleport(x,this.phys.height(x,z),z,v.yaw)
  this.p.speed=this.speed;this.p.vx=-Math.sin(v.yaw)*this.speed;this.p.vz=-Math.cos(v.yaw)*this.speed
 }
 get waitingGuest(){return waitingPosition(this.guest)}
 off(forced=false){
  const v=this.vehicles[this.active],station=this.station
  // Recovery can dismount both riders at once. Reserve where the guest will stand.
  const guest=this.waitingGuest
  for(const side of [-1,1]){
   const x=v.at.x+side*Math.cos(v.yaw),z=v.at.y-side*Math.sin(v.yaw),y=this.phys.height(x,z)
   if((this.active===0&&this.landingBlocked(side))||Math.abs(y-this.p.y)>.4||this.phys.wet(x,z)||
     this.people().some(a=>Math.abs(a.y-y)<1.79&&Math.hypot(a.x-x,a.z-z)<.66)||
     (Math.hypot(guest.x-x,guest.z-z)<.66&&Math.abs(this.phys.height(guest.x,guest.z)-y)<1.79)||
     station?.residents.some(r=>(r!==station.officer||station.onFoot)&&Math.hypot(r.x-x,r.z-z)<.66&&
       Math.abs(this.phys.plan.floor(r.x,r.z)-y)<1.79))continue
   let clear=true
   for(let n=1;n<=10;n++)if(this.phys.blocked(T.MathUtils.lerp(v.at.x,x,n/10),y+.04,T.MathUtils.lerp(v.at.y,z,n/10),.33,1.79))clear=false
   if(!clear)continue
   if(this.active===0&&!this.releaseSaddle(forced))return
   this.p.teleport(x,y,z,v.yaw);this.dismount();return
  }
  this.note=fixed('cycle.status.blocked')
 }
 private releaseSaddle(forced:boolean){
  if(!this.saddle(true,forced))return false
  this.rideInput=undefined
  this.speed=this.distance=this.steering=this.lateral=this.offset=this.segment=0
  this.bike.cancel();this.bike.offset=this.bike.balance=this.bike.dip=0
  this.bike.stopping=this.bike.inhibit=false
  this.bike.steer=this.bike.bar=this.bike.lean=this.bike.rpm=this.bike.foot=0
  return true
 }
 private dismount(){
  this.active=-1;this.transition=0;this.offered=this.passenger=this.mounted=this.helmet=false;this.changed()
 }
 // Where a motorcycle knocked from under its rider waits along its route.
 private stopped?:Pick<Cycles,'segment'|'offset'|'lateral'|'distance'>
 // The solver has the rider. Leave the vehicle here, ready to ride again.
 thrown(){
  if(this.active===0)return spill(this)
  if(this.active<0)return
  this.cancel()
  const {segment,offset,lateral,distance}=this
  if(this.arrived){
   if(this.passenger)this.guest=3-this.leg
   this.leg=3-this.leg
  }else this.stopped={segment,offset,lateral,distance}
  this.segment=this.offset=this.lateral=this.distance=this.steering=this.speed=0
  this.dismount();this.save()
 }
 private payFuel(due:number,fuel:number,delivered:number){
  if(!due)return true
  if(!this.city.money){this.resident.cents-=due;return true}
  // The wallet checkpoints the city before the next cycle save.
  const d=this.city.data as CityState['data']&{cycles?:Journey},previous=d.cycles,hadJourney='cycles' in d
  d.cycles={...this.journey(),fuel,delivered}
  if(this.city.money.post('Fuel',-due,'plaza'))return true
  if(hadJourney)d.cycles=previous
  else delete d.cycles
  return false
 }
 private canRetryFuel(){
  const r=this.resident
  return this.leg===1&&this.fuel<=0&&r.title&&r.licensed&&r.inventory.keys
 }
 private addEmergencyFuel(){
  const {amount,litres}=emergencyFuel
  if(!this.payFuel(amount,litres,this.delivered))return false
  this.fuel=litres
  return true
 }
 private returnMotorcycle(){
  const v=this.vehicles[1]
  v.at.copy(bay(1));this.face(v,1,0);this.distance=this.segment=this.offset=this.speed=this.steering=this.lateral=0;this.offered=false
  this.leg=1
  if(this.fuel<=0&&this.resident.cents>=emergencyFuel.amount)this.addEmergencyFuel()
 }
 // A collision can stop horizontal movement before the bicycle lands.
 get airborne(){return this.active===0&&this.bike.air}
 // Travel has validated its own landing. Do not place the rider beside the vehicle.
 releaseForTravel(){
  if(!this.mounted)return true
  if(this.airborne)return false
  this.cancel()
  if(this.active===0){if(!this.releaseSaddle(true))return false}
  else this.returnMotorcycle()
  this.dismount();this.save();return true
 }
 recover(){
  this.cancel()
  if(this.active===0){this.off(true);this.save();return}
  this.returnMotorcycle()
  this.sync();this.off()
  if(!this.mounted)this.note=fixed('cycle.status.recovered')
  this.save()
 }
 // The former guide path is diagnostic only. No projection feeds steering.
 private locate(){
  const path=routes[0],at=this.vehicles[0].at
  let nearest=Infinity
  for(let i=0;i<path.length-1;i++){
   const a=path[i],b=path[i+1],dx=b.x-a.x,dz=b.y-a.y,length=Math.hypot(dx,dz)
   if(!length)continue
   const x=at.x-a.x,z=at.y-a.y,t=T.MathUtils.clamp((x*dx+z*dz)/(length*length),0,1)
   const distance=(x-dx*t)**2+(z-dz*t)**2
   if(distance>=nearest)continue
   nearest=distance;this.segment=i;this.offset=t*length;this.lateral=(z*dx-x*dz)/length
  }
 }
 rideInput?:Input
 ride(dt:number,input:Input){
  const v=this.vehicles[0],bike=this.bike,cam=this.chase
  if(!this.enabled())bike.stop()
  if(cam.yaw!==this.lastYaw)this.manualUntil=this.p.elapsed+1.2
  const levels=input.bicycle??{pedal:Math.max(0,input.forward),brake:Math.max(0,-input.forward),steer:input.right}
  const people=this.people()
  bike.advance(dt,()=>{
   if(this.active!==0)return
   const before=this.distance
   const policy=this.bicyclePolicy?.()
   if(!solve(this,levels,people,speed=>{crash(this,speed);return false},!policy&&v.at.distanceTo(bay(0))<32,policy))return
   if(this.distance>before){this.note=undefined;if(bike.ticks%12===0||!this.speed)this.locate()}
   if(this.p.elapsed>=this.manualUntil&&!cam.views.active)
    cam.yaw+=Math.atan2(Math.sin(v.yaw-cam.yaw),Math.cos(v.yaw-cam.yaw))/30
   this.lastYaw=cam.yaw
   this.sync()
  })
 }
 step(dt:number,input:Input){
  const i=this.active
  if(this.buying){
   if(!this.canTakeKey()||Math.abs(input.forward)+Math.abs(input.right)>.1||input.jump)this.buying=0
   else {this.buying+=dt;this.p.elapsed+=dt;return true}
  }
  if(this.nozzle&&(this.near()!==1||!this.atPump()||!this.enabled()))this.nozzle=0
  if(this.nozzle===3){
   const r=this.resident,prev=this.delivered
   const cost=(ml:number)=>Math.ceil(ml*.16-1e-8)
   const amount=Math.min(dt*500,2000-prev,(11.2-this.fuel)*1000,Math.floor((r.cents+cost(prev))/.16)-prev)
   if(amount>0){
    const delivered=prev+amount,fuel=this.fuel+amount/1000,due=cost(delivered)-cost(prev)
    if(!this.payFuel(due,fuel,delivered)){
     this.nozzle=4;this.note=fixed('cycle.status.fuel-payment')
     return false
    }
    this.delivered=delivered;this.fuel=fuel
   }
   if(amount<=0||this.delivered>=2000)this.nozzle=4
  }
  if((this.resident.lease||i>=0||this.nozzle)&&this.p.elapsed-this.saveTime>.5){this.save();this.saveTime=this.p.elapsed}
  if(i<0)return false
  this.p.elapsed+=dt
  if(!i){
   if(input.jump){this.bike.hop(this.speed);input.jump=false}
   this.rideInput=input
   return true
  }
  const v=this.vehicles[i],leg=this.leg,path=routes[leg]
  if(this.exchange||this.transition>0){
   if(!this.enabled()||!this.reachable(bay(1).x+1.15,bay(1).y-.65,2)||Math.abs(input.forward)>.15){
    this.cancel();return true
   }
  }
  if(this.exchange){
   this.exchange=Math.min(1.4,this.exchange+dt)
   this.pose()
   if(this.exchange>=1.4)this.exchange=0
   this.speed=0;this.sync();return true
  }
  if(this.transition){
   const boarding=this.transition>0
   this.transition=Math.sign(this.transition)*Math.max(0,Math.abs(this.transition)-dt)
   if(boarding&&!this.transition){this.passenger=true;this.note=fixed('cycle.status.aboard')}
   this.speed=0;this.sync();return true
  }
  if(this.arrived||!this.enabled()){this.speed=0;this.sync();return true}
  const slow=v.at.distanceTo(bay(i))<32||i&&v.at.distanceTo(bay(2))<16
  const max=slow?1.66:10
  this.speed=input.forward>.15?Math.min(max,this.speed+dt*(this.passenger?2.12:3)):Math.max(0,this.speed-dt*(input.forward<0?9:4))
  if(i&&this.fuel<=0)this.speed=0
  if(this.speed)this.offered=false
  let travel=this.speed*dt
  while(travel>0){
   const a=path[this.segment],b=path[this.segment+1],len=a.distanceTo(b)
   const d=Math.min(travel,len-this.offset),q=a.clone().lerp(b,(this.offset+d)/len)
   this.face(v,leg,this.segment)
   // Rider controls lateral position in the surveyed lane. Taper into the stand.
   const steer=T.MathUtils.clamp(input.right||0,-1,1)
   const limit=Math.min(.88,q.distanceTo(path[path.length-1])*.32)
   const lane=T.MathUtils.clamp(this.lateral+d*steer*(this.passenger?.32:.47),-limit,limit)
   q.x+=lane*Math.cos(v.yaw);q.y-=lane*Math.sin(v.yaw)
   this.steering=Math.atan2(lane-this.lateral,d)
   v.yaw-=this.steering
   for(const t of [-.6,0,.6]){
    const x=q.x-t*Math.sin(v.yaw),z=q.y-t*Math.cos(v.yaw)
    const y=this.phys.height(x,z)
    if(this.phys.blocked(x,y+.04,z,i?.5:.41,2)||this.phys.wet(x,z)||
       this.people().some(person=>Math.abs(y-person.y)<1.8&&Math.hypot(person.x-x,person.z-z)<(i?.85:.77))){
     this.speed=0;this.note=fixed('cycle.status.yield');this.sync();return true
    }
   }
   this.lateral=lane;this.note=undefined;this.distance+=d;this.offset+=d;travel-=d;v.at.copy(q);v.roll+=d/(i?.326:.35)
   if(i)this.fuel=Math.max(0,this.fuel-d*(this.passenger?.000046:.00004))
   if(this.offset>=len-1e-8){this.segment++;this.offset=0;if(this.segment===path.length-1){this.speed=0;break}}
  }
  this.chase.yaw+=Math.atan2(Math.sin(v.yaw-this.chase.yaw),Math.cos(v.yaw-this.chase.yaw))*dt*4
  this.sync();return true
 }
 pedal(model:T.Object3D,angle:number){
  for(const s of [-1,1]){
   const find=(name:string)=>model.getObjectByName(name+(s<0?'Left':'Right'))!
   const spindle=new T.Vector3(s*.145,.31,.1)
   const pedal=spindle.clone().add(new T.Vector3(0,s*.15*Math.cos(angle),-s*.15*Math.sin(angle)))
   const link=(name:string,a:T.Vector3,b:T.Vector3)=>{
    const piece=find(name) as T.Mesh
    if(!piece.geometry.boundingBox)piece.geometry.computeBoundingBox()
    const box=piece.geometry.boundingBox!
    const axis=new T.Vector3(0,1,0)
    const dir=b.clone().sub(a)
    piece.position.copy(a).lerp(b,.5)
    piece.scale.y=dir.length()/(box.max.y-box.min.y)
    piece.quaternion.setFromUnitVectors(axis,dir.normalize())
   }
   link('Crank',spindle,pedal)
   find('Pedal').position.copy(pedal)
  }
 }
 pose(){
  const waiting=this.root.getObjectByName('Waiting')!,model=this.root.getObjectByName('moto')!
  waiting.visible=!this.passenger
  const V=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
  const {at,x,z}=this.waitingGuest
  const t=this.transition>0?1-this.transition/.85:-this.transition/.85
  const smooth=(n:number)=>T.MathUtils.smoothstep(n,0,1)
  const lift=Math.sin(Math.PI*t),sit=smooth((t-.24)/.76)
  waiting.position.set(x,this.phys.height(x,z),z)
  waiting.rotation.y=Math.atan2(x-at.x,z-at.y)
  const reach=this.exchange?smooth(this.exchange/.6):0
  const wear=this.exchange?smooth((this.exchange-.76)/.64):0
  const close=this.exchange?reach*(1-wear):0
  const seat=V(0,-.085,.56).applyQuaternion(model.quaternion).add(model.position)
  const approach=V(-.97,0,.19).applyQuaternion(model.quaternion).add(model.position)
  waiting.position.lerp(approach,close).lerp(seat,smooth(t))
  waiting.position.y+=.11*lift
  waiting.quaternion.slerp(model.quaternion,smooth(t))
  const piece=(name:string)=>this.root.getObjectByName(name)! as T.Mesh
  const link=(name:string,a:T.Vector3,b:T.Vector3)=>{
   const rod=piece(name),d=b.clone().sub(a)
   if(!rod.geometry.boundingBox)rod.geometry.computeBoundingBox()
   const box=rod.geometry.boundingBox!
   rod.position.copy(a).lerp(b,.5)
   rod.scale.y=d.length()/(box.max.y-box.min.y)
   rod.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())
  }
  const world=(v:T.Vector3)=>v.applyQuaternion(model.quaternion).add(model.position)
  const local=(v:T.Vector3)=>v.sub(waiting.position).applyQuaternion(waiting.quaternion.clone().invert())
  const centre=V(-.60,1.19,.19)
  const rider=V(-.31,1.06,-.261).lerp(V(-.46,1.19,.19),close)
  piece('RiderPalm').position.copy(rider)
  const helmet=piece('WaitingHelmet')
  helmet.visible=this.hasHelmet||!!this.exchange
  helmet.position.set(0,0,0)
  if(this.exchange){
   const place=V(-.45,1.07,-.261).lerp(centre,reach)
   helmet.position.copy(local(world(place))).sub(V(0,1.565,-.04)).multiplyScalar(1-wear)
   helmet.position.y+=.16*Math.sin(wear*Math.PI)
  }
  for(const sign of [-1,1]){
   const side=sign<0?'L':'R'
   const foot=V(sign*.117,.051,-.04).lerp(V(sign*.248,.495,-.225),sit)
   if(sign===1)foot.y+=.73*Math.sin(Math.PI*smooth((t-.23)/.72))
   const knee=V(sign*.117,.45,-.03).lerp(V(sign*.245,.736,-.25),sit)
   knee.z-=.22*lift
   link('WaitHip'+side,V(sign*.102,.88,0),knee)
   link('WaitCalf'+side,knee,foot)
   piece('WaitFoot'+side).position.copy(foot)
   const hand=V(sign*.233,.82,-.06).lerp(V(sign*.191,1.085,-.37),smooth(t))
   const joint=V(sign*.246,1.02,0).lerp(V(sign*.279,1.092,-.164),smooth(t))
   if(sign===1&&this.exchange){
    hand.lerp(local(world(V(-.74,1.19,.19))).lerp(V(.14,1.565,-.04),wear),reach*(1-smooth((wear-.75)*4)))
    hand.y+=.16*Math.sin(wear*Math.PI)
    joint.lerp(V(.21,1.13,-.16),reach*(1-wear))
    const contact=hand.clone().applyQuaternion(waiting.quaternion).add(waiting.position)
    if(!this.hasHelmet&&reach===1&&this.resident.inventory.spare&&contact.distanceTo(world(rider.clone()))<=.281){
     this.hasHelmet=true;this.resident.inventory.spare=false;this.offered=false;this.save()
    }
   }
   link('WaitUpper'+side,V(sign*.16,1.3,0),joint)
   link('WaitLower'+side,joint,hand)
   piece('WaitPalm'+side).position.copy(hand)
  }
 }
 get takingKey(){return !!this.buying||this.p.elapsed-this.boughtAt<.48}
 keyPoint(){
  return this.root.getObjectByName('moto')!.localToWorld(new T.Vector3(.397,1.096,-.255))
 }
 canTakeKey(){
  const q=this.keyPoint()
  return this.enabled()&&!this.life.motion&&!this.life.seat&&!this.phys.riding&&this.near()===1&&
   this.resident.cents>=550000&&!this.resident.title&&Math.hypot(this.p.x-q.x,this.p.z-q.z)<.79
 }
 private buyMotorcycle(){
  const {city,resident:r}=this,keys=city.data.keys
  const apply=()=>{
   // The wallet mirrors the city keys alongside the pending inventory sale.
   keys.push('plaza-motorcycle')
   if(city.money){
    if(!city.money.post('Motorcycle',-550000,'plaza')){keys.pop();return false}
   }else r.cents-=550000
   this.boughtAt=this.p.elapsed;r.title=r.inventory.keys=true
   this.save()
   return true
  }
  return city.cycleTransfer?city.cycleTransfer(apply):apply()
 }
 // Solve a two-link limb in world coordinates using the student's own bone lengths.
 reach(side:string,arm:boolean,target:T.Vector3,pole:T.Vector3,actor=this.actor){
  const b=actor.bones,a=b[(arm?'Arm':'Thigh')+side],m=b[(arm?'Fore':'Shin')+side],end=b[(arm?'Hand':'Foot')+side]
  const start=a.getWorldPosition(new T.Vector3()),delta=target.clone().sub(start)
  const l=m.position.length(),r=end.position.length(),d=T.MathUtils.clamp(delta.length(),Math.abs(l-r)+.001,l+r-.001)
  const along=(d*d+l*l-r*r)/(2*d),axis=delta.normalize()
  const joint=start.clone().addScaledVector(axis,along).addScaledVector(pole.addScaledVector(axis,-pole.dot(axis)).normalize(),Math.sqrt(Math.max(0,l*l-along*along)))
  const aim=(bone:T.Bone,child:T.Bone,point:T.Vector3)=>{
   const dir=bone.parent!.worldToLocal(point.clone()).sub(bone.position).normalize()
   bone.quaternion.setFromUnitVectors(child.position.clone().normalize(),dir)
  }
  aim(a,m,joint);aim(m,end,target)
  end.quaternion.copy(m.getWorldQuaternion(new T.Quaternion()).invert()).multiply(actor.group.quaternion)
 }
 player(){
  const {group,bones:b}=this.actor
  b.Head.getObjectByName('PlayerHelmet')!.visible=this.helmet
  const r=this.resident,key=this.key
  key.visible=!r.title||this.near()===1
  if(r.title&&!this.mounted)key.position.copy(b.HandR.localToWorld(new T.Vector3(0,-.09,0)))
  // Leave the ring outside the fingers, with the blade pinched in the palm.
  key.rotation.set(0,0,this.mounted?0:2.38)
  key.scale.setScalar(this.mounted?1:1.2)
  if(!r.title)key.position.copy(this.keyPoint())
  const retreat=T.MathUtils.smoothstep(this.p.elapsed-this.boughtAt,0,.48)
  if(this.buying||retreat<1&&!this.mounted&&this.near()===1){
   this.posed=true
   const q=this.keyPoint(),t=r.title?1-retreat:T.MathUtils.smoothstep(this.buying,0,.55)
   group.rotation.y=Math.atan2(this.p.x-q.x,this.p.z-q.z)-.29
   b.Spine.rotation.x=-.54*t
   const hand=b.HandR,goal=q.clone().add(new T.Vector3(0,.09,0))
   this.reach('R',true,hand.getWorldPosition(new T.Vector3()).lerp(goal,t),new T.Vector3(0,-1,0))
   const palm=hand.localToWorld(new T.Vector3(0,-.09,0))
   if(!r.title&&t===1){
    if(this.canTakeKey()&&palm.distanceTo(q)<.045){
     if(!this.buyMotorcycle())this.note=fixed('cycle.status.transfer')
    }else this.note=fixed('cycle.status.closer')
    this.buying=0
   }
   if(r.title)key.position.copy(palm)
   return
  }
  if(!this.mounted)return
  this.posed=true
  const motor=this.active===1,model=this.root.getObjectByName(motor?'moto':'bike')!
  this.poseRider(this.actor,model,motor,this.bike)
 }
 poseRider(actor:Cycles['actor'],model:T.Object3D,motor:boolean,bike:BicycleService){
  if(actor.body?.controlled)return
  const {group,bones:b}=actor,key=this.key
  const V=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
  const at=(v:T.Vector3)=>model.localToWorld(v)
  group.visible=true;group.position.copy(model.position);group.quaternion.copy(model.quaternion)
  actor.footShade.visible=false;for(const shade of actor.shadow)shade.visible=false
  b.Hips.position.set(0,motor?.79:1.035-.08*bike.dip,.22);b.Hips.rotation.set(0,0,0)
  b.Spine.rotation.set(motor?-.34:-.54,0,0);b.Chest.rotation.set(0,0,0);b.Head.rotation.set(motor?.26:.45,0,0)
  if(!motor)b.Spine.rotation.z=bike.lean*.25
  if(motor)key.position.copy(at(V(0,.972,-.25)))
  for(const s of [-1,1]){
   const side=s<0?'L':'R'
   const foot=motor?V(s*.248,.345,.064):model.getObjectByName(s<0?'PedalLeft':'PedalRight')!.position.clone().add(V(0,.106,.06))
   if(!motor&&s===this.footSide&&bike.foot)foot.lerp(V(s*.27,.105,.13),bike.foot)
   this.reach(side,false,at(foot),V(.22*s,0,-1).applyQuaternion(group.quaternion),actor)
   const hand=motor&&s<0?model.getObjectByName('RiderPalm')!.position.clone():V(s*(motor?.365:.31),1.06,-.255)
   if(!motor)grip(hand,-bike.bar)
   const passing=motor&&s<0&&this.exchange
   const angle=passing?0:1.1
   const wrist=V(0,.09,0).applyAxisAngle(V(1,0,0),angle)
   this.reach(side,true,at(hand.add(wrist)),V(.45*s,-1,.2).applyQuaternion(group.quaternion),actor)
   b['Hand'+side].rotateX(angle)
  }
 }
 // A cycle nobody rides keeps walkers and cars out. While the player is down
 // it only keeps them from standing up inside it. After a fall or a reload a
 // car can be on top of it, and people can walk into it until it is solid. It
 // lets them all clear first, or it would shut them in.
 outline(v:Cycles['vehicles'][number],i:number){
  if(Math.hypot(this.p.x-v.at.x,this.p.z-v.at.y)>=25){solid.delete(v);return}
  const d=i?.70:.58,x=Math.sin(v.yaw)*d,z=Math.cos(v.yaw)*d,y=this.phys.height(v.at.x,v.at.y)
  const r=i?.405:.34,bodies=this.phys.bodies,a:Pt=[v.at.x-x,v.at.y-z],b:Pt=[v.at.x+x,v.at.y+z]
  if(bodies?.falls?.player)solid.delete(v)
  else if(!solid.has(v)&&
   ![this.p,...this.people()].some(q=>Math.abs(q.y-y)<1.7&&distSq(q.x,q.z,a,b)<(r+.33)**2)&&
   !bodies?.sweep({kind:'capsule',radius:r-.03,halfLength:.58-r},
   {position:[a[0],y+.6,a[1]]},{position:[b[0],y+.6,b[1]]},
   {owner:'cars',accepts:['car'],actors:false}).length)solid.add(v)
  this.phys.vehicles.line(a,b,r,y,y+1.15,false).loose=!solid.has(v)
 }
 draw(deferPlayer=false){
  this.vehicles.forEach((v,i)=>{
   const k=i?'moto':'bike',model=this.root.getObjectByName(k)!,on=i===this.active
   if(on)solid.delete(v)
   else this.outline(v,i)

   const part=(s:string)=>model.getObjectByName(k+s)!
   part('Stand').visible=!on&&(!!i||!this.bike.fallen)
   if(i)part('Guest').visible=on&&this.passenger&&!this.transition
   else {
    part('Bag').visible=on&&this.resident.inventory.bagKg>0
    this.pedal(model,this.bike.phase)
    this.bars.rotation.y=on?-this.steering:0
   }
   for(const wheel of ['Front','Rear'])part(wheel).rotation.x=i?-v.roll:-this.bike.wheels[wheel==='Front'?0:1].roll
   let turn=0
   if(i&&on){
    const route=routes[this.leg],look=route[Math.min(this.segment+7,route.length-1)].clone().sub(v.at)
    if(look.length()>.001)turn=Math.sin(Math.atan2(-look.x,-look.y)-v.yaw)
   }
   part('Front').rotation.order='YXZ'
   part('Front').rotation.y=T.MathUtils.clamp(turn*3,-.52,.52)
   // The GLB origin lies midway between the two tire contact patches.
   // Fit the projected wheelbase to the same triangles as the visible road.
   const half=i?.745:.57,dx=Math.sin(v.yaw),dz=Math.cos(v.yaw)
   const road=(d:number)=>this.phys.plan.terrain.finished(v.at.x-d*dx,v.at.y-d*dz)
   const pitch=Math.atan2(road(half)-road(-half),2*half)
   const span=half*Math.cos(pitch)
   const lean=on&&!i?-this.bike.lean:on?T.MathUtils.clamp(-turn*this.speed*.12,-.21,.21):0
   model.position.set(v.at.x,(road(span)+road(-span))/2,v.at.y)
   model.rotation.set(pitch,v.yaw,lean,'YXZ')
   if(!i){
    const b=this.bike
    if(on){
     const pose=frameAt(v.at.x,v.at.y,v.yaw,b.offset)
     model.rotation.y=pose.yaw
     model.position.x=pose.x;model.position.z=pose.z
     if(b.air){model.rotation.x=b.pitch;model.position.y=b.bench?road(0)+b.height:b.height}
     else if(b.bench)model.position.y+=b.height
    }else if(b.fallen){
     model.rotation.z=-b.fallen*1.45*(b.lifting?b.lifting:Math.min(48,b.fallTicks))/48
     model.position.y+=.25*Math.abs(Math.sin(model.rotation.z))**4
    }
   }
   for(const s of ['Light','Brake']){
    const lamp=part(s) as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>
    if(!lamp.userData.unique){lamp.material=lamp.material.clone();lamp.userData.unique=true}
    animated.set(lamp,'cycle')
    socketsByOwner.set(lamp,i+'/'+s)
    lamp.material.emissive.setHex(on?(s==='Light'?0xfff9ce:this.speed?0x770000:0xff1100):0)
   }
  })
  if(!this.actor.body?.controlled)this.pose()
  const grip=this.root.getObjectByName('Nozzle')!,y=this.phys.plan.terrain.finished(202.81,-775.08)
  const target=new T.Vector3(203.342,y+1.13,-774.96)
  if(this.nozzle===1)target.set(this.p.x+.28*Math.cos(this.p.heading),this.p.y+.76,this.p.z-.28*Math.sin(this.p.heading))
  if(this.nozzle>=2){
   const model=this.root.getObjectByName('moto')!
   target.set(0,1.023,-.16).applyQuaternion(model.quaternion).add(model.position)
  }
  grip.position.copy(target)
  if(!this.end.equals(target)){
   this.end.copy(target);this.hose.geometry.dispose()
   this.hose.geometry=new T.TubeGeometry(new T.CatmullRomCurve3([
    new T.Vector3(203.37,y+1.93,-774.98),new T.Vector3(203.66,y+.56,-774.99),
    new T.Vector3(203.51,y+.43,(target.z-774.96)/2),target]),24,.021,7,false)
  }
  if(!deferPlayer)this.present()
 }
 present(){
  if(!this.actor.body?.controlled)this.player()
  const i=this.near(),hidden=i<0||!this.enabled()
  if(i!==this.messageBay||hidden){this.note=undefined;this.messageBay=i}
  if(this.panel.hidden!==hidden){
   this.panel.hidden=hidden
   this.panel.style.display=hidden?'none':'block'
  }
  if(hidden){
   if(!this.extra.hidden){this.extra.hidden=true;this.extra.style.display='none'}
   this.lastPanel=''
   return
  }
  this.refreshText()
 }
 bicycleAction(){
  if(this.bike.lifting)return {verb:'cancel',label:fixed('cycle.action.cancel')}
  if(this.mounted)return this.speed>.55?{verb:'brake',label:fixed('cycle.action.brake')}:
   {verb:'dismount',label:fixed('cycle.action.dismount')}
  if(!this.resident.lease)return {verb:'rent',label:ref('cycle.action.rent',{amount:100,rate:35})}
  return this.helmet?{verb:'mount',label:fixed('cycle.action.mount')}:{verb:'helmet',label:fixed('cycle.action.helmet')}
 }
 refreshText(){
  if(this.panel.hidden)return
  const i=this.messageBay,r=this.resident
  const need=i?!r.title:!r.lease
  const label=!i?this.bicycleAction().label:this.buying?fixed('cycle.action.buy-cancel'):this.exchange?fixed(this.hasHelmet?'interaction.container.finish':'cycle.action.handoff'):
   this.offered?fixed('cycle.action.keep'):this.transition?fixed(this.transition>0?'cycle.action.cancel-ride':'cycle.action.leaving'):
   this.mounted?fixed(this.speed>0?'cycle.action.brake':this.distance&&!this.arrived?'cycle.action.recover':'cycle.action.dismount'):
   need?ref('cycle.action.buy',{amount:550000}):
   fixed(this.nozzle?'cycle.action.cancel':this.helmet?'cycle.action.mount':'cycle.action.helmet')
  const other=this.bike.lifting||this.buying||this.transition||this.exchange?undefined:this.mounted?
   this.passenger&&!this.speed&&(!this.distance||this.arrived)?fixed('cycle.action.unload'):
   i&&!this.distance&&this.guest===1&&this.leg===1?fixed(!this.met?'cycle.action.talk':this.hasHelmet?'cycle.action.invite':
    this.offered?'cycle.action.give':'cycle.action.offer'):!i||this.arrived?undefined:fixed('cycle.action.hold'):
   need?i?fixed('cycle.action.decline'):undefined:!i?this.vehicles[0].at.distanceTo(bay(0))<=.25?fixed('cycle.action.return'):undefined:
   this.canRetryFuel()?ref('cycle.action.emergency-fuel',emergencyFuel):this.leg===2?
    [fixed('cycle.action.take'),fixed('cycle.action.insert'),ref('cycle.action.pump',{amount:160}),fixed('cycle.action.stop'),fixed('cycle.action.replace')][this.nozzle]:undefined
  this.hold=other?.key==='cycle.action.hold'
  const airborne=this.airborne
  const id=JSON.stringify([revision(),innerWidth,innerHeight,airborne,this.note,label,other,r.cents,i?this.fuel.toFixed(2):Math.floor(this.charge)])
  if(id===this.lastPanel)return
  this.lastPanel=id
  this.panel.disabled=airborne
  this.extra.hidden=!other;this.extra.style.display=other?'block':'none'
  this.panel.style.maxWidth=innerWidth<760?'90vw':'48vw'
  const belowTitle=(document.getElementById('place')?.getBoundingClientRect().bottom??0)+12
  this.panel.style.top=innerWidth<760?'min(230px, 29vh)':Math.max(86,belowTitle)+'px'
  this.panel.style.whiteSpace='pre-wrap'
  const values={action:literal(phrase(label)),amount:r.cents}
  const charge=Math.floor(this.charge)/100
  const control=phrase(airborne?ref('cycle.panel.airborne',{amount:r.cents,charge}):
   i?ref('cycle.panel.motor',{...values,fuel:this.fuel}):ref('cycle.panel.bike',{...values,charge}))
  this.panel.textContent=this.note?phrase(ref('cycle.panel.status',{note:literal(phrase(this.note)),control:literal(control)})):control
  this.extra.style.top=(this.panel.offsetTop+this.panel.offsetHeight+8)+'px'
  this.extra.textContent=!other?'':this.hold?phrase(other):phrase(ref('cycle.panel.secondary',{action:literal(phrase(other))}))
 }
}
export async function installCycles(scene:T.Scene,...args:ConstructorParameters<typeof Cycles> extends [T.Group,...infer A]?A:never){
 const {scene:root}=await new GLTFLoader().loadAsync('/cycles.glb')
 root.traverse(node=>{
  if(node instanceof T.Mesh)node.castShadow=node.receiveShadow=true
 })
 scene.add(root);return new Cycles(root,...args)
}
