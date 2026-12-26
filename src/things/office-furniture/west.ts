import {Walker} from '../../physics.ts'
import {caption,original} from '../localized-text-system/controls.ts'
import {fitSeat,pose} from '../furniture-interactions/motion.ts'
import {deskPose,deskSeats,clearDeskPose} from '../desks-and-office-chairs-home/pose.ts'
import {registerCost,bind} from '../performance-budget/index.ts'
import {Mesh,Texture} from 'three'
import {officePoint,officeYaw} from '../../west-office-plan.ts'
import type {Context} from '../feature-modules/index.ts'
import type {office,Ticket} from './thing.ts'
import {sites,floor,positions} from './site.ts'
import {operate} from './use.ts'

export function westmount(ctx:Context,service:ReturnType<typeof office>){
 const site=sites.get(ctx.physics)
 let live:Ticket|undefined,pending:Promise<Ticket>|undefined,epoch=0
 const actor=new Walker()
 let contacts:ReturnType<typeof deskPose>,authorised=false
 function stance(i:number){
  const [x,z]=officePoint(14.018,i?2.499:1.561)
  const [u,v]=officePoint(14.008,positions[i])
  clearDeskPose(ctx.avatar)
  actor.teleport(x,floor,z,Math.atan2(x-u,z-v))
  ctx.avatar.pose(actor,()=>floor,true,'walk')
 }
 function fitted(i:number){
  if(!authorised||!clear(i))return false
  const [x,z]=officePoint(14.008,positions[i])
  const q={x,y:floor,z,seat:officeYaw-Math.PI/2,...caption(original('Sit')),radius:1.77}
  deskSeats.set(q,'task')
  actor.teleport(x,floor,z,q.seat+Math.PI)
  const body=ctx.avatar
  body.pose(actor,()=>floor,true,'seated')
  pose(body,450,false)
  if(!fitSeat(body,floor+.461))return false
  contacts=deskPose(body,q)
  return !!contacts&&contacts.sole.every(x=>Math.abs(x)<=.001)&&contacts.gaps.length===3&&contacts.gaps.every(x=>x!==null&&x>=-.002&&x<=.005)
 }
 let actions:ReturnType<typeof operate>[]=[]
 const resources=new Set<Texture>()
 const unregister=registerCost('office-furniture',{cases:['westmount'],peak:160,resources:['stock'],batches:['staff'],
  active:()=>live?['westmount']:[],
  control(){
   const group=live?.group,visible=group?.visible
   if(group)group.visible=false
   return ()=>{if(group)group.visible=!!visible}
  },replay(){} })
 function delay(){
  if(!site||live||pending)return false
  const gen=++epoch
  pending=service.prepare({west:true,finish:4},ctx.signal)
  void pending.then(t=>{if(gen!==epoch)service.release(t)},()=>{})
  return true
 }
 function fail(){epoch++;pending=undefined}
 async function publish(){
  if(!site||live)return !!live
  if(!pending)delay()
  const gen=epoch
  try{
   const t=await pending!
   if(gen!==epoch||ctx.signal.aborted){service.release(t);return false}
   if(t===live)return true
   t.ready=()=>authorised
   service.publish(t)
   actions=t.pieces.map((p,i)=>{
    const op=operate(service,{...t,pieces:[p]},()=>fitted(i),()=>{})
    op.grant(false)
    return op
   })
   t.group.traverse(o=>{
    if(o instanceof Mesh)for(const m of [o.material].flat())for(const texture of Object.values(m)){
     if(texture instanceof Texture){resources.add(texture);bind('office-furniture',texture,'stock')}
    }
   })
   site.swap(t.group);live=t
   return true
  }finally{if(gen===epoch)pending=undefined}
 }
 function clear(i:number){
  const [x,z]=officePoint(14.018,i?2.499:1.561)
  return !ctx.physics.blocked(x,ctx.physics.height(x,z)+.114,z,.35,1.8)
 }
 function staff(i:number,grant:boolean){
  const action=actions[i]
  if(!action||!clear(i))return
  if(!new URLSearchParams(location.search).has('officeControl'))return
  contacts=undefined;stance(i);authorised=grant
  action.grant(grant)
  try{
   action.input('E');action.advanceTo(800);action.input('up');action.advanceTo(1000)
   action.input('E');action.advanceTo(1350);action.input('up')
   return {...action.inspect(),contacts}
  }finally{
   authorised=false;action.grant(false);stance(i)
   ctx.avatar.pose(ctx.player,()=>ctx.player.y,true,'walk')
  }
 }
 function audit(){
  return {active:site?.active(),fallback:site?.legacy.visible,keys:live?.pieces.map(p=>p.binding!.id),
   physical:service.audit(),leases:actions.filter(a=>a.inspect().occupant).length}
 }
 ctx.onCleanup(()=>{unregister();resources.clear();fail();for(const a of actions)a.dispose();site?.swap();if(live)service.release(live)})
 return {delay,fail,publish,audit,staff,stats:()=>({textures:resources.size,pieces:service.stats()})}
}
export function westPose(i:number){
 const [x,z]=officePoint(14.008,positions[i]),a=officeYaw-Math.PI/2
 return {center:[x,floor,z] as [number,number,number],rotation:[0,Math.sin(a/2),0,Math.cos(a/2)] as [number,number,number,number]}
}
