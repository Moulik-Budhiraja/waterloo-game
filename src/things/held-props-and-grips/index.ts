import {Matrix4 as M,Quaternion as Q,Vector3 as V} from 'three'
import {freeze,type Inventory,type Place,type Request,type View} from '../inventory-and-ownership/index.ts'
import {readPose,readSocket,sampleBody,subscribeBody,type Body,type Side} from '../character-animation/rig.ts'
import {withinFit,type Target} from '../character-animation/hands.ts'
import {masks,owns,playLayer,setTargets,stopLayer,type Layer} from '../character-animation/layers.ts'
import {profileKey,Registry,type Load} from './registry.ts'
import {bounds,defaults,frame,patchFrame,point,reachable,rigid,rotation,separation,transport,type Profile} from './profiles.ts'

export type {Profile,Patch,Solid} from './profiles.ts'
export type Reason='missing'|'stale'|'busy'|'denied'|'blocked'|'unreachable'|'capacity'|'interrupted'|'unavailable'
export type Hit={part:string,fraction:number}
export type Sweep=(from:V,to:V,radius:number,part:string,level:string)=>Hit|undefined
export type Sample={time:number,partRevision:number,pose?:M,parent?:M,weight?:number,stance?:string}
export type GripRequest={
  token:string,actor:string,body:Body,generation:number,owner:string,unit:string,revision:number,
  partRevision:number,profileRevision:number,variant?:string,side?:Side,stance:string,time:number,
  level:string,support?:string,mode:'held'|'reach',marker?:number,pose?:M,sweep?:Sweep,
  allowed?:()=>boolean,lens?:()=>V,transaction?:(side:Side)=>Request,
  effect?:(publish:()=>boolean)=>boolean,project?:(world:M)=>void,detach?:(cause:string)=>void
}
export type Event={
  type:'reserved'|'fit'|'attach'|'interrupted'|'release'|'finished'|'failed'|'ready',
  unit:string,actor:string,token:string,sequence:number,time:number,cause:string,marker:string,
  generation:number,sides:Side[],revision?:number,pose?:number[]
}
type Filter=Partial<Pick<Event,'type'|'unit'|'actor'|'token'>>
type Failure={ok:false,id:string,reason:Reason,provider:string}
const no=(id:string,reason:Reason,provider:string=reason):Failure=>freeze({ok:false,id,reason,provider})
const yes=(id:string)=>freeze({ok:true as const,id})
function refusal(id:string,reason:string){
  const why:Reason=['grip','size','capacity','carried'].includes(reason)?'capacity':reason==='occupied'?'busy':
    ['gap','stale','conflict','duplicate'].includes(reason)?'stale':reason==='absent'?'missing':'denied'
  return no(id,why,reason)
}
export function hand(v:View|undefined,actor:string){
  if(!v||!v.grip||!('actor' in v.place)||v.place.actor!==actor)return
  return v.place.slot==='left'?'L':v.place.slot==='right'?'R':undefined
}
const slot=(s:Side)=>s==='R'?'right':'left'
type Plan={ok:true,r:GripRequest,bodyId:string,side:Side,profile:Profile,key:string,binding:number,local:M,
  world:M,offset:number,transaction?:Request}
type Grip=Plan&{layer:Layer,detach:()=>void,phase:'reserved'|'reaching'|'fitted'|'attached',
  sample:Sample,weight:number,measured?:number,pose?:M,velocity:V,spin:V,position:number,angle:number,
  gap:number,revision:number,writing?:boolean,hit?:Hit,sequence?:number}
type Saved={actor:string,unit:string,revision:number,profileRevision:number,variant:string,side:Side,
  level:string,support:string,pose:number[],sequence:number}
export function accepts(data:unknown):data is {active:Saved[]}{
  if(!data||typeof data!=='object'||!('active' in data)||!Array.isArray(data.active))return false
  const seen=new Set<string>()
  return data.active.every((a:Saved)=>{
    if(!a||seen.has(a.unit))return false
    seen.add(a.unit)
    return [a.actor,a.unit,a.variant,a.level].every(s=>typeof s==='string'&&!!s)&&typeof a.support==='string'&&
      (a.side==='L'||a.side==='R')&&[a.revision,a.profileRevision,a.sequence].every(n=>Number.isSafeInteger(n)&&n>=0)&&
      a.profileRevision>0&&Array.isArray(a.pose)&&a.pose.length===16&&rigid(new M().fromArray(a.pose))
  })
}
const safely=(fn:()=>void)=>{try{fn()}catch(error){console.warn('Grip observer',error)}}
const entry=(g:Grip)=>({actor:g.r.actor,unit:g.r.unit,token:g.r.token,support:g.r.support,phase:g.phase,
  side:g.side,revision:g.revision,generation:g.r.generation,binding:g.binding})

export class Grips {
  readonly version=1
  private byToken=new Map<string,Grip>()
  private registry:Registry
  private listeners=new Set<{filter:Filter,fn:(e:Event)=>void}>()
  private sequence=0
  private off:()=>void
  private closed=false
  private saved=new Map<string,Saved>()
  private inventory:Inventory
  private checkpoint:()=>void
  constructor(inventory:Inventory,checkpoint=()=>{},saved?:unknown){
    this.inventory=inventory
    this.checkpoint=checkpoint
    if(accepts(saved))for(const a of saved.active){
      const v=inventory.get(a.unit)
      if(v?.revision===a.revision&&hand(v,a.actor)===a.side)this.saved.set(a.unit,a)
    }
    this.registry=new Registry((type,key,generation,time)=>{
      if(type==='removed'){
        for(const g of [...this.byToken.values()])if(g.binding===generation)this.end(g,'unavailable')
      }else this.emit({type,unit:key,generation,actor:'',token:'',time,sides:[],cause:type==='failed'?'unavailable':'',marker:''})
    })
    this.register('carried',1,defaults)
    this.off=inventory.subscribe({},event=>{
      for(const id of event.ids)this.saved.delete(id)
      for(const g of [...this.byToken.values()])if(!g.writing&&event.ids.includes(g.r.unit))this.end(g,'stale')
    })
  }
  register(source:string,revision:number,profiles:Profile[],load?:Load){
    return this.registry.register(source,revision,profiles,load)
  }
  ready(unit:string,revision:number,variant='default'){
    const v=this.inventory.get(unit)
    if(!v)return Promise.reject(Error('missing '+unit))
    return this.registry.ready(profileKey(v.def.kind,variant),revision)
  }
  subscribe(filter:Filter,fn:(e:Event)=>void){
    const sub={filter:{...filter},fn}
    if(!this.closed)this.listeners.add(sub)
    return ()=>this.listeners.delete(sub)
  }
  private emit(input:Omit<Event,'sequence'>){
    const event=freeze({...input,sequence:++this.sequence})
    for(const sub of [...this.listeners])if(this.listeners.has(sub)&&
      Object.entries(sub.filter).every(([k,v])=>event[k as keyof Filter]===v))safely(()=>sub.fn(event))
  }
  private event(g:Grip,type:Event['type'],cause='',marker=''){
    const {unit,actor,token,generation}=g.r
    this.emit({type,unit,actor,token,generation,cause,marker,time:g.measured??g.sample.time,
      sides:[g.side],revision:g.revision,pose:g.pose?.toArray()})
  }
  private find(unit:string){return [...this.byToken.values()].find(g=>g.r.unit===unit)}
  inspect(actor:string){
    const all=[...this.byToken.values()].filter(g=>g.r.actor===actor)
    const occupant=(side:Side)=>{const g=all.find(g=>g.side===side);return g?entry(g):null}
    return freeze({L:occupant('L'),R:occupant('R'),pending:all.filter(g=>g.phase!=='attached').map(g=>g.side)})
  }
  bounds(actor:string){
    return freeze([...this.byToken.values()].filter(g=>g.r.actor===actor).map(g=>{
      const box=bounds(g.profile,g.pose??g.world)
      return {unit:g.r.unit,min:box.min.toArray(),max:box.max.toArray()}
    }))
  }
  read(unit:string){
    const g=this.find(unit)
    if(!g)return
    return freeze({...entry(g),pose:(g.pose??g.world).toArray(),time:g.measured,velocity:g.velocity.toArray(),spin:g.spin.toArray(),
      patch:g.profile.patches[g.side],position:g.position,angle:g.angle,gap:g.gap,available:g.phase==='attached',
      rawSelection:this.inventory.selection(g.r.actor),sequence:g.sequence})
  }
  private prepare(input:GripRequest):Plan|Failure{
    const r={...input,pose:input.pose?.clone()}
    const {actor,body:h,token,unit,revision,mode}=r
    if(this.closed)return no(unit,'unavailable')
    const v=this.inventory.get(unit)
    if(!v||!h||!actor||!token||!r.level||!r.owner||!r.stance||!r.sweep||!Number.isFinite(r.time)||
      !Number.isSafeInteger(r.partRevision)||r.partRevision<0||!h.history.length||
      mode==='reach'&&(!r.pose||!r.lens||!r.transaction||!Number.isFinite(r.marker)||r.marker! < r.time)||
      r.pose&&!rigid(r.pose))return no(unit,'missing')
    if(h.released||h.generation!==r.generation||v.revision!==revision)return no(unit,'stale')
    if(h.controlled||r.allowed?.()===false)return no(unit,'denied')
    if(this.byToken.has(token)||this.find(unit))return no(unit,'busy')
    const key=profileKey(v.def.kind,r.variant),binding=this.registry.current.get(key)
    if(!binding)return no(unit,'missing',key)
    if(binding.revision!==r.profileRevision)return no(unit,'stale')
    const assigned=hand(v,actor)
    if(mode==='held'&&!assigned)return no(unit,'denied','not in hand')
    if(mode==='reach'&&assigned)return no(unit,'busy')
    if(v.gross>5000||Math.max(...v.def.size)>600||v.def.hands===2||v.grip>1)return no(unit,'capacity','second grip required')
    const others=this.inventory.held(actor).filter(u=>u.id!==unit&&hand(u,actor))
    if(actor==='player'&&mode==='reach'&&(others.length||this.inspect(actor).pending.length))return no(unit,'busy')
    const sides:Side[]=assigned?[assigned]:r.side?[r.side]:['R','L']
    const side=sides.find(s=>!this.inspect(actor)[s]&&!owns(h,'Hand'+s)&&!others.some(u=>u.grip===2||hand(u,actor)===s))
    if(!side)return no(unit,'busy')
    if(!readSocket(h,'palm'+side).position||!readPose(h,r.time)?.['Hand'+side])return no(unit,'missing')
    const profile=binding.profile,local=patchFrame(h,side,profile.patches[side])
    let transaction:Request|undefined
    if(mode==='reach'){
      const request=structuredClone(r.transaction!(side))
      if(request.actor!==actor||request.serial!==this.inventory.serial(request.producer))return no(unit,'stale')
      const preview=this.inventory.preview(request)
      if(preview.status!=='valid')return refusal(unit,preview.reason??preview.status)
      const dest=preview.after[unit]
      if(!dest||!('actor' in dest)||dest.actor!==actor||dest.slot!==slot(side)||
        request.changes.some(c=>c.id!==unit||!['move','hold','take','recover','claim'].includes(c.kind)))return no(unit,'denied')
      transaction={...request,expected:preview.expected}
    }
    let obstruction:Hit|undefined
    for(let offset=0;offset<(r.pose?1:13);offset++){
      const world=r.pose??transport(h,profile,side,offset)
      const palm=world.clone().multiply(local)
      if(!reachable(h,side,palm))continue
      const goal=point(palm),start=h.bones['Arm'+side].getWorldPosition(new V())
      const hit=r.sweep(start,goal,.055,'arm',r.level)??r.sweep(readSocket(h,'palm'+side).position!,goal,.055,'hand',r.level)??
        (r.lens&&r.sweep(r.lens(),goal,0,'lens',r.level))??sweepLoad(profile,world,world,r)
      if(hit){obstruction=hit;continue}
      return {ok:true,r,bodyId:h.id,side,profile,key,binding:binding.generation,local,world,offset,transaction}
    }
    return obstruction?no(unit,'blocked',obstruction.part):no(unit,'unreachable')
  }
  plan(r:GripRequest){
    const p=this.prepare(r)
    return p.ok?freeze({ok:true as const,id:r.unit,side:p.side,offset:p.offset,pose:p.world.toArray()}):p
  }
  begin(input:GripRequest){
    const p=this.prepare(input)
    if(!p.ok)return p
    const {r,side}=p
    let grip:Grip
    const action=playLayer(r.body,{kind:'held',token:r.token,start:r.time,rate:1,loop:true,mask:masks[side],
      clip:{duration:1},envelope:()=>grip.weight})
    if(!action.accepted)return no(r.unit,'busy',action.refusal)
    grip={...p,layer:action.layer,phase:'reserved',weight:r.mode==='held'?1:0,revision:r.revision,
      sample:{time:r.time,partRevision:r.partRevision,pose:r.pose},velocity:new V(),spin:new V(),gap:0,angle:0,position:0,
      detach:subscribeBody(r.body,e=>{
        if(e.type==='takeover'||e.token===r.token&&['lost','cancelled','finished'].includes(e.type)){
          grip.measured=e.time
          this.end(grip,e.cause||e.type)
        }
      })}
    this.byToken.set(r.token,grip)
    setTargets(grip.layer,[this.target(grip)])
    this.event(grip,'reserved')
    return freeze({ok:true as const,id:r.unit,token:r.token,side})
  }
  private target(g:Grip):Target{
    const {r,side,profile,local}=g,a=profile.patches[side]
    return {side,socket:'palm',object:r.unit,level:r.level,part:a.part,revision:r.partRevision,
      allowed:r.allowed?.()??true,pole:new V(side==='L'?-.56:.56,-1,.35),frame:g.world,local,
      current:()=>{
        const {pose,parent}=g.sample
        // Called by the animation layer after feet and the current shoulders.
        // The previous transport offset wins until a stance or obstruction
        // changes. Fixed support and mouth poses must never be moved by this search.
        if(!pose&&!r.lens){
          const shoulder=r.body.bones['Arm'+side].getWorldPosition(new V())
          for(let i=-1;i<13;i++){
            if(i===g.offset)continue
            const offset=i<0?g.offset:i
            const candidate=transport(r.body,profile,side,offset)
            const palm=candidate.clone().multiply(local)
            if(!reachable(r.body,side,palm))continue
            const hit=r.sweep!(shoulder,point(palm),.055,'arm',r.level)??
              sweepLoad(profile,g.pose??candidate,candidate,r)
            if(hit)continue
            g.offset=offset;g.world=candidate;g.hit=undefined
            return candidate
          }
        }
        const world=pose?(parent?parent.clone().multiply(pose):pose):transport(r.body,profile,side,g.offset)
        const at=point(world.clone().multiply(local))
        g.hit=(r.lens&&r.sweep!(r.lens(),at,0,'lens',r.level))??sweepLoad(profile,g.pose??g.world,world,r)
        g.world=world
        return world
      },
      sweep:(from,to,radius)=>{
        const hit=g.hit??r.sweep!(from,to,radius,'hand',r.level)
        if(hit)g.hit=hit
        return hit?.fraction
      }}
  }
  targets(token:string,sample:Sample){
    const g=this.byToken.get(token)
    if(!g)return no(token,'missing')
    const {unit}=g.r
    if(sample.partRevision!==g.r.partRevision||sample.time<g.sample.time||!Number.isFinite(sample.time)||
      sample.weight!==undefined&&(!(sample.weight>=0&&sample.weight<=1)||g.phase==='attached'&&sample.weight!==1)||
      sample.pose&&!rigid(sample.pose)||sample.parent&&(!sample.pose||!rigid(sample.parent))||
      g.phase!=='attached'&&g.r.mode==='reach'&&!sample.pose){
      this.end(g,'stale');return no(unit,'stale')
    }
    if(sample.stance&&sample.stance!==g.r.stance){g.offset=0;g.r.stance=sample.stance}
    g.sample={...sample,pose:sample.pose?.clone(),parent:sample.parent?.clone()}
    g.weight=sample.weight??1
    return setTargets(g.layer,[this.target(g)])?yes(unit):no(unit,'stale')
  }
  sweep(token:string,from:M,to:M){
    const g=this.byToken.get(token)
    if(!g||!rigid(from)||!rigid(to))return no(token,'missing')
    const hit=sweepLoad(g.profile,from,to,g.r)
    return hit?freeze({...no(g.r.unit,'blocked',hit.part),fraction:hit.fraction}):yes(g.r.unit)
  }
  // Run once after the owner's corrections, never from a draw callback.
  finish(time:number){
    for(const g of [...this.byToken.values()]){
      const {r,layer,side}=g,h=r.body
      if(h.released||h.id!==g.bodyId||h.generation!==r.generation||h.controlled||
        this.inventory.get(r.unit)?.revision!==g.revision){this.end(g,'stale');continue}
      if(layer.sampled!==time||g.measured===time)continue
      const previous=g.measured
      g.measured=time
      if(!layer.results.length||r.allowed?.()===false){this.end(g,'denied');continue}
      const fit=layer.results[0]
      if(fit.status==='approaching'||layer.weight<1){g.phase='reaching';continue}
      if(fit.status!=='fit'||layer.results.length!==1){this.end(g,fit.status);continue}
      sampleBody(h,time)
      const socket=readSocket(h,'palm'+side)
      if(!socket.position||!socket.rotation){this.end(g,'missing');continue}
      const actual=frame(socket.position,socket.rotation.normalize()),target=g.world.clone().multiply(g.local)
      // Remove sub-picometre/angle roundoff from parent inversion at the inclusive boundaries.
      g.position=Number(point(actual).distanceTo(point(target)).toFixed(12))
      g.angle=Number(rotation(actual).angleTo(rotation(target)).toFixed(12))
      const pose=actual.multiply(g.local.clone().invert())
      g.gap=separation(h,side,g.profile,g.phase==='attached'?pose:g.world)
      if(!withinFit(g.position,g.angle)||!Number.isFinite(g.gap)||g.gap<-.002){this.end(g,'unreachable');continue}
      if(g.pose&&previous!==undefined&&time>previous){
        const dt=time-previous
        g.velocity.copy(point(pose).sub(point(g.pose))).divideScalar(dt)
        const turn=rotation(pose).multiply(rotation(g.pose).invert())
        g.spin.set(turn.x,turn.y,turn.z).normalize().multiplyScalar((turn.w<0?-1:1)*2*Math.acos(Math.min(1,Math.abs(turn.w)))/dt)
      }
      g.pose=pose
      if(g.phase==='attached')safely(()=>r.project?.(pose.clone()))
      else if(g.phase!=='fitted'){g.phase='fitted';this.event(g,'fit')}
    }
  }
  confirm(token:string,marker:string){
    const g=this.byToken.get(token)
    if(!g)return no(token,'missing')
    const {r,side}=g
    if(g.phase==='attached'||g.writing)return no(r.unit,'stale','duplicate')
    if(!g.pose||g.phase!=='fitted'||g.measured!==g.layer.sampled||g.measured! < g.sample.time||
       g.measured! < (r.marker??r.time)-1e-10)return no(r.unit,'unreachable')
    const reject=(error:Failure)=>{this.end(g,error.reason);return error}
    if(r.allowed?.()===false)return reject(no(r.unit,'denied'))
    if(r.body.id!==g.bodyId||r.body.generation!==r.generation||this.inventory.get(r.unit)?.revision!==g.revision)
      return reject(no(r.unit,'stale'))
    const goal=point(g.world.clone().multiply(g.local))
    const hit=r.sweep!(r.body.bones['Arm'+side].getWorldPosition(new V()),goal,.055,'arm',r.level)??
      (r.lens&&r.sweep!(r.lens(),goal,0,'lens',r.level))??sweepLoad(g.profile,g.world,g.world,r)
    if(hit)return reject(no(r.unit,'blocked',hit.part))
    let error:Failure|undefined,published=false
    const publish=()=>{
      if(published||error||!g.writing||this.byToken.get(token)!==g)return false
      if(g.transaction){
        const result=this.inventory.commit(g.transaction)
        if(result.status!=='committed'){error=refusal(r.unit,result.reason??result.status);return false}
        g.sequence=result.sequence
      }
      const v=this.inventory.get(r.unit)
      if(!v||hand(v,r.actor)!==side||v.grip!==1){error=no(r.unit,'stale');return false}
      g.revision=v.revision
      return published=true
    }
    g.writing=true
    try{
      if(r.effect)r.effect(publish)
      else publish()
    }catch{
      if(!published)error=no(r.unit,'unavailable','owner effect')
    }finally{g.writing=false}
    if(!published)return reject(error??no(r.unit,'denied'))
    g.phase='attached'
    const previous=this.saved.get(r.unit)
    this.saved.delete(r.unit)
    safely(()=>r.project?.(g.pose!.clone()))
    if(previous&&previous.revision===g.revision&&previous.profileRevision===r.profileRevision&&
      previous.variant===g.profile.variant&&previous.side===side){
      g.sequence=previous.sequence
    }else{
      this.checkpoint()
      this.event(g,'attach','',marker)
    }
    return yes(r.unit)
  }
  private end(g:Grip,cause:string){
    if(this.byToken.get(g.r.token)!==g)return
    this.byToken.delete(g.r.token)
    g.detach()
    stopLayer(g.layer,cause)
    if(g.r.detach)safely(()=>g.r.detach!(cause))
    this.event(g,g.phase==='attached'?'release':'interrupted',cause)
    this.event(g,'finished',cause)
  }
  cancel(token:string,cause='interrupted'){
    const g=this.byToken.get(token)
    if(!g)return no(token,'missing')
    this.end(g,cause)
    return yes(g.r.unit)
  }
  release(token:string,destination:Place,cause:string,minute:number){
    const g=this.byToken.get(token)
    if(!g||g.phase!=='attached')return no(token,'missing')
    const {unit:id,actor}=g.r,producer='held-props-and-grips'
    if('actor' in destination&&['left','right'].includes(destination.slot))return no(id,'denied')
    const q:Request={actor,producer,serial:this.inventory.serial(producer),minute,expected:{[id]:g.revision},
      changes:[{id,kind:'anchor' in destination?'drop':'stow',place:destination,holder:actor,cause}]}
    const plan=this.inventory.preview(q)
    if(plan.status!=='valid')return refusal(id,plan.reason??plan.status)
    g.writing=true
    try{
      const result=this.inventory.commit({...q,expected:plan.expected})
      if(result.status!=='committed')return refusal(id,result.reason??result.status)
      g.revision=result.revisions[id]
      this.end(g,cause);this.checkpoint()
      return yes(id)
    }finally{g.writing=false}
  }
  advance(dt:number){this.registry.advance(dt)}
  audit(){return freeze({timers:this.registry.pending(),reservations:this.byToken.size,observers:this.listeners.size})}
  interrupt(){
    for(const g of this.byToken.values())if(g.phase!=='attached')this.end(g,'interrupted')
  }
  save(){
    const rows=new Map(this.saved)
    for(const g of this.byToken.values())if(g.phase==='attached'&&g.pose){
      const {actor,unit,level,support='',variant='default',profileRevision}=g.r
      rows.set(unit,{actor,unit,level,support,variant,profileRevision,side:g.side,revision:g.revision,
        pose:g.pose.toArray(),sequence:g.sequence??0})
    }
    return {active:[...rows.values()]}
  }
  dispose(){
    if(this.closed)return
    this.closed=true;this.off()
    for(const g of [...this.byToken.values()].reverse())this.end(g,'release')
    this.registry.dispose();this.listeners.clear();this.saved.clear()
  }
}

// Sweep a chain of enclosing spheres along the longest axis of each solid.
// Subdivide turns and cover the arc between chords with the sagitta.
function sweepLoad(profile:Profile,from:M,to:M,r:GripRequest){
  const turn=rotation(from).angleTo(rotation(to)),n=Math.max(1,Math.ceil(turn/.12))
  let hit:Hit|undefined
  for(const o of profile.parts){
    const axis=o.size.indexOf(Math.max(...o.size)),length=o.size[axis],count=Math.ceil(length/.04)
    const size=new V(...o.size).setComponent(axis,length/count),radius=size.length()/2
    for(let i=0;i<count;i++){
      const v=new V(...o.centre)
      v.setComponent(axis,v.getComponent(axis)+length*((i+.5)/count-.5))
      let a=v.clone().applyMatrix4(from)
      for(let k=1;k<=n;k++){
        const u=k/n,b=v.clone().applyQuaternion(rotation(from).slerp(rotation(to),u)).add(point(from).lerp(point(to),u))
        const contact=r.sweep!(a,b,radius+v.length()*(1-Math.cos(turn/(2*n))),o.part,r.level)
        if(contact){
          const fraction=(k-1+contact.fraction)/n
          if(!hit||fraction<hit.fraction)hit={part:contact.part,fraction}
        }
        a=b
      }
    }
  }
  return hit
}
