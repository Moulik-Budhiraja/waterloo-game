import {families} from './families.ts'
import {furnish,type EquipmentSlot} from './kit.ts'
import {operations,accepts} from './operate.ts'
import {televisions} from './fronts.ts'
import {caption,original} from '../localized-text-system/controls.ts'
import type {Action} from '../interaction-arbitration/live.ts'
import {fixture} from './qa.ts'
import type {Context,Thing} from '../feature-modules/index.ts'
import type {Furniture} from '../furniture-asset-contract/index.ts'
import type {PlayerActivity} from '../player-activity-state/index.ts'
import type {Handle,InteractionArbitration} from '../interaction-arbitration/index.ts'
import {chairBack,clear} from '../interaction-arbitration/geometry.ts'
import type {ActionPoint} from '../../actions.ts'
import type {Life,Offer} from '../../life.ts'
import type {Walker,Input} from '../../physics.ts'
import {chases,type Chase} from '../../camera.ts'
import type {Person} from '../../people.ts'
import type {Object3D} from 'three'
import {bindSupport,reserve,type Kind} from './support.ts'
import {approach,pose,smooth,fitSeat} from './motion.ts'

type Place={borrowed?:ReturnType<Furniture["bind"]>,kind:Kind,centre:ActionPoint,target:string,quilt?:Object3D}
type Ticket=NonNullable<ReturnType<typeof reserve>>
type Event={actor:string,time:number,event:string,serial:number,target:string}
export const labs=new WeakMap<Life,ReturnType<typeof fixture>>()
export const worlds=new WeakMap<Life,ReturnType<typeof setup>>()
export function setup(ctx:Context){
  const api=ctx.get<Furniture>('furniture-asset-contract'),activity=ctx.get<PlayerActivity>('player-activity-state')
  const arbitration=ctx.get<InteractionArbitration>('interaction-arbitration')
  const {physics,rooms,city,people,sound}=ctx
  const places=new WeakMap<ActionPoint,Place>(),bindings=new Map<string,ReturnType<typeof bindSupport>>()
  const invalid=new Set<string>(),listeners=new Set<(e:Event)=>void>()
  let serial=0,time=0
  // Local availability is a projection of the contract, invalidated by its
  // synchronous change events. Actual reservations always re-read revisions.
  const available=new Map<string,readonly string[]>()
  const off=api.subscribe({},e=>{
    for(const t of e.invalidated)invalid.add(t.operation)
    const state=api.read(e.id,'player')
    if('available' in state)available.set(e.id,state.available)
  })
  const key=(q:ActionPoint)=>[rooms.active?.l.b.ref??'outside',rooms.active?.level??0,q.x,q.y,q.z,q.seat].join('/')
  const fallback=(q:ActionPoint):Place=>({centre:q,target:'left',kind:'chair'})
  function binding(place:Place){
    if(place.borrowed)return place.borrowed
    const k=key(place.centre)
    if(!bindings.has(k))bindings.set(k,bindSupport(api,place.kind,k,place.centre,rooms.active?.l.b.ref||'outside',rooms.active?.level??0,()=>{}))
    return bindings.get(k)!
  }
  function free(q:ActionPoint){
    const place=places.get(q),b=place?.borrowed??bindings.get(key(place?.centre??q))
    return !b||available.get(b.id)?.includes(place?.target??'left')!==false
  }
  city.life.furnitureFree=free
  function actor(id:string,p:Walker,life:Life,body:Person,cam:Chase){
    const a=id==='player'?activity:undefined
    let current:ReturnType<typeof session>|undefined
    function session(q:ActionPoint,place:Place,ticket:Ticket,token:string|undefined,h?:Handle){
      const room=rooms.active,original={x:p.x,y:p.y,z:p.z,heading:p.heading}
      const lie=place.target==='lie',d=Math.hypot(q.x-p.x,q.z-p.z)
      const distance=places.has(q)?0:Math.max(0,d-.732)
      const stance={x:p.x+(q.x-p.x)*distance/(d||1),z:p.z+(q.z-p.z)*distance/(d||1)}
      const A=approach(distance),yaw=q.seat!+Math.PI
      const delta=Math.atan2(Math.sin(yaw-p.heading),Math.cos(yaw-p.heading))
      const duration=lie?1590:450,order=body.bones.Hips.rotation.order
      let elapsed=0,t=-A,loaded=false,rest=false,leaving=false,operation=h?.serial??serial
      let next:Ticket|undefined,shiftToken:string|undefined
      function emit(event:string){
        const e=Object.freeze({actor:id,event,time,serial:operation,target:ticket.target})
        for(const l of listeners)try{l(e)}catch{/* observers are isolated */}
      }
      function finish(){
        h?.report('finish');h=undefined
        if(token)a?.finish(token)
        token=undefined;emit('finish')
      }
      function returnClear(){
        return !physics.blocked(original.x,original.y+.11,original.z)&&
          clear(physics,{...q,y:q.y+1.18},{...original,y:original.y+1.18},chairBack(physics,q))
      }
      function release(reason:string){
        if(shiftToken)a?.cancel(shiftToken,reason)
        if(next)api.release(next,reason)
        api.release(ticket,loaded?(reason==='support'?'physics':'exit'):reason)
        invalid.delete(ticket.operation)
        if(place.quilt){place.quilt.position.set(.308,.46661,0);place.quilt.scale.set(1,.17,1)}
        body.bones.Hips.rotation.order=order
        current=undefined
      }
      function abort(reason:string,fall=false){
        h?.report('cancel',reason)
        if(token)a?.cancel(token,reason)
        if(life.seat)life.detachSeat()
        if(fall){p.grounded=false;p.vy=0;emit('handoff')}
        else if(room===rooms.active&&returnClear())p.teleport(original.x,original.y,original.z,original.heading)
        emit('cancel');release(reason)
      }
      function stand(handle?:Handle){
        if(!rest||leaving||life.seat?.shift||!returnClear())return false
        token=a?.begin('stand',{owner:'life',movement:'anchored'})
        if(a&&!token)return false
        h=handle;operation=h?.serial??++serial
        leaving=true;elapsed=0;emit('begin')
        return 'pending' as const
      }
      function commit(effect:()=>boolean){
        const perform=()=>{
          if(!effect())return false
          h?.report('commit')
          return true
        }
        return token&&a?a.commit(token,{effect:perform,seat:leaving?null:[q.x,q.y,q.z].join('/')}):perform()
      }
      function arrive(){
        const socket=api.sockets(ticket.id)(lie?'centre':ticket.target)
        if(!socket||Math.hypot(p.x-q.x,p.z-q.z)>.005)return false
        body.pose(p,()=>q.y,true,'seated')
        pose(body,250,lie,place.quilt)
        const confirmed=fitSeat(body,socket.center[1])
        if(!api.contact(ticket,{...evidence(),actor:id,target:ticket.target,confirmed}).ok)return false
        loaded=true;h?.report('contact');emit('contact')
        return true
      }
      function sit(){
        const ok=commit(()=>{
          const look=cam.yaw
          life.execute(p,cam,rooms,physics.streetActivity!,people,sound,{...q,point:q},true)
          if(lie)cam.yaw=look
          if(life.seat?.point!==q)return false
          Object.assign(life.seat,original)
          return true
        })
        if(ok){emit('occupied');emit('commit')}
        return ok
      }
      function shift(dt:number,input:Input){
        const s=life.seat!
        if(!s.shift){
          const dest=input.right<0?q.left:q.right
          if(!dest||life.motion)return false
          next=claim(dest)
          if(!next){p.elapsed+=dt;return true}
          shiftToken=a?.begin('shiftSeat',{owner:'life',target:next.id,movement:'anchored'})
          if(a&&!shiftToken){api.release(next,'busy');next=undefined;p.elapsed+=dt;return true}
        }
        life.step(dt,p,input,cam,physics)
        if(!s.shift&&next){
          if(s.point===q){
            api.release(next,'refused');next=undefined
            if(shiftToken)a?.cancel(shiftToken,'refused')
            shiftToken=undefined
            return true
          }
          const candidate=next
          const load=()=>api.contact(candidate,{...evidence(),actor:id,target:candidate.target,confirmed:true}).ok
          const ok=shiftToken&&a?a.commit(shiftToken,{seat:[s.point.x,s.point.y,s.point.z].join('/'),finish:true,effect:load}):load()
          if(!ok){
            api.release(next,'miss')
            if(shiftToken)a?.cancel(shiftToken,'miss')
            s.point=q;p.teleport(q.x,q.y,q.z,q.seat!+Math.PI)
          }else{
            api.release(ticket,'exit');ticket=next;q=s.point;emit('shift')
          }
          shiftToken=undefined;next=undefined
        }
        return true
      }
      function step(dt:number,input:Input){
        if(room!==rooms.active||loaded&&!life.seat&&!lie){
          release('external');if(token)a?.cancel(token,'unloaded');h?.report('cancel','unloaded');return false
        }
        if(invalid.has(ticket.operation)||body.body?.controlled){
          abort('support',true);return false
        }
        if(rest&&a&&(a.read().status.down||a.read().restraint!=='free')){
          abort('displaced',true);return false
        }
        const move=input.jump||Math.hypot(input.forward,input.right)>.1
        if(rest&&!leaving){
          if(!life.seat){release('external');return false}
          if(!lie&&(life.seat.shift||!input.jump&&Math.abs(input.right)>.22&&Math.abs(input.forward)<Math.abs(input.right)*.72)&&shift(dt,input))return true
          if(!move)return false
          input.jump=false
          if(!stand()){p.elapsed+=dt;return true}
        }
        if(h?.signal.aborted||token&&a?.read().action?.token!==token||!leaving&&!life.seat&&move){
          if(life.seat){p.teleport(q.x,q.y,q.z,q.seat!+Math.PI);leaving=false;rest=true;t=duration;finish();return true}
          abort('interrupted');return false
        }
        p.elapsed+=dt;elapsed+=dt*1000
        if(leaving){
          input.jump=false
          if(!returnClear()){
            p.teleport(q.x,q.y,q.z,q.seat!+Math.PI)
            if(token)a?.cancel(token,'blocked')
            h?.report('miss');finish();leaving=false;t=duration;return true
          }
          if(place.borrowed&&elapsed<150+dt*1000&&elapsed+1e-6>=150)emit('unload')
          t=duration-elapsed
          if(t<450){
            t=250*smooth(t-100,350)
            const fraction=1-t/250
            p.x=q.x+(original.x-q.x)*fraction
            p.z=q.z+(original.z-q.z)*fraction
          }
          if(elapsed+1e-6>=(lie?1490:350)){
            if(commit(()=>{life.stand(p);if(!life.seat&&Math.abs(p.y-original.y)<.02)p.y=original.y;return !life.seat})){
              release('stood');emit('vacated');emit('commit');finish()
            }else{p.teleport(q.x,q.y,q.z,q.seat!+Math.PI);leaving=false;t=duration;finish()}
          }
          return true
        }
        t=elapsed-A
        const u=Math.min(1,elapsed/A),v=smooth(t,250)
        const x=original.x+(stance.x-original.x)*u,z=original.z+(stance.z-original.z)*u
        if(!loaded&&(people.selected.some(n=>!n.route&&Math.abs(n.y-q.y)<.76&&Math.hypot(n.x-q.x,n.z-q.z)<.494)||physics.blocked(x,original.y+.11,z)||!returnClear()||life.usable&&!life.usable(q))){
          if(place.borrowed){h?.report('miss');emit('miss')}
          abort('blocked');return true
        }
        if(!life.seat){
          const travel=Math.hypot(x-p.x,z-p.z)
          p.x=x+(q.x-x)*v;p.z=z+(q.z-z)*v;p.y=original.y+(q.y-original.y)*v
          p.heading=original.heading+delta*u
          p.speed=t<0&&dt>0?Math.min(1.28,travel/dt):0
          p.moving=p.speed/1.28
          if(t<0)p.phase+=2*Math.PI*travel/1.62
        }
        if(!loaded&&t+1e-6>=250&&(!arrive()||!lie&&!sit())){abort('miss');return true}
        if(t+1e-6>=duration){
          if(lie&&!sit()){abort('miss');return true}
          rest=true;finish()
        }
        return true
      }
      return {step,stand,abort,emit,draw:()=>{
        pose(body,t,lie,place.quilt)
        if(loaded&&t>=250&&(!lie||t<=450)&&!life.seat?.shift)fitSeat(body,q.y+.461)
      },get ticket(){return ticket}}
    }
    function evidence(){
      return {profile:'adult',minute:Math.floor(ctx.clock.current().minute),clear:true,reach:true,stance:p.grounded,level:true}
    }
    function claim(q:ActionPoint){
      if(!free(q)||life.usable&&!life.usable(q))return
      const place=places.get(q)??fallback(q)
      return reserve(api,binding(place).id,place.target,id,String(++serial),evidence())
    }
    function begin(q:ActionPoint,h?:Handle,target?:string){
      if(current||life.seat||life.usable&&!life.usable(q)||!p.grounded||!body.bones.Hips||Math.abs(p.y-q.y)>.79||Math.hypot(p.x-q.x,p.z-q.z)>(h?.view.touch?2.344:q.radius))return false
      if(!clear(physics,{x:p.x,y:p.y+1.18,z:p.z},{...q,y:q.y+1.18},chairBack(physics,q)))return false
      const place=places.get(q)??fallback(q),ticket=claim(q)
      if(!ticket)return false
      const token=a?.begin('sit',{owner:'life',target,hands:place.target==='lie'?2:0,movement:'cancel-on-move'})
      if(a&&!token){api.release(ticket,'busy');return false}
      current=session(q,place,ticket,token,h);current.emit('begin')
      return 'pending' as const
    }
    return {begin,step:(dt:number,input:Input)=>current?.step(dt,input),stand:(h?:Handle)=>current?.stand(h),
      draw:()=>current?.draw(),cancel:(cause='cancel')=>current?.abort(cause),read:()=>current?.ticket}
  }
  const player=actor('player',ctx.player,city.life,ctx.avatar,chases.get(ctx.camera)!)
  const work=operations(ctx,api,activity,arbitration)
  const family=families(work)
  ctx.onCleanup(family.dispose)
  const service={family,work,player,actor,places,binding,invalid,arbitration,api,
    furnish:(r:import('../../room.ts').Room,slots:readonly EquipmentSlot[]):Promise<()=>void>=>furnish(service,ctx.scene,r,slots,ctx.signal),
    register(q:ActionPoint,place:Place){
      if(places.has(q))throw Error('Duplicate furniture point')
      if(place.borrowed){
        const state=api.read(place.borrowed.id,'player')
        if(!('available' in state))throw Error('Missing borrowed support')
        available.set(place.borrowed.id,state.available)
      }
      places.set(q,place)
      return ()=>{if(places.get(q)===place)places.delete(q)}
    },
    request:(q:ActionPoint)=>player.begin(q),
    end:(cause:string)=>player.cancel(cause),
    read(q:ActionPoint){
      const b=places.get(q)?.borrowed??bindings.get(key(places.get(q)?.centre??q))
      if(b)return api.read(b.id,'player')
    },
    offers:free,
    decorate(o:Action,q?:ActionPoint){
      const placement=q&&places.get(q)
      if(o.verb==='stand'&&player.read()?.target==='lie')Object.assign(o,caption(original('Get up')))
      if(placement?.target!=='lie'||!o.space)return
      o.context.hands=2
      if(placement.kind==='sofa'){
        const centre=placement.centre,yaw=centre.seat!
        o.directOnly=true
        o.space.aim={x:centre.x-.78*Math.cos(yaw),y:centre.y+.57,z:centre.z+.78*Math.sin(yaw)}
        o.space.radius=.16
      }
    },
    tick(dt:number){work.tick(dt);time+=dt*1000},
    subscribe(l:(e:Event)=>void){listeners.add(l);return ()=>listeners.delete(l)},
    use(c:Offer,h:Handle,target:string){
      const q=c.point
      const tv=q&&televisions.get(q)
      if(tv)return work.player.begin(tv,'toggle',h,target)
      if(h.winner.verb==='stand')return player.stand(h)
      if(q?.seat!==undefined&&!q.aisle&&!q.slide&&!q.motion&&!q.run&&!c.perform&&rooms.active)return player.begin(q,h,target)
    }}
  ctx.onCleanup(()=>{if(city.life.furnitureFree===free)city.life.furnitureFree=undefined;player.cancel();off();for(const b of bindings.values())b.release();worlds.delete(city.life)})
  return service
}
export default {id:'furniture-interactions',scope:'world',version:1,accepts,requires:['resident-model','night-light-rendering','food-and-drink-items','inventory-and-ownership','furniture-asset-contract','player-activity-state','interaction-arbitration','character-animation'],
  setup(ctx){const service=setup(ctx);worlds.set(ctx.city.life,service)
    if(['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      const qa=fixture(ctx,service);labs.set(ctx.city.life,qa)
      ctx.onCleanup(()=>{qa.dispose();labs.delete(ctx.city.life)})
    }
    return {service,save:service.work.save}}
} satisfies Thing
