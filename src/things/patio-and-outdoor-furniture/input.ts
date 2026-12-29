import {action as caption} from '../localized-text-system/controls.ts'
import {Vector3,Quaternion} from 'three'
import type {InteractionArbitration,Offer,Handle} from '../interaction-arbitration/index.ts'
import type {PlayerActivity} from '../player-activity-state/index.ts'
import type {Site,station} from './station.ts'
import {item} from './catalogue.ts'

type Unit=ReturnType<typeof station>
export function socket(site:Site,key:string,fraction:number){
 const {asset,data}=site.definition
 const get=(id:string)=>asset.sockets.find(s=>s.id===id)!
 const p=data.points.find(p=>p.id===key),slot=data.slots.find(p=>p.id===key)
 const local=new Vector3(...get(p?.socket??slot!.plane).center)
 if(key==='handle'){
   const pivot=new Vector3(...asset.parts.find(p=>p.id==='lid')!.pivot)
   local.sub(pivot).applyAxisAngle(new Vector3(1,0,0),-Math.PI/2*fraction).add(pivot)
 }
 const {xyz,q}=site.placement.place
 const convert=(v:Vector3)=>v.applyQuaternion(new Quaternion(...q)).add(new Vector3(...xyz))
 const stance=p?new Vector3(...get(p.targets.stance).center):new Vector3(local.x,0,site.definition.data.size[2]/2000+.44)
 return {aim:convert(local),stance:convert(stance)}
}
export function connect(unit:Unit,site:Site,resolver:InteractionArbitration,activity:PlayerActivity,actor:string){
 let current:{token:string,h?:Handle}|undefined
 function end(){const old=current;current=undefined;if(old)activity.cancel(old.token,'interrupted')}
 const unsubscribe=unit.subscribe(e=>{
   if(e.actor!==actor||!current)return
   const {token,h}=current
   if(e.event==='commit'){
     const seat=e.point.startsWith('seat')
     h?.report('commit')
     activity.commit(token,seat?{seat:unit.state().occupants.includes(e.point)?unit.id+'/'+e.point:null}:{})
     activity.recover(token)
   }else if(e.event==='finish'){activity.finish(token);current=undefined;h?.report('finish')}
   else if(e.event==='miss'){h?.report('miss');activity.recover(token)}
   else if(e.event==='cancel'){end();h?.report('cancel')}
   else if(e.event==='contact')h?.report('contact')
 })
 function leave(h?:Handle){
   const j=unit.state().jobs.find(j=>j.actor===actor)
   if(!j)return false
   if(!j.contact||!j.point.startsWith('seat'))return unit.cancel(actor)
   if(current)return false
   const token=activity.begin('stand',{owner:'life',movement:'anchored'})
   if(!token)return false
   current={token,h};if(unit.cancel(actor))return true
   end();return false
 }
 const remove=resolver.register({id:item+'/'+unit.id,
   query(v){
     const s=unit.state(),own=s.jobs.find(j=>j.actor===actor)
     if(own)return own.rest?[{id:own.point,verb:'stand',...caption('interaction.action.stand'),slot:'interact',kind:'stand',priority:240,
       intent:'stand',context:{owner:'life'},generation:1,revision:site.placement.revision,continuation:true,self:actor} as Offer]:[]
     const offers:Offer[]=[]
     const keys=[...s.available,...s.portions.filter(k=>unit.burner.accessible(k,actor,s.fraction))]
     for(const k of keys){
       const seat=k.startsWith('seat'),cook=k.startsWith('cook-')
       if(!unit.eligible(k,actor))continue
       const {aim,stance}=socket(site,k,s.fraction),base={x:aim.x,y:stance.y,z:aim.z}
       const label=seat?'Sit down':cook?'Cook':k==='button'||k==='handle'?s.target?'Open':'Close':'Turn'
       offers.push({id:k,verb:seat?'sit':cook?'cook':'use',kind:seat?'sit':'use',label,slot:'interact',priority:seat?120:160,
         intent:seat?'sit':'use',context:{owner:'life',hands:seat?0:cook?2:1,target:unit.id+'/'+k,movement:'cancel-on-move'},
         generation:1,revision:site.placement.revision,directOnly:!seat,
         space:{aim,base,reach:seat&&v.touch?2.344:1.77,allowance:.79,radius:seat?.317:.03}})
     }
     return offers
   },begin(h,o){
     if(o.verb==='stand')return leave(h)?'pending':false
     if(current||!activity.can(o.intent,o.context).allowed)return false
     const token=activity.begin(o.intent,o.context);if(!token)return false
     current={token,h};if(unit.request(actor,o.id))return 'pending'
     end();return false
   },release(){},cancel(h){if(current?.h===h)leave()},dispose:end})
 return {leave,dispose(){remove();unsubscribe();end()}}
}
