import {Person} from '../../people.ts'
import {Walker} from '../../physics.ts'
import type {Context} from '../feature-modules/index.ts'
import {itemId,key,type Inventory,type Request} from '../inventory-and-ownership/index.ts'
import {producer,type Crafting} from '../crafting-system/index.ts'
import type {InteractionArbitration} from '../interaction-arbitration/index.ts'
import {label,choice} from '../localized-text-system/city.ts'
import {action} from '../localized-text-system/controls.ts'
import type {liveLessons} from './live.ts'
import {lamp,teacher} from './receipts.ts'
import {within} from './lessons.ts'

export function controls(ctx:Context,live:ReturnType<typeof liveLessons>,inv:Inventory,c:Crafting){
  const {fixture:f,hosts:{residents:r,relations:rel}}=live
  const {player:p,city}=ctx,actor='player',id='p0026',hello='discovery-greeting'
  let person:Person|undefined,remove:(()=>void)|undefined
  const point=()=>({x:p.x+.57148,y:p.y+1.2,z:p.z+1.055182})
  const resolver=ctx.get<InteractionArbitration>('interaction-arbitration')
  ctx.onCleanup(resolver.register({id:'discovery-speaker',query(){
    if(!person)return []
    const aim=point()
    return [{slot:'interact',generation:1,revision:1,verb:'greet',intent:'interact',priority:170,kind:'talk',...action('interaction.action.talk'),
      id,context:{owner:'recipe-discovery',target:id},space:{aim,base:{...aim,y:p.y},reach:1.65,allowance:.5,radius:.3}}]
  },begin(){
    if(!person)return false
    const serial=r.serial(hello)+1,encounter=key(hello,serial)
    const commit=rel.apply(hello,serial,{[id]:r.get(id)!.revision},[{kind:'opening',actor,subject:id,minute:r.minute(),encounter,fact:encounter,receipt:encounter}])
    if(commit.status!=='committed')return false
    const who=person,room=ctx.rooms.active
    const valid=()=>person===who&&r.forBody(who)===id&&ctx.rooms.active===room&&!f.door&&
      within(p.x-who.group.position.x,p.y-who.group.position.y,p.z-who.group.position.z)
    queueMicrotask(()=>{
      if(!valid()||ctx.signal.aborted)return
      const choices=[choice(label('recipe-discovery.talk.goodbye'),()=>city.close())]
      live.talk({teacher:id,encounter,live:valid,consent:()=>f.consent,free:()=>f.free},who,choices,valid)
      city.show(r.get(id)!.name,label('recipe-discovery.talk.greeting'),choices)
    })
    return true
  }}))
  function clear(){
    if(!person)return
    remove?.();person.releaseRig();person.group.removeFromParent();person.material.dispose();person=undefined
  }
  ctx.onCleanup(clear)
  return {stage:(patch:Partial<typeof f>)=>Object.assign(f,patch),roster:(member:boolean)=>{f.member=member},
    measure:live.measure,steps:live.trace,load:live.art.load,
    sample(station:string,product=lamp){
      const s=c.station(station)!,serial=inv.serial(producer),unit=itemId(producer,key('specimen',serial),1)
      const q:Request={producer,serial,actor,minute:r.minute(),expected:{},changes:[{kind:'issue',id:unit,owner:actor,
        place:{parent:s.input.unit,slot:s.input.slot},def:{...c.result(product)!.def,use:producer},cause:'fixture gift'}]}
      const preview=inv.preview(q)
      if(preview.status!=='valid')throw Error(preview.status)
      q.expected=preview.expected
      if(inv.commit(q).status!=='committed')throw Error('Sample unavailable')
      return unit
    },
    pair(liking=1,trust=0){
      const who=r.get(id)
      if(!who)throw Error('Resident unavailable')
      const tag='discovery-pair',serial=r.serial(tag)+1,receipt=key(tag,serial)
      const seed=rel.apply(tag,serial,{[id]:who.revision},[{kind:'opening',actor,subject:id,minute:r.minute(),encounter:receipt,receipt,fact:receipt}])
      if(seed.status!=='committed')return seed.status
      const result=r.commit(tag,serial+1,{[id]:r.get(id)!.revision},[
        {kind:'relationship',id,to:actor,met:true,delta:{liking,trust}}])
      return result.status
    },
    borrow(){
      const who=person
      if(!who)return
      const valid=()=>person===who&&r.forBody(who)===id&&!f.door&&within(p.x-who.group.position.x,p.y-who.group.position.y,p.z-who.group.position.z)
      live.talk({teacher:id,encounter:'reference',live:valid,consent:()=>f.consent,free:()=>f.free},who,[],valid,undefined,true)
    },
    encounter(show=true){
      clear()
      if(!show)return
      const a=point(),w=new Walker()
      w.teleport(a.x,p.y,a.z,Math.atan2(a.x-p.x,a.z-p.z))
      person=new Person(ctx.avatar.model,2).identify('study-speaker',id)
      ctx.scene.add(person.group);person.pose(w,()=>p.y,true,'walk')
      remove=r.reference(id,person);f.id=id
      return a
    },
    social:()=>({toward:rel.read(id,actor)?.tuple,reverse:rel.read(actor,id)?.tuple,visits:r.serial(teacher),openings:r.serial(hello)})}
}
