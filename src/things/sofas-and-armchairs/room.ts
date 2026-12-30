import {box,origin,type Frame,type Obstacle,type Request} from './index.ts'

// Stand-in for a supplied room. Route evidence can be independently withdrawn.
export function fixture(frame:Frame,tables:Obstacle[]=[],gap=0,exit=true):Request{
 let foot=0
 return {frame,pose:{...origin,center:[4,0,3]},revision:1,permitted:true,room:{
  instance:'living',support:{id:'floor',ancestors:[],pose:origin,gap:p=>p[1]+(foot++===0?gap/1000:0)},
  required:[],connected:true,route:(_id,_socket,dir)=>exit||dir==='entry',
  obstacles:[box('east',7550,4000,900,8000,3000,'path'),box('opening',4000,7775,2200,450,2000,'door'),
   box('north',4000,-50,8000,100,3000),box('west',-50,4000,100,8000,3000),...tables]
 }}
}

// Isolate the QA room from durable city inventory while exercising the real binding.
import {furniture} from '../furniture-asset-contract/index.ts'
import {DamageModel} from '../damage-model/model.ts'
import {createInventory} from '../inventory-and-ownership/index.ts'
import {seating} from './index.ts'
import type {History,Receipt} from './history.ts'
import {residents} from './residents.ts'
import {createActivity} from '../player-activity-state/index.ts'
type Save={inventory:ReturnType<ReturnType<typeof createInventory>['save']>,damage:ReturnType<DamageModel['save']>,history:[string,History][]}
export function furnished(frame:Frame,obstacles:()=>Obstacle[],saved?:Save,sound?:(event:string,target:string)=>void){
 const inventory=createInventory(saved?.inventory),damage=new DamageModel(saved?.damage)
 damage.bindOwner('soft-seating')
 const api=furniture(new AbortController().signal,{inventory,damage})
 const owner=seating(api,saved?.history),request=fixture(frame,obstacles())
 const flags={grant:true,fit:true,returns:true,support:true,sleep:false,reverse:true,route:true,takeover:true}
 const handle=owner.publish(request,{provider:'soft-seating',key:frame,owner:'player',revision:1,permitted:['resident','reader','guest'],
  place:{city:'Waterloo',level:0,room:'living',anchor:'floor',support:'floor',xyz:request.pose.center,q:request.pose.rotation}},
  {room:()=>fixture(frame,obstacles()).room,dismount:()=>{},clear:()=>flags.returns,perform:()=>flags.grant,ready:()=>flags.support&&flags.grant})
 if(!handle)throw Error('Unsupported room')
 const {id,keys}=handle
 const activity=createActivity()
 activity.register('life',{sit:0,stand:0,use:1,shiftSeat:0})
 let wake:(()=>void)|undefined,requests=0
 const motion=owner.connect(id,{activity,sound,
  evidence:()=>({profile:'adult',minute:720,reach:true,level:true,stance:true,clear:flags.grant}),
  fitted:()=>flags.fit,takeover:()=>flags.takeover,
  clear:(_,target,path)=>{
   if(path==='reverse')return flags.reverse
   const leaving=path==='exit'||path==='alternative'
   if(!flags.route||!flags.support||(leaving?!flags.returns:!flags.grant))return false
   if(!obstacles().length)return true
   const fit=owner.candidate(fixture(frame,obstacles()))
   return !!fit.points.find(p=>p.id===target)?.usable&&fit.ok
  },
  terms:()=>flags.grant&&flags.sleep?{location:'living',exposure:'indoors',window:[720,780],wakeRoute:'lie-in'}:undefined,
  sleep:(_,done)=>{if(!flags.sleep)return;requests++;wake=done;return ()=>{wake=undefined}}
 })
 const decisions=residents(id,owner.definition(frame),owner.candidate(request),0,motion,()=>flags.grant&&flags.route,
  target=>owner.read(id,'resident')?.available.includes(target)===true)
 function receipt(q:Receipt){
  return owner.mark(id,q,()=>{
   if(q.kind==='tea'||q.kind==='clean'||q.kind==='heat'&&!q.amount)return true
   const target=keys[q.part],producer='soft-seating',incident='receipt/'+q.serial
   const current=()=>damage.readPart(target)!
   if(q.kind==='heat'){
    const old=current()
    if(!old.cp)return false
    const r=damage.applyBatch([{target,producer,incident,actor:'environment',serial:damage.next(producer),event:incident,
     cause:'fire',zone:'torso',time:damage.now,dose:q.amount,revision:old.revision,point:[(q.x??0)/1000,0,(q.z??0)/1000],normal:[0,1,0]}])
    return r.status==='accepted'&&current().cp<old.cp
   }
   if(!flags.returns||!flags.grant||!flags.route||motion.snapshot().actors.length||!owner.candidate(fixture(frame,obstacles())).ok)return false
   for(const phase of ['booked','covered','working','finished'] as const){
    const serial=damage.next(producer)
    const r=damage.applyBatch([{target,producer,serial,incident,actor:'crew',authorizedBy:id,receipt:'repair/'+serial,
     cause:'repair',phase,job:incident,revision:current().revision,...phase==='finished'?{amount:1,replacement:true,clear:true}:{}}])
    if(r.status!=='accepted')return false
   }
   return true
  })
 }
 function move(team:string[]){
  const state=owner.read(id,'player'),r=owner.history(id)!
  if(!state||!('xyz' in state.place)||team.length!==2||new Set(team).size!==2||!flags.grant||!flags.route||
   motion.snapshot().actors.length||r.joint.stroke||r.joint.goal||!state.grade)return false
  const producer='soft-seating'
  const q={producer,actor:'player',minute:720,serial:inventory.serial(producer),expected:{[id]:state.revision.inventory},
   changes:[{kind:'move' as const,id,place:{...state.place,room:'second',q:[0,1,0,0] as [number,number,number,number]}}]}
  const preview=inventory.preview(q)
  return preview.status==='valid'&&inventory.commit({...q,expected:preview.expected}).status!=='refused'
 }
 return {collision:()=>owner.collision(id),id,activity,flags,motion,decisions,receipt,move,wake:()=>wake?.(),requests:()=>requests,history:()=>owner.history(id)!,
  checkpoint:()=>structuredClone({inventory:inventory.save(),damage:damage.save(),history:owner.save()}),
  read:()=>owner.read(id,'player'),seams:()=>owner.crevices(id,'player'),
  dispose(){decisions.dispose();owner.release(handle);activity.dispose();api.clear()}}
}

// Two explicitly supplied programmes. Nothing here is an address or a
// household inferred from the population. Replaying a tile shares its keys.
import {permanent,type City} from './demand.ts'
export function programmes(){
 const inventory=createInventory(),damage=new DamageModel()
 damage.bindOwner('soft-seating')
 const api=furniture(new AbortController().signal,{inventory,damage}),owner=seating(api)
 const specs:[Frame,number,number,number][]=[['floral',4,3,0],['wing',1.3,4,1],['wing',6.6,4,-1],['track',4,3,0]]
 const tables=[box('coffee',4000,4450,1050,550,420),box('end',5600,3000,550,550,510)]
 function tile(){
  return specs.map(([frame,x,z,sign],i)=>{
   const city:City=i===3?'Kitchener':'Waterloo',unit=i===3?'three':'clv'
   const slot={city,unit,room:'living',slot:String(i),kind:'lounge',mandatory:true}
   const others=specs.slice(0,3).flatMap(([,a,b,j],k)=>k===i?[]:[box('other'+k,a*1000,b*1000,j?900:2337,j?850:889,1020)])
   const q=fixture(frame,i===3?[]:[...tables,...others])
   q.pose={center:[x,0,z],rotation:[0,Math.sin(sign*Math.PI/4),0,Math.cos(sign*Math.PI/4)]}
   q.revision=i+1
   const cover=owner.finish(frame,2,k=>k==='colour'?[9,5,14,3][i]/24:0)
   const handle=owner.enroll(slot,q,{provider:'soft-seating',key:permanent(slot),owner:'player',revision:q.revision,
    place:{city,room:'living',level:0,anchor:'floor',support:'floor',xyz:q.pose.center,q:q.pose.rotation}},
    {room:()=>q.room,dismount(){}},cover)
   if(!handle)throw Error('Unfitted '+slot.slot+': '+owner.candidate(q).blocking.join(','))
   return {handle,frame,pose:q.pose,cover,city}
  })
 }
 return {api,owner,tile,tables,dispose(){owner.clear();api.clear()}}
}
