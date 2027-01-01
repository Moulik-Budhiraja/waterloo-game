import {assignments} from './assignments.ts'
import {bindLegacy} from './legacy.ts'
import {bindOrders} from './orders.ts'
import {bindLoose} from './loose.ts'
import {bindImpact} from './impact.ts'
import {Euler,Matrix4,Vector3} from 'three'
import type {Context,Thing} from '../feature-modules/index.ts'
import type {Bindings} from '../character-animation/rig.ts'
import type {Residents} from '../resident-model/index.ts'
import {itemId,type Inventory} from '../inventory-and-ownership/index.ts'
import {accepts,Grips,hand,type Sweep} from './index.ts'
import {point,rotation} from './profiles.ts'
import {fixture} from './qa.ts'

const probes=new WeakMap<object,ReturnType<typeof fixture>>()
export function gripQA(city:object,render:()=>void){
  const qa=probes.get(city)
  if(qa)return {...qa,capture:(view:string)=>qa.capture(view,render)}
}

export function sceneSweep(ctx:Context):Sweep{
  return (a,b,radius,part,level)=>{
    if(String(ctx.rooms.active?.level??0)!==level)return {part:'level',fraction:0}
    const n=Math.max(1,Math.ceil(a.distanceTo(b)/.025)),v=new Vector3()
    for(let i=0;i<=n;i++){
      v.lerpVectors(a,b,i/n)
      if(ctx.physics.blocked(v.x,v.y-radius,v.z,Math.max(.001,radius),Math.max(.002,2*radius),'arm')||
        v.y-radius<ctx.physics.height(v.x,v.z)-.002)return {part,fraction:i/n}
    }
  }
}

// Adopt the existing left-hand carry between actions for either owner.
// The original owner still handles approach, handover, flight and pooling.
function bindCarry(ctx:Context,inventory:Inventory,service:Grips){
  const {city,avatar,people}=ctx,bags=city.satchels,residents=ctx.get<Residents>('resident-model')
  const sweep=sceneSweep(ctx)
  let active:{id:number,unit:string,token:string}|undefined,serial=0
  bags.carriedPose=(id,time)=>{
    if(!active)return
    const {token,unit}=active
    if(id===undefined||id!==active.id){
      service.cancel(token,'release')
      return
    }
    service.finish(time)
    const sample=service.read(unit)
    if(!sample||sample.time!==time)return
    if(!sample.available&&!service.confirm(token,'carry').ok)return
    const m=new Matrix4().fromArray(sample.pose),q=rotation(m)
    return {pos:point(m),yaw:new Euler().setFromQuaternion(q,'YXZ').y,rotation:q}
  }
  const e=people.encounters,carriers=new Map<number,{unit:string,token:string,time:number}>()
  bags.residentPose=(id,person,time,prepare)=>{
    const h=person.body,actor=residents.resolve('city',id)
    if(!actor||!h||h.controlled||!h.history.length||bags.move?.id===id||e.active.has(id))return
    const layerOffset=(id%71)*1.9643 // Crowd's per-resident animation clock.
    let row=carriers.get(id)
    if(!row){
      const unit=itemId('satchels',actor,1),v=inventory.get(unit)
      if(!v||hand(v,actor)!=='L')return
      prepare()
      const token='resident-satchel-'+ ++serial
      const result=service.begin({actor,owner:'bag',body:h,unit,revision:v.revision,generation:h.generation,
        partRevision:1,profileRevision:1,token,time,layerOffset,poseTime:()=>ctx.player.elapsed,mode:'held',level:String(ctx.rooms.active?.level??0),
        stance:'walk',sweep,detach:()=>carriers.delete(id)})
      if(result.ok)carriers.set(id,{unit,token,time})
      return
    }
    row.time=time
    service.finish(time)
    const sample=service.read(row.unit)
    if(!sample||sample.time!==time||!sample.available&&!service.confirm(row.token,'carry').ok)return
    const m=new Matrix4().fromArray(sample.pose),q=rotation(m)
    return {pos:point(m),yaw:new Euler().setFromQuaternion(q,'YXZ').y,rotation:q}
  }
  ctx.onCleanup(()=>{delete bags.carriedPose;delete bags.residentPose})
  return (time:number)=>{
    for(const row of carriers.values())if(row.time!==time)service.cancel(row.token,'offscreen')
    const id=people.encounters.carrying,h=avatar.body
    if(active||!h||id===undefined||bags.move||!ctx.player.grounded||city.drive.car||city.out||
      city.life.motion||city.life.seat||city.life.reading||!avatar.group.visible||h.controlled)return
    const owner=residents.resolve('city',id)
    if(!owner)return
    const unit=itemId('satchels',owner,1),v=inventory.get(unit)
    if(!v||hand(v,'player')!=='L'||v.grip!==1)return
    const token='satchel-carry-'+ ++serial
    const result=service.begin({actor:'player',owner:'bag',body:h,unit,revision:v.revision,generation:h.generation,
      partRevision:1,profileRevision:1,token,time,mode:'held',level:String(ctx.rooms.active?.level??0),
      stance:'walk',sweep,detach:()=>{if(active?.token===token)active=undefined}})
    if(result.ok)active={id,unit,token}
  }
}

export default {
  id:'held-props-and-grips',requires:['character-animation','inventory-and-ownership','resident-model','player-activity-state','interaction-arbitration'],
  version:1,scope:'world',accepts,
  setup(ctx){
    const bindings=ctx.get<Bindings>('character-animation'),source=ctx.get<Inventory>('inventory-and-ownership')
    if(!bindings||!source)return {}
    const inventory=assignments(source,fn=>ctx.onCleanup(fn))
    const service=new Grips(inventory,ctx.checkpoint,ctx.saved)
    ctx.onCleanup(()=>service.dispose())
    const carry=bindCarry(ctx,inventory,service)
    const orders=bindOrders(ctx,inventory,service,sceneSweep(ctx))
    const loose=bindLoose(ctx,inventory,service,sceneSweep(ctx),orders)
    const legacy=bindLegacy(ctx,inventory,service,sceneSweep(ctx))
    bindImpact(ctx,inventory,service,sceneSweep(ctx),loose,legacy.hit)
    if(typeof window!=='undefined'){
      for(const event of ['blur','pagehide'])window.addEventListener(event,()=>service.interrupt(),{signal:ctx.signal})
      if(['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
        const qa=fixture(ctx,sceneSweep(ctx),service)
        probes.set(ctx.city,qa)
        ctx.onCleanup(()=>{probes.delete(ctx.city);qa.dispose()})
      }
    }
    return {service,save:()=>service.save(),update({dt,elapsed}){
      service.advance(dt);service.finish(elapsed);carry(elapsed);legacy.update(dt)
    }}
  }
} satisfies Thing
