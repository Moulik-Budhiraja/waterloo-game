import {Quaternion,Vector3} from 'three'
import {type Lease} from './index.ts'
import {masks,pairBodies,smoothWeight,type Request,type Layer,playLayer,setTargets,stopLayer} from '../character-animation/layers.ts'
import {subscribeBody,type Body,type Marker} from '../character-animation/rig.ts'
import {fitContact,type Target} from '../character-animation/hands.ts'

import {sampler,type Allocation} from './rhythm.ts'
export {selectMotion,selectBatch} from './rhythm.ts'
export type Owner={body:Body,token:string,start:number,ready:boolean,eligible:boolean,revision:number,
  targets:(t:number)=>Target[],pose:(time:number)=>void,signal:AbortSignal,enter?:boolean,
  allocation?:Allocation,rebind?:boolean,bodyRevision?:number,slot?:number,gazeOwned?:boolean,partner?:{lease:Lease,owner:Owner}}
type Event=Marker & {key:string,role:string,revision:number,errors:number[][]}
type Track={owner:Owner,lease:Lease,layer:Layer,revision:number,identity:string}
export type Session={owner:Owner,lease:Lease,layer:Layer,tracks:Track[],time:number,start:number,
  closed:boolean,exiting:boolean,confirmed:boolean,listeners:Set<(e:Event)=>void>,off:(()=>void)[],silent:boolean}
const reserved=new WeakMap<Body,Session>()
const active=new Set<Session>()
const assigned=new WeakSet<Allocation>()
export function disposeSessions(){
  for(const s of active)stopMotion(s,'release')
}
function identity(targets:Target[]){
  return JSON.stringify(targets.map(t=>[t.side,t.object,t.part,t.level,t.socket,t.revision]))
}
function frames(l:Lease,owner:Owner,t:number){
  const targets=owner.targets(t)
  if(targets.length!==2||!targets.every(a=>a.sweep&&a.part&&a.level&&a.object&&a.revision===owner.revision&&
    a.allowed!==false&&a.frame.elements.every(Number.isFinite)&&a.frame.determinant()>0))return
  return targets.map(a=>({...a,pole:new Vector3(a.side==='L'?-l.variant.pole:l.variant.pole,-l.asset.motion.recipe.poleDown,0)}))
}
// Probe an isolated copy of just the two chains. A failed request must
// never take a layer from the incumbent or write the live skeleton.
function preflight(body:Body,targets:Target[]){
  const chest=body.bones.Chest
  chest.updateWorldMatrix(true,false)
  const parent=chest.clone(false)
  parent.matrixAutoUpdate=false
  parent.matrix.copy(chest.matrixWorld)
  const bones:Body['bones']={...body.bones,Chest:parent}
  const probe={...body,bones}
  for(const target of targets){
    let last=parent
    for(const joint of ['Arm','Fore','Hand']){
      const name=joint+target.side
      const copy=body.bones[name].clone(false)
      bones[name]=copy
      last.add(copy)
      last=copy
    }
    const result=fitContact(probe,target)
    if(result.status!=='fit')return result.status
  }
}
export function approach(t:number,first:number){
  return first*smoothWeight(t/.6)+(1-first)*smoothWeight((t-.6)/.3)
}
function emit(s:Session,a:Track,type:string,cause='',cycle=0){
  if(s.silent)return
  const {body,token}=a.owner
  const event={type,cause,cycle,actor:body.id,generation:body.generation,token,time:Math.round(s.time*1e6)/1e6,
    key:a.lease.row.key,role:a.lease.row.role,revision:a.revision,sequence:body.sequence??0,
    side:a.layer.targets?.[0]?.side??'R',part:a.layer.targets?.[0]?.part??'',landing:false,
    position:a.layer.results[0]?.actual?.elements.slice(12,15)??[],
    errors:a.layer.results.map(r=>[r.position??Infinity,r.angle??Infinity])}
  for(const fn of s.listeners)fn(event)
}
function finish(s:Session,cause:string){
  if(s.closed)return false
  s.closed=true
  active.delete(s)
  if(s.owner.allocation){
    assigned.delete(s.owner.allocation)
    if(cause==='stream')s.silent=true
    else s.owner.allocation.release()
  }
  for(const off of s.off)off()
  for(const a of s.tracks){
    stopLayer(a.layer,cause,s.time)
    reserved.delete(a.owner.body)
    a.lease.release()
  }
  for(const a of s.tracks){
    if(s.confirmed&&!s.exiting)emit(s,a,'lost',cause)
    emit(s,a,cause==='finished'?'finished':'cancelled',cause)
  }
  s.listeners.clear()
  return true
}
function watch(s:Session,a:Track){
  const abort=()=>stopMotion(s,'aborted')
  a.owner.signal.addEventListener('abort',abort,{once:true})
  s.off.push(()=>a.owner.signal.removeEventListener('abort',abort),subscribeBody(a.owner.body,e=>{
    if(e.token===a.owner.token&&e.type==='cancelled'){
      s.time=e.time
      finish(s,e.cause)
    }
  }))
}
export function startMotion(l:Lease,owner:Owner){
  const r=l.asset.motion.recipe,pair=owner.partner
  if(!!r.roles!==!!pair||pair&&(pair.lease.asset!==l.asset||pair.lease.row.variant!==l.row.variant||
    l.row.role!=='lead'||pair.lease.row.role!=='reply'||pair.owner.start!==owner.start))return {refusal:'invalid partner'} as const
  const allocation=owner.allocation
  if(allocation&&assigned.has(allocation))return {refusal:'busy'} as const
  if(allocation&&(allocation.closed||allocation.key!==l.row.key||allocation.revision!==l.row.revision||
    (pair||owner.enter)&&allocation.phase))return {refusal:'stale'} as const
  const participants=[{lease:l,owner},...pair?[pair]:[]]
  const entry=!pair&&owner.enter ? .2 : 0,start=owner.start+entry
  const requests:Request[]=[]
  for(const [i,{owner:o,lease}] of participants.entries()){
    if(reserved.has(o.body))return {refusal:'busy'} as const
    if(!o.eligible||!o.ready||!o.token||!Number.isFinite(o.start)||o.signal.aborted||lease.closed||o.body.released)return {refusal:'refused'} as const
    const targets=frames(lease,o,(allocation?.phase??0)*lease.row.duration)
    if(!targets)return {refusal:'invalid targets'} as const
    const refusal=preflight(o.body,targets)
    if(refusal)return {refusal} as const
    const {sample}=sampler(lease,o.body,allocation,entry)
    const mask={...masks.upper}
    if(o.gazeOwned)delete mask.Head
    requests.push({token:o.token,start:o.start,rate:1,kind:pair?'paired':r.family==='typing'?'gesture':'held',mask,
      loop:!pair&&!entry&&!allocation,targets,envelope:pair?t=>approach(t,r.weights![i]):entry?t=>smoothWeight(t/entry):undefined,
      clip:{duration:entry||allocation&&!pair?Number.MAX_SAFE_INTEGER:lease.row.duration,sample}})
  }
  const layers=pair?pairBodies(owner.body,pair.owner.body,[requests[0],requests[1]]):[playLayer(owner.body,requests[0]).layer]
  if(!layers?.[0])return {refusal:'occupied'} as const
  const tracks=participants.map((p,i)=>({...p,layer:layers[i]!,revision:p.owner.revision,identity:identity(requests[i].targets!)}))
  const session:Session={tracks,layer:layers[0],owner,lease:l,listeners:new Set(),time:owner.start,start,
    closed:false,exiting:false,confirmed:false,off:[],silent:false}
  active.add(session)
  if(allocation)assigned.add(allocation)
  for(const a of tracks){reserved.set(a.owner.body,session);watch(session,a)}
  return {session} as const
}
export function observeMotion(s:Session,listener:(e:Event)=>void){
  if(!s.closed)s.listeners.add(listener)
  return ()=>s.listeners.delete(listener)
}
export function stopMotion(s:Session,cause:string,time=s.time){
  if(s.closed)return false
  s.time=time
  return finish(s,cause)
}
function part(s:Session){
  s.exiting=true
  stopLayer(s.layer,'finished',s.time)
  for(const a of s.tracks){
    const pose=a.layer.displayed
    const result=playLayer(a.owner.body,{kind:'paired',token:a.owner.token,mask:a.layer.mask,start:s.time,rate:1,
      clip:{duration:.8,sample:()=>pose},envelope:t=>1-smoothWeight(t/.8)})
    if(!result.accepted)return finish(s,'interrupted')
    a.layer=result.layer
    emit(s,a,'released')
  }
  s.layer=s.tracks[0].layer
}
// Logical markers are gated after BOTH solves. A rig marker can arrive
// before the second actor has been posed and cannot authorize an effect.
export function updateMotion(s:Session,time:number){
  const us=(t:number)=>Math.round((t-s.start)*1e6)
  const end=us(time),from=us(s.time),period=Math.round(s.lease.row.duration*1e6)
  if(s.closed||!Number.isSafeInteger(end)||end<from)return false
  const r=s.lease.asset.motion.recipe
  const rate=s.owner.allocation?.rate??1,offset=(s.owner.allocation?.phase??0)*period
  function step(at:number,marker='',cycle=0){
    s.time=at===end ? time : Math.round((s.start+at/1e6)*1e6)/1e6
    const t=(r.loop?(Math.max(0,at)*rate+offset)%period:Math.max(0,at))/1e6
    for(const a of s.tracks){
      const o=a.owner
      if(s.owner.allocation?.closed||a.lease.closed||!o.eligible||!o.ready||o.body.released||o.revision!==a.revision){finish(s,'refused');return false}
      if(s.exiting)continue
      const next=frames(a.lease,o,t)
      if(!next||identity(next)!==a.identity||!setTargets(a.layer,next)){finish(s,'refused');return false}
    }
    for(const a of s.tracks)a.owner.pose(s.time)
    if(s.closed)return false
    const fit=s.tracks.every(a=>a.layer.confirmed&&a.layer.results.length===2&&a.layer.results.every(r=>r.status==='fit'))
    if(at>=0&&r.loop&&!fit||marker==='together'&&!fit){finish(s,'miss');return false}
    if(marker){
      if(marker==='together'){s.confirmed=true;emit(s,s.tracks[0],'fitted')}
      emit(s,s.tracks[0],'marker',marker,cycle)
      if(marker==='part')part(s)
      if(marker==='end')finish(s,'finished')
    }
    return !s.closed
  }
  if(s.layer.sampled===undefined&&!s.exiting)for(const a of s.tracks){emit(s,a,'started');emit(s,a,'entry')}
  if(from<0&&end>0&&!step(0))return false
  let last=NaN
  for(let i=Math.max(0,Math.floor((from*rate+offset)/period)-1);i<=(r.loop?Math.floor((end*rate+offset)/period)+1:0);i++)for(const m of r.markers){
    const at=Math.round((i*period+Math.round(m.time*1e6)-offset)/rate)
    if(at>0&&at>from&&at<=end){
      if(!step(at,m.name,i))return false
      last=at
    }
  }
  return last===end||step(end)
}
export function saveMotion(s:Session){
  const a=s.owner.allocation,rate=a?.rate??1,phase=a?.phase??0
  return {key:s.lease.row.key,revision:s.lease.row.revision,elapsed:s.time-s.owner.start,start:s.owner.start,
    cycle:Math.floor(Math.max(0,s.time-s.start)*rate/s.lease.row.duration+phase),cursor:s.layer.cursor,slot:a?.slot??s.owner.slot,block:a?.block,rate,phase,shift:a?.shift,
    exit:s.exiting?s.tracks.map(a=>Object.fromEntries(Object.entries(a.layer.clip.sample!(0)).map(([n,q])=>[n,q.toArray()]))):undefined,
    actors:s.tracks.map(a=>({id:a.owner.body.id,generation:a.owner.body.generation,seed:a.owner.body.seed,
      role:a.lease.row.role,token:a.owner.token,bodyRevision:a.owner.bodyRevision,identity:a.identity}))}
}
export function restoreMotion(record:{key:string,revision:number,elapsed:number}&Partial<ReturnType<typeof saveMotion>>,lease:Lease,owner:Owner){
  const a=owner.allocation
  if(record.block!==undefined&&(!a||record.slot!==a.slot||record.block!==a.block||record.rate!==a.rate||
    record.phase!==a.phase||record.shift!==a.shift))return {refusal:'stale'}
  if(record.key!==lease.row.key||record.revision!==lease.row.revision||!(record.elapsed>=0&&Number.isFinite(record.elapsed))||
    record.start!==undefined&&record.start!==owner.start)return {refusal:'stale'}
  const result=startMotion(lease,owner)
  if(!result.session)return result
  const s=result.session
  s.silent=true
  const current=saveMotion(s)
  if(owner.rebind&&record.actors&&a&&record.block!==undefined){
    // A streamed skin has a fresh binding generation. Keep all owner,
    // object and body revision checks, and never reuse the old lease.
    current.actors.forEach((actor,i)=>{actor.generation=record.actors![i]?.generation})
  }
  if(record.actors&&JSON.stringify(current.actors)!==JSON.stringify(record.actors)){
    finish(s,'stale');return {refusal:'stale'}
  }
  const time=owner.start+record.elapsed
  s.time=time
  if(lease.row.role==='lead'){
    s.confirmed=record.elapsed>=.9
    if(record.elapsed>=2.85){
      if(!record.exit||record.elapsed>=3.65){finish(s,'stale');return {refusal:'stale'}}
      s.time=owner.start+2.85
      for(const [i,a] of s.tracks.entries()){
        a.layer.displayed=Object.fromEntries(Object.entries(record.exit[i]).map(([n,q])=>[n,new Quaternion().fromArray(q)]))
      }
      part(s)
      s.time=time
    }
  }
  const ok=updateMotion(s,time)
  s.silent=false
  return ok?result:{refusal:'refused'}
}
