import {Quaternion,Vector3} from 'three'
import {stableSeed,smoothWeight} from '../character-animation/layers.ts'
import {listMotions,type Lease} from './index.ts'
import type {Body} from '../character-animation/rig.ts'

type Choice={id:string,token?:string,partnerId?:string,family?:string,role?:string,months?:number,width?:number,height?:number,
  slot?:number,signal?:AbortSignal,ongoing?:boolean,freePhase?:boolean,variableRate?:boolean,locked?:boolean,
  ages?:{min:number,max:number,age:string}[]}
const pools=new Map<string,Set<number>>()
export function releaseSlots(){
  for(const release of [...cleanups])release()
}
const cleanups=new Set<()=>void>()
export function selectMotion(q:Choice){
  const {id,months=300,width,height,family='typing',role=family==='hug'?'lead':'solo',signal}=q
  const actor=q.partnerId?JSON.stringify([id,q.partnerId]):id
  const draw=q.slot??(stableSeed(family,actor)&127)
  const w=Math.round((width??0)*1e6),h=Math.round((height??0)*1e6)
  const inferred=width===undefined&&height===undefined
  if(!id||!Number.isSafeInteger(months)||months<0||!Number.isInteger(draw)||draw<0||draw>=128||
    !inferred&&!(w>0&&w<h&&Number.isSafeInteger(h)))return {refusal:'invalid'} as const
  if(signal?.aborted)return {refusal:'aborted'} as const
  let age=months<216?'youth':months<780?'adult':'older'
  if(q.ages){
    const ranges=q.ages.slice().sort((a,b)=>a.min-b.min)
    if(ranges.some(({min,max},i)=>!Number.isSafeInteger(min)||!Number.isSafeInteger(max)||min<0||min>=max||i&&min<ranges[i-1].max))return {refusal:'invalid'} as const
    const match=ranges.find(a=>months>=a.min&&months<a.max)
    if(!match)return {refusal:'ineligible'} as const
    age=match.age
  }
  const build=inferred?'regular':w*100<h*20?'narrow':w*100<h*24?'regular':'broad'
  const pool=pools.get(family)??new Set<number>()
  let index=draw
  for(let probe=1;pool.has(index);probe++)index=128*Math.floor(probe/128)+((draw+probe)%128)
  const slot=index%128,block=Math.floor(index/128)
  const variant=age+'-'+build+'-'+'abcd'[slot%4]
  const row=listMotions(r=>r.key.split('/')[1]===family&&r.variant===variant&&r.role===role)[0]
  if(!row)return {refusal:'missing'} as const
  const ambient=!q.locked&&role==='solo'&&!q.partnerId
  const phase=ambient&&q.ongoing&&q.freePhase?slot/128:0
  const rate=ambient&&q.variableRate ? .94+.12*slot/127 : 1
  function release(){
    if(!cleanups.delete(release))return
    signal?.removeEventListener('abort',release)
    pool.delete(index)
    if(!pool.size)pools.delete(family)
  }
  pools.set(family,pool);pool.add(index);cleanups.add(release)
  signal?.addEventListener('abort',release,{once:true})
  return Object.freeze({id,key:row.key,revision:row.revision,slot,block,inferred,rate,phase,
    shift:!q.locked&&!phase&&rate===1?(slot/127-.5)*.10:0,locked:!!q.locked,release,get closed(){return !cleanups.has(release)}})
}
export type Allocation=Extract<ReturnType<typeof selectMotion>,{key:string}>
export function selectBatch(requests:Choice[]){
  const compare=(a:string,b:string)=>a<b?-1:a>b?1:0
  return requests.slice().sort((a,b)=>compare(a.id,b.id)||compare(a.token??'',b.token??'')).map(selectMotion)
}
const up=new Vector3(0,1,0)
export function sampler(l:Lease,body:Body,a?:Allocation,entry=0){
  const raw=l.compile(body),duration=l.row.duration,r=l.asset.motion.recipe
  const effort=r.effort??.2,original=l.variant.peak,peak=original+(a?.shift??0)*effort
  const prep=(t:number,p:number)=>smoothWeight(t<p?t/p:(effort-t)/(effort-p))
  const sample=(elapsed:number)=>{
    const clock=Math.max(0,elapsed-entry)*(a?.rate??1)+(a?.phase??0)*duration
    const t=r.loop?clock%duration:Math.min(clock,duration)
    const pose=raw(t)
    if(a?.shift&&t<effort){
      // Remove the baked turn at the two adjacent keys, retaining pitch and tool yaw.
      const lo=Math.max(Math.floor(t*100)/100,t>=original?original:0)
      const hi=Math.min(Math.floor(t*100+1)/100,t<original?original:effort)
      const baked=prep(lo,original)+(prep(hi,original)-prep(lo,original))*(t-lo)/(hi-lo)
      pose.Chest.premultiply(new Quaternion().setFromAxisAngle(up,.05*(baked-prep(t,peak))))
    }
    return pose
  }
  return {sample,peak}
}
