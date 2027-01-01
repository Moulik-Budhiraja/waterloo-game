import type {InteractionArbitration,Offer} from '../interaction-arbitration/index.ts'
import {action} from '../localized-text-system/controls.ts'
import type {controller} from './motion.ts'
import type {Definition} from '../furniture-asset-contract/index.ts'
import type {Point} from '../interaction-arbitration/geometry.ts'

export function controls(resolver:InteractionArbitration,id:string,generation:number,def:Definition,
 motion:ReturnType<typeof controller>,available:()=>readonly string[],socket:(name:string)=>Point){
 function point(target:string){
  const p=def.data.points.find(p=>p.id===target)!
  const entry=socket(p.entry[0]),stance={...entry,y:entry.y-1}
  const aim=socket(target==='lie'?'aim':p.socket)
  const base=target==='operate'?stance:{...socket(p.socket),y:stance.y}
  return {aim,base,stance}
 }
 const remove=resolver.register({id:'soft-seat/'+id,
  query(view){
   const player=motion.snapshot().actors.find(a=>a.actor==='player')
   const list:Offer[]=[]
   for(const target of player?player.phase==='rest'?['stand']:[]:available()){
    const stand=target==='stand',use=target==='operate',lie=target==='lie'
    const verb=stand?'stand':use?'operate':lie?'lie':'sit'
    const intent=stand?'stand':use?'use':'sit'
    list.push({id:target,generation,verb,revision:1,slot:'interact',intent,kind:'furniture',
     context:{owner:'life',target,hands:lie?2:use?1:0},priority:stand?240:use||lie?160:120,
     ...action(stand?'interaction.prompt.get-up':use?'interaction.prompt.recline':lie?'interaction.prompt.lie-down':'interaction.action.sit'),
     ...stand?{self:id,continuation:true}:{space:{...point(target),allowance:.79,radius:use?.045:lie?.16:.317,
      reach:view.touch&&!lie&&!use?2.344:1.77},directOnly:lie||use}})
   }
   return list
  },
  begin(handle,o){
   if(o.id==='stand')return motion.interrupt('player',handle)&&'pending'
   const {stance}=point(o.id),p=handle.view.feet
   return motion.begin('player',o.id,Math.hypot(stance.x-p.x,stance.z-p.z),undefined,handle)&&'pending'
  },
  cancel:()=>{if(motion.snapshot().actors.some(a=>a.actor==='player'&&a.phase==='enter'))motion.interrupt('player')}
 })
 return {remove,point}
}
