import {localProgress} from './local-progress.ts'
import {label as words} from './things/localized-text-system/city.ts'
import {ref,literal,type Reference} from './things/localized-text-system/index.ts'
import {fixed,english} from './things/localized-text-system/screen.ts'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {Person} from './people.ts'
import {dogSlot,dogClear} from './dog-walk.ts'
import {sample,type Stroll} from './paths.ts'
import type {Crowd} from './crowd.ts'
import type {Input,Physics,Walker} from './physics.ts'
import type {Life} from './life.ts'
import type {Chase} from './camera.ts'
import {Vector3,Quaternion} from 'three'
import {local,smooth,wrap,type Ring} from './geo.ts'
import {dogs,fasten,household,advance,command,interrupt,pet,profile,listed,meeting,groceryCost,groceryHistory,groceryDebits,groceryReceipt,needsGroceries,type State} from './care.ts'

// Aim both segments at a common grip. Rotate the bones without scaling
// either arm, and leave the ordinary gait in control outside the exchange.
function reach(person:Person,target:Vector3,weight:number){
 const {ArmL:arm,ForeL:fore,HandL:hand}=person.bones
 const palm=()=>hand.localToWorld(new Vector3(0,-.064,-.018))
 const shoulder=arm.getWorldPosition(new Vector3()),elbow=fore.getWorldPosition(new Vector3())
 const a=shoulder.distanceTo(elbow),b=elbow.distanceTo(palm())
 const axis=target.clone().sub(shoulder),d=axis.length()
 axis.normalize()
 const along=(a*a-b*b+d*d)/(2*d)
 const back=new Vector3(0,0,1).applyQuaternion(person.group.quaternion)
 back.addScaledVector(axis,-back.dot(axis)).normalize()
 const bend=shoulder.clone().addScaledVector(axis,along).addScaledVector(back,Math.sqrt(Math.max(0,a*a-along*along)))
 function aim(joint:typeof arm,from:Vector3,to:Vector3){
  const origin=joint.getWorldPosition(new Vector3())
  const inv=joint.parent!.getWorldQuaternion(new Quaternion()).invert()
  const dir=(point:Vector3)=>point.clone().sub(origin).normalize().applyQuaternion(inv)
  const delta=new Quaternion().setFromUnitVectors(dir(from),dir(to))
  joint.quaternion.premultiply(new Quaternion().slerp(delta,weight))
 }
 aim(arm,elbow,bend)
 aim(fore,palm(),target)
 return palm()
}

// Household events use distances along the west court walk. Keep its
// surveyed bends independent of the crowd's random lateral offsets.
export function courtWalk():Stroll{
 const path:Ring=[
  [696.8430911,446.9234640],
  [701.5030911,443.5734640],
  [741.2799334,420.2225001],
  [742.7310228,419.8652286],
  [749.6893562,418.1985620],
  [751.1392171,418.5288219],
  [755.1817171,419.5188219],
  [756.4061427,420.3244583],
  [759.8711427,422.6494583],
  [760.7039581,424.0264126],
  [770.6675295,441.0099840],
  [773.7059832,449.9904173]
 ]
 const times=[0]
 for(let i=1;i<path.length;i++){
  times.push(times[i-1]+Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]))
 }
 return {path,times,span:times.at(-1)!,points:path.length,speed:dogs[0].speed,
  time:0,priority:0,tag:-1,phase:0,x:0,z:0,a:0,moving:0}
}

const key='oak.care.1'
function readCare(value:unknown){
 // The first oak.care.1 records predate the spare lead fitting animation.
 const defaults=household(),raw=value as typeof defaults
 if(!Number.isSafeInteger(raw?.index)||!raw.pets||!raw.phase)return
 const s={...defaults,...raw}
 if(!s.money||typeof s.money!=='object'||Array.isArray(s.money))return
 s.money={...defaults.money,...s.money}
 if(!s.inventory||typeof s.inventory!=='object'||Array.isArray(s.inventory))return
 s.inventory={...defaults.inventory,...s.inventory}
 if(!dogs[s.index]||!Number.isSafeInteger(s.revision)||
    !['taking','finishing','exercise','hungry','idle','talk','accepted','waiting','walking','pending',
      'covered','missing','held','transit','secured','returned','watered','closed'].includes(s.phase)||
    !Array.isArray(s.pets)||s.pets.length!==dogs.length||
    !s.pets.every(p=>typeof p?.handler==='string'&&typeof p.owner==='string'&&Number.isFinite(p.trust)&&
      Number.isFinite(p.left)&&['due','Jules'].includes(p.meal))||
    ![s.time,s.t,s.mina,s.started,s.reach,s.release,s.fit,s.lost,s.calm,s.heldAt,s.returnAt,
      s.people?.Mina?.trust,s.people?.Mina?.study,s.people?.Jules?.shopping,s.people?.Jules?.meal,s.money?.grocer].every(Number.isFinite)||
    !Number.isSafeInteger(s.repairFor)||!dogs[s.repairFor]||
    !Object.values(s.inventory).every(n=>Number.isSafeInteger(n)&&n>=0&&n<=dogs.length)||
    s.end!==undefined&&(!Array.isArray(s.end)||s.end.length!==3||!s.end.every(Number.isFinite)))return
 return s
}
function paidGroceries(city:import('./city-state.ts').CityState,s:State,receipt=groceryReceipt(s,city.money?.paymentAttempt)){
 const d=city.data
 if(city.money?.charged(receipt)||d.groceryReceipt===receipt)return true
 if(d.groceryReceipt||s.money.grocer!==s.inventory.groceries*groceryCost)return false
 if(city.legacyCashPayment&&d.paymentSequence!==undefined)
  return city.legacyCashPayment('grocer',english(words(groceryHistory)),groceryCost,s.money.grocer)
 return groceryDebits(d)>s.inventory.groceries
}
// The first ledger transaction imports the old cash balance without its
// transfers. Carry the verified purchase into that transaction's city mirror.
function keepCashReceipt(city:import('./city-state.ts').CityState,s:State){
 if(city.data.paymentSequence===undefined)city.data.groceryReceipt??=s.money.groceryReceipt
}
export class PetWalk{
 private progress=localProgress(key,readCare)
 s=this.progress.loaded??household()
 route=courtWalk()
 owner:Person
 loading=new Set<number>()
 slots:ReturnType<typeof dogSlot>[]=[]
 contact=false
 city?:import('./city-state.ts').CityState
 notify?:(text:Reference)=>void
 headingBefore=0
 open=false
 lastSave=0
 gait=0
 ownerGait=0
 moving=false
 stopForward=false
 dropped=-Infinity
 westOpen=false
 crowd:Crowd
 avatar:Person
 constructor(crowd:Crowd,avatar:Person){
  this.crowd=crowd;this.avatar=avatar
  this.owner=new Person(crowd.models[2],12).resident(['care','Mina','Mina','student'])
  if(this.owner.feet)this.owner.feet.steady=Infinity
  crowd.group.add(this.owner.group)
  this.owner.group.visible=false
  interrupt(this.s)
  // A crowd route can still coincide with this walk on other maps.
  const {path,span}=this.route
  for(const m of crowd.dogs.routes.keys()){
   if(m.path.length!==path.length||Math.abs(m.span-span)>=.001)continue
   const matches=(reverse:boolean)=>path.every(([x,z],i)=>{
    const [u,v]=m.path[reverse?path.length-1-i:i]
    return Math.hypot(x-u,z-v)<.001
   })
   if(matches(false)||matches(true))crowd.dogs.routes.delete(m)
  }
 }
 property?:()=>boolean
 private warning?:string
 private warn(conflict=this.progress.conflict){
  const key=conflict?'pet-walk.notice.save-conflict':'pet-walk.notice.save-failed'
  if(this.warning!==key&&this.notify){this.warning=key;this.notify(words(key))}
 }
 private current(action:'care'|'groceries'|'save'){
  if(this.progress&&!this.progress.current()){
   this.warn()
   // Private browsing may deny reads entirely. Continue the story in
   // memory, but never pay, write, or override a known conflict.
   return action==='care'&&!this.progress.conflict
  }
  if(action==='groceries'){
   try{
    if(this.city?.groceryPaymentCurrent?.()===false){this.warn(true);return false}
   }catch{this.warn(false);return false}
  }
  return true
 }
 private savedMiss(){
  const raw=this.progress.raw
  if(raw===null)return
  try{
   const saved=readCare(JSON.parse(raw))
   if(saved&&needsGroceries(saved))return saved
  }catch{ /* localProgress backs up a damaged slot before replacing it. */ }
 }
 private writeCare(reason:'save'|'payment'){
  const {s,progress,city}=this,saved=this.savedMiss()
  const same=saved&&saved.index===s.index&&saved.started===s.started&&needsGroceries(s)
  if(reason==='payment'&&same)return true
  // A different tab may have paid since the last recovery check. Protect
  // the durable promise even if we advanced in memory while writes failed.
  if(saved&&!same&&s.inventory.groceries===saved.inventory.groceries){
   try{
    if(city&&(paidGroceries(city,saved)||city.otherTabPaidGroceries?.())){
     this.warn(true);return false
    }
   }catch{this.warn(false);return false}
  }
  if(reason==='payment'){
   if(city?.money&&!city.money.flush())return false
  }else this.property?.()
  if(!progress.save(s)){
   if(reason==='save')this.warn()
   return false
  }
  this.warning=undefined
  return true
 }
 private checkedWalk?:number
 restoreGroceries(){return this.recoverGroceries()===true}
 private recoverGroceries(){
  const {s,city}=this
  if(!city||!needsGroceries(s)||this.checkedWalk===s.index)return false
  // Revalidate the wallet only when there is a purchase to deliver.
  // Unrelated spending in another tab need not interrupt ordinary care.
  const receipt=groceryReceipt(s,city.money?.paymentAttempt),paid=paidGroceries(city,s,receipt)
  if(paid&&!this.current('groceries'))return 'blocked'
  this.checkedWalk=s.index
  const delivered=paid&&command(s,'groceries',s.revision,{
   cents:Math.round(city.data.cash*100),paymentAttempt:()=>receipt,
   charged:id=>id===receipt,pay:()=>false
  })
  if(delivered)keepCashReceipt(city,s)
  return delivered
 }
 save(){
  const s=this.s
  this.progress??=localProgress(key,readCare)
  if(this.progress.raw===null&&s.phase==='idle'&&!s.revision)return
  // Back off after a failed attempt too. A changed revision still saves immediately.
  this.lastSave=s.time
  if(!this.current('save'))return
  if(this.city?.money&&!this.city.money.flush()){this.warn();return}
  // Keep the recoverable walk intact when a different tab paid.
  if(this.recoverGroceries()==='blocked')return
  this.writeCare('save')
 }
 leave(){
  if(this.s.phase==='taking'){this.s.phase='waiting';this.s.revision++}
  interrupt(this.s);this.save()
 }
 at(t:number){
  const r=this.route
  r.speed=profile(this.s).speed;sample(r,t)
  const [x,z]=local(r.x,r.z,r.a,-.76,-.4775)
  return {x,z,a:r.a,hx:r.x,hz:r.z,phase:r.phase,moving:r.moving}
 }
 near(p:Walker,t:number,r=1.65){
  const {hx,hz}=this.at(t)
  return Math.hypot(p.x-hx,p.z-hz)<r&&Math.abs(p.y-this.crowd.phys.plan.floor(hx,hz))<1
 }
 visible(p:Walker,t:number,dog=false){
  if(!this.near(p,t))return false
  const q=this.at(t),phys=this.crowd.phys
  const x=dog?q.x:q.hx,z=dog?q.z:q.hz
  const h=phys.plan.floor(x,z)+(dog?.4:1.4)
  for(let i=1;i<12;i++){
   const f=i/12
   if(phys.blocked(p.x+(x-p.x)*f,p.y+1.5+(h-p.y-1.5)*f,p.z+(z-p.z)*f,.035,.07,true))return false
  }
  return true
 }
 permitted=()=>true
 private available(){return this.crowd.dogs?.available?.(profile(this.s).name)!==false}
 offer(p:Walker){
  const option=this.choiceAt(p)
  if(!option||option.pet==='call')return option
  // Check the slot at activation, since another tab can save while a
  // prompt is on screen. Include timers and positions, not just revision.
  return {...option,perform:()=>{if(this.current(option.pet==='groceries'?'groceries':'care'))option.perform()}}
 }
 // Mina can be out on a trip of her own, and the dogs wait indoors.
 private away(){return !!this.crowd.errands?.has('["care","Mina"]')}
 private choiceAt(p:Walker){
  if(!this.permitted()||!this.available()||this.away())return
  const s=this.s,d=profile(s),home=this.visible(p,0),at=this.visible(p,s.t,true),rev=s.revision
  const choice=(id:string,text:Reference)=>({text,label:english(text),pet:id,revision:rev,perform:()=>{
   if(!this.permitted()||!this.available())return
   const city=this.city
   if(id==='groceries'){
    if(!city||s!==this.s||s.revision!==rev||s.phase!=='covered'||!needsGroceries(s))return
    let attempted=false
    if(!command(s,id,rev,{
     cents:Math.round(city.data.cash*100),
     paymentAttempt:city.money?.paymentAttempt,
     charged:receipt=>paidGroceries(city,s,receipt),
     pay:(cost,receipt)=>{
      attempted=true
      if(!this.writeCare('payment'))return false
      const previous=city.data.groceryReceipt
      city.data.groceryReceipt=receipt
      if(city.record(words(groceryHistory),-cost/100,'grocer',receipt,s.money.grocer,undefined,true))return true
      if(previous===undefined)delete city.data.groceryReceipt
      else city.data.groceryReceipt=previous
      return false
     }
    })){
     if(attempted)this.notify?.(words('pet-walk.notice.grocery-payment-failed'))
     else this.notify?.(words('pet-walk.notice.grocery-cash-short'))
     return
    }
    keepCashReceipt(city,s)
   }else{
    if(city)s.money.player=Math.round(city.data.cash*100)
    if(!command(s,id,rev))return
   }
   this.save()
  }})
  if(s.release||s.reach)return
  if(!this.open&&['idle','talk','accepted','waiting'].includes(s.phase))return
  switch(s.phase){
   case 'idle':if(home)return choice('talk',fixed('interaction.pet.talk'));break
   case 'talk':if(home)return choice('offer',ref('interaction.pet.walk',{name:literal(d.name)}));break
   case 'accepted':if(home)return choice('promise',fixed('interaction.pet.confirm'));break
   case 'waiting':if(home)return choice('take',ref('interaction.pet.lead',{time:Math.ceil(60-s.time+s.started)}));break
   case 'walking':
    if(s.bag)return choice('bag',fixed('interaction.pet.bag'))
    if(!s.checked)return choice('check',fixed('interaction.pet.check'))
    return {text:fixed('interaction.pet.call'),label:english(fixed('interaction.pet.call')),pet:'call',revision:rev,perform:()=>this.leave()}
   case 'missing':
    if(!s.reported)return choice('report',fixed('interaction.pet.call'))
    if(at&&!s.sighted&&s.t>=this.route.times[6]/d.speed)return choice('sight',fixed('interaction.pet.sight'))
    if(at&&!s.fit&&!s.fitting&&s.inventory.spare&&s.calm>=d.quiet)return choice('tag',fixed('interaction.pet.spare'))
    if(home&&s.time-s.lost>=120)return choice('intake',fixed('interaction.pet.intake'))
    break
   case 'held':if(home)return s.identified?choice('vet',fixed('interaction.pet.vet')):choice('address',listed(s)?fixed('interaction.pet.id'):fixed('interaction.pet.send'));break
   case 'covered':if(home&&needsGroceries(s))return choice('groceries',ref('interaction.pet.cover',{amount:groceryCost}));break
   case 'returned':if(home)return choice('water',fixed('interaction.pet.water'));break
   case 'watered':if(home)return choice('assign',ref('interaction.pet.ask',{time:Math.ceil(pet(s).left/60)}));break
   case 'exercise':case 'hungry':if(home&&pet(s).meal==='due')return choice('meal',ref('interaction.pet.feed',{name:literal(d.name)}));break
   case 'closed':if(home&&!s.index)return choice('next',fixed('interaction.pet.moss'))
  }
 }
 status(p:Walker){
  const field=this.statusText(p)
  return field?english(field):''
 }
 statusText(p:Walker){
  const s=this.s,d=profile(s)
  if(!this.available()||s.phase==='idle'||!this.near(p,s.t,14)&&!this.near(p,0,14)&&s.phase!=='missing')return
  const name=literal(d.name),trust={mina:s.people.Mina.trust,name,trust:pet(s).trust}
  if(s.phase==='talk')return ref('pet.hud.study',{name})
  if(s.phase==='accepted')return fixed('pet.hud.start')
  if(s.release>0||s.phase==='taking'||s.phase==='finishing')return fixed('pet.hud.pass')
  if(s.phase==='pending'){
   const eta=meeting(s.t,this.route.span/d.speed)-s.mina
   return eta>0?ref('pet.hud.wait',{name,seconds:Math.ceil(eta)}):fixed('pet.hud.handoff')
  }
  if(s.phase==='exercise')return pet(s).left?ref('pet.hud.exercise',{...trust,seconds:Math.ceil(pet(s).left)}):ref('pet.hud.home',trust)
  if(s.phase==='hungry')return ref('pet.hud.dinner',{name})
  if(s.fitting)return fixed('pet.hud.fitting')
  if(s.phase==='missing'&&s.mina<this.route.times[6]/d.speed&&s.sighted)return ref('pet.hud.eta',{...trust,seconds:Math.ceil(this.route.times[6]/d.speed-s.mina)})
  if(s.phase==='missing'&&s.calm>=d.quiet)return ref('pet.hud.recognize',{name})
  if(s.phase==='missing')return s.sighted?ref('pet.hud.quiet',{seconds:Math.ceil(Math.max(0,d.quiet-s.calm))}):
    ref('pet.hud.bend',{...trust,distance:Math.round(Math.hypot(p.x-this.at(s.t).x,p.z-this.at(s.t).z))})
  if(s.phase==='walking'&&s.bag)return fixed('pet.hud.clean')
  if(s.phase==='walking')return ref('pet.hud.walk',{name,distance:Math.round(this.at(s.t).phase)})
  if(s.phase==='covered')return ref(s.repair&&s.repairFor===s.index?'pet.hud.groceries':'pet.hud.studytime',trust)
  if(s.phase==='transit')return ref('pet.hud.return',{...trust,seconds:Math.ceil(s.returnAt-s.time)})
  if(s.phase==='secured')return ref('pet.hud.reunited',trust)
  if(s.phase==='returned'&&s.incident)return fixed('pet.hud.schedule')
  if(s.phase==='waiting')return ref(d.temper==='wary'?'pet.hud.wary':'pet.hud.curious',{name,age:d.age})
  const phase={held:'pet.hud.held',returned:'pet.hud.returned',watered:'pet.hud.watered',closed:'pet.hud.closed'} as const
  return ref(phase[s.phase],trust)
 }
 stepOnFoot(life:Life,dt:number,p:Walker,input:Input,cam:Chase,phys:Physics,walk?:Parameters<Life['step']>[5]){
  if(!this.stopForward)return life.step(dt,p,input,cam,phys,walk)
  // Keep the held direction for the next pet sample, but consume a jump only once.
  const walking={...input,forward:0}
  life.step(dt,p,walking,cam,phys,walk)
  input.jump=walking.jump
 }
 step(dt:number,p:Walker,forward:number,minute:number){
  // After a storage failure the periodic save owns the retry, not each frame.
  if(!this.warning&&this.restoreGroceries())this.save()
  this.headingBefore=p.heading
  this.open=minute>=360&&minute<1380
  const s=this.s,phys=this.crowd.phys,rev=s.revision
  const lastMina=s.mina
  const previous=s.t,waiting=s.phase==='pending'||s.phase==='finishing',taking=s.phase==='taking'
  this.moving=false
  if(forward<=.1)this.stopForward=false
  if(s.phase==='idle'||s.phase==='closed')return false
  if(!this.available()){
   if(s.phase==='walking'||taking||s.fitting)this.leave()
   if(s.phase==='waiting')s.reach=0
   return false
  }
  const driving=s.phase==='walking'
  if(driving&&(!this.open||!this.near(p,s.t,1.7)))interrupt(s)
  const blend=(value:number,on:boolean)=>Math.min(1,Math.max(0,value+(on?1:-1)*dt*4))
  const start=this.at(0)
  if(taking){
   const dist=Math.hypot(start.hx-p.x,start.hz-p.z),f=Math.min(1,dt*1.25/(dist||1))
   const x=p.x+(start.hx-p.x)*f,z=p.z+(start.hz-p.z)*f
   const yaw=p.heading+wrap(start.a-p.heading)*Math.min(1,dt*6)
   if(phys.blocked(x,phys.plan.floor(x,z)+.06,z,.28,1.65)){
    this.leave()
    if(!s.reach)return false
    p.elapsed+=dt
    return true
   }
   p.teleport(x,phys.plan.floor(x,z),z,yaw)
   p.elapsed+=dt;p.moving=blend(p.moving,dist>.01);p.phase+=dt*4.85*p.moving
  }
  const aligned=!taking||Math.hypot(start.hx-p.x,start.hz-p.z)<.001&&Math.abs(wrap(start.a-p.heading))<.015
  const occupied=this.crowd.selected.filter(r=>r.actor?.person.group.visible).map(r=>[r.x,r.z] as [number,number])
  advance(s,dt,this.route.times,forward>.1,s.phase==='missing'&&this.visible(p,s.t,true),t=>{
   const {x,z,a,hx,hz}=this.at(t)
   return dogClear(phys,x,phys.plan.floor(x,z),z,a,occupied)&&!phys.blocked(hx,phys.plan.floor(hx,hz)+.06,hz,.28,1.65)
  },aligned&&(s.reach<1.4||this.contact))
  this.moving=s.t!==previous
  this.gait=blend(this.gait,this.moving&&driving&&this.at(s.t).moving>0)
  this.ownerGait=blend(this.ownerGait,s.mina!==lastMina&&!s.release)
  if(rev!==s.revision||s.time-this.lastSave>=1)this.save()
  if(taking)return true
  if(waiting&&(s.phase==='covered'||s.phase==='returned'))this.stopForward=true
  if(!driving&&!waiting&&!s.release&&!s.reach)return false
  const q=this.at(s.t)
  p.teleport(q.hx,phys.plan.floor(q.hx,q.hz),q.hz,q.a)
  p.elapsed+=dt;p.phase=q.phase*2*Math.PI/1.62;p.moving=this.gait*q.moving;p.speed=p.moving*profile(s).speed
  return true
 }
 draw(p:Walker){
  const s=this.s,c=this.crowd,phys=c.phys,d=profile(s)
  c.dogs.reserved=0
  this.owner.group.visible=false
  // Travel takes the player out of an exchange at once.
  if(s.phase==='waiting'&&!this.near(p,0))s.reach=0
  // Cover the first steps after control returns too.
  if(this.available()&&this.avatar.feet&&(['taking','walking','pending','finishing'].includes(s.phase)||s.release||s.reach))this.avatar.feet.steady=p.elapsed+.5
  for(const slot of this.slots)if(slot)slot.root.visible=false
  if(this.away()||!this.open&&s.phase==='idle'||s.phase==='held'||s.phase==='transit')return
  const q=this.at(s.t),m=this.at(s.mina)
  // During the return trip the walkers face opposite directions. Walk
  // around the stationary handler before reaching for the lead.
  const turn=smooth(0,.94,s.reach)
  const delta=wrap(q.a-m.a)
  // The inward semicircle would pass through the waiting dog.
  const yaw=m.a+(delta>Math.PI-.001?delta-2*Math.PI:delta)*turn
  const step=smooth(0,.69,s.fit)
  const [x,z]=local(m.hx,m.hz,yaw,-.68+.45*step,.36-.51*step)
  const floor=(x:number,z:number)=>phys.plan.floor(x,z)
  this.contact=false
  if(Math.hypot(x-p.x,z-p.z)<48){
   this.owner.group.visible=true
   this.owner.pose({x,z,y:floor(x,z),heading:yaw-1.37*(s.release?smooth(0,.55,s.release):smooth(.42,.94,s.reach)),elapsed:s.time,phase:(m.phase+.68*step)*2*Math.PI/1.62,moving:s.fit?Math.sin(Math.PI*step)*.7:this.ownerGait*m.moving,land:0,vy:0,grounded:true,running:0},floor,true)
   const weight=s.release?smooth(0,.55,s.release):smooth(.94,1.38,s.reach)
   if(weight){
    const [gx,gz]=local(q.hx,q.hz,q.a,-.53,.115)
    const grip=new Vector3(gx,p.y+1.11,gz)
    const first=reach(this.avatar,grip,weight),second=reach(this.owner,grip,weight)
    this.contact=first.distanceTo(second)<.025
   }
  }
  if(!this.near(p,s.t,48)||!this.available())return
  const index=s.index
  if(!this.slots[index]&&!this.loading.has(index)){
   this.loading.add(index)
   const loader=new GLTFLoader()
   loader.load('/assets/'+(index?'moss':'dog')+'.glb',asset=>{
    const slot=dogSlot(asset,index?.6:1);slot.root.visible=false
    // Reuse the Blender collar hardware for the loose end in Mina's hand.
    const clip=slot.root.getObjectByName('Lead_loop')!.clone()
    clip.name='SpareClip';clip.visible=false;clip.rotation.set(0,0,0)
    clip.scale.set(.74,1,1.32);slot.root.add(clip)
    c.group.add(slot.root);this.slots[index]=slot
   },undefined,()=>{this.loading.delete(index)})
  }
  const slot=this.slots[index]
  if(!slot)return
  c.dogs.reserved=1
  const clip=slot.root.getObjectByName('SpareClip')!
  clip.visible=s.fitting&&this.owner.group.visible
  if(s.fit&&this.owner.group.visible){
   const bend=smooth(.45,1.18,s.fit)
   const b=this.owner.bones,knee=(index?1.16:.69)*bend
   b.Hips.position.y-=.837*(1-Math.cos(knee))
   for(const side of ['L','R']){
    b['Thigh'+side].rotation.x+=knee
    b['Shin'+side].rotation.x-=2*knee
    b['Foot'+side].rotation.x+=knee
   }
   b.Spine.rotation.x-=.84*bend
   b.Head.rotation.x+=.24*bend
   b.ArmR.rotation.x+=.92*bend
   slot.pose(this.owner,q.x,floor(q.x,q.z),q.z,q.a,{lead:.4775,scale:1,chance:0},0,false,true)
   const ring=slot.root.getObjectByName('Lead_loop')!.getWorldPosition(new Vector3())
   const palm=reach(this.owner,ring,smooth(.64,1.31,s.fit))
   clip.position.copy(slot.root.worldToLocal(palm.clone()))
   if(s.fitting&&this.visible(p,s.t,true)&&fasten(s,palm.distanceTo(ring)))this.save()
  }
  const owner=pet(s).handler==='Mina'
  const cord=owner||pet(s).handler==='player'
  const cycle=this.route.span/d.speed+2.7
  const rest=s.t%cycle-this.route.span/d.speed
  const f=Math.max(0,Math.min(1,(rest-.81)/1.229))
  const arc=(Math.floor(s.t/cycle)+f*f*(3-2*f))*Math.PI*Math.hypot(.76,.4775)
  c.dogs.body?.(d.name,q.x,floor(q.x,q.z),q.z)
  const holder=owner?this.owner:this.avatar
  // A dropped loop falls from the palm, then rises to the shared grip.
  const end=s.end&&new Vector3(...s.end).lerp(holder.bones.HandL.localToWorld(new Vector3(0,-.064,-.018)),
   Math.max(1-smooth(0,.43,p.elapsed-this.dropped),smooth(.94,1.38,s.reach)))
  slot.pose(holder,q.x,floor(q.x,q.z),q.z,q.a,{lead:.4775,scale:1,chance:0},((q.phase+arc)/d.stride)%1,cord,!this.moving||s.phase==='pending'||rest>=0&&(f===0||f===1),end)
 }
}
