import {Matrix4 as M,Vector3 as V} from 'three'
import {municipality} from './municipality.ts'
import type {Context} from '../feature-modules/index.ts'
import {fitContact} from '../character-animation/hands.ts'
import {itemId,type Inventory} from '../inventory-and-ownership/index.ts'
import type {Residents} from '../resident-model/index.ts'
import {carries,type Bag} from '../../encounters.ts'
import {defaults,patchFrame,point,separation} from './profiles.ts'
import {placement,type Anchor,type Space,type Terrain} from './flight.ts'
import type {Grips,Sweep} from './index.ts'

export function space(ctx:Context):Space{
  return {city:municipality(ctx.player.x,ctx.player.z),room:ctx.physics.current?.b.ref??'exterior',level:ctx.rooms.active?.level??0}
}
export function terrain(ctx:Context):Terrain{
  const {physics}=ctx
  return {
    height(x,z,where){
      const current=space(ctx)
      if(where.level!==current.level||where.room!==current.room||physics.wet(x,z))return
      return physics.height(x,z)
    },
    blocked(lo,hi){
      return physics.blocked((lo.x+hi.x)/2,lo.y,(lo.z+hi.z)/2,Math.hypot(hi.x-lo.x,hi.z-lo.z)/2,hi.y-lo.y,'arm')
    }
  }
}
export function bindImpact(ctx:Context,inventory:Inventory,service:Grips,sweep:Sweep,props:ReturnType<typeof import('./loose.ts').bindLoose>,legacyHit?:(id?:number)=>void){
  const {city,people,player,avatar}=ctx,e=people.encounters,bags=city.satchels
  const owners=ctx.get<Residents>('resident-model'),ground=terrain(ctx)
  const loose=new Map<number,string>()
  let previous=player.elapsed
  const unit=(id:number)=>itemId('satchels',owners.resolve('city',id)!,1)
  for(const f of service.save().flights)if(f.bag!==undefined){
    loose.set(f.bag,f.unit)
    if(f.pending){
      const {xyz:[x,y,z],q}=placement(f)
      e.bags.set(f.bag,{id:f.bag,x,y,z,angle:2*Math.atan2(q[1],q[3])})
    }
  }
  city.fistsReady=()=>inventory.selection('player')==='fists'
  bags.available=b=>{
    const u=inventory.get(unit(b.id)),where=space(ctx)
    if(!u||!('xyz' in u.place)||u.place.anchor!==JSON.stringify(['satchel',b.id])||
      u.place.city!==where.city||u.place.room!==where.room||u.place.level!==where.level)return false
    const base=ground.height(b.x,b.z,where)
    if(base===undefined||Math.abs(base-b.y)>.025)return false
    return !sweep(ctx.camera.position,new V(b.x,b.y+.39,b.z),0,'lens',String(where.level))
  }
  bags.falling=id=>loose.has(id)
  const recovered=new Set<number>(),missing=e.missingBag
  e.missingBag=id=>recovered.has(id)?inventory.get(unit(id))?.holder!==owners.resolve('city',id):!!missing?.(id)
  ctx.onCleanup(()=>{e.missingBag=missing})
  ctx.onCleanup(inventory.subscribe({},event=>{
    // The issuer can recover a unit while the student is already reaching.
    // Invalidate the old offer without ever writing from the listener.
    for(const [id] of e.bags){
      const key=unit(id)
      if(!event.ids.includes(key))continue
      const next=inventory.get(key)
      if(!next||!('xyz' in next.place)||next.place.anchor!==JSON.stringify(['satchel',id])){
        if(next&&next.holder===next.owner)recovered.add(id)
        e.bags.delete(id);loose.delete(id);bags.air.delete(id);bags.last.delete(id)
        const m=bags.move
        if(m?.id===id&&!m.done&&next?.holder!=='player'){
          if(m.token)city.activity?.cancel(m.token,'stale')
          bags.move=undefined
        }
      }
    }
  }))
  function drop(id:number,key:string,place:Anchor){
    const [x,y,z]=place.xyz,b={x,y,z,id,angle:2*Math.atan2(place.q[1],place.q[3])}
    const accepted=e.property?.('drop',b)
    // While the issuer is unavailable the pose stays here. The provisional
    // anchor is never eligible for E, T or another hand projection.
    e.bags.set(id,b)
    bags.last.delete(id);bags.air.delete(id)
    loose.set(id,key)
    if(!accepted)return false
    if(e.carrying===id){
      e.carrying=undefined
      city.activity?.sync('bag',{hands:null})
    }
    city.state.residents?.line(id,'bag-dropped');city.state.save()
    return true
  }
  ground.retryBag=drop
  // Reuse the Inventory adapter's Bag reference from drop to settlement. Its
  // anchor identity is also the guard against taking a different placement.
  function project(id:number,key:string){
    const b=e.bags.get(id),flight=service.flight(key),u=inventory.get(key)
    if(flight?.pending)return
    if(!b||!u||!('xyz' in u.place)){loose.delete(id);return}
    if(flight){
      const m=new M().fromArray(flight.pose)
      const v=point(m)
      b.x=v.x;b.y=v.y-.009;b.z=v.z
    }else{
      ;[b.x,b.y,b.z]=u.place.xyz
      loose.delete(id)
    }
  }
  bags.onDraw=time=>{
    const dt=Math.max(0,time-previous)
    previous=time
    service.fall(dt,time,owners.minute(),ground)
    for(const [id,key] of loose)project(id,key)
    props.draw()
  }
  city.impact=(resident,episode)=>{
    const id=resident?.id??e.carrying
    const actor=resident?owners.resolve('city',resident.id):'player'
    if(!actor)return false
    if(service.seenHit(actor,episode))return true
    legacyHit?.(resident?.id)
    const sample={...space(ctx),time:player.elapsed,minute:owners.minute(),worn:resident?undefined:props.pack?.sample(),lifting:resident?undefined:props.interrupt(),
      velocity:resident?undefined:new V(player.vx,player.vy,player.vz)}
    const last=id===undefined?undefined:bags.last.get(id)
    if(id===undefined||!last||!e.property||resident&&(!carries(resident,e)||people.dogs.visible.has(id)||e.carrying===id)){
      service.hit(actor,episode,sample)
      return !!e.property&&id!==undefined
    }
    const key=unit(id),u=inventory.get(key)
    if(!u||u.holder!==actor){service.hit(actor,episode,sample);return false}
    const pose=new M().makeRotationY(last.yaw).setPosition(last.pos)
    service.hit(actor,episode,sample,{id,unit:key,pose,velocity:last.velocity,spin:last.spin,
      drop:place=>drop(id,key,place)})
    return true
  }
  bags.fitPickup=(b:Bag)=>{
    const h=avatar.body,level=String(space(ctx).level),profile=defaults[2]
    if(!h||h.controlled||!inventory.get(unit(b.id)))return false
    const m=new M().makeRotationY(b.angle).setPosition(b.x,b.y+.009,b.z)
    const local=patchFrame(h,'L',profile.patches.L)
    if(sweep(ctx.camera.position,point(m.clone().multiply(local)),0,'lens',level))return false
    const fit=fitContact(h,{side:'L',socket:'palm',object:unit(b.id),level,part:'grip',revision:1,frame:m,local,
      sweep:(a,c,r)=>sweep(a,c,r,'hand',level)?.fraction})
    avatar.group.updateMatrixWorld(true)
    return fit.status==='fit'&&separation(h,'L',profile,m)>=-.002
  }
  ctx.onCleanup(()=>{
    delete city.impact;delete city.fistsReady;delete bags.available;delete bags.falling;delete bags.onDraw;delete bags.fitPickup
  })
}
