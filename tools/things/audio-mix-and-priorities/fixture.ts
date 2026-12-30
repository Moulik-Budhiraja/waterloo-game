// Controlled audio time for release-slot and phrase probes. With a real
// OfflineAudioContext every node and AudioParam is the browser implementation.
import {AudioService,type Cue,type Source} from '../../../src/things/audio-system/index.ts'
import {Mix,factsOf} from '../../../src/things/audio-mix-and-priorities/index.ts'
import type {TextService} from '../../../src/things/localized-text-system/index.ts'

function sink(offsets:number[]){
  const param=()=>({value:1,setValueAtTime(){},cancelScheduledValues(){},linearRampToValueAtTime(){}})
  const node=()=>({gain:param(),pan:param(),frequency:param(),Q:param(),connect:(to:unknown)=>to,disconnect(){}})
  return {sampleRate:48000,createGain:node,createStereoPanner:node,createBiquadFilter:node,
    createConvolver:node,createWaveShaper:node,
    createBufferSource:()=>({...node(),start:(_time:number,offset:number)=>offsets.push(offset),stop(){}}),
    createBuffer:(_:number,n:number)=>({duration:n/48000,getChannelData:()=>new Float32Array(n)})}
}
export const silent={instrument:()=>({stop(){},ended:new Promise<void>(()=>{})})}
export function fixture(text:TextService,offline?:OfflineAudioContext){
  let time=0,wake:(()=>void)|undefined
  const audio=new AudioService((_ms,fn)=>{
    if(wake)throw Error('Two concurrent alarms')
    wake=fn
    return ()=>{if(wake===fn)wake=undefined}
  })
  const offsets:number[]=[]
  const ctx=new Proxy(offline??sink(offsets),{get(target,key){
    if(key==='currentTime')return time
    const v=Reflect.get(target,key)
    return typeof v==='function'?v.bind(target):v
  }}) as unknown as AudioContext
  const output=ctx.createGain()
  if(offline)output.connect(offline.destination)
  const events:Cue[]=[]
  const mix=new Mix(audio,text,undefined,()=>{},factsOf(0))
  audio.attach(ctx,output);audio.gate(true)
  const off=audio.observe(c=>events.push(c))
  function at(seconds:number){
    if(seconds<time)throw Error('Clock reversal')
    time=seconds
    const fire=wake;wake=undefined
    fire?.()
  }
  function source(key:string,options:Partial<Source>={},owner='fixture'){
    return audio.register(owner,key,{asset:silent,...options})
  }
  return {audio,mix,source,events,offsets,at,now:()=>time,pending:()=>!!wake,
    stop(){off();mix.stop();audio.dispose();if(wake)throw Error('Orphan wake')}}
}
