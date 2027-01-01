import {Matrix4 as M,Quaternion as Q,Vector3 as V} from 'three'
import {freeze,type Inventory,type Place,type Request,type View} from '../inventory-and-ownership/index.ts'
import {commit,descend,matches,placement,validFlight,type Anchor,type Flight,type Impact,type Terrain} from './flight.ts'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {inspect as inspectRig,readPose,readSocket,sampleBody,subscribeBody,type Body,type Side} from '../character-animation/rig.ts'
import {fitContact,withinFit,type Target} from '../character-animation/hands.ts'
import {masks,owns,pairBodies,playLayer,setTargets,stopLayer,type Layer} from '../character-animation/layers.ts'
import {profileKey,Registry,type Load} from './registry.ts'
import {bounds,defaults,frame,hatHeight,patchFrame,point,reachable,rigid,rotation,separation,transport,type Profile} from './profiles.ts'

import {adapt,families,leadPath,opposite,usePose,webbing,worn,type Use} from './families.ts'
export {leadPath,stroller,tray,usePose} from './families.ts'
export type {Profile,Patch,Solid} from './profiles.ts'
export type Reason='missing'|'stale'|'busy'|'denied'|'blocked'|'unreachable'|'capacity'|'interrupted'|'unavailable'
export type Hit={part:string,fraction:number}
export type Sweep=(from:V,to:V,radius:number,part:string,level:string)=>Hit|undefined
export type Sample={time:number,partRevision:number,pose?:M,parent?:M,weight?:number,stance?:string,use?:Use}
export type GripRequest={
  token:string,actor:string,body:Body,generation:number,owner:string,unit:string,revision:number,
  partRevision:number,profileRevision:number,variant?:string,side?:Side,stance:string,time:number,
  layerOffset?:number,poseTime?:()=>number,level:string,support?:string,mode:'held'|'reach'|'worn'|'control',steady?:Side[],marker?:number,pose?:M,sweep?:Sweep,
  hat?:()=>number,ring?:()=>V,line?:(cord:V[],taut:boolean)=>void,strap?:(side:Side,frame:M,loose:boolean)=>void,
  // An owner with no way to pick its unit up again keeps it in the hand through a hit.
  kept?:true,releaseHandle?:(place:Anchor)=>boolean,allowed?:()=>boolean,lens?:()=>V,transaction?:(side:Side)=>Request,
  effect?:(publish:()=>boolean)=>boolean,project?:(world:M)=>void,detach?:(cause:string)=>void
}
export type Event={
  type:'dropped'|'settled'|'mouth'|'reserved'|'fit'|'attach'|'interrupted'|'release'|'finished'|'failed'|'ready',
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
type Contact={side:Side,local:M}
type Residual={side:Side,position:number,angle:number,gap:number}
type Plan={ok:true,r:GripRequest,bodyId:string,side:Side,profile:Profile,key:string,binding:number,contacts:Contact[],
  world:M,offset:number,transaction?:Request}
type Grip=Plan&{layer:Layer,detach:()=>void,phase:'reserved'|'reaching'|'fitted'|'attached',
  failure?:Reason,partner?:Grip,receiving?:boolean,sample:Sample,weight:number,measured?:number,pose?:M,sampledVelocity?:boolean,velocity:V,spin:V,position:number,angle:number,
  gap:number,residuals:Residual[],revision:number,writing?:boolean,mouth?:boolean,hit?:Hit,sequence?:number}
type Saved={actor:string,unit:string,revision:number,profileRevision:number,variant:string,side:Side,
  level:string,support:string,pose:number[],sequence:number}
export function accepts(data:unknown):data is {active:Saved[],flights?:Flight[]}{
  if(!data||typeof data!=='object'||!('active' in data)||!Array.isArray(data.active))return false
  const seen=new Set<string>()
  if('flights' in data&&(!Array.isArray(data.flights)||!data.flights.every(f=>{
    if(!validFlight(f)||seen.has(f.unit))return false
    seen.add(f.unit)
    return true
  })))return false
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
  side:g.side,sides:g.contacts.map(c=>c.side),mode:g.r.mode,revision:g.revision,generation:g.r.generation,binding:g.binding})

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
      if(v?.revision===a.revision&&(hand(v,a.actor)===a.side||'actor' in v.place&&v.place.actor===a.actor&&
        ['back','shoulder'].includes(v.place.slot)&&v.def.socket===v.place.slot))this.saved.set(a.unit,a)
    }
    if(accepts(saved))for(const f of saved.flights??[])if(matches(f,inventory)){
      this.flights.set(f.unit,structuredClone(f))
      this.episodes.add(JSON.stringify([f.actor,f.episode]))
    }
    this.registry=new Registry((type,key,generation,time)=>{
      if(type==='removed'){
        for(const g of [...this.byToken.values()])if(g.binding===generation)this.end(g,'unavailable')
      }else this.emit({type,unit:key,generation,actor:'',token:'',time,sides:[],cause:type==='failed'?'unavailable':'',marker:''})
    })
    this.register('carried',1,[...defaults,...families])
    this.off=inventory.subscribe({},event=>{
      for(const id of event.ids)this.saved.delete(id)
      for(const g of [...this.byToken.values()])if(!g.writing&&event.ids.includes(g.r.unit))this.end(g,'stale')
    })
  }
  register(source:string,revision:number,profiles:Profile[],load?:Load){
    return this.registry.register(source,revision,profiles,load)
  }
  catalogue(){
    return [...this.registry.current].map(([key,{source,revision,profile}])=>({
      key,source,revision,inferred:profile.patches.R.inferred||profile.patches.L.inferred}))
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
  private emit(input:Omit<Event,'sequence'>,sequence=++this.sequence){
    const event=freeze({...input,sequence})
    for(const sub of [...this.listeners])if(this.listeners.has(sub)&&
      Object.entries(sub.filter).every(([k,v])=>event[k as keyof Filter]===v))safely(()=>sub.fn(event))
  }
  private event(g:Grip,type:Event['type'],cause='',marker='',sequence?:number,time?:number){
    const {unit,actor,token,generation}=g.r
    this.emit({type,unit,actor,token,generation,cause,marker,time:time??g.measured??g.sample.time,
      sides:g.contacts.map(c=>c.side),revision:g.revision,pose:g.pose?.toArray()},sequence)
  }
  private find(unit:string){return [...this.byToken.values()].find(g=>g.r.unit===unit)}
  inspect(actor:string){
    const all=[...this.byToken.values()].filter(g=>g.r.actor===actor)
    const occupant=(side:Side)=>{const g=all.find(g=>g.contacts.some(c=>c.side===side));return g?entry(g):null}
    return freeze({L:occupant('L'),R:occupant('R'),pending:all.filter(g=>g.phase!=='attached').flatMap(g=>g.contacts.map(c=>c.side))})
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
      patch:g.profile.patches[g.side],patches:g.contacts.map(c=>g.profile.patches[c.side]),
      residuals:g.residuals.slice(),offset:g.offset,position:g.position,angle:g.angle,gap:g.gap,available:g.phase==='attached',
      rawSelection:this.inventory.selection(g.r.actor),sequence:g.sequence})
  }
  private prepare(input:GripRequest,replace?:Grip,minimum=0):Plan|Failure{
    const r={...input,steady:input.steady?.slice(),pose:input.pose?.clone()}
    const {actor,body:h,token,unit,revision,mode}=r
    if(this.closed)return no(unit,'unavailable')
    const v=this.inventory.get(unit)
    if(!v||!h||!actor||!token||!r.level||!r.owner||!r.stance||!r.sweep||!Number.isFinite(r.time)||
      !Number.isSafeInteger(r.partRevision)||r.partRevision<0||!h.history.length||!Number.isFinite(r.layerOffset??0)||
      mode==='reach'&&(!r.pose||!r.lens||!r.transaction||!Number.isFinite(r.marker)||r.marker! < r.time)||
      r.pose&&!rigid(r.pose))return no(unit,'missing')
    if(this.flights.has(unit))return no(unit,'unavailable')
    if(h.released||h.generation!==r.generation||v.revision!==revision)return no(unit,'stale')
    if(h.controlled||r.allowed?.()===false)return no(unit,'denied')
    if(!replace&&(this.byToken.has(token)||this.find(unit)))return no(unit,'busy')
    const key=profileKey(v.def.kind,r.variant),binding=this.registry.current.get(key)
    if(!binding)return no(unit,'missing',key)
    if(binding.revision!==r.profileRevision)return no(unit,'stale')
    const assigned=hand(v,actor)
    if(mode==='held'&&!assigned)return no(unit,'denied','not in hand')
    if(mode==='reach'&&assigned)return no(unit,'busy')
    const p=binding.profile
    if(mode==='worn'){
      if(!['back','shoulder'].includes(p.attachment)||!('actor' in v.place)||v.place.actor!==actor||
        v.place.slot!==p.attachment)return no(unit,'denied','not worn')
    }else if(mode==='control'){
      if(p.attachment!=='control'||!r.support||!r.allowed||v.grip||v.holder||
        (p.release==='tether'?!r.ring:!r.pose))return no(unit,'denied','unsupported')
    }else if(p.attachment!=='hand')return no(unit,'denied')
    const others=this.inventory.held(actor).filter(u=>u.id!==unit&&hand(u,actor))
    if(actor==='player'&&mode==='reach'&&(others.length||this.inspect(actor).pending.length))return no(unit,'busy')
    const state=this.inspect(actor)
    const free=(s:Side)=>!!replace?.contacts.some(c=>c.side===s)||
      !state[s]&&!owns(h,'Hand'+s)&&!others.some(u=>u.grip===2||hand(u,actor)===s)
    const hands=Math.max(minimum,p.minimum,v.grip,mode==='reach'?
      (v.gross>5000||Math.max(...v.def.size)>600||v.def.hands===2?2:1):0)
    const side=assigned??r.side??(hands===1&&!free('R')?'L':'R')
    const sides:Side[]=mode==='worn'?[...r.steady??[]]:hands===2?[side,opposite(side)]:[side]
    if(!['L','R'].includes(side)||sides.some(s=>!['L','R'].includes(s))||new Set(sides).size!==sides.length||
      mode==='worn'&&(p.attachment==='shoulder'&&sides.length||p.variant==='single'&&sides.some(s=>s!==side)))
      return no(unit,'denied','strap')
    if(!sides.every(free))return no(unit,'busy')
    const profile=adapt(p,side,hands)
    if(!profile)return no(unit,'capacity','second grip required')
    if(sides.some(s=>!readSocket(h,'palm'+s).position||!readPose(h,r.time)?.['Hand'+s]))return no(unit,'missing')
    const contacts=sides.map(s=>({side:s,local:patchFrame(h,s,profile.patches[s])}))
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
    const plan={ok:true as const,r,bodyId:h.id,side,profile,key,binding:binding.generation,contacts,transaction}
    const result=locate(plan,r.pose,0,replace?.pose,true)
    return result.ok?{...plan,...result}:result
  }
  // Immediate issuers can test a not-yet-created unit against the real body.
  // Inventory separately previews the complete purchase, mass and hand slots.
  canIssue(r:GripRequest,kind:string){
    const h=r.body,side=r.side??'R',key=profileKey(kind,r.variant)
    const binding=this.registry.current.get(key)
    if(!binding||binding.revision!==r.profileRevision||!h.history.length||h.controlled||h.released||
      h.generation!==r.generation||!r.sweep||this.inspect(r.actor)[side]||owns(h,'Hand'+side))return false
    const profile=binding.profile
    if(profile.attachment!=='hand'||profile.minimum!==1)return false
    const contacts=[{side,local:patchFrame(h,side,profile.patches[side])}]
    const p={r,side,profile,contacts,bodyId:h.id,key,binding:binding.generation,ok:true as const}
    const located=locate(p,undefined,0,undefined,true)
    return located.ok&&dryFit({...p,...located})
  }
  // An issuer which owns a second durable projection must publish its
  // receipt and placement together. A refusal stays pending for retry.
  issuer?:(unit:string,place:Anchor)=>boolean|undefined
  private issued(f:Flight){
    const result=this.issuer?.(f.unit,placement(f))
    if(result){
      f.revision=this.inventory.get(f.unit)!.revision
      f.sequence=this.inventory.history(f.unit).at(-1)?.sequence??0
      delete f.pending
    }
    return result
  }
  plan(r:GripRequest){
    const p=this.prepare(r)
    return p.ok?freeze({ok:true as const,id:r.unit,side:p.side,sides:p.contacts.map(c=>c.side),offset:p.offset,pose:p.world.toArray()}):p
  }
  begin(input:GripRequest){
    const p=this.prepare(input)
    if(!p.ok)return p
    const grip=this.install(p)
    if(!('layer' in grip))return grip
    this.event(grip,'reserved')
    return freeze({ok:true as const,id:p.r.unit,token:p.r.token,side:p.side,sides:p.contacts.map(c=>c.side)})
  }
  // A source and a receiver reach for different patches on the same unit.
  // The issuer supplies the transfer terms. Neither clock can confirm alone.
  pair(source:GripRequest,receiver:GripRequest){
    const {unit,time}=source
    if(source.mode!=='held'||receiver.mode!=='reach'||receiver.unit!==unit||source.actor===receiver.actor||
      source.token===receiver.token||time!==receiver.time||!source.pose||!receiver.pose||
      !source.pose.equals(receiver.pose)||source.level!==receiver.level||
      source.partRevision!==receiver.partRevision)return no(unit,'denied')
    const a=this.prepare(source),b=this.prepare(receiver)
    if(!a.ok)return a
    if(!b.ok)return b
    const points=(plan:Plan)=>plan.contacts.map(c=>new V(...plan.profile.patches[c.side].point))
    if(points(a).some(u=>points(b).some(v=>u.distanceTo(v)<.001)))return no(unit,'denied','shared patch')
    let first:Grip,second:Grip
    const request=(p:Plan,weight:()=>number)=>({kind:'paired' as const,token:p.r.token,start:time,rate:1,loop:true,
      mask:maskFor(p),clip:{duration:1},envelope:weight,
      targets:p.contacts.map(({side,local})=>({side,socket:'palm' as const,object:unit,level:p.r.level,
        revision:p.r.partRevision,part:p.profile.patches[side].part,frame:p.world,local}))})
    const pair=pairBodies(source.body,receiver.body,[request(a,()=>first.weight),request(b,()=>second.weight)])
    if(!pair)return no(unit,'busy')
    first=this.install(a,pair[0]) as Grip
    second=this.install(b,pair[1]) as Grip
    first.partner=second;second.partner=first;second.receiving=true
    first.weight=second.weight=0
    this.event(first,'reserved');this.event(second,'reserved')
    return yes(unit)
  }
  private install(p:Plan,paired?:Layer){
    const {r}=p
    let grip:Grip
    const action=paired?{accepted:true as const,layer:paired}:playLayer(r.body,{kind:'held',token:r.token,start:r.time+(r.layerOffset??0),rate:1,loop:true,mask:maskFor(p),
      poseTime:r.poseTime,clip:{duration:1},envelope:()=>grip.weight})
    if(!action.accepted)return no(r.unit,'busy',action.refusal)
    grip={...p,partner:undefined,receiving:false,layer:action.layer,phase:'reserved',weight:r.mode==='reach'?0:1,revision:r.revision,
      sample:{time:r.time,partRevision:r.partRevision,pose:r.pose},velocity:new V(),spin:new V(),gap:0,angle:0,position:0,residuals:[],
      detach:subscribeBody(r.body,e=>{
        if(e.type==='takeover'||e.token===r.token&&['lost','cancelled','finished'].includes(e.type)){
          if(e.cause==='physical'&&grip.phase==='attached')this.revoked.set(r.unit,grip)
          grip.measured=e.time-(r.layerOffset??0)
          this.end(grip,grip.failure||e.cause||e.type)
        }
      })}
    this.byToken.set(r.token,grip)
    setTargets(grip.layer,this.frames(grip))
    return grip
  }
  // Refit a committed attachment without dropping it or creating another
  // placement. A load change and any newly required arm succeed together.
  regrip(token:string,time:number,options:{steady?:Side[],variant?:string,transaction?:Request,assist?:M}={}){
    const g=this.byToken.get(token)
    if(!g||g.phase!=='attached'||g.writing)return no(token,'missing')
    const {r,revision}=g,{unit,actor}=r,v=this.inventory.get(unit)
    if(!v||v.revision!==revision||time<g.sample.time||time<(g.measured??0))return no(unit,'stale')
    let minimum=0,transaction:Request|undefined
    if(options.transaction){
      const q=structuredClone(options.transaction)
      const preview=this.inventory.preview(q)
      if(preview.status!=='valid')return refusal(unit,preview.reason??preview.status)
      const place=preview.after[unit],index=preview.ids.indexOf(unit)
      if(q.actor!==actor||index<0||!place||!('actor' in place)||place.actor!==actor||
        !('actor' in v.place)||place.slot!==v.place.slot)return no(unit,'denied')
      // Preview exposes loads in affected ID order, including every ancestor.
      const def=q.changes.slice().reverse().find(c=>c.id===unit&&c.kind==='update')?.def??v.def
      const mass=Object.values(preview.loads[index]??{}).reduce((n,bin)=>n+bin.mass,def.mass)
      if(r.mode!=='worn')minimum=Math.max(g.contacts.length,mass>5000||Math.max(...def.size)>600||def.hands===2?2:1)
      transaction={...q,expected:preview.expected}
    }
    const plan=this.prepare({...r,revision,time,mode:r.mode==='reach'?'held':r.mode,
      pose:r.mode==='control'?g.sample.pose:undefined,variant:options.variant??r.variant,
      steady:options.steady??r.steady},g,minimum)
    if(!plan.ok)return plan
    if(options.assist){
      const side=opposite(plan.side)
      if(!rigid(options.assist)||plan.contacts.length!==1||plan.r.mode!=='held')return no(unit,'denied')
      if(!g.contacts.some(c=>c.side===side)&&(owns(r.body,'Hand'+side)||this.inspect(actor)[side]||
        this.inventory.held(actor).some(o=>hand(o,actor)===side)))return no(unit,'busy')
      plan.contacts.push({side,local:options.assist.clone()})
    }
    const check=locate(plan,plan.world,0,g.pose,true)
    if(!check.ok)return check
    if(!dryFit(plan))return no(unit,'unreachable')
    if(transaction){
      g.writing=true
      try{
        const result=this.inventory.commit(transaction)
        if(result.status!=='committed')return refusal(unit,result.reason??result.status)
        g.sequence=result.sequence
        plan.r.revision=result.revisions[unit]
      }finally{g.writing=false}
    }
    g.detach();stopLayer(g.layer,'regrip',time)
    const next=this.install(plan)
    if(!('layer' in next)){this.end(g,'busy');return next}
    next.phase='attached';next.sequence=g.sequence;next.pose=plan.world
    this.project(next);this.checkpoint()
    return yes(unit)
  }
  private frames(g:Grip):Target[]{
    const {r,profile}=g
    return g.contacts.map(({side,local},i)=>({
      side,socket:'palm',object:r.unit,level:r.level,part:profile.patches[side].part,revision:r.partRevision,
      allowed:r.allowed?.()??true,pole:new V(side==='L'?-.56:.56,-1,.35),frame:g.world,local,
      current:()=>{
        // Both contacts share the very same post-foot-solve rigid frame.
        if(i===0)this.resolve(g)
        return contactFrame(g,g.world)
      },
      sweep:(from,to,radius)=>{
        const hit=g.hit??r.sweep!(from,to,radius,'hand',r.level)
        if(hit)g.hit=hit
        return hit?.fraction
      }
    }))
  }
  private resolve(g:Grip){
    const {pose,parent,use}=g.sample
    const fixed=use?usePose(g.r.body,g.profile,g.side,use):pose&&parent?parent.clone().multiply(pose):pose
    const result=locate(g,fixed,g.offset,g.pose??g.world)
    g.failure=result.ok?undefined:result.reason
    g.hit=result.ok?undefined:{part:result.provider,fraction:0}
    if(result.ok){g.world=result.world;g.offset=result.offset}
    return result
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
    if(g.partner&&(!sample.pose||sample.use||sample.parent))return no(unit,'denied')
    if(sample.use){
      const fixed=usePose(g.r.body,g.profile,g.side,sample.use)
      if(!fixed||!rigid(fixed))return no(unit,'missing')
      const check=locate(g,fixed,0,g.pose,true)
      if(!check.ok)return check
    }
    if(g.profile.release==='control'&&!sample.pose){this.end(g,'missing');return no(unit,'missing')}
    if(sample.use?.kind!=='mouth')g.mouth=false
    g.sample={...sample,pose:sample.pose?.clone(),parent:sample.parent?.clone()}
    g.weight=sample.weight??1
    return setTargets(g.layer,this.frames(g))?yes(unit):no(unit,'stale')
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
      const {r,layer}=g,h=r.body
      if(h.released||h.id!==g.bodyId||h.generation!==r.generation||h.controlled||
        this.inventory.get(r.unit)?.revision!==g.revision){this.end(g,'stale');continue}
      // Crowd and Response stagger their animation phases. Body history,
      // custody changes and impact velocities stay on the world clock.
      if(layer.sampled!==time+(r.layerOffset??0)||g.measured===time)continue
      const previous=g.measured
      g.measured=time
      if(layer.results.length!==g.contacts.length||r.allowed?.()===false){this.end(g,'denied');continue}
      if(layer.weight<1||layer.results.some(f=>f.status==='approaching')){g.phase='reaching';continue}
      if(!g.contacts.length&&!this.resolve(g).ok){this.end(g,g.failure??'blocked');continue}
      sampleBody(h,time)
      const pose=measure(g)
      if(!pose){this.end(g,'unreachable');continue}
      if(g.pose&&previous!==undefined&&time>previous){
        const dt=time-previous
        // Infer the centre from the closed local solids. The authored carry
        // centre is a shoulder offset, not a point in the object.
        const centre=bounds(g.profile,new M()).getCenter(new V())
        g.velocity.copy(centre).applyMatrix4(pose).sub(centre.applyMatrix4(g.pose)).divideScalar(dt)
        g.sampledVelocity=true
        const turn=rotation(pose).multiply(rotation(g.pose).invert())
        g.spin.set(turn.x,turn.y,turn.z).normalize().multiplyScalar((turn.w<0?-1:1)*2*Math.acos(Math.min(1,Math.abs(turn.w)))/dt)
      }
      g.pose=pose
      if(g.phase==='attached')this.project(g)
      else if(g.phase!=='fitted'){g.phase='fitted';this.event(g,'fit')}
    }
  }
  private project(g:Grip){
    const {r,pose}=g
    if(!pose)return
    safely(()=>r.project?.(pose.clone()))
    if(g.profile.attachment==='back'&&r.strap)for(const side of ['L','R'] as const){
      const loose=g.profile.variant==='single'&&side!==g.side
      safely(()=>r.strap!(side,loose?pose.clone():webbing(r.body),loose))
    }
    if(g.profile.release==='tether'&&r.line&&r.ring)safely(()=>{
      const handle=new V(0,-.055,0).applyMatrix4(pose),ring=r.ring!()
      r.line!(leadPath(handle,ring),handle.distanceTo(ring)>=1)
    })
  }
  confirm(token:string,marker:string){
    const g=this.byToken.get(token)
    if(!g)return no(token,'missing')
    const {r,side,partner}=g
    const sampled=g.measured!==undefined&&g.measured+(r.layerOffset??0)===g.layer.sampled
    if(partner&&(!g.receiving||partner.phase!=='fitted'||partner.measured!==g.measured||
      !partner.world.equals(g.world)||partner.r.allowed?.()===false||partner.r.body.released||
      partner.r.body.id!==partner.bodyId||partner.r.body.generation!==partner.r.generation||
      !locate(partner,partner.world,0,partner.world,true).ok))return no(r.unit,'denied')
    if(g.phase==='attached'&&g.receiving&&marker==='lifted'){
      g.receiving=false
      return yes(r.unit)
    }
    if(g.phase==='attached'&&marker==='mouth'&&!g.mouth&&g.sample.use?.kind==='mouth'&&
      g.measured===g.sample.time&&sampled&&r.allowed?.()!==false){
      g.mouth=true;this.event(g,'mouth','',marker)
      return yes(r.unit)
    }
    if(g.phase==='attached'||g.writing)return no(r.unit,'stale','duplicate')
    if(!g.pose||g.phase!=='fitted'||!sampled||g.measured! < g.sample.time||
       g.measured! < (r.marker??r.time)-1e-10)return no(r.unit,'unreachable')
    const reject=(error:Failure)=>{this.end(g,error.reason);return error}
    if(r.allowed?.()===false)return reject(no(r.unit,'denied'))
    if(r.body.id!==g.bodyId||r.body.generation!==r.generation||this.inventory.get(r.unit)?.revision!==g.revision)
      return reject(no(r.unit,'stale'))
    const check=locate(g,g.world,0,g.world,true)
    if(!check.ok)return reject(check)
    let error:Failure|undefined,published=false
    const publish=()=>{
      if(published||error||!g.writing||this.byToken.get(token)!==g)return false
      if(g.transaction){
        const result=this.inventory.commit(g.transaction)
        if(result.status!=='committed'){error=refusal(r.unit,result.reason??result.status);return false}
        g.sequence=result.sequence
      }
      const v=this.inventory.get(r.unit)
      if(!v||r.mode!=='worn'&&r.mode!=='control'&&(hand(v,r.actor)!==side||v.grip>g.contacts.length)){error=no(r.unit,'stale');return false}
      g.revision=v.revision
      return published=true
    }
    g.writing=true
    if(partner)partner.writing=true
    try{
      if(r.effect)r.effect(publish)
      else publish()
    }catch{
      if(!published)error=no(r.unit,'unavailable','owner effect')
    }finally{g.writing=false;if(partner)partner.writing=false}
    if(!published)return reject(error??no(r.unit,'denied'))
    if(partner){
      partner.detach();g.detach();stopLayer(partner.layer,'release')
      this.byToken.delete(partner.r.token);this.byToken.delete(token)
      const next=this.install({...g,r:{...r,mode:'held',revision:g.revision},transaction:undefined})
      if(!('layer' in next))return next
      next.phase='attached';next.receiving=true;next.pose=g.pose;next.measured=g.measured;next.sequence=g.sequence
      next.residuals=g.residuals
      partner.revision=g.revision
      safely(()=>partner.r.detach?.('exchange'))
      this.project(next);this.checkpoint()
      const sequence=++this.sequence
      this.event(partner,'release','exchange',marker,sequence)
      this.event(next,'attach','exchange',marker,sequence)
      this.event(partner,'finished','exchange')
      return yes(r.unit)
    }
    g.phase='attached'
    const previous=this.saved.get(r.unit)
    this.saved.delete(r.unit)
    this.project(g)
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
    stopLayer(g.layer,cause,g.measured)
    if(g.partner)this.end(g.partner,cause)
    if(g.r.detach)safely(()=>g.r.detach!(cause))
    this.event(g,g.phase==='attached'?'release':'interrupted',cause)
    this.event(g,'finished',cause)
  }
  cancel(token:string,cause='interrupted',time?:number){
    const g=this.byToken.get(token)
    if(!g)return no(token,'missing')
    if(time!==undefined){
      if(!Number.isFinite(time)||time<g.sample.time)return no(g.r.unit,'stale')
      g.measured=time
      if(g.partner)g.partner.measured=time
    }
    this.end(g,cause)
    return yes(g.r.unit)
  }
  release(token:string,destination:Place,cause:string,minute:number){
    const g=this.byToken.get(token)
    if(!g||g.phase!=='attached')return no(token,'missing')
    const {unit:id,actor}=g.r,producer='held-props-and-grips'
    if(g.r.mode==='control'){
      this.end(g,cause);this.checkpoint()
      return yes(id)
    }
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
  // Physics may revoke the layer first on the same simulation boundary.
  // Retain just the completed contact until the next tick, without inferring damage.
  private revoked=new Map<string,Grip>()
  private flights=new Map<string,Flight>()
  private launched=new Map<string,number>()
  private episodes=new Set<string>()
  private projections=new Map<string,(pose:M)=>void>()
  private emitFlight(f:Flight,type:'dropped'|'settled'|'release',time:number){
    const {unit,actor,token,revision,generation,pose,episode}=f
    this.emit({type,unit,actor,token,revision,generation,time,pose:pose.slice(),cause:episode,marker:type,sides:[]})
  }
  flight(unit:string){
    const f=this.flights.get(unit)
    if(f)return freeze(structuredClone(f))
  }
  // The caller owns acceptance. A strike and its physics takeover share the
  // same episode. Never infer a hit from a recoil, disappearing body or cull.
  seenHit(actor:string,episode:string){return this.episodes.has(JSON.stringify([actor,episode]))}
  hit(actor:string,episode:string,sample:Impact,bag?:{
    unit:string,id:number,pose:M,velocity:V,spin:V,drop:(place:Anchor)=>boolean
  }){
    const {inventory}=this,{city,room,level,time,minute}=sample
    if(this.closed||!actor||!episode||!Number.isFinite(time)||!Number.isSafeInteger(minute)||
      !Number.isSafeInteger(level)||!city||!room)return no(actor,'missing')
    const k=JSON.stringify([actor,episode])
    if(this.episodes.has(k))return no(actor,'stale','duplicate')
    this.episodes.add(k)
    const roots=new Map<Flight,Grip|undefined>()
    const capture=(unit:string,m:M,g?:Grip,legacy?:typeof bag)=>{
      const u=inventory.get(unit)
      if(!u||this.flights.has(unit)||!rigid(m))return
      const tether=g?.profile.release==='tether'
      if(!tether&&(!('actor' in u.place)||u.place.actor!==actor||
        !['left','right','shoulder','back'].includes(u.place.slot)))return
      const f:Flight={actor,unit,episode,revision:u.revision,generation:g?.r.generation??0,
        variant:g?.profile.variant??(unit===sample.lifting?.unit?sample.lifting.variant:undefined)??'default',profileRevision:g?.r.profileRevision??1,token:g?.r.token??episode,
        sequence:0,space:{city,room,level},anchor:legacy?JSON.stringify(['satchel',legacy.id]):JSON.stringify(['loose',unit]),
        start:m.toArray(),pose:m.toArray(),elapsed:0,velocity:(legacy?.velocity??(g?.sampledVelocity?g.velocity:sample.velocity??new V())).toArray(),
        spin:(legacy?.spin??g?.spin??new V()).toArray(),pending:true}
      if(legacy)f.bag=legacy.id
      if(g){
        g.writing=true;g.measured=time
        if(g.sample.use||g.receiving)this.event(g,'interrupted',episode,'hit')
      }
      roots.set(f,g)
    }
    const worn=sample.worn
    if(worn&&this.find(worn.unit)?.phase!=='attached')capture(worn.unit,worn.pose)
    const lifting=sample.lifting
    if(lifting&&this.find(lifting.unit)?.phase!=='attached')capture(lifting.unit,lifting.pose)
    if(bag)capture(bag.unit,bag.pose,this.find(bag.unit),bag)
    for(const g of [...this.byToken.values()]){
      if(g.r.actor!==actor||g.writing)continue
      if(g.phase!=='attached'&&!g.partner||g.receiving&&g.partner){
        this.cancel(g.r.token,'hit',time);continue
      }
      if(g.profile.release==='control'){this.cancel(g.r.token,'hit',time);continue}
      if(g.r.kept)continue
      capture(g.r.unit,g.pose??g.world,g)
    }
    for(const [unit,g] of this.revoked)if(g.r.actor===actor&&g.measured===time&&!g.writing&&!g.r.kept&&
      !this.find(unit)&&!this.flights.has(unit)&&inventory.get(unit)?.revision===g.revision){
      this.revoked.delete(unit)
      capture(unit,g.pose??g.world,g)
    }
    const ordinary:Flight[]=[]
    for(const [f,g] of roots){
      const drop=f.bag!==undefined?bag?.drop:g?.profile.release==='tether'?g.r.releaseHandle:undefined
      if(!drop){
        if(this.issued(f)===undefined)ordinary.push(f)
        continue
      }
      if(drop(placement(f))){
        const u=inventory.get(f.unit)!
        if('xyz' in u.place&&u.place.anchor===f.anchor){
          f.sequence=inventory.history(f.unit).at(-1)?.sequence??0;f.revision=u.revision;delete f.pending
        }
      }
    }
    if(ordinary.length)commit(inventory,ordinary,minute)
    for(const [f,g] of roots){
      this.flights.set(f.unit,f)
      this.launched.set(f.unit,time)
      if(g){
        const {project,ring,line}=g.r
        if(project||line)this.projections.set(f.unit,m=>{
          project?.(m)
          if(ring&&line){
            const a=new V(0,-.055,0).applyMatrix4(m),b=ring()
            line(leadPath(a,b),a.distanceTo(b)>=1)
          }
        })
        g.revision=f.revision
        this.end(g,'hit')
      }else if(!f.pending)this.emitFlight(f,'release',time)
      if(!f.pending)this.emitFlight(f,'dropped',time)
    }
    this.checkpoint()
    return yes(actor)
  }
  settled(unit:string,sample:{minute:number,time:number}){
    const f=this.flights.get(unit)
    if(!f||f.pending||!matches(f,this.inventory))return no(unit,'stale')
    if(!f.target||!f.pose.every((n,i)=>Math.abs(n-f.target![i])<1e-7))return no(unit,'unavailable')
    if(!commit(this.inventory,[f],sample.minute,true))return no(unit,'unavailable')
    this.flights.delete(unit);this.projections.delete(unit)
    this.emitFlight(f,'settled',sample.time);this.checkpoint()
    return yes(unit)
  }
  fall(dt:number,time:number,minute:number,terrain:Terrain){
    if(this.closed||!Number.isFinite(dt)||dt<0)return
    for(const [unit,f] of this.flights){
      if(!matches(f,this.inventory)){
        this.flights.delete(unit);this.projections.delete(unit);this.launched.delete(unit);continue
      }
      if(f.pending){
        if(f.bag!==undefined){
          if(!terrain.retryBag?.(f.bag,f.unit,placement(f)))continue
          f.revision=this.inventory.get(unit)!.revision
          f.sequence=this.inventory.history(unit).at(-1)?.sequence??0
          delete f.pending
          this.emitFlight(f,'release',time)
         }else{
          const issued=this.issued(f)
          if(issued===false||issued===undefined&&!commit(this.inventory,[f],minute))continue
          this.emitFlight(f,'release',time)
        }
        this.emitFlight(f,'dropped',time)
        this.checkpoint()
      }
      const u=this.inventory.get(unit)!
      const binding=this.registry.current.get(profileKey(u.def.kind,f.variant))
      if(!binding||binding.revision!==f.profileRevision)continue
      const done=descend(f,binding.profile,terrain,this.launched.get(unit)===time?0:dt)
      this.launched.delete(unit)
      safely(()=>this.projections.get(unit)?.(new M().fromArray(f.pose)))
      if(done)this.settled(unit,{time,minute})
    }
  }
  advance(dt:number){this.revoked.clear();this.registry.advance(dt)}
  audit(){return freeze({timers:this.registry.pending(),reservations:this.byToken.size,observers:this.listeners.size})}
  interrupt(time?:number){
    for(const g of this.byToken.values()){
      if(g.phase!=='attached')this.cancel(g.r.token,'interrupted',time)
      else if(g.receiving){
        // Custody was published. Cancel the exchange only, keeping the
        // recipient's hand attached through the remainder of the lift.
        g.receiving=false
        this.event(g,'interrupted','exchange','cancel',undefined,time)
      }
    }
  }
  save(){
    const rows=new Map(this.saved)
    for(const g of this.byToken.values())if(g.phase==='attached'&&g.pose){
      const {actor,unit,level,support='',variant='default',profileRevision}=g.r
      rows.set(unit,{actor,unit,level,support,variant,profileRevision,side:g.side,revision:g.revision,
        pose:g.pose.toArray(),sequence:g.sequence??0})
    }
    return {active:[...rows.values()],flights:structuredClone([...this.flights.values()])}
  }
  dispose(){
    if(this.closed)return
    this.closed=true;this.off()
    for(const g of [...this.byToken.values()].reverse())this.end(g,'release')
    this.revoked.clear();this.launched.clear();this.flights.clear();this.projections.clear();this.episodes.clear()
    this.registry.dispose();this.listeners.clear();this.saved.clear()
  }
}

// Test new geometry on a detached copy at the actual stance. A refusal
// cannot disturb either pole cache or the arm masks of the live body.
function dryFit(p:Plan){
  const {r,contacts,world,profile}=p
  if(!contacts.length)return true
  const model=clone(r.body.model)
  model.matrixAutoUpdate=false
  r.body.model.updateWorldMatrix(true,true)
  model.matrix.copy(r.body.model.matrixWorld);model.updateMatrixWorld(true)
  const h:Body={...r.body,...inspectRig(model),model,history:[],listeners:new Set()}
  const anchor=contactFrame(p,world)
  for(const {side,local} of contacts){
    const fit=fitContact(h,{side,socket:'palm',object:r.unit,part:profile.patches[side].part,
      revision:r.partRevision,level:r.level,local,frame:anchor,sweep:(a,b,d)=>r.sweep!(a,b,d,'hand',r.level)?.fraction})
    if(fit.status!=='fit'||separation(h,side,profile,anchor)<-.002)return false
  }
  return true
}
// The primary palm is authoritative for a free load. Every secondary is
// compared against that result as well as the requested world-space patch.
function measure(g:Grip){
  const {r,profile,world,contacts}=g,h=r.body
  let pose=world
  g.residuals=[]
  for(const [i,{side,local}] of contacts.entries()){
    const socket=readSocket(h,'palm'+side)
    if(!socket.position||!socket.rotation||g.layer.results[i].status!=='fit')return
    const actual=frame(socket.position,socket.rotation.normalize())
    if(!i&&r.mode!=='worn'&&profile.release!=='control')
      pose=actual.clone().multiply(local.clone().invert())
    const targets=[world,pose].map(m=>contactFrame(g,m).clone().multiply(local))
    const position=Number(Math.max(...targets.map(t=>point(actual).distanceTo(point(t)))).toFixed(12))
    const angle=Number(Math.max(...targets.map(t=>rotation(actual).angleTo(rotation(t)))).toFixed(12))
    const gap=separation(h,side,profile,contactFrame(g,g.phase==='attached'?pose:world))
    if(!withinFit(position,angle)||!Number.isFinite(gap)||gap<-.002)return
    g.residuals.push({side,position,angle,gap})
  }
  g.position=Math.max(0,...g.residuals.map(v=>v.position))
  g.angle=Math.max(0,...g.residuals.map(v=>v.angle))
  g.gap=contacts.length?Math.min(...g.residuals.map(v=>v.gap)):0
  return pose
}
type Geometry=Pick<Plan,'r'|'side'|'profile'|'contacts'>
function maskFor(p:Geometry){
  return p.contacts.length?Object.assign({},...p.contacts.map(c=>masks[c.side])):{Chest:0}
}
function contactFrame(g:Geometry,world:M){
  return g.profile.attachment==='back'?webbing(g.r.body):world
}
function locate(g:Geometry,fixed:M|undefined,preferred:number,from?:M,preflight=false){
  const {r,profile,side,contacts}=g,h=r.body
  let obstacle:Hit|undefined
  const mounted=r.mode==='worn'
  const count=fixed||mounted?1:13
  for(let i=-1;i<count;i++){
    if(i===preferred)continue
    const offset=i<0?preferred:i
    const world=mounted?worn(h,profile,side):fixed??transport(h,profile,side,offset)
    if(profile.clearance){
      const gap=point(world).y+profile.clearance-(r.hat?.()??hatHeight(h))
      if(gap<.05-1e-8){
        if(fixed)continue
        world.elements[13]+=.05-gap
      }
    }
    const anchor=contactFrame(g,world)
    let valid=true
    for(const {side,local} of contacts){
      const goal=anchor.clone().multiply(local)
      if(!reachable(h,side,goal)){valid=false;break}
      const at=point(goal),arm=h.bones['Arm'+side].getWorldPosition(new V())
      const hit=r.sweep!(arm,at,.055,'arm',r.level)??
        (preflight?r.sweep!(readSocket(h,'palm'+side).position!,at,.055,'hand',r.level):undefined)??
        (r.lens&&r.sweep!(r.lens(),at,0,'lens',r.level))
      if(hit){obstacle=hit;valid=false;break}
    }
    if(!valid)continue
    const hit=sweepLoad(profile,from??world,world,r)
    if(hit){obstacle=hit;continue}
    return {ok:true as const,world,offset}
  }
  return obstacle?no(r.unit,'blocked',obstacle.part):no(r.unit,'unreachable')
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
