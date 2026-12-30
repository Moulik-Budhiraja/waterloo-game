import type {Person} from '../../people.ts'
import type {Support} from './index.ts'
import {transfers} from './transfers.ts'
import {poseTransfer} from './weight.ts'

export type Track=Pick<typeof transfers[number],"number"|"variant"|"hands"|"keys">&{fixture:{front:number}}
export const reclining=(n:number)=>n>=12&&n<=14
export function layout(t:Track,couch=false){
  const lean=t.number>=15,leg=reclining(t.number)
  const seat=couch?450:900,end=lean?1050:leg?seat+1140:seat
  const marks=lean?[450]:couch?[250,1590]:leg?[450,700,2040]:[450,700]
  const patches=lean?[t.number===15?'back':t.number===17&&!t.variant?'palms':'forearms']:
    [...(couch?[]:['brace']),'seat',...(leg?['recline']:[])]
  return {marks,patches,seat,end,contact:marks[0],duration:lean?450:couch?1490:end}
}

// Local swept envelope includes the pack, lateral roll, extended shoes and
// arms. The provider supplies solids excluding the intended bearing parts.
export function envelope(n:number,couch:boolean){
  if(couch)return [-1.12,0,-.3,1.12,1.9,.98]
  if(n>=15)return [-.47,0,n===15?-.35:-.84,.47,1.9,.49]
  return [-.59,0,-1.08,.59,1.9,1.16]
}
export function clearVolume(s:Support,box:number[]){
  return !s.solids?.some(b=>b.length!==6||!b.every(Number.isFinite)||
    [0,1,2].every(i=>b[i]<box[i+3]&&b[i+3]>box[i]))&&!s.slots.some(k=>s.occupied?.(k))
}

type Emit=(type:string,time:number,patch?:string)=>void
export function movement(person:Person,s:Support,first:Track,start:number,busy:number,emit:Emit){
  const couch=!!s.furniture,lean=first.number>=15
  const {marks,patches,end,seat}=layout(first,couch)
  let track=first,elapsed=0,next=0,last=start,done=Infinity,blocked=false,settled=false
  let change:{at:number,to:Track,duration:number,reverse?:number}|undefined
  let departure:{at:number,from:number,fast:boolean}|undefined
  let sample:ReturnType<typeof poseTransfer>|undefined
  const locks=new Set<string>()
  function pressure(key:string,on:boolean,time:number){
    if(locks.has(key)===on)return
    if(on)locks.add(key);else locks.delete(key)
    emit(on?'contact':'release',time,key)
  }
  function release(t:number){for(const k of locks)pressure(k,false,t)}
  function draw(ms:number,time:number,to?:Track,mix=0){
    elapsed=ms
    sample=poseTransfer(person,s,track,ms,time,busy,to,mix)
  }
  function exit(t:number,fast=false){
    if(departure||change?.reverse!==undefined||t<last)return false
    if(!fast&&locks.size&&!s.returns.some(f=>f())){
      if(!blocked)emit('exitBlocked',t)
      blocked=true;last=t;return false
    }
    blocked=false
    if(change&&!fast){change.reverse=t;return true}
    change=undefined
    const from=lean?Math.min(450,elapsed):Math.min(end,Math.max(elapsed,t-start))
    departure={at:t,from,fast:fast||!locks.size}
    if(lean||departure.fast)release(t)
    done=t+(departure.fast?100:couch&&from>=250?Math.max(0,from-seat)+350:from)
    return true
  }
  function step(t:number){
    if(t<last)return sample
    if(blocked&&t>last)exit(t)
    if(change){
      const {at,to,duration,reverse}=change
      const dt=reverse===undefined?Math.min(duration,t-at):Math.max(0,2*reverse-at-t)
      if(duration===2280){
        if(dt<=1140)draw(end-dt,t)
        else draw(seat+dt-1140,t,to,1)
      }else draw(end,t,to,dt/450)
      if(reverse!==undefined&&dt===0){
        change=undefined;pressure(patches.at(-1)!,true,2*reverse-at);exit(2*reverse-at)
      }else if(dt===duration&&reverse===undefined){
        track=to;change=undefined;patches[patches.length-1]=layout(to,couch).patches.at(-1)!;pressure(patches.at(-1)!,true,at+duration);emit('supported',at+duration)
      }
    }
    if(!change&&!departure){
      const ms=Math.min(end,t-start)
      while(next<marks.length&&ms>=marks[next]){
        const at=marks[next],key=patches[next++]
        draw(at,start+at)
        if(!sample?.gaps.length||sample.gaps.some(g=>!(g>=-.002&&g<=.005))||
          s.measuredGap&&!(s.measuredGap()>=-.002&&s.measuredGap()<=.005)||
          !s.clear(track.variant,key)||!s.clear(track.variant,'contact')){
          emit('missed',start+at,key);exit(start+at);break
        }
        pressure(key,true,start+at)
      }
      if(!departure){
        draw(ms,t)
        if(ms===end&&!settled){settled=true;emit('supported',start+end)}
      }
    }
    if(departure){
      const {at,from,fast}=departure
      const dt=Math.max(0,t-at),pivot=Math.max(0,from-seat)
      let ms=Math.max(0,from-dt)
      if(fast)ms=from*Math.max(0,1-dt/100)
      else if(couch&&from>=250&&dt>=pivot){
        const d=dt-pivot
        ms=d<150?250+(Math.min(from,seat)-250)*(1-d/150):250*Math.max(0,1-(d-150)/200)
      }
      for(let i=marks.length-1;i>=0;i--){
        const unload=at+(couch&&i===0?pivot+150:from-marks[i])
        if(locks.has(patches[i])&&t>=unload){draw(marks[i],unload);pressure(patches[i],false,unload)}
      }
      draw(ms,Math.min(done,t))
    }
    last=t
    return sample
  }
  return {step,exit,release,get sample(){return sample},get done(){return done},get track(){return track},
    change(v:number,t:number){
      if(!settled||change||departure||blocked||t<last||v===track.variant)return false
      const to=transfers.find(x=>x.number===track.number&&x.variant===v)
      if(!to||busy&to.hands||!s.valid()||!s.clear(v,'change')||!clearVolume(s,envelope(track.number,couch)))return false
      change={at:t,to,duration:reclining(track.number)?2280:450}
      pressure(patches.at(-1)!,false,t)
      return true
    }}
}
