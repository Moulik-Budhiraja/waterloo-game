export const dogs=[
  {name:'Fern',mix:'retriever cross',kg:25,age:3,temper:'wary',speed:1.28,stride:.284/.6,walk:720,quiet:8},
  {name:'Moss',mix:'dachshund cross',kg:8,age:10,temper:'curious',speed:.72,stride:.166,walk:420,quiet:3}
]
type Phase='taking'|'finishing'|'exercise'|'hungry'|'idle'|'talk'|'accepted'|'waiting'|'walking'|'pending'|'covered'|'missing'|'held'|'transit'|'secured'|'returned'|'watered'|'closed'
export function household(){
 return {end:undefined as [number,number,number]|undefined,fit:0,fitting:false,reach:0,release:0,time:0,revision:0,people:{Mina:{trust:60,study:300},Jules:{shopping:900,meal:1200}},
  money:{player:2000,grocer:0,groceryReceipt:undefined as string|undefined,impoundPending:false},inventory:{bags:2,waste:0,water:2,groceries:0,spare:2},
  pets:dogs.map(d=>({owner:'Mina',handler:'Mina',trust:50,left:d.walk,relief:true,water:false,meal:'due',assigned:''})),
  index:0,phase:'idle' as Phase,started:0,t:0,mina:0,checked:false,bag:false,incident:false,lost:0,
  reported:false,sighted:false,calm:0,identified:false,heldAt:0,returnAt:0,repair:false,repairFor:0,missed:false,interrupted:false}
}
export type State=ReturnType<typeof household>
export const pet=(s:State)=>s.pets[s.index]
export const groceryCost=650
export const groceryHistory='pet-walk.history.groceries-for-mina'
// Cash-only purchases used to have no receipt. Match the typed debit
// against its original history line, even after another tab has saved.
export function groceryDebits(d:import('./things/localized-text-system/city.ts').History){
 if(!Array.isArray(d.historyText)||!Array.isArray(d.history))return 0
 return d.historyText.filter((row,i)=>row?.field?.key===groceryHistory&&
  row.cents===-groceryCost&&row.line===d.history[i]).length
}
export function groceryReceipt(s:State,paymentAttempt?:(id:string)=>string){
 const purchase='oak/groceries/'+s.index+'/'+s.started
 return paymentAttempt?.(purchase)??purchase
}
export const needsGroceries=(s:State)=>s.missed&&(!s.repair||s.repairFor!==s.index)
export const profile=(s:State)=>dogs[s.index]
export const listed=(s:State)=>s.phase==='held'&&s.time-s.heldAt<432000
function trust(s:State,a:number,b:number){
 const bound=(v:number)=>Math.min(100,Math.max(0,v))
 s.people.Mina.trust=bound(s.people.Mina.trust+a)
 pet(s).trust=bound(pet(s).trust+b)
}
function agenda(s:State,a:number,b:number,c:number){
 s.people.Mina.study=a;s.people.Jules.shopping=b;s.people.Jules.meal=c
}
function cover(s:State){
 s.end=undefined;s.phase='covered';pet(s).handler='Mina'
 agenda(s,s.started+1500,s.started+1560,s.started+2100)
}
export function leadBlocksTravel(s:State){
 return s.release>0||s.phase==='taking'||s.phase==='walking'||s.phase==='pending'||s.phase==='finishing'
}
export function interrupt(s:State){
 if(s.phase==='missing'){
  s.calm=0
  if(s.fitting){s.fitting=false;s.revision++}
 }
 if(s.phase==='walking'){s.phase='pending';s.interrupted=true;s.revision++}
}
export function command(s:State,key:string,revision:number,wallet?:{cents:number,paymentAttempt?:(id:string)=>string,charged?:(id:string)=>boolean,pay:(cost:number,id:string)=>boolean}){
 if(revision!==s.revision)return false
 const p=pet(s),i=s.inventory
 if(key==='talk'&&s.phase==='idle'){
  s.phase='talk'
 }else if(key==='offer'&&s.phase==='talk'){
  s.phase='accepted'
 }else if(key==='promise'&&s.phase==='accepted'){
  s.phase='waiting';s.started=s.time
  if(!s.index)agenda(s,s.time+300,s.time+900,s.time+1200)
 }else if(key==='take'&&s.phase==='waiting'&&s.time-s.started<=60+1e-8){
  s.phase='taking';s.reach=0
 }else if(key==='check'&&s.phase==='walking'&&!s.checked&&!s.incident){
  s.checked=true
 }else if(key==='bag'&&s.bag&&i.bags>0){
  i.bags--;i.waste++;s.bag=false
 }else if(key==='report'&&s.phase==='missing'&&!s.reported){
  s.reported=true
 }else if(key==='sight'&&s.phase==='missing'&&s.reported&&!s.sighted){
  s.sighted=true
 }else if(key==='tag'&&s.phase==='missing'&&s.sighted&&s.calm>=profile(s).quiet&&i.spare&&!s.fitting&&!s.fit){
  s.fitting=true
 }else if(key==='intake'&&s.phase==='missing'&&s.reported&&s.time-s.lost>=120&&s.calm===0){
  s.phase='held';s.heldAt=s.time;p.handler='centre';s.money.impoundPending=true
 }else if(key==='address'&&s.phase==='held'&&!s.identified){
  s.identified=true
 }else if(key==='vet'&&s.phase==='held'&&s.identified){
  s.identified=false
  s.phase='transit';s.returnAt=s.time+12;p.handler='Mina';trust(s,6,4)
 }else if(key==='groceries'&&needsGroceries(s)){
  const cents=wallet?.cents??s.money.player,cost=groceryCost
  // The promised walk survives a reload even if automatic care advances the revision.
  const receipt=groceryReceipt(s,wallet?.paymentAttempt),paid=wallet?.charged?.(receipt)
  if(!paid&&(!(cents>=cost)||wallet&&!wallet.pay(cost,receipt)))return false
  s.money.groceryReceipt=receipt
  s.money.player=paid?cents:cents-cost;s.money.grocer+=cost;i.groceries++;s.repair=true;s.repairFor=s.index
  s.people.Jules.shopping=-1
 }else if(key==='water'&&s.phase==='returned'&&i.water){
  i.water--;p.water=true;s.phase='watered'
 }else if(key==='assign'&&s.phase==='watered'){
  p.assigned='Mina'
  s.t=s.mina=0
  s.phase=p.left>0?'exercise':'hungry'
 }else if(key==='meal'&&(s.phase==='exercise'||s.phase==='hungry')&&p.meal==='due'){
  p.meal='Jules'
  if(s.phase==='hungry')s.phase='closed'
  if(!s.incident&&!s.missed&&!s.interrupted){
   if(s.repair){
    trust(s,4,0)
    const original=s.pets[s.repairFor]
    original.trust=Math.min(100,original.trust+2)
    s.repair=false
   }else trust(s,3,2)
  }
 }else if(key==='next'&&s.phase==='closed'&&s.index===0){
  s.index++;s.phase='idle';s.reported=s.sighted=s.bag=false;s.calm=0;s.t=s.mina=0;s.checked=s.incident=s.interrupted=s.missed=false
 }else return false
 s.revision++;return true
}
// Only the rendered palm and collar can confirm the attachment.
export function fasten(s:State,gap:number){
 if(s.phase!=='missing'||!s.fitting||s.fit<1.4||!(gap>=0&&gap<.015)||
    s.calm<profile(s).quiet||!s.inventory.spare)return false
 s.fitting=false;s.inventory.spare--;s.revision++
 s.phase='secured';pet(s).handler='Mina';trust(s,6,4)
 return true
}
// Return trips retrace the same pavement. Project the meeting point onto
// the outbound path, including the stationary turn at either end.
export function meeting(t:number,far:number){
 return Math.max(0,Math.min(t,far,2*far+2.7-t))
}
export function advance(s:State,dt:number,dist:number[],forward:boolean,near:boolean,clear=(t:number)=>true,aligned=true){
 const d=profile(s),p=pet(s),v=d.speed,far=dist.at(-1)!/v,end=2*(far+2.7),before=s.phase
 s.time+=dt
 if(s.release>0){
  s.release=Math.max(0,s.release-dt)
  if(s.release>0)return
 }
 // A cancelled exchange draws both arms back before anyone moves on.
 if(s.phase==='waiting'&&s.reach>0){
  s.reach=Math.max(0,s.reach-2*dt)
  if(s.reach>0)return
 }
 if(s.phase==='taking'||s.phase==='finishing'||s.phase==='pending'){
  const target=s.phase==='taking'?0:meeting(s.t,far)
  const next=Math.min(target,s.mina+dt)
  // Nobody moves to hand over the lead at the start, so a bystander cannot block it.
  if(s.phase!=='taking'&&!clear(next))return
  const travel=next-s.mina
  s.mina=next
  if(next!==target||!aligned)return
  s.reach+=dt-travel
  if(s.reach<1.5)return
  if(s.phase==='taking'){
   p.handler='player';s.phase='walking'
  }else{
   s.mina=s.t
   if(s.phase==='finishing'){s.phase='returned';p.handler='Mina'}
   else cover(s)
  }
  s.release=.55;s.reach=0;s.revision++
  return
 }
 if(s.phase==='transit'&&s.time>=s.returnAt){
  s.t=s.mina=0;s.phase='returned'
  agenda(s,s.time+1200,s.time+1500,s.time+2100)
 }
 if(s.phase==='waiting'&&s.time-s.started>60+1e-8){
  s.missed=true;trust(s,-8,-3);cover(s)
 }
 if(s.phase==='missing'){
   const target=dist[6]/v,next=Math.min(target,s.mina+dt)
   if(clear(next))s.mina=next
   const t=Math.min(target,s.t+dt*1.6)
   if(clear(t))s.t=t
   s.calm=s.sighted&&near&&s.mina===target&&s.t===target?s.calm+dt:0
 }
 if(s.fitting){
  if(!s.calm||!s.inventory.spare)interrupt(s)
  else s.fit=Math.min(1.4,s.fit+dt)
 }
 if(!s.fitting&&s.fit>0){
  s.fit=Math.max(0,s.fit-dt)
  return
 }
 const automatic=s.phase==='exercise'||s.phase==='covered'||s.phase==='secured'
 if(automatic||s.phase==='walking'&&forward&&!s.bag){
  if(automatic&&s.bag)command(s,'bag',s.revision)
  let t=Math.min(end,s.t+dt)
  if(!automatic&&p.relief)t=Math.min(t,dist[2]/v)
  if(!automatic&&!s.checked)t=Math.min(t,dist[4]/v)
  if(clear(t)){
   const credit=(q:number)=>Math.min(q,far)+Math.min(far,Math.max(0,q-far-2.7))
   p.left=Math.max(0,p.left-credit(t)+credit(s.t));s.t=t
   if(t>=dist[2]/v&&p.relief){
    p.relief=false;s.bag=true;s.revision++
    if(automatic)command(s,'bag',s.revision)
   }
   if(automatic)s.mina=t
   if(!automatic&&!s.checked&&t>=dist[4]/v){
    s.phase='missing';s.incident=true;s.lost=s.time;p.handler='';trust(s,-10,-6);agenda(s,-1,-1,-1)
   }else if(t===end){
    if(!automatic)s.phase='finishing'
    else if(s.phase==='exercise'){
     s.mina=s.t=0
     if(!p.left)s.phase=p.meal==='due'?'hungry':'closed'
    }else{s.phase='returned';p.handler='Mina';s.mina=0}
    if(s.incident)agenda(s,s.time+1200,s.time+1500,s.time+2100)
   }
  }
 }
 if(before!==s.phase)s.revision++
}
