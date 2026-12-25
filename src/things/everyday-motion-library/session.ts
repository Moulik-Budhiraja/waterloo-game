import {Vector3} from 'three'
import {listMotions,type Lease} from './index.ts'
import {masks,playLayer,setTargets,stopLayer,stableSeed} from '../character-animation/layers.ts'
import {subscribeBody,type Body,type Marker} from '../character-animation/rig.ts'
import type {Target} from '../character-animation/hands.ts'

export function selectMotion({id,months=300,width,height,slot=stableSeed('typing',id)%128}:{
  id:string,months?:number,width?:number,height?:number,slot?:number}){
  const w=Math.round((width??0)*1e6),h=Math.round((height??0)*1e6)
  const inferred=width===undefined&&height===undefined
  if(!id||!Number.isSafeInteger(months)||months<0||!Number.isInteger(slot)||slot<0||slot>=128||
      !inferred&&!(w>0&&w<h&&Number.isSafeInteger(h)))return {refusal:'invalid'}
  const age=months<216?'youth':months<780?'adult':'older'
  const build=inferred?'regular':w*100<h*20?'narrow':w*100<h*24?'regular':'broad'
  const key='everyday-motion-library/typing/'+age+'-'+build+'-'+'abcd'[slot%4]+'/solo'
  return listMotions(row=>row.key===key).length?{key,slot,inferred}:{refusal:'missing'}
}
type Owner={body:Body,token:string,start:number,ready:boolean,eligible:boolean,revision:number,
  targets:(t:number)=>Target[],pose:(time:number)=>void,signal:AbortSignal}
type Event=Marker & {key:string,role:string,revision:number,errors:number[][]}
function frames(l:Lease,owner:Owner,t:number){
  const targets=owner.targets(t)
  if(targets.length!==2||!targets.every(a=>a.sweep&&a.part&&a.level&&a.object&&a.revision===owner.revision&&
    a.allowed!==false&&a.frame.elements.every(Number.isFinite)&&a.frame.determinant()>0))return
  return targets.map(a=>({...a,pole:new Vector3(a.side==='L'?-l.variant.pole:l.variant.pole,-l.asset.motion.recipe.poleDown,0)}))
}
export function startMotion(l:Lease,owner:Owner){
  const {body,token,start,signal}=owner
  if(!owner.eligible||!owner.ready||signal.aborted||l.closed||body.released)return {refusal:'refused'} as const
  const targets=frames(l,owner,0)
  if(!targets)return {refusal:'invalid targets'} as const
  const result=playLayer(body,{token,start,rate:1,kind:'gesture',mask:masks.upper,loop:true,targets,
    clip:{duration:l.row.duration,markers:l.asset.motion.recipe.markers,sample:l.compile(body)}})
  if(!result.accepted)return {refusal:result.refusal} as const
  const layer=result.layer
  const listeners=new Set<(e:Event)=>void>()
  const session={owner,layer,lease:l,listeners,time:start,closed:false}
  const abort=()=>stopMotion(session,'aborted')
  const unsubscribe=subscribeBody(body,e=>{
    if(e.token!==token)return
    if(e.type==='marker'&&(!layer.confirmed||layer.results.length!==2||layer.results.some(r=>r.status!=='fit')))return
    const event={...e,time:Math.round(e.time*1e6)/1e6,key:l.row.key,role:l.asset.motion.recipe.role,revision:owner.revision,
      errors:layer.results.map(r=>[r.position??Infinity,r.angle??Infinity])}
    for(const listener of listeners)listener(event)
    if(e.type==='cancelled'||e.type==='finished'){
      signal.removeEventListener('abort',abort)
      unsubscribe();listeners.clear();session.closed=true;l.release()
    }
  })
  signal.addEventListener('abort',abort,{once:true})
  return {session} as const
}
export type Session=NonNullable<ReturnType<typeof startMotion>['session']>
export function observeMotion(s:Session,listener:(e:Event)=>void){
  if(!s.closed)s.listeners.add(listener)
  return ()=>s.listeners.delete(listener)
}
export function stopMotion(s:Session,cause:string,time=s.time){
  return stopLayer(s.layer,cause,time)
}
// Split large owner updates before posing, so fit is current at each crossing.
export function updateMotion(s:Session,time:number){
  const {layer,owner,lease}=s
  const end=Math.round((time-owner.start)*1e6)
  if(s.closed||!Number.isSafeInteger(end)||end<Math.round((s.time-owner.start)*1e6))return false
  const period=Math.round(lease.row.duration*1e6)
  const from=Math.round((s.time-owner.start)*1e6)
  function step(us:number){
    s.time=owner.start+us/1e6
    const next=!lease.closed&&owner.eligible&&owner.ready&&frames(lease,owner,(us%period)/1e6)
    if(!next||!setTargets(layer,next)){stopMotion(s,'refused');return false}
    owner.pose(s.time)
    return !layer.ended
  }
  for(let i=Math.floor(from/period);i<=Math.floor(end/period);i++)for(const m of layer.clip.markers!){
    const at=i*period+Math.round(m.time*1e6)
    if(at>from&&at<end&&!step(at))return false
  }
  return step(end)
}
export function restoreMotion(record:{key:string,revision:number,elapsed:number},lease:Lease,owner:Owner){
  if(record.key!==lease.row.key||record.revision!==lease.row.revision||!(record.elapsed>=0&&Number.isFinite(record.elapsed)))return {refusal:'stale'}
  const result=startMotion(lease,owner)
  if(!result.session)return result
  const s=result.session
  s.layer.cursor=record.elapsed+1e-12
  s.time=owner.start+record.elapsed
  return updateMotion(s,s.time)?result:{refusal:'refused'}
}
