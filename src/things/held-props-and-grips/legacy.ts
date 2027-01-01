// Keep each activity's timing, ownership and recovery. These adapters only
// borrow an arm for the duration of a visible assignment.
import {Matrix4,Vector3} from 'three'
import type {Person} from '../../people.ts'
import type {Context} from '../feature-modules/index.ts'
import {links} from '../game-clock/live.ts'
import {itemId,type Inventory} from '../inventory-and-ownership/index.ts'
import {masks,playLayer,smoothWeight,stopLayer,type Layer} from '../character-animation/layers.ts'
import {families} from './families.ts'
import {patchFrame,point,rotation,transport} from './profiles.ts'
import {hand,type Grips,type Sweep} from './index.ts'

const stack=itemId('lester','books',1),lead=families.find(p=>p.kind==='lead')!
export function bindLegacy(ctx:Context,inventory:Inventory,grips:Grips,sweep:Sweep){
  const {city,player,people,avatar}=ctx,pets=city.life.pets,homes=links.get(city)?.homes
  let holder:Person|undefined
  if(homes)homes.guard.projectGrip=person=>{
    const actor=homes.s.inventory.books,h=person.body,t=player.elapsed,u=inventory.get(stack)
    if(!h||h.controlled||!u||!hand(u,actor)||u.grip!==2||!person.group.visible)return false
    if(holder!==person){
      if(holder)grips.cancel(stack,'transfer')
      const r=grips.begin({owner:'household',actor,unit:stack,revision:u.revision,body:h,generation:h.generation,
        token:stack,time:t,partRevision:1,profileRevision:1,level:'0',mode:'held',stance:'walk',sweep,
        detach:()=>{holder=undefined}})
      if(r.ok)holder=person
      return false
    }
    grips.finish(t)
    const sample=grips.read(stack)
    if(!sample||sample.time!==t||!sample.available&&!grips.confirm(stack,'carry').ok)return false
    const m=new Matrix4().fromArray(sample.pose)
    const {books}=homes
    if(books.parent!==ctx.scene)ctx.scene.add(books)
    books.scale.setScalar(1);books.position.copy(point(m));books.quaternion.copy(rotation(m))
    books.visible=person.model.visible
    return true
  }
  // Response holds its own evidence and seizure records. The two station
  // cases never share a unit, even if their assignments name the same actor.
  const station=people.station,cases=new Map<string,{time:number,actor:string}>()
  if(station)station.carriedPose=(c,person,layerOffset)=>{
    const time=player.elapsed
    const id=itemId('response',c.bag,1),h=person.body,v=inventory.get(id)
    const actor=v?.holder
    if(!v||!actor||!h||h.controlled||!h.history.length||!hand(v,actor))return
    const active=cases.get(id)
    if(!active){
      const result=grips.begin({owner:'response',actor,unit:id,revision:v.revision,body:h,generation:h.generation,
        token:id,time,layerOffset,poseTime:()=>player.elapsed,partRevision:1,profileRevision:1,level:'0',mode:'held',stance:'walk',sweep,
        detach:()=>cases.delete(id)})
      if(result.ok)cases.set(id,{time:player.elapsed,actor})
      return
    }
    active.time=player.elapsed
    grips.finish(time)
    const sample=grips.read(id)
    if(!sample||sample.time!==time||!sample.available&&!grips.confirm(id,'carry').ok)return
    return new Matrix4().fromArray(sample.pose)
  }
  const handlers=new Map<Person,Layer>(),carry=new Map<Person,number>()
  const loose=new Map<number,Vector3>()
  function leash(person:Person,owner:string,time:number,envelope?:()=>number){
    const h=person.body,previous=handlers.get(person)
    if(!h||h.controlled||!h.history.length)return
    if(previous&&!previous.ended&&previous.body===h&&previous.token===owner)return
    if(previous)stopLayer(previous,'rebind')
    const local=patchFrame(h,'L',lead.patches.L)
    const result=playLayer(h,{kind:'held',token:owner,mask:masks.L,start:time,poseTime:()=>player.elapsed,envelope,rate:1,loop:true,clip:{duration:1},
      targets:[{side:'L',socket:'palm',part:'loop',object:owner,level:'0',revision:1,local,
        frame:transport(h,lead,'L'),current:()=>transport(h,lead,'L'),sweep:(a,b,r)=>sweep(a,b,r,'hand','0')?.fraction}]})
    if(result.accepted)handlers.set(person,result.layer)
  }
  people.dogs.end=id=>loose.get(id)
  function dropEnd(person:Person){
    const pt=person.bones.HandL.localToWorld(new Vector3(0,-.064,-.018))
    pt.y=ctx.physics.plan.floor(pt.x,pt.z)+.015
    return pt
  }
  const hit=(id?:number)=>{
    if(id!==undefined){
      const person=people.selected.find(r=>r.id===id)?.actor?.person
      if(person&&people.dogs.visible.has(id))loose.set(id,dropEnd(person))
      return
    }
    // The station has no ground-custody state. Do not silently convert
    // evidence into ordinary street loot on an unrelated encounter.
    for(const [key,c] of cases)if(c.actor==='player')grips.cancel(key,'response')
    if(pets?.s.phase==='walking'){
      pets.s.end=dropEnd(avatar).toArray()
      pets.dropped=player.elapsed
      pets.leave()
      city.activity?.sync('pets',{hands:null})
    }
    if(homes?.carrying){
      const pos=homes.books.getWorldPosition(new Vector3())
      grips.cancel(stack,'hit')
      homes.loseGrip(pos.x,pos.z,player.heading)
      city.activity?.sync('household',{hands:null})
    }
  }
  ctx.onCleanup(()=>{
    if(homes)delete homes.guard.projectGrip
    if(station)delete station.carriedPose
    delete people.dogs.end
    for(const layer of handlers.values())stopLayer(layer,'unload')
    handlers.clear();carry.clear();loose.clear()
  })
  function update(dt:number){
    for(const [id,c] of cases)if(c.time!==player.elapsed)grips.cancel(id,'transfer')
    if(holder&&(!holder.group.visible||homes?.busy||homes?.recovery))grips.cancel(stack,'transfer')
    const used=new Set<Person>()
    for(const r of people.selected){
      const person=r.actor?.person
      if(!person||!people.dogs.visible.has(r.id))continue
      if(loose.has(r.id)){
        if(people.encounters.active.has(r.id))continue
        loose.delete(r.id)
      }
      used.add(person)
      leash(person,'walk/'+r.id,player.elapsed+(r.id%71)*1.9643)
    }
    if(pets){
      const s=pets.s,handler=s.pets[s.index].handler
      const holder=handler==='player'&&s.phase==='walking'?avatar:handler==='Mina'?pets.owner:undefined
      for(const person of [avatar,pets.owner]){
        if(!person.group.visible)continue
        // Ease between the gait and the carry on both sides of an exchange.
        // A new body, as after travel, starts from the gait.
        const on=person===holder&&!s.reach&&!s.fit
        const from=handlers.get(person)?.body===person.body?carry.get(person)??0:0
        const weight=Math.min(1,Math.max(0,from+(on?dt:-dt)/.4))
        carry.set(person,weight)
        if(!weight)continue
        used.add(person)
        leash(person,itemId('oak','lead/'+s.index,1),person===avatar?player.elapsed:s.time,()=>smoothWeight(carry.get(person)??0))
      }
    }
    for(const [person,layer] of handlers)if(!used.has(person)||layer.ended){
      stopLayer(layer,'release')
      handlers.delete(person)
    }
  }
  return {hit,update}
}
