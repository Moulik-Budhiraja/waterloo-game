import type {Context} from '../feature-modules/index.ts'
import type {Handle,InteractionArbitration,Offer,View} from '../interaction-arbitration/index.ts'
import type {PlayerActivity} from '../player-activity-state/index.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import type {Point} from '../audio-system/index.ts'
import {sounds} from './sound.ts'
import {catalogue,owner} from './index.ts'
import {work,initial,type Ports,type State,type Event,type Edge,type Work} from './work.ts'

type Saved={id:string,model:string,state:State}[]
type Station=Omit<Ports,'publish'|'checkpoint'|'commit'>&{
  id:string,model:string,point:()=>Point,offers:(v:View,clock:Work)=>Offer[],
  project:(clock:Work)=>void
}
type Notice=Event&{unit:string,actor:string}
type Binding={station:Station,clock:Work,audio:ReturnType<typeof sounds>,actor?:string,token?:string,handle?:Handle}
export function accepts(input:unknown):input is Saved{
  if(!Array.isArray(input))return false
  const ids=new Set<string>()
  for(const row of input){
    if(!row||typeof row.id!=='string'||!row.id||ids.has(row.id)||!catalogue.includes(row.model))return false
    ids.add(row.id)
    const s=row.state as State
    if(!s||![s.x,s.z,s.distance,s.yaw,s.joint].every(Number.isFinite)||s.joint<0||s.joint>1||
      ![0,1].includes(s.goal)||!Number.isSafeInteger(s.serial)||s.serial<0||!Number.isInteger(s.wet)||s.wet<0||s.wet>10||
      !Array.isArray(s.results)||s.results.some(t=>typeof t!=='string')||!s.cells||Array.isArray(s.cells)||typeof s.cells!=='object')return false
    for(const c of Object.values(s.cells))if(!c||![c.x,c.z,c.direction,c.old,c.height,c.time].every(Number.isFinite))return false
  }
  return true
}
export function equipment(ctx:Context,inventory:Inventory){
  const arbitration=ctx.get<InteractionArbitration>('interaction-arbitration')
  const activity=ctx.get<PlayerActivity>('player-activity-state')
  ctx.onCleanup(activity.register(owner,{interact:0,use:0,pickup:0,drop:0,control:0,exit:0}))
  const journal=new Map((accepts(ctx.saved)?structuredClone(ctx.saved):[]).map(row=>[row.id,row]))
  const active=new Map<string,Binding>(),listeners=new Set<(notice:Notice)=>void>()
  let notifying=false,elapsed=0
  function dispatch(b:Binding,event:Event){
    const {type,reason}=event,{token,handle}=b
    if(type==='start'){b.audio.play('start');b.audio.play('run')}
    if(type==='stop')b.audio.play('stop')
    if(type==='contact'){
      if(!b.clock.inspect().power)b.audio.play('strike')
      handle?.report('contact')
      if(token)activity.commit(token)
      handle?.report('commit')
    }
    if(type==='miss')handle?.report('miss')
    if(type==='recover'&&token)activity.recover(token)
    if(type==='finish'||type==='cancel'){
      b.token=undefined;b.handle=undefined
      handle?.report(type,reason)
      if(token){
        if(type==='finish')activity.finish(token)
        else activity.cancel(token,reason??'interrupted')
      }
    }
    const notice=Object.freeze({...event,unit:b.station.id,actor:b.actor??'player'})
    notifying=true
    try{for(const fn of listeners)try{fn(notice)}catch{/* observer */}}finally{notifying=false}
    if(!b.clock.inspect().controlled&&(type==='finish'||type==='cancel'))b.actor=undefined
  }
  function bind(station:Station){
    const {id,model}=station
    if(notifying||active.has(id)||!inventory.get(id)||!catalogue.includes(model))throw Error('Unavailable equipment')
    const row=journal.get(id)??{id,model,state:initial()}
    if(row.model!==model)throw Error('Conflicting equipment definition')
    const clock=work(model,row.state,{...station,checkpoint:()=>ctx.checkpoint(),
      commit:q=>inventory.commit(q).status==='committed',publish:e=>dispatch(binding,e)})
    const binding:Binding={station,clock,audio:sounds(ctx.sound.service,id,model,station.point)}
    active.set(id,binding);journal.set(id,row)
    return ()=>{if(active.get(id)===binding)release(id)}
  }
  function release(id:string){
    const b=active.get(id)
    if(!b||notifying)return
    b.clock.cancel('unload');b.audio.release();active.delete(id);ctx.checkpoint()
  }
  function begin(id:string,actor:string,key:Edge,handle?:Handle,offer?:Offer){
    const b=active.get(id)
    if(!b||notifying||b.actor&&b.actor!==actor||b.clock.inspect().action)return false
    const token=actor==='player'?activity.begin(offer?.intent??'use',offer?.context??{owner,target:id}):undefined
    if(actor==='player'&&!token)return false
    b.actor=actor;b.token=token;b.handle=handle
    const ms=b.clock.inspect().now
    if(!b.clock.input(ms,key,true,Math.round((handle?.winner.distance??0)*1000))){
      b.clock.input(ms,key,false)
      if(token)activity.cancel(token,'refused')
      b.handle=undefined;b.token=undefined
      if(!b.clock.inspect().controlled)b.actor=undefined
      return false
    }
    if(key!=='primary'||b.clock.inspect().action!=='stream')b.clock.input(ms,key,false)
    return true
  }
  function end(id:string,reason?:string){
    const b=active.get(id)
    if(!b||notifying)return
    if(reason)b.clock.cancel(reason)
    else b.clock.input(b.clock.inspect().now,'primary',false)
  }
  ctx.onCleanup(arbitration.register({id:owner,
    *query(view){
      for(const [id,b] of active){
        if(b.actor&&b.actor!==view.actor)continue
        for(const offer of b.station.offers(view,b.clock)){
          const continuation=b.actor===view.actor||inventory.selection(view.actor)===id
          yield {...offer,id,context:{...offer.context,owner,target:id},continuation,priority:continuation?240:160,
            ...(offer.slot==='primary'?{policy:{duration:.15,on:'crossing' as const,tap:true},item:view.item}:{})}
        }
      }
    },
    begin:(h,o)=>begin(o.id,h.view.actor,o.slot==='primary'?'primary':'E',h,o)?'pending':false,
    release(h){for(const [id,b] of active)if(b.handle===h)end(id)},
    cancel(h,reason){for(const [id,b] of active)if(b.handle===h)end(id,reason)},
    dispose(){for(const id of active.keys())release(id)}
  }))
  ctx.onCleanup(inventory.bindUse(owner,id=>{if(begin(id,'player','primary'))end(id)}))
  if(typeof window!=='undefined')window.addEventListener('keydown',e=>{
    if(e.code!=='KeyT'||e.defaultPrevented||e.repeat||activity.read().focus)return
    const id=inventory.selection('player')
    if(active.has(id)&&begin(id,'player','T'))e.preventDefault()
  },{signal:ctx.signal})
  function sample(id:string,forward:number,turn:number){
    if(!notifying&&Number.isFinite(forward)&&Number.isFinite(turn))active.get(id)?.clock.stick(forward,turn)
  }
  function update(dt:number){
    if(!active.size)return
    const before=Math.floor(elapsed);elapsed+=dt*1000
    for(const [id,b] of active){
      const {clock}=b
      if(b.actor==='player'&&clock.inspect().controlled){
        const {keys,stickX,stickY}=ctx.controls
        sample(id,stickY||+keys.has('KeyW')- +keys.has('KeyS'),stickX||+keys.has('KeyD')- +keys.has('KeyA'))
      }
      if(b.token&&activity.read().action?.token!==b.token)end(id,'interrupted')
      clock.advanceTo(clock.inspect().now+Math.floor(elapsed)-before)
      b.station.project(clock);b.audio.update()
    }
  }
  return {service:{bind,begin,sample,end,release,
    read(id:string,observer:string){
      const b=active.get(id),item=inventory.view(observer,id)
      return b&&item?{item,model:b.station.model,actor:b.actor,...b.clock.inspect()}:undefined
    },
    compatible(id:string,actor:string){const b=active.get(id);return !!b&&(!b.actor||b.actor===actor)&&!b.station.valid()},
    on(fn:(notice:Notice)=>void){listeners.add(fn);return ()=>listeners.delete(fn)}},
    update,save:()=>structuredClone([...journal.values()].sort((a,b)=>a.id.localeCompare(b.id)))}
}
