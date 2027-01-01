import type {Intent,PlayerActivity,Request} from '../player-activity-state/index.ts'
import type {Point,Space} from './geometry.ts'
export {LocalIndex} from './geometry.ts'
export type Slot='interact'|'primary'
export type View=Readonly<{
  serial:number,time:number,actor:string,item:string,revision:number,layer?:string,local?:Readonly<{minute:number,sky:string}>,feet:Point,lens:Point,ray:Point,
  matrix:readonly number[],yaw:number,fov:number,width:number,height:number,device:string,
  touch?:Readonly<{x:number,y:number}>,clear:(a:Point,b:Point,end?:Space['terminal'])=>boolean
}>
type Policy={duration:number,on:'crossing'|'release',tap?:boolean}
export type Offer={
  id:string,generation:number,verb:string,revision:string|number,slot:Slot,intent:Intent,context:Request,
  priority:number,label:string,text?:import('../localized-text-system/index.ts').Reference,kind:string,space?:Space,self?:string,item?:string,directOnly?:boolean,
  layer?:string,continuation?:boolean,eligible?:(view:View)=>boolean,policy?:Policy,metadata?:Readonly<Record<string,unknown>>
}
export type Winner=Readonly<Pick<Offer,'generation'|'verb'|'revision'|'label'|'text'|'kind'|'slot'|'priority'> & {
  key:string,owner:number,activity:number,point?:Point,binding:string,glyph:string,progress:number,timed?:true,
  error:number,distance:number,rank:number,target?:Winner
}>
type Outcome='contact'|'commit'|'miss'|'finish'|'cancel'|'refusal'
export type Handle=Readonly<{serial:number,view:View,winner:Winner,signal:AbortSignal,previous?:number,device:string,control:string,metadata?:Offer['metadata'],
  report:(event:Outcome,reason?:string)=>boolean}>
export type Provider={
  id:string,query:(view:View)=>Iterable<Offer>,begin:(handle:Handle,offer:Offer)=>boolean|'pending',
  hold?:(handle:Handle,elapsed:number,crossed:boolean)=>void,
  release?:(handle:Handle,elapsed:number,tap:boolean)=>void,
  cancel?:(handle:Handle,reason:string)=>void,dispose?:()=>void
}
type Entry={provider:Provider,generation:number}
type Picked={entry:Entry,offer:Offer,winner:Winner}
type Pair=Readonly<Partial<Record<Slot,Winner>>>
type Edge={slot:Slot,device:string,control:string,down:boolean,repeat?:boolean}
type Notice=Readonly<{event:string,time:number,key:string,serial:number,reason?:string,progress?:number,target?:string,slot?:Slot}>
type Press={token?:string,pick:Picked,handle:Handle,controller:AbortController,start:number,crossed:boolean,committed:boolean,missed:boolean,contact:boolean,released:boolean}
const slots:Slot[]=['interact','primary']
const freeze=Object.freeze
function immutableData(value:unknown):unknown{
  if(value&&typeof value==='object'&&!Object.isFrozen(value)){
    Object.freeze(value)
    for(const item of Object.values(value))immutableData(item)
  }
  return value
}
function same(a?:Winner,b?:Winner,revision=true):boolean{
  return !!a&&!!b&&a.key===b.key&&a.owner===b.owner&&a.generation===b.generation&&a.revision===b.revision&&
    (!revision||a.activity===b.activity)&&(!a.target&&!b.target||same(a.target,b.target,revision))
}
type Score=Pick<Winner,"rank"|"error"|"distance"|"priority"|"key">
export function better(a:Score,b:Score){
  return a.rank!==b.rank?a.rank>b.rank:a.priority!==b.priority?a.priority>b.priority:
    a.error!==b.error?a.error<b.error:a.distance!==b.distance?a.distance<b.distance:a.key<b.key
}
function valid(p:Point){return p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isFinite(p.z)}
export function project(v:View,o:Offer){
  const s=o.space
  if(!s)return o.self&&(!v.touch||o.slot==='primary')?{rank:0,error:0,distance:0}:undefined
  const {aim,base,reach,allowance,radius,contact=aim}=s
  if(!valid(aim)||!valid(base)||!valid(contact)||![reach,allowance,radius].every(n=>Number.isFinite(n)&&n>=0))return
  const dx=base.x-v.feet.x,dz=base.z-v.feet.z,distance=Math.hypot(dx,dz)
  if(distance>reach||Math.abs(base.y-v.feet.y)>allowance)return
  const {x,y,z}=aim,m=v.matrix,w=m[3]*x+m[7]*y+m[11]*z+m[15]
  if(!(w>0))return
  const clip=(i:number)=>(m[i]*x+m[i+4]*y+m[i+8]*z+m[i+12])/w
  const u=clip(0),t=clip(1)
  if(!(Math.max(Math.abs(u),Math.abs(t),Math.abs(clip(2)))<=1))return
  const error=Math.hypot((u-(v.touch?.x??0))*v.width/2,(t-(v.touch?.y??0))*v.height/2)
  const depth=Math.hypot(x-v.lens.x,y-v.lens.y,z-v.lens.z)
  const direct=error<=v.height*radius/(2*Math.max(1,depth*Math.tan(v.fov*Math.PI/360)))+(v.device==='finger'?14:3)
  if(!direct&&(o.directOnly||v.touch||o.slot==='primary'||error>v.height/4||dx*Math.sin(v.yaw)+dz*Math.cos(v.yaw)>0))return
  if(!v.clear(v.lens,aim,s.terminal))return
  let from={...v.feet,y:v.feet.y+1.374}
  for(const via of s.path??[]){
    if(!valid(via)||!v.clear(from,via))return
    from=via
  }
  if(!v.clear(from,contact,s.terminal))return
  return {distance,error,rank:direct?2:1}
}

export function createResolver(activity:PlayerActivity,refresh:(v:View)=>View=v=>v){
  let generation=0,serial=0,time=0,view:View|undefined,current:Pair=freeze({}),busy=false,starting=0,disposed=false
  const providers=new Map<string,Entry>(),pressed=new Map<Slot,string>(),active=new Map<number,Press>()
  const listeners=new Set<(n:Notice)=>void>(),queue:Notice[]=[]
  const taps=new Map<Slot,{winner:Winner,time:number}>()
  function emit(event:string,w?:Winner,id=0,reason?:string,progress?:number){
    if(listeners.size)queue.push(freeze({event,key:w?.key??'',time,serial:id,reason,progress,target:w?.target?.key,owner:w?.owner,generation:w?.generation,slot:w?.slot}))
  }
  function flush(){
    if(busy)return
    busy=true
    try{while(queue.length){const n=queue.shift()!;for(const fn of listeners)try{fn(n)}catch{ /* observers cannot interrupt dispatch */ }}}
    finally{busy=false}
  }
  function permission(o:Offer,key:string){
    const action=activity.read().action
    // Only the operation that began this press can continue under its reservation.
    if(action&&action.owner===o.context.owner&&action.target===(o.context.target??''))
      for(const p of active.values())if(p.pick.winner.key===key&&p.token===action.token)
        return activity.can(o.intent,{...o.context,token:p.token})
    return activity.can(o.intent,o.context)
  }
  function report(id:number,event:Outcome,reason?:string){
    const p=active.get(id)
    if(!p)return false
    const {winner}=p.pick
    if((event==='contact'||event==='commit'&&!busy)&&!permission(p.pick.offer,winner.key).allowed){
      report(id,'cancel','permission')
      return false
    }
    if(event==='commit'||event==='miss'){
      if(p.committed||p.missed)return false
      p.committed=event==='commit';p.missed=!p.committed
    }else if(event==='contact'){
      if(p.contact||p.committed||p.missed)return false
      p.contact=true
    }else{
      if(event==='refusal'&&(p.committed||p.missed))return false
      active.delete(id)
      p.controller.abort()
      if(event==='cancel')try{p.pick.entry.provider.cancel?.(p.handle,reason??event)}catch{emit('failure',winner,id,'cancel')}
    }
    emit(event,winner,id,reason);flush()
    return true
  }
  function remove(entry:Entry){
    const {provider}=entry
    if(providers.get(provider.id)!==entry)return
    providers.delete(provider.id)
    for(const p of active.values())if(p.pick.entry===entry||p.pick.winner.target?.owner===entry.generation)report(p.handle.serial,'cancel','unload')
    try{provider.dispose?.()}catch{emit('failure',undefined,0,provider.id)}
    flush()
  }
  function register(provider:Provider){
    if(disposed||!provider.id.trim()||providers.has(provider.id))throw Error('Invalid or duplicate provider '+provider.id)
    const entry={provider,generation:++generation}
    providers.set(provider.id,entry)
    return ()=>remove(entry)
  }
  function sample(v:View,trace=false){
    const best:Partial<Record<Slot|'target',Picked>>={}
    if(!(v.width>0&&v.height>0)||disposed)return best
    for(const entry of providers.values()){
      const {provider}=entry
      try{
        const local=new Map<string,Offer|null>(),seen=new Set<Offer>()
        for(const o of provider.query(v)){
          if(seen.has(o))continue
          seen.add(o)
          const key=[provider.id,o.id,o.verb].map(encodeURIComponent).join('/')
          local.set(key,local.has(key)?null:o)
        }
        const admitted:Picked[]=[]
        for(const [key,o] of local){
          const reject=(reason:string)=>{if(trace)emit('reject',undefined,0,key+' '+reason)}
          if(!o){reject('duplicate');continue}
          const h=o.policy
          if(!o.id||!o.verb||typeof o.label!=='string'||!o.label.trim()||o.layer!==undefined&&o.layer!==v.layer||typeof o.revision==='number'&&!Number.isFinite(o.revision)||!slots.includes(o.slot)||!Number.isInteger(o.priority)||o.priority<0||o.priority>255||
            !Number.isSafeInteger(o.generation)||h&&(!(h.duration>0)||!Number.isFinite(h.duration)||!['release','crossing'].includes(h.on))||
            o.slot==='primary'&&o.item!==v.item){reject('invalid');continue}
          const decision=permission(o,key)
          if(!decision.allowed||o.eligible&&!o.eligible(v)){reject(decision.reason??'guard');continue}
          const hit=project(v,o)
          if(!hit){reject('geometry');continue}
          const {generation,verb,revision,label,kind,slot,priority}=o
          const winner=freeze({...hit,rank:o.continuation?3:hit.rank,key,owner:entry.generation,generation,verb,revision,label,text:o.text,kind,slot,priority,
            activity:decision.revision,point:o.space&&freeze({...o.space.aim}),binding:slot==='primary'?'Mouse0':'KeyE',glyph:slot==='primary'?'primary':'E',progress:0,...h?{timed:true as const}:{}})
          admitted.push({entry,offer:o,winner})
        }
        for(const pick of admitted){
          const slot=pick.offer.slot==='primary'&&pick.offer.space?'target':pick.offer.slot
          if(!best[slot]||better(pick.winner,best[slot].winner))best[slot]=pick
        }
      }catch{emit('failure',undefined,0,provider.id);remove(entry)}
    }
    if(best.primary&&best.target)best.primary.winner=freeze({...best.primary.winner,target:best.target.winner})
    return best
  }
  function resolve(v:View):Pair{
    const b=sample(v)
    return freeze({interact:b.interact?.winner,primary:b.primary?.winner})
  }
  function present(v:View){
    view=v
    const b=sample(v,true),next:Partial<Record<Slot,Winner>>={}
    for(const slot of slots){
      let w=b[slot]?.winner
      for(const p of active.values())if(p.pick.offer.slot===slot&&p.pick.offer.policy&&!p.committed&&!p.missed)
        w=freeze({...p.pick.winner,progress:Math.min(1,Math.max(0,time-p.start)/p.pick.offer.policy.duration)})
      next[slot]=w
      if((w||current[slot])&&(!same(w,current[slot])||w?.label!==current[slot]?.label))emit('selection',w,0,slot)
    }
    current=freeze(next);flush()
    return current
  }
  function invoke(p:Press,fn:()=>void){
    try{fn()}catch{emit('failure',p.pick.winner,p.handle.serial,'handler');report(p.handle.serial,'cancel','failure')}
  }
  function tick(p:Press,up:boolean){
    const {pick,handle}=p,{provider}=pick.entry,h=pick.offer.policy
    if(p.released||!h||!view)return
    const elapsed=Math.max(0,time-p.start)
    if(!p.committed&&!p.missed){
      if(!same(pick.winner,sample(refresh(view))[pick.offer.slot]?.winner,false)){report(handle.serial,'cancel','ineligible');return}
      const crossing=!p.crossed&&time+Number.EPSILON*Math.abs(time)>=p.start+h.duration
      p.crossed||=crossing
      emit('progress',pick.winner,handle.serial,undefined,Math.min(1,elapsed/h.duration))
      invoke(p,()=>provider.hold?.(handle,elapsed,crossing&&h.on==='crossing'))
    }
    if(up&&active.has(handle.serial)){
      p.released=true
      invoke(p,()=>provider.release?.(handle,elapsed,!p.crossed))
      if(!p.crossed&&h.tap&&p.committed)taps.set(pick.offer.slot,{winner:pick.winner,time})
      if(!p.crossed&&!h.tap&&!p.committed)report(handle.serial,'cancel','short')
      else if(p.committed||p.missed)report(handle.serial,'finish')
    }
  }
  function input(e:Edge,at?:View,expected?:Pair){
    if(busy||!view||disposed||e.repeat)return
    busy=true
    try{
      const {slot}=e,control=e.device+'/'+e.control
      if(!e.down){
        if(pressed.get(slot)!==control)return
        pressed.delete(slot)
        for(const p of active.values())if(p.pick.offer.slot===slot)tick(p,true)
        return
      }
      if(pressed.has(slot))return
      pressed.set(slot,control)
      const live=refresh(at??view)
      const id=++serial,pick=sample(live)[slot],shown=(expected??current)[slot]
      const matches=slot==='primary'?view.item===live.item&&same(shown&&{...shown,target:undefined},pick&&{...pick.winner,target:undefined}):same(shown,pick?.winner)
      // A press still under way holds its slot, except against an offer to cancel what that press began.
      const ends=pick?.offer.intent==='cancel'?pick.offer.context.token:undefined
      if(!pick||!matches||[...active.values()].some(p=>p.pick.offer.slot===slot&&!p.committed&&!p.missed&&(!ends||p.token!==ends))){
        emit('refusal',shown,id,'stale or unavailable');return
      }
      const controller=new AbortController(),last=taps.get(slot)
      let metadata:Offer['metadata']
      try{metadata=pick.offer.metadata&&immutableData(structuredClone(pick.offer.metadata)) as Offer['metadata']}
      catch{emit('failure',pick.winner,id,'metadata');return}
      const handle:Handle=freeze({serial:id,view:live,metadata,device:e.device,control:e.control,winner:pick.winner,signal:controller.signal,
        previous:last&&same(last.winner,pick.winner,false)?last.time:undefined,report:(event,reason)=>report(id,event,reason)})
      const p:Press={pick,controller,handle,start:time,crossed:false,committed:false,missed:false,contact:false,released:false}
      active.set(id,p)
      const pos=queue.length
      starting=id
      invoke(p,()=>{
        const result=pick.entry.provider.begin(handle,pick.offer)
        if(!result){report(id,'refusal');return}
        if(listeners.size)queue.splice(pos,0,freeze({event:'begin',key:pick.winner.key,time,serial:id}))
        if(result===true&&!pick.offer.policy){report(id,'commit');report(id,'finish')}
      })
    }finally{busy=false;starting=0;flush()}
  }
  // End one lost press. A stale token does nothing and every other slot keeps its own.
  // An action that is clearing the controls from inside its own start still completes.
  function cancelControl(slot:Slot,device:string,control:string,reason:string){
    if(pressed.get(slot)!==device+'/'+control)return false
    pressed.delete(slot)
    for(const [id,p] of [...active]){
      const {handle,pick}=p
      if(id===starting||pick.offer.slot!==slot||handle.device!==device||handle.control!==control)continue
      if(!p.committed&&!p.missed)report(id,'cancel',reason)
      // Without a release to come, a committed hold ends here and keeps its effect.
      else if(pick.offer.policy){p.released=true;report(id,'finish')}
    }
    return true
  }
  function cancel(reason:string){
    pressed.clear();taps.clear()
    for(const id of active.keys())report(id,'cancel',reason)
    current=freeze({});view=undefined;flush()
  }
  const unsubscribe=activity.subscribe(({current:s,cause})=>{
    if(busy&&cause==='begin'&&s.action)for(const p of active.values()){
      const c=p.pick.offer.context
      if(!p.token&&s.action.owner===c.owner&&s.action.target===(c.target??''))p.token=s.action.token
    }
    if(s.focus||s.status.down||s.restraint!=='free'||s.action?.kind==='travel')cancel('activity')
    else if(!busy)for(const p of active.values())if(!p.committed&&(p.token&&s.action?.token!==p.token||!permission(p.pick.offer,p.pick.winner.key).allowed))report(p.handle.serial,'cancel','permission')
  })
  function tap(x:number,y:number,device:string,control:string){
    if(!view||busy||disposed)return
    const point=()=>freeze({...refresh(view!),touch:freeze({x,y}),device})
    const initial=resolve(point()),item=view.item
    return (u:number,t:number)=>{
      if(!view||busy||disposed)return
      x=u;y=t
      const at=point(),now=resolve(at)
      if(initial.interact||now.interact){
        if(!same(initial.interact,now.interact))return
        input({slot:'interact',device,control,down:true},at,initial)
        input({slot:'interact',device,control,down:false})
      }else if(item===at.item){
        input({slot:'primary',device,control,down:true},at)
        input({slot:'primary',device,control,down:false})
      }
    }
  }
  return {tap,register,resolve,cancelControl,get registered(){return providers.size},current:()=>current,input,cancel,present,
    advance(now:number){
      time=now
      if(busy)return
      busy=true
      try{for(const p of active.values())tick(p,false)}finally{busy=false;flush()}
    },
    subscribe(fn:(n:Notice)=>void){listeners.add(fn);return ()=>listeners.delete(fn)},
    dispose(){
      if(disposed)return
      disposed=true;unsubscribe();cancel('teardown')
      for(const entry of [...providers.values()].reverse())remove(entry)
      listeners.clear()
    }}
}
export type InteractionArbitration=ReturnType<typeof createResolver>
