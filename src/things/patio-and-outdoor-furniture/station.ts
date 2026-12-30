import type {Definition,Furniture,Placement,Room,Evidence} from '../furniture-asset-contract/index.ts'
import type {TraversalService} from '../traversal-markup/index.ts'
import {approach,smooth,sample} from '../furniture-interactions/motion.ts'
import {item,type Model} from './catalogue.ts'
import {bearings} from './bearings.ts'
import {heat,type Bay} from './heat.ts'
import {socket} from './input.ts'

export type Proof=Evidence&{hands:number,distance:number,gap:number,penetration:number,angle:number}
export type Site={definition:Definition,placement:Placement,room:()=>Room,bay:Bay,now:number,
 proof:(actor:string,point:string,phase:'entry'|'contact'|'exit',fraction:number)=>Proof,
 weather:()=>{speed:number,snow:boolean}|undefined,sweep:(from:number,to:number)=>boolean,
 waitClear?:(actor:string,point:string)=>boolean,dismount:(actor:string)=>boolean,initial?:{fraction:number,target:number}}
type Token=NonNullable<ReturnType<Furniture['reserve']>['token']>
type Beat='begin'|'contact'|'commit'|'finish'|'cancel'|'miss'|'refusal'|'occupied'|'vacated'|'stop'|'rustle'|'heat'|'cutoff'
export type Notice={at:number,actor:string,point:string,event:Beat,serial:string}
type Job={actor:string,point:string,key:string,token:Token,at:number,contact:number,end:number,finish:number,
  from:number,to:number,missed?:boolean,seat:boolean,moving:boolean,cook:boolean,touched:boolean,done:boolean,exit:boolean,rest:boolean}
let sequence=0
export function station(api:Furniture,site:Site,traversal?:TraversalService){
 const {definition:def,placement}=site,model=def.asset.model.split('-')[0] as Model
 const jobs=new Map<string,Job>(),listeners=new Set<(e:Notice)=>void>()
 const point=(k:string)=>def.data.points.find(p=>p.id===k)!
 const burner=heat(model,site.bay,site.now)
 let now=site.now,fraction=site.initial?.fraction??0,target=site.initial?.target??1,stopped=false
 if(!(fraction>=0&&fraction<=1&&[0,1].includes(target)))throw Error('Bad joint')
 const cook=(key:string)=>key.startsWith('cook-')
 const control=(key:string)=>cook(key)?model==='kettle'?'vent':key.replace('cook-','knob-'):key
 const emit=(j:Pick<Job,'actor'|'point'|'key'>,event:Beat)=>{
   const notice=Object.freeze({at:now,actor:j.actor,point:j.point,event,serial:j.key})
   for(const fn of listeners)try{fn(notice)}catch{/* A failed observer must not replay the transaction. */}
 }
 function permitted(k:string,actor:string){
   const p=point(control(k))
   if(!p||!burner.read().upright)return false
   if(cook(k))return burner.accessible(k,actor,fraction)
   if(k==='button'&&target===1){const w=site.weather();if(!w||w.snow||!(w.speed>=0&&w.speed<10))return false}
   if(p.motion)return !site.bay.covered&&site.sweep(fraction,target)
   return p.verb==='sit'||burner.ready(k,fraction)
 }
 const invalid=new Set<string>()
 const waiting=new Map<string,{actor:string,k:string,at:number,expires?:number}>()
 function queue(actor:string,k:string){
   if(actor==='player'||stopped||jobs.has(actor)||waiting.has(actor)||!point(k)||!site.waitClear?.(actor,k))return false
   waiting.set(actor,{actor,k,at:now});return true
 }
 function serve(){
   const held=new Set<string>()
   for(const w of [...waiting.values()].sort((a,b)=>a.at-b.at||a.actor.localeCompare(b.actor))){
     const {actor,k}=w,p=point(k)
     if(w.expires!==undefined&&now>=w.expires||!site.waitClear?.(actor,k)){waiting.delete(actor);continue}
     if(busy(k)||p.spaces.some(s=>held.has(s))||!permitted(k,actor))continue
     const e=site.proof(actor,k,'entry',fraction)
     for(const s of p.spaces)held.add(s)
     w.expires??=now+10000
     if(e.stance&&e.clear&&e.reach&&e.level){waiting.delete(actor);request(actor,k)}
   }
 }
 const binding=api.bind(def,placement,{room:site.room,clear:()=>!jobs.size,
   ready:k=>!stopped&&burner.read().upright&&(k!=='lift'||!jobs.size&&!burner.hot()&&!burner.read().source&&!fraction)&&
     ![...jobs.values()].some(j=>!j.seat&&j.touched),
   perform:(k,actor,receipt)=>{
     const j=jobs.get(actor)
     if(!j||j.token.target!==k||!permitted(j.point,actor))return false
     j.key=receipt;j.touched=true
     return j.moving||j.cook||burner.toggle(k,fraction)
   },dismount:actor=>invalid.add(actor)})
 const {id}=binding
 const read=()=>api.read(id,placement.owner)
 let checking:string|undefined
 function busy(key:string){return [...jobs.values()].some(j=>!j.missed&&j.actor!==checking&&point(j.token.target).spaces.some(s=>point(key)?.spaces.includes(s)))}
 function route(actor:string,k:string){
   if(!traversal)return true
   const {aim,stance}=socket(site,k,fraction),level=placement.place.level
   const c=traversal.query({origin:aim.toArray(),bounds:[aim.clone().addScalar(-.05).toArray(),aim.clone().addScalar(.05).toArray()],level,kinds:['seat']}).marks.find(m=>m.instance===id&&m.key===k)
   if(!c)return false
   const body={level,feet:stance.toArray(),origin:stance.clone().setY(stance.y+1).toArray(),reach:1.77}
   checking=actor
   try{
     const check=jobs.has(actor)?traversal.recheck({contact:c},body):traversal.approach(body,c)
     // The authoritative full-body and return sweeps are supplied by site.proof.
     return check.status==='geometry-only'||check.status==='clear'
   }finally{checking=undefined}
 }
 let marks:ReturnType<typeof bearings>|undefined,lease:ReturnType<TraversalService['bind']>|undefined,dirty=true
 function rebuild(){
   if(!dirty)return
   const r=read();if(!('condition' in r))return
   const next=bearings(def,model,placement,id,r.occupants,r.condition.filter(p=>!p.cp).map(p=>p.id),busy)
   lease?.release()
   try{lease=traversal?.bind(next);marks=next;dirty=false}
   catch(e){if(marks)lease=traversal?.bind(marks);throw e}
 }
 try{rebuild()}catch(e){binding.release();throw e}
 const off=api.subscribe({id},e=>{
   if(e.cause==='condition'){dirty=true;const r=read();if('grade' in r&&r.grade===0)burner.cutoff()}
   for(const t of e.invalidated)invalid.add(t.actor)
 })
 function request(actor:string,k:string){
   const key=String(++sequence),refuse=()=>{emit({actor,point:k,key},'refusal');return false}
   if(stopped||jobs.has(actor)||waiting.has(actor)||!permitted(k,actor))return refuse()
   const p=point(control(k)),seat=p.verb==='sit',moving=!!p.motion
   rebuild()
   if(seat?!route(actor,k):jobs.size)return refuse()
   const e=site.proof(actor,k,'entry',fraction)
   if(e.hands<(seat?0:cook(k)?2:1)||!Number.isFinite(e.distance)||e.distance<0)return refuse()
   const preview=api.points(id,actor,p.verb,e).find(v=>v.id===p.id)
   if(preview?.reason!=='ready')return refuse()
   const {token}=api.reserve({id,actor,target:p.id,expected:preview.expected,producer:item,operation:key},e)
   if(!token)return refuse()
   const at=now+approach(e.distance),contact=at+(seat?250:150),end=contact+(moving?Math.round(400*Math.abs(target-fraction)):cook(k)?4320:0)
   const j={actor,key,point:k,token,at,contact,end,finish:end+(seat?200:moving?300:150),seat,moving,cook:cook(k),
     from:fraction,to:target,touched:false,done:false,exit:false,rest:false}
   jobs.set(actor,j);emit(j,'begin');return true
 }
 function cancel(actor:string){
   if(waiting.delete(actor))return true
   const j=jobs.get(actor);if(!j)return false
   if(j.seat&&j.touched){
     if(j.exit)return false
     const e=site.proof(actor,j.point,'exit',fraction)
     if(!e.clear||!e.stance||!e.level)return false
     j.at=now;j.finish=now+350;j.exit=true;j.rest=false;emit(j,'begin');return true
   }
   api.release(j.token,'cancel');jobs.delete(actor);emit(j,'cancel');return true
 }
 function tick(j:Job){
   const {actor,point:k}=j
   if(invalid.has(actor)){
     if(j.touched&&j.seat&&!site.dismount(actor))return
     invalid.delete(actor);api.release(j.token,'physics');jobs.delete(actor);dirty=true;emit(j,'cancel');return
   }
   if(j.missed){if(now>=j.finish){jobs.delete(actor);emit(j,'finish')}return}
   if(j.rest)return
   if(j.exit){
     if(!site.proof(actor,k,'exit',fraction).clear){j.exit=false;j.rest=true;emit(j,'cancel');return}
     if(now>=j.finish){api.release(j.token,'exit');jobs.delete(actor);dirty=true;emit(j,'vacated');emit(j,'commit');emit(j,'finish')}
     return
   }
   if(!j.done){
     const e=site.proof(actor,k,'contact',fraction)
     if(!e.clear||!e.level||!e.reach||!permitted(k,actor)||e.hands<(j.seat?0:j.cook?2:1)){cancel(actor);return}
     if(now<j.contact)return
     if(!j.touched){
       const confirmed=e.gap>=0&&e.gap<=.005&&e.penetration>=0&&e.penetration<=.002&&Math.abs(e.angle)<=.05236&&(!j.seat||route(actor,k))
       const r=api.contact(j.token,{...e,actor,target:j.token.target,confirmed})
       if(!r.ok){j.missed=true;j.finish=now+100;emit(j,'miss');return}
       j.touched=true;emit(j,'contact')
       if(j.seat){dirty=true;emit(j,'occupied')}
       if(k==='button')emit(j,'rustle')
     }
     if(j.moving){
       const next=j.from+(j.to-j.from)*smooth(now-j.contact,j.end-j.contact)
       if(!site.sweep(fraction,next)){cancel(actor);return}
       fraction=next
     }
     if(now<j.end)return
     if(j.cook&&!burner.exchange(k,actor,j.key,fraction)){cancel(actor);return}
     if(j.moving)target=1-j.to
     j.done=true;emit(j,'commit');if(!j.seat&&!j.cook)emit(j,'stop')
     if(!j.moving&&!j.seat&&!j.cook)emit(j,burner.read().active.includes(k)?'heat':'cutoff')
   }
   if(now>=j.finish){if(j.seat)j.rest=true;else jobs.delete(actor);emit(j,'finish')}
 }
 function advance(to:number,before?:()=>void){
   if(stopped||!Number.isSafeInteger(to)||to<now)throw Error('Invalid patio time')
   do{
     now=Math.min(to,...[...jobs.values()].filter(j=>!j.rest).flatMap(j=>[now+10,...[j.contact,j.end,j.finish].filter(t=>t>now)]))
     const prior=burner.read().active
     burner.advance(now)
     if(prior.length&&!burner.read().active.length)emit({actor:placement.owner,point:prior[0],key:id+'/'+now},'cutoff')
     if(now===to)before?.()
     for(const j of [...jobs.values()])tick(j);rebuild();if(waiting.size)serve()
   }while(now<to)
 }
 function state(){
   rebuild();const r=read();if(!('condition' in r))throw Error('Missing furniture')
   return {id,now,fraction,target,grade:r.grade,occupants:r.occupants,available:r.available,...burner.read(),
     traversal:marks!.patches.flatMap(p=>p.marks.filter(m=>m.kind==='seat').map(m=>({id:m.key,y:m.point[1],busy:busy(m.key)}))),
     jobs:[...jobs.values()].map(j=>({actor:j.actor,point:j.point,rest:j.rest,exit:j.exit,contact:j.touched,
       weight:j.seat?j.exit?1-smooth(now-j.at,150):sample(now-j.at,false).weight:0}))}
 }
 function dispose(){
   if(stopped)return
   for(const j of jobs.values())if(j.seat&&j.touched&&!site.dismount(j.actor))throw Error('Occupied patio')
   stopped=true;off();lease?.release();for(const j of jobs.values())api.release(j.token,'physics')
   jobs.clear();waiting.clear();listeners.clear();binding.release()
 }
 return {id,keys:binding.keys,queue,joint:()=>({fraction,target}),eligible:permitted,request,cancel,advance,state,dispose,burner,subscribe(fn:(e:Notice)=>void){listeners.add(fn);return ()=>listeners.delete(fn)}}
}
