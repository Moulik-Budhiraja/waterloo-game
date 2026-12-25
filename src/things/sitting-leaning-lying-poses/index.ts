import {transfers} from './transfers.ts'
import {movement,layout,clearVolume,envelope} from './transfer.ts'
import type {Vector3} from 'three'
import {sampleBody} from '../character-animation/rig.ts'
import {owns} from '../character-animation/layers.ts'
import {unload} from './pads.ts'
import type {Person} from '../../people.ts'
import {tracks} from './tracks.ts'
import {fit,channel} from './solve.ts'

export const profiles=()=>[...tracks.map(({name,number,variant,hands,keys})=>Object.freeze({
  name,number,variant,hands,entry:keys.slice(0,4),loop:[450,4450],exit:keys.slice(4),contact:250,unload:150
 })),...transfers.map(t=>Object.freeze({...t,...layout(t),entry:t.keys,loop:[layout(t).end,layout(t).end+4000],exit:t.keys.slice().reverse()}))]
export const bearing=(gap:number)=>gap>=-.002&&gap<=.005
export type Support={
  key:string,revision:number,slots:string[],height:number,floor:(x:number,z:number)=>number,
  furniture?:boolean,jacket?:()=>boolean,solids?:number[][],occupied?:(slot:string)=>boolean,
  rung?:number,permitted:boolean,valid:()=>boolean,clear:(variant:number,phase:string)=>boolean,
  measuredGap?:()=>number,returns:(()=>boolean)[],normal?:Vector3,depth?:number
}
export type Request={actor:string,generation:number,token:string,profile:number,variant?:number,seed:number,busy?:number,
  timing?:[number,number,number,number]}
export function planRest(person:Person,s:Support,r:Request){
  const refuse=(reason:string)=>({ok:false as const,actor:r.actor,profile:r.profile,part:s.key,patch:'seat',reason})
  const body=person.body
  if(!body||['Hips','ThighL','ThighR'].some(k=>owns(body,k))||body.controlled||body.released||body.id!==r.actor||body.generation!==r.generation)return refuse('body')
  if(!s.permitted||!s.valid()||!s.slots.length||!Number.isFinite(s.height)||!s.returns.some(f=>f()))return refuse('support')
  if(s.normal&&(!Number.isFinite(s.normal.lengthSq())||s.normal.y<=0||s.normal.lengthSq()<1e-8))return refuse('normal')
  const taken=(side:string)=>['Arm','Fore','Hand'].some(k=>owns(body,k+side))
  const busy=(r.busy??0)|(taken('L')?1:0)|(taken('R')?2:0)
  const times=r.timing??[250,450,150,350]
  if(times.length!==4||!times.every(t=>Number.isFinite(t)&&t>0)||times[0]>=times[1]||times[2]>=times[3])return refuse('timing')
  for(const variant of r.variant===undefined?[r.seed&1,1-(r.seed&1)]:[r.variant]){
    const transfer=transfers.find(t=>t.number===r.profile&&t.variant===variant)
    if(transfer){
      const {number:n,hands,keys}=transfer,couch=!!s.furniture
      const footprint=envelope(n,couch)
      if(r.timing||couch&&n!==14||n===12&&!s.jacket?.()||busy&hands||
        !clearVolume(s,footprint)||!['approach','entry','hold','exit'].every(p=>s.clear(variant,p)))continue
      const {end,patches,marks,duration}=layout(transfer,couch)
      const entry=couch?[[0,0,0],[250,1,18],[450,1,5],[930,1,keys.at(-2)![2]],[1590,1,keys.at(-1)![2]]]:keys
      const exit=couch?[0,660,1140,1290,1490]:n>=15?[0,450]:keys.map(k=>end-k[0]).reverse()
      return Object.freeze({ok:true as const,person,body,track:transfer,request:{...r,busy},times:[marks[0],end,0,duration],
        revision:s.revision,support:s,slots:[...s.slots],freeHands:3&~(hands|busy),footprint,
        root:entry.map(([ms])=>({ms,back:0})),entry,loop:[end,end+4000],exit,
        returns:s.returns.filter(f=>f()),patches})
    }
    const track=tracks.find(t=>t.number===r.profile&&t.variant===variant)
    const sweep=[-.51,-.02,-.86,.51,Math.max(1.95,s.height-person.group.position.y+1.35),.88]
    if(!track||!clearVolume(s,sweep)||track.hands&busy||!['approach','entry','hold','exit'].every(p=>s.clear(variant,p)))continue
    return Object.freeze({ok:true as const,person,body,track,request:{...r,busy},times:[...times],revision:s.revision,
      support:s,slots:[...s.slots],freeHands:3&~(track.hands|busy),
      sweep,root:track.keys.map(([ms,u])=>({ms,back:.45*u})),entry:track.keys.slice(0,4),loop:[450,4450],exit:track.keys.slice(4),
      returns:s.returns.filter(f=>f()),patches:['seat','thighL','thighR']})
  }
  return refuse('clearance or grip')
}
type Plan=Extract<ReturnType<typeof planRest>,{ok:true}>
type Sample=ReturnType<typeof fit>
type Event={actor:string,generation:number,token:string,sequence:number,time:number,type:string,profile:number,
  variant:number,slots:string[],revision:number,patch?:string,sample?:Sample}
type Handle={glance?:number,head?:{base:number,applied:number},release?:()=>void,motion?:ReturnType<typeof movement>,plan:Plan,arrival:number,sequence:number,last:number,started?:boolean,loaded:boolean,settled:boolean,
  exit?:number,back?:number,from?:number,blocked?:boolean,sample?:Sample,direct:boolean}
const fraction=(x:number,d:number)=>Math.min(1,Math.max(0,x/d))
export function createRest(){
  const live=new Map<string,Handle>(),listeners=new Set<(e:Event)=>void>()
  const pending=new Map<string,AbortController>()
  function cancelLoad(token:string){
    pending.get(token)?.abort()
    pending.delete(token)
  }
  async function prepare(plan:Plan,decode:(signal:AbortSignal)=>Promise<()=>void>,grant:()=>boolean,now:()=>number){
    const {token}=plan.request
    cancelLoad(token)
    const controller=new AbortController()
    pending.set(token,controller)
    try{
      const release=await decode(controller.signal)
      if(controller.signal.aborted||!startRest(plan,grant,now())){release();return false}
      live.get(token)!.release=release
      return true
    }catch{
      if(!controller.signal.aborted)emit({plan,arrival:0,last:0,sequence:0,loaded:false,settled:false,direct:false},'failed',now())
      return false
    }finally{if(pending.get(token)===controller)pending.delete(token)}
  }
  function emit(h:Handle,type:string,time:number,patch?:string){
    const {request,track,slots,revision}=h.plan
    const e=Object.freeze({...request,type,time,patch,variant:h.motion?.track.variant??track.variant,revision,slots,sequence:++h.sequence,sample:h.motion?.sample??h.sample})
    for(const l of [...listeners])l(e)
  }
  function startRest(plan:Plan,grant:()=>boolean,time:number,direct=false){
    const {request:r,support:s,track,person,body}=plan
    if(!Number.isFinite(time)||person.body!==body||live.has(r.token)||[...live.values()].some(h=>h.plan.body===body)||!grant()||s.revision!==plan.revision||
      !planRest(person,s,{...r,variant:track.variant}).ok)return false
    const h:Handle={plan,arrival:time,last:time,sequence:0,loaded:direct,settled:direct,direct}
    if(s.slots.length!==plan.slots.length||s.slots.some((k,i)=>k!==plan.slots[i]))return false
    if('footprint' in plan){
      if(direct)return false
      h.motion=movement(person,s,plan.track,time,r.busy??0,(type,t,key)=>emit(h,type,t,key))
    }
    live.set(r.token,h)
    if(!direct)emit(h,'ready',time)
    return true
  }
  function drop(h:Handle,time:number,type:string){
    live.delete(h.plan.request.token);unload(h.plan.person)
    h.release?.()
    h.motion?.release(time)
    if(h.loaded){h.loaded=false;emit(h,'release',time)}
    emit(h,type,time)
  }
  function clock(h:Handle,t:number){
    const [down,settle,up,end]=h.plan.times
    if(h.back!==undefined)return h.from!*(1-fraction(t-h.back,100))
    if(h.exit!==undefined){
      const d=t-h.exit
      return d<up?250+(h.from!-250)*(1-fraction(d,up)):250*(1-fraction(d-up,end-up))
    }
    const d=t-h.arrival
    return h.direct?450:d<down?250*fraction(d,down):250+200*fraction(d-down,settle-down)
  }
  function endRest(token:string,cause:string,time:number){
    const h=live.get(token)
    if(!h||time<h.last)return false
    if(['lost','takeover','dispose'].includes(cause)){drop(h,time,cause);return true}
    if(h.motion)return h.motion.exit(time,cause==='move'||cause==='cancel')
    if(h.exit!==undefined||h.back!==undefined)return false
    if(h.loaded&&!h.plan.support.returns.some(f=>f())){
      if(!h.blocked){h.blocked=true;emit(h,'exitBlocked',time)}
      return false
    }
    h.from=clock(h,time)
    if(h.loaded){h.blocked=false;h.exit=time}
    else{h.back=time;emit(h,cause==='missed'?'missed':'cancelled',time)}
    return true
  }
  function sampleRest(token:string,time:number){
    const h=live.get(token)
    if(!h||time<h.last)return
    const {support:s,track,person,body,times:[down,settle,up,end]}=h.plan
    if(body.id!==h.plan.request.actor||body.generation!==h.plan.request.generation||body.controlled||person.body!==body||body.released||s.revision!==h.plan.revision||!s.valid()||track.number===12&&!s.jacket?.()){
      drop(h,time,body.controlled?'takeover':'lost');return
    }
    if(!h.started&&!h.direct){h.started=true;emit(h,'started',h.arrival)}
    if(h.motion){
      h.last=time
      const sample=h.motion.step(time)
      if(time>=h.motion.done)drop(h,h.motion.done,'finished')
      return sample
    }
    if(h.blocked&&time>h.last)endRest(token,'exit',time)
    const draw=(t:number)=>h.sample=fit(person,track,s,clock(h,t),t,h.plan.request.busy)
    if(!h.direct&&h.back===undefined&&h.exit===undefined){
      const at=h.arrival+down
      if(!h.loaded&&time>=at){
        const sample=draw(at)
        if(!s.clear(track.variant,'contact')||!sample.gaps.every(bearing)||s.measuredGap&&!bearing(s.measuredGap()))endRest(token,'missed',at)
        else{h.loaded=true;emit(h,'contact',at)}
      }
      if(h.loaded&&!h.settled&&time>=h.arrival+settle&&h.exit===undefined){
        h.settled=true;draw(h.arrival+settle);emit(h,'supported',h.arrival+settle)
      }
    }
    if(h.exit!==undefined&&h.loaded&&time>=h.exit+up){
      draw(h.exit+up);h.loaded=false;emit(h,'release',h.exit+up)
    }
    const done=h.exit!==undefined?h.exit+end:h.back!==undefined?h.back+100:Infinity
    h.last=time
    draw(Math.min(done,time))
    if(h.head){
      if(person.bones.Head.rotation.x===h.head.applied)person.bones.Head.rotation.x=h.head.base
      h.head=undefined
    }
    if(h.glance!==undefined){
      const dt=time-h.glance
      if(dt>=1150||h.exit!==undefined||owns(body,'Head'))h.glance=undefined
      else if(dt>=0){
        const u=dt<=550?dt/550:(1150-dt)/600
        const base=person.bones.Head.rotation.x
        h.head={base,applied:base-Math.PI/18*u*u*(3-2*u)}
        person.bones.Head.rotation.x=h.head.applied
        sampleBody(body,time/1000)
      }
    }
    if(time>=done)drop(h,done,'finished')
    return h.sample
  }
  function detach(token:string){
    const h=live.get(token)
    if(!h)return
    live.delete(token);unload(h.plan.person);h.release?.()
  }
  return {startRest,sampleRest,endRest,planRest,profiles,prepare,cancelLoad,detach,
    freeHands(token:string){
      const h=live.get(token)
      if(!h||h.exit!==undefined||h.back!==undefined||!(h.motion?h.motion.sample?.ms===h.plan.times[1]:h.settled))return 0
      return 3&~((h.motion?.track??h.plan.track).hands|(h.plan.request.busy??0))
    },
    glance(token:string,time:number){
      const h=live.get(token)
      if(!h?.settled||time<h.last||h.exit!==undefined||h.glance!==undefined||owns(h.plan.body,'Head'))return false
      h.glance=time;return true
    },
    changeRest(token:string,variant:number,time:number){
      const h=live.get(token)
      if(!h?.motion||h.plan.support.revision!==h.plan.revision)return false
      const preview=planRest(h.plan.person,h.plan.support,{...h.plan.request,variant})
      return preview.ok&&h.motion.change(variant,time)
    },
    travel(token:string,time:number){
      const h=live.get(token)
      return h&&!h.motion?channel(h.plan.track.keys,clock(h,time)).travel:0
    },
    readRest:(token:string)=>live.get(token)?.motion?.sample??live.get(token)?.sample,
    subscribeRest(l:(e:Event)=>void){listeners.add(l);return ()=>listeners.delete(l)},
    dispose(){listeners.clear();for(const token of pending.keys())cancelLoad(token);for(const token of live.keys())detach(token)}}
}
