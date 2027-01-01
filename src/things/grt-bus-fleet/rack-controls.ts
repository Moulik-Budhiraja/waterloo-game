import {Vector3} from 'three'
import {local} from '../../geo.ts'
import {route13 as t} from '../../terminal-plan.ts'
import type {Context} from '../feature-modules/index.ts'
import {action,space} from '../interaction-arbitration/live.ts'
import type {Handle} from '../interaction-arbitration/index.ts'
import {clear} from '../interaction-arbitration/geometry.ts'
import {fixed} from '../localized-text-system/screen.ts'
import {occupied} from '../door-handling/hand.ts'
import type {Coach} from './coach.ts'
import type {Cycle,RackCommand} from './rack.ts'

// Bicycle owners keep control during reach and roll-back. The provider
// suppresses its ground body only on a successful synchronous transfer.
export type BikeHand={read:()=>Cycle|undefined,clear:()=>boolean,transfer:(bike:Cycle,aboard:boolean)=>void}
export function bindRack(ctx:Context,get:()=>Coach|undefined){
  const p=ctx.player,resolver=ctx.controls.arbitration?.service,actor='player'
  let hand:BikeHand|undefined
  let active:{c:Coach,h:Handle,q:RackCommand,bike?:Cycle,provider?:BikeHand}|undefined
  const position=()=>local(0,0,-t.angle,p.x-t.x,p.z-t.z)
  const signalDistance=(u:number,v:number)=>Math.hypot(u-5.278,v-1.295)
  function point(c:Coach,id:string){
    const i=Number(id),signal=id==='signal',handle=id==='handle'
    const u=signal?5.278:c.rack.pin+(handle?.44*Math.sin(c.rack.read().angle*Math.PI/2):i?.59:.2)
    const [x,z]=local(t.x,t.z,t.angle,u,signal?.86:1.025)
    const h=signal?1.62:handle?.615+.44*Math.cos(c.rack.read().angle*Math.PI/2):.68
    return new Vector3(x,t.y+h-c.equipment.read().knee*(.051+.051*(u+1.551)/6.829),z)
  }
  function reachable(c:Coach,id:string){
    if(c!==get()||!p.grounded||ctx.city.life.motion||ctx.city.life.product)return false
    const [u,v]=position(),to=point(c,id)
    if(id==='signal')return c.equipment.passage()&&signalDistance(u,v)<=2.5&&
      clear(ctx.physics,new Vector3(p.x,p.y+1.5,p.z),to)
    return v>1.08&&(['L','R'] as const).some(side=>{
      if(occupied(ctx,side))return false
      const from=ctx.avatar.bones['Arm'+side].getWorldPosition(new Vector3())
      return from.distanceTo(to)<=1.1&&clear(ctx.physics,from,to)
    })
  }
  if(resolver)ctx.onCleanup(resolver.register({
    id:'grt-rack',
    query(v){
      const c=get()
      if(!c||active||v.item!=='fists'||Math.hypot(t.x-p.x,t.z-p.z)>10)return []
      const r=c.rack.read(),held=hand?.read()
      if(r.broken||r.motion)return []
      // Leave the on-board validator and pole alone until an alighting
      // rider actually has a bicycle to retrieve.
      if(!r.hold&&!held&&!r.slots.some(l=>l?.actor===actor)&&
        (ctx.city.life.commute?.aboard||v.touch||Math.abs(position()[0]-5.278)>.48))return []
      // At curb height the lowered handle and inner channel can project
      // into the same aim cone. Finish the current visit before reloading.
      const returned=r.events.at(-1)?.name==='returned'
      const ids=!r.hold?['signal']:r.hold!==actor?[]:[
        ...(!r.slots.some(Boolean)?['handle']:[]),
        ...(r.down?r.slots.flatMap((l,i)=>l?l.actor===actor&&!held?[String(i)]:[]:
          held&&!returned&&i===r.slots.findIndex(x=>!x)?[String(i)]:[]):[])]
      return ids.flatMap(id=>{
        const aim=point(c,id)
        const dir=aim.clone().sub(new Vector3(v.lens.x,v.lens.y,v.lens.z)).normalize()
        if(!v.touch&&dir.dot(new Vector3(v.ray.x,v.ray.y,v.ray.z))<Math.cos(.2)||!reachable(c,id))return []
        const label=fixed(id==='signal'?'interaction.prompt.rack-signal':id==='handle'?
          r.down?'interaction.prompt.rack-fold':'interaction.prompt.rack-lower':
          held?'interaction.prompt.rack-lift':'interaction.prompt.rack-release')
        return [action(id,'rack',label,242,()=>false,{intent:'use',context:{owner:'life'},
          space:space({...aim,y:p.y},id==='signal'?2.5:1.35,.3,0,.09,aim)})]
      })
    },
    begin(h,o){
      const c=get(),id=o.id
      if(!c||active||!reachable(c,id))return false
      if(id==='signal')return c.rack.operate({actor,action:'signal'})
      const provider=hand,bike=provider?.read()
      const q:RackCommand=id==='handle'?{actor,action:'handle'}:{actor,slot:Number(id),action:bike?'load':'unload',bike}
      const returning=c.rack.read().slots[Number(id)]?.bike
      if(!c.rack.operate(q,()=>!h.signal.aborted&&reachable(c,id)&&(id==='handle'||
        provider===hand&&!!provider?.clear()&&provider.read()?.id===bike?.id)))return false
      active={c,h,q,bike:bike??returning,provider}
      return 'pending'
    },
    cancel(h){
      if(active?.h===h){active.c.rack.operate({actor,action:'cancel'});active=undefined}
    }
  }))
  let visited=false,aboard=!!ctx.city.life.commute?.aboard
  return {
    bind(provider:BikeHand){
      if(hand)throw Error('Bicycle hand already bound')
      hand=provider
      return ()=>{if(hand===provider)hand=undefined}
    },
    tick(c:Coach,dt:number){
      c.rack.tick(dt)
      const r=c.rack.read()
      if(active&&!r.motion){
        const {h,q,bike,provider}=active
        active=undefined
        const last=r.events.at(-1)
        if(last&&['up','down','secured','returned'].includes(last.name)){
          if(bike&&q.action!=='handle')provider?.transfer(bike,q.action==='load')
          h.report('contact');h.report('commit')
        }else h.report('miss')
        h.report('finish')
      }
      const [u,v]=position(),wasAboard=aboard
      aboard=!!ctx.city.life.commute?.aboard
      if(r.hold!==actor){visited=false;return}
      // Boarding or walking back beyond signal reach abandons an unused
      // curb request. Keep the forward approach and onboard retrieval clear.
      const distance=signalDistance(u,v)
      const walkedBack=!aboard&&u<5.278&&distance>2.5
      if((!wasAboard&&aboard||walkedBack)&&!r.motion&&!r.down&&!r.slots.some(Boolean)){
        visited=false
        c.rack.operate({actor,action:'clear'})
        return
      }
      if(u>6&&Math.abs(v)<2)visited=true
      if(!r.motion&&(visited&&(u<5.95||v>2.1)||distance>4)){
        if(r.down&&!r.slots.some(Boolean))c.rack.operate({actor,action:'handle'})
        else c.rack.operate({actor,action:'clear'})
      }
    }
  }
}

// Own only the added nose barrier. The terminal controller rebuilds its
// other walls independently as the coach moves between service samples.
export function rackBarrier(ctx:Context){
  const bounds=ctx.physics.coach
  let last='',wall:ReturnType<typeof bounds.line>|undefined
  function remove(){
    if(wall)for(const [key,cell] of bounds.grid.cells){
      const i=cell.indexOf(wall)
      if(i>=0)cell.splice(i,1)
      if(!cell.length)bounds.grid.cells.delete(key)
    }
    wall=undefined
  }
  ctx.onCleanup(remove)
  return (c?:Coach)=>{
    const r=c?.rack.read()
    const key=c&&r&&!r.broken&&r.angle>0?[t.x,t.y,t.z,r.front,r.kg].join('/'):''
    if(last===key)return
    last=key
    remove()
    if(!key||!c||!r)return
    const width=r.front-c.rack.pin,u=c.rack.pin+width/2
    const v=Math.max(0,1.025-width/2)
    wall=bounds.line(local(t.x,t.z,t.angle,u,-v),local(t.x,t.z,t.angle,u,v),width/2,
      t.y+.40,t.y+(r.kg?1.66:r.tip.h+.05),false)
  }
}
