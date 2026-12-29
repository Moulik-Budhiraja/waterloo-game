import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type {Walker,Physics,Input} from './physics.ts'
import type {Chase} from './camera.ts'
import type {Life} from './life.ts'
import {paths} from './cycle-paths.ts'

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
import type {CityState} from './city-state.ts'
type Journey={delivered?:number,inventory:Cycles['resident']['inventory'],licensed:boolean,lease:boolean,elapsed:number,debt:number,
  fuel:number,charge:number,leg:number,guest:number,met:boolean,hasHelmet:boolean}
export class Cycles {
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
   this.message=this.hasHelmet?'Maya is waiting with her helmet.':'Handoff stopped'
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
 save(){
  const r=this.resident,d=this.city.data as CityState['data']&{cycles?:Journey}
  d.cycles={delivered:this.delivered,inventory:r.inventory,licensed:r.licensed,lease:r.lease,elapsed:this.p.elapsed-r.started,debt:r.debt,
   fuel:this.fuel,charge:this.charge,leg:this.leg,guest:this.guest,met:this.met,hasHelmet:this.hasHelmet}
  this.city.save()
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
 message=''
 vehicles=[0,1].map(i=>({at:bay(i).clone(),yaw:0,roll:0}))
 panel=document.createElement('button')
 extra=document.createElement('button')
 constructor(public root:T.Group,public p:Walker,public phys:Physics,public chase:Chase,public life:Life,public enabled:()=>boolean,public people:()=>{x:number,y:number,z:number}[],public city:CityState,public actor:import('./people.ts').Person){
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
   this.delivered=saved.delivered??0;this.fuel=saved.fuel;this.charge=saved.charge;this.leg=saved.leg;this.guest=saved.guest;this.met=saved.met;this.hasHelmet=!!saved.hasHelmet
   this.vehicles[1].at.copy(bay(this.leg))
  }
  r.title=r.inventory.keys=d.keys.includes('plaza-motorcycle')
  root.add(this.hose)
  addEventListener('pagehide',()=>this.save())

  for(const [i,button] of [this.panel,this.extra].entries()){
   button.style.cssText='position:fixed;z-index:15;left:50%;transform:translateX(-50%);top:'+(15+i*51)+'px;background:#142c32;color:white;border:1px solid #b5d0c5;border-radius:12px;padding:10px;font:600 14px system-ui;width:max-content;max-width:90vw;touch-action:manipulation;pointer-events:auto'
   button.onclick=()=>{if(!i||!button.textContent?.startsWith("Hold"))this.act(!!i);button.blur()}
   button.dataset.uiBody=i?'cycleExtra':'cycle'
   document.body.append(button)
  }
  addEventListener('keydown',e=>{if(!this.panel.inert&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.repeat&&['KeyR','KeyF'].includes(e.code))this.act(e.code==='KeyF')})
  addEventListener('blur',()=>{this.cancel();this.speed=0;if(this.nozzle===3)this.nozzle=4;this.save()})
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
 act(secondary=false){
  if(!this.enabled()||this.near()<0)return
  this.messageBay=this.near()
  this.perform(secondary)
  this.changed()
  this.save()
 }
 perform(secondary:boolean){
  const i=this.near(),r=this.resident,g=r.inventory
  if(this.buying){this.buying=0;return}
  if(this.exchange||this.transition>0){if(!secondary)this.cancel();return}
  if(this.transition||i<0||!this.enabled()||this.life.motion||this.life.seat||this.phys.riding)return
  const v=this.vehicles[i]
  this.message=''
  if(this.mounted){
   if(this.speed>.01){this.speed=0;return}
   if(!secondary&&this.offered&&!this.hasHelmet){
    this.offered=false;this.message="Maya: I won’t ride without a helmet.";return
   }
   if(secondary&&i){
    if(this.passenger){
     if(this.distance&&!this.arrived){this.message='Stop at the bay';return}
     this.transition=-.85;this.passenger=false;this.guest=this.arrived?3-this.leg:this.leg
     this.offered=false;this.message='Maya stepped off';return
    }
    if(this.distance||this.guest!==1||this.leg!==1)return
    if(!this.reachable(bay(1).x+1.15,bay(1).y-.65,2)){this.message='Out of reach';return}
    if(!this.met){this.met=true;this.message='Maya: I need a ride to the station on Columbia.';return}
    if(!g.spare&&!this.hasHelmet||!r.licensed||154+g.bagKg>162){this.message='Maya: I need a spare helmet and space.';return}
    if(this.hasHelmet){this.transition=.85;return}
    if(!this.offered){this.offered=true;this.message='Maya: Yes, please. May I have the helmet?';return}
    this.exchange=.001;return
   }
   if(secondary)return
   if(this.distance&&!this.arrived){this.recover();return}
   if(this.passenger){this.message='Let Maya off first';return}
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
   if(!this.available||r.cents<100||r.debt||this.people().some(a=>Math.abs(a.y-this.p.y)<1.7&&Math.hypot(a.x-v.at.x,a.z-v.at.y)<.75)){this.message='Rental unavailable';return}
   this.available=false;r.lease=true;r.started=this.p.elapsed;return
  }
  if(i&&!r.title){
   if(secondary||r.cents<550000){this.message='Sale declined';return}
   if(!this.canTakeKey()){this.message='Move beside the right grip';return}
   this.buying=.001;return
  }
  if(secondary){
   if(!i){
    if(v.at.distanceTo(bay(0))>.25)return
    const due=100+35*Math.ceil((this.p.elapsed-r.started)/60)
    const remaining=Math.max(0,due-r.cents)
    if(this.city.money){
     if(!this.city.money.rental(due)){this.message='Return payment unavailable';return}
    }else r.cents=Math.max(0,r.cents-due)
    r.debt=remaining
    this.available=true;r.lease=this.helmet=false
    this.message='Returned $'+(due/100).toFixed(2)
   }else if(this.leg===2){
    if(!this.atPump()){this.message="Move closer to pump 2";return}
    if(!this.nozzle){this.delivered=0;this.nozzle=1}
    else if(this.nozzle===1)this.nozzle=2
    else if(this.nozzle===2)this.nozzle=3
    else if(this.nozzle===3)this.nozzle=4
    else this.nozzle=0
   }
   return
  }
  if(this.nozzle){this.nozzle=0;return}
  if(!g.helmet||g.bagKg>(i?84:7)||i&&(!r.licensed||!g.keys||this.fuel<=0)){this.message='Check gear, load and fuel';return}
  if(!this.helmet){this.helmet=true;return}
  this.active=i;this.mounted=true;this.face(v,i?this.leg:0,0);this.sync();this.chase.place(v.yaw,.19)
 }
 get arrived(){return this.active>=0&&this.segment===routes[this.active?this.leg:0].length-1}
 sync(){
  const v=this.vehicles[this.active],{x,y:z}=v.at
  this.p.teleport(x,this.phys.height(x,z),z,v.yaw)
  this.p.speed=this.speed;this.p.vx=-Math.sin(v.yaw)*this.speed;this.p.vz=-Math.cos(v.yaw)*this.speed
 }
 off(){
  const v=this.vehicles[this.active]
  for(const side of [-1,1]){
   const x=v.at.x+side*Math.cos(v.yaw),z=v.at.y-side*Math.sin(v.yaw),y=this.phys.height(x,z)
   if(this.phys.blocked(x,y+.04,z)||this.phys.wet(x,z))continue
   this.p.teleport(x,y,z,v.yaw);this.active=-1;this.transition=0;this.offered=this.passenger=this.mounted=this.helmet=false;this.changed();return
  }
  this.message='Exit blocked'
 }
 recover(){
  this.cancel()
  const i=this.active,v=this.vehicles[i]
  v.at.copy(bay(i));this.face(v,i,0);this.distance=this.segment=this.offset=this.speed=this.steering=this.lateral=0;this.offered=false
  if(i){this.leg=1;if(this.fuel<=0&&this.resident.cents>=16){this.fuel=.1;this.resident.cents-=16}}
  this.sync();this.off();this.message='Recovered to plaza';this.save()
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
    this.delivered+=amount;this.fuel+=amount/1000
    r.cents-=cost(this.delivered)-cost(prev)
   }
   if(amount<=0||this.delivered>=2000)this.nozzle=4
  }
  if((this.resident.lease||i>=0||this.nozzle)&&this.p.elapsed-this.saveTime>.5){this.save();this.saveTime=this.p.elapsed}
  if(i<0)return false
  this.p.elapsed+=dt
  const v=this.vehicles[i],leg=i?this.leg:0,path=routes[leg]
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
   if(boarding&&!this.transition){this.passenger=true;this.message="Maya is aboard"}
   this.speed=0;this.sync();return true
  }
  if(this.arrived||!this.enabled()){this.speed=0;this.sync();return true}
  const slow=v.at.distanceTo(bay(i))<32||i&&v.at.distanceTo(bay(2))<16
  const max=slow?1.66:i?10:this.charge>0?5.55:3
  this.speed=input.forward>.15?Math.min(max,this.speed+dt*(i?(this.passenger?2.12:3):1.6)):Math.max(0,this.speed-dt*(input.forward<0?9:4))
  if(i&&this.fuel<=0)this.speed=0
  if(this.speed)this.offered=false
  let travel=this.speed*dt
  while(travel>0){
   const a=path[this.segment],b=path[this.segment+1],len=a.distanceTo(b)
   const d=Math.min(travel,len-this.offset),q=a.clone().lerp(b,(this.offset+d)/len)
   this.face(v,leg,this.segment)
   // Rider controls lateral position in the surveyed lane. Taper into the stand.
   const steer=T.MathUtils.clamp(input.right||0,-1,1)
   const limit=Math.min(i?.88:.65,q.distanceTo(path[path.length-1])*.32)
   const lane=T.MathUtils.clamp(this.lateral+d*steer*(this.passenger?.32:.47),-limit,limit)
   q.x+=lane*Math.cos(v.yaw);q.y-=lane*Math.sin(v.yaw)
   this.steering=Math.atan2(lane-this.lateral,d)
   v.yaw-=this.steering
   for(const t of [-.6,0,.6]){
    const x=q.x-t*Math.sin(v.yaw),z=q.y-t*Math.cos(v.yaw)
    const y=this.phys.height(x,z)
    if(this.phys.blocked(x,y+.04,z,i?.5:.41,2)||this.phys.wet(x,z)||
       this.people().some(person=>Math.abs(y-person.y)<1.8&&Math.hypot(person.x-x,person.z-z)<(i?.85:.77))){
     this.speed=0;this.message='Yield';this.sync();return true
    }
   }
   this.lateral=lane;this.message='';this.distance+=d;this.offset+=d;travel-=d;v.at.copy(q);v.roll+=d/(i?.326:.35)
   if(i)this.fuel=Math.max(0,this.fuel-d*(this.passenger?.000046:.00004))
   else this.charge=Math.max(0,this.charge-d*.003)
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
  const at=bay(this.guest),x=at.x+(this.guest===1?1.15:1.35),z=at.y+(this.guest===1?-.65:.42)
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
 // Solve a two-link limb in world coordinates using the student's own bone lengths.
 reach(side:string,arm:boolean,target:T.Vector3,pole:T.Vector3){
  const b=this.actor.bones,a=b[(arm?'Arm':'Thigh')+side],m=b[(arm?'Fore':'Shin')+side],end=b[(arm?'Hand':'Foot')+side]
  const start=a.getWorldPosition(new T.Vector3()),delta=target.clone().sub(start)
  const l=m.position.length(),r=end.position.length(),d=T.MathUtils.clamp(delta.length(),Math.abs(l-r)+.001,l+r-.001)
  const along=(d*d+l*l-r*r)/(2*d),axis=delta.normalize()
  const joint=start.clone().addScaledVector(axis,along).addScaledVector(pole.addScaledVector(axis,-pole.dot(axis)).normalize(),Math.sqrt(Math.max(0,l*l-along*along)))
  const aim=(bone:T.Bone,child:T.Bone,point:T.Vector3)=>{
   const dir=bone.parent!.worldToLocal(point.clone()).sub(bone.position).normalize()
   bone.quaternion.setFromUnitVectors(child.position.clone().normalize(),dir)
  }
  aim(a,m,joint);aim(m,end,target)
  end.quaternion.copy(m.getWorldQuaternion(new T.Quaternion()).invert()).multiply(this.actor.group.quaternion)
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
     const apply=()=>{
      this.boughtAt=this.p.elapsed;r.cents-=550000;r.title=r.inventory.keys=true;this.city.data.keys.push('plaza-motorcycle');this.save()
      return true
     }
     if(!(this.city.cycleTransfer?this.city.cycleTransfer(apply):apply()))this.message='Key transfer unavailable'
    }else this.message='Move closer to the right grip'
    this.buying=0
   }
   if(r.title)key.position.copy(palm)
   return
  }
  if(!this.mounted)return
  this.posed=true
  const motor=this.active===1,model=this.root.getObjectByName(motor?'moto':'bike')!
  const V=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
  const at=(v:T.Vector3)=>model.localToWorld(v)
  group.visible=true;group.position.copy(model.position);group.quaternion.copy(model.quaternion)
  this.actor.footShade.visible=false;for(const shade of this.actor.shadow)shade.visible=false
  b.Hips.position.set(0,motor?.79:1.035,.22);b.Hips.rotation.set(0,0,0)
  b.Spine.rotation.set(motor?-.34:-.54,0,0);b.Chest.rotation.set(0,0,0);b.Head.rotation.set(motor?.26:.45,0,0)
  if(motor)key.position.copy(at(V(0,.972,-.25)))
  for(const s of [-1,1]){
   const side=s<0?'L':'R'
   const foot=motor?V(s*.248,.345,.064):model.getObjectByName(s<0?'PedalLeft':'PedalRight')!.position.clone().add(V(0,.106,.06))
   this.reach(side,false,at(foot),V(.22*s,0,-1).applyQuaternion(group.quaternion))
   const hand=motor&&s<0?model.getObjectByName('RiderPalm')!.position.clone():V(s*(motor?.365:.31),1.06,-.255)
   const passing=motor&&s<0&&this.exchange
   const angle=passing?0:1.1
   const wrist=V(0,.09,0).applyAxisAngle(V(1,0,0),angle)
   this.reach(side,true,at(hand.add(wrist)),V(.45*s,-1,.2).applyQuaternion(group.quaternion))
   b['Hand'+side].rotateX(angle)
  }
 }
 draw(){
  this.vehicles.forEach((v,i)=>{
   const k=i?'moto':'bike',model=this.root.getObjectByName(k)!,on=i===this.active
   if(!on&&Math.hypot(this.p.x-v.at.x,this.p.z-v.at.y)<25){
    const d=i?.70:.58,x=Math.sin(v.yaw)*d,z=Math.cos(v.yaw)*d,y=this.phys.height(v.at.x,v.at.y)
    this.phys.vehicles.line([v.at.x-x,v.at.y-z],[v.at.x+x,v.at.y+z],i?.405:.34,y,y+1.15,false)
   }

   const part=(s:string)=>model.getObjectByName(k+s)!
   part('Stand').visible=!on
   if(i)part('Guest').visible=on&&this.passenger&&!this.transition
   else {
    part('Bag').visible=on&&this.resident.inventory.bagKg>0
    if(on)this.pedal(model,v.roll*.46)
   }
   for(const wheel of ['Front','Rear'])part(wheel).rotation.x=-v.roll
   const route=routes[i?this.leg:0]
   const look=route[Math.min(this.segment+7,route.length-1)].clone().sub(v.at)
   const turn=on&&look.length()>.001?Math.sin(Math.atan2(-look.x,-look.y)-v.yaw):0
   part('Front').rotation.order='YXZ'
   part('Front').rotation.y=T.MathUtils.clamp(turn*(i?3:2),-.52,.52)
   // The GLB origin lies midway between the two tire contact patches.
   // Fit the projected wheelbase to the same triangles as the visible road.
   const half=i?.745:.57,dx=Math.sin(v.yaw),dz=Math.cos(v.yaw)
   const road=(d:number)=>this.phys.plan.terrain.at(v.at.x-d*dx,v.at.y-d*dz)
   const pitch=Math.atan2(road(half)-road(-half),2*half)
   const span=half*Math.cos(pitch)
   const lean=on?T.MathUtils.clamp(-turn*this.speed*.12,-.21,.21):0
   model.position.set(v.at.x,(road(span)+road(-span))/2,v.at.y)
   model.rotation.set(pitch,v.yaw,lean,'YXZ')
   for(const s of ['Light','Brake']){
    const lamp=part(s) as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>
    if(!lamp.userData.unique){lamp.material=lamp.material.clone();lamp.userData.unique=true}
    lamp.material.emissive.setHex(on?(s==='Light'?0xfff9ce:this.speed?0x770000:0xff1100):0)
   }
  })
  if(!this.actor.body?.controlled){this.pose();this.player()}
  const grip=this.root.getObjectByName('Nozzle')!,y=this.phys.plan.terrain.at(202.81,-775.08)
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
  const i=this.near(),r=this.resident
  if(i!==this.messageBay||!this.enabled()){this.message='';this.messageBay=i}
  this.panel.hidden=this.extra.hidden=i<0||!this.enabled()
  this.panel.style.display=this.extra.style.display=this.panel.hidden?"none":"block"
  if(this.panel.hidden)return
  const need=i?!r.title:!r.lease
  const label=this.buying?'Cancel purchase':this.exchange?'Cancel handoff':this.offered?'Keep spare':this.transition?(this.transition>0?'Cancel boarding':'Stepping off'):this.mounted?(this.speed?'Brake':this.distance&&!this.arrived?'Recover to plaza':'Dismount'):need?(i?'Buy motorcycle $5,500':'Rent $1 + 35¢/min'):this.nozzle?'Cancel':this.helmet?'Mount':'Fasten helmet'
  this.panel.style.maxWidth=innerWidth<760?'90vw':'48vw'
  this.panel.style.top=innerWidth<760?'min(230px, 29vh)':'15px'
  this.extra.style.top=innerWidth<760?'calc(min(230px, 29vh) + 50px)':'66px'
  this.panel.textContent=[this.message,'R · '+label,'$'+(r.cents/100).toFixed(2),i?this.fuel.toFixed(2)+' L':Math.floor(this.charge)+'%'].filter(Boolean).join('   ')
  const other=this.buying||this.transition||this.exchange?'':this.mounted?(this.passenger&&!this.speed&&(!this.distance||this.arrived)?'Let Maya off':i&&!this.distance&&this.guest===1&&this.leg===1?(!this.met?'Talk to Maya':this.hasHelmet?'Invite Maya aboard':this.offered?'Hand over helmet':'Offer ride'):this.arrived?'':'Hold forward to ride · A/D steer'):need?(i?'Decline':''):!i?'Return bike':this.leg===2?['Take nozzle','Insert nozzle','Pump · $1.60/L','Stop pump','Replace nozzle'][this.nozzle]:''
  this.extra.style.top=(this.panel.offsetTop+this.panel.offsetHeight+8)+'px'
  this.extra.hidden=!other;this.extra.style.display=other?"block":"none";this.extra.textContent=other.startsWith('Hold')?other:'F · '+other
 }
}
// Spokes and frame tubes move rigidly with their own parent. Bake their
// local transforms once, keeping wheels, pedals, stands and lamps independent.
function batchCycleTrim(root:T.Object3D){
 for(const vehicle of ['bike','moto'])for(const suffix of ['','Front','Rear']){
  const parent=root.getObjectByName(vehicle+suffix)!
  const batches=new Map<T.Material,T.Mesh[]>()
  for(const part of parent.children){
   if(!(part instanceof T.Mesh)||part.children.length||!/^(Cylinder|Sphere)\d*$/.test(part.name))continue
   if(Array.isArray(part.material)||part.material.transparent)continue
   const list=batches.get(part.material)??[]
   list.push(part);batches.set(part.material,list)
  }
  for(const [material,parts] of batches){
   if(parts.length<2)continue
   const geometry=mergeGeometries(parts.map(part=>{
    part.updateMatrix()
    return part.geometry.clone().applyMatrix4(part.matrix)
   }))
   if(!geometry)continue
   parent.remove(...parts)
   parent.add(new T.Mesh(geometry,material))
  }
 }
}
export async function installCycles(scene:T.Scene,...args:ConstructorParameters<typeof Cycles> extends [T.Group,...infer A]?A:never){
 const {scene:root}=await new GLTFLoader().loadAsync('/cycles.glb')
 batchCycleTrim(root)
 root.traverse(node=>{
  if(node instanceof T.Mesh)node.castShadow=node.receiveShadow=true
 })
 scene.add(root);return new Cycles(root,...args)
}
