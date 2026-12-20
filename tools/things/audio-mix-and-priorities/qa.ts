import {consumers} from './consumers.ts'
import {exclusions,phrases} from './phrases.ts'
import {pressure,paths,steals,travel} from './pressure.ts'
import {renderSpeech,renderInsert} from './render.ts'
import {spatialBench} from '../../../src/things/audio-system/acoustic-qa.ts'
import {AudioService,buses,graph} from '../../../src/things/audio-system/index.ts'
import {Mix,factsOf,submerged,type Patch,type Snapshot} from '../../../src/things/audio-mix-and-priorities/index.ts'
import type {Context} from '../../../src/things/feature-modules/index.ts'
import type {TextService} from '../../../src/things/localized-text-system/index.ts'
import type {Ui} from '../../../src/things/ui-framework/index.ts'
import type {audioQA} from '../../../src/things/audio-system/qa.ts'

// Registered only by the loopback ?qa host. No production source or context.
export const mixQA=new WeakMap<Context['sound'],ReturnType<typeof bindQA>>()
export function bindQA(ctx:Context,mix:Mix,ui:Ui,text:TextService,resample:()=>void){
  const {sound,camera}=ctx
  const audio=()=>(window as unknown as {walk:{audioQA:ReturnType<typeof audioQA>}}).walk.audioQA
  const trace:Snapshot[]=[]
  let off:(()=>void)|undefined
  const key='waterloo.thing.1.audio-mix-and-priorities'
  let undo:(()=>void)|undefined
  function fault(){
    undo?.()
    const original=Storage.prototype.setItem
    function fail(this:Storage,k:string,v:string){
      if(k===key){undo?.();throw Error('Denied mix write')}
      original.call(this,k,v)
    }
    Storage.prototype.setItem=fail
    undo=()=>{if(Storage.prototype.setItem===fail)Storage.prototype.setItem=original}
  }
  const api={
    standalone:mix.standalone.bind(mix),
    capacity:(count:number)=>mix.setLimit(count),
    speech:(reverse=false)=>renderSpeech(text,reverse),
    insert:(stage:'accessibility'|'world',factor:number)=>renderInsert(text,stage,factor),
    exclusions:()=>exclusions(text),
    phrases:(seek=false)=>phrases(text,seek),consumers:()=>consumers(text),
    pressure:(reverse=false)=>pressure(text,reverse),
    paths:()=>paths(text),steals:()=>steals(text),
    travel:(mode:Parameters<typeof travel>[1])=>travel(text,mode),
    bench:(limit:number)=>spatialBench(sound.service!,a=>{
      const facts=factsOf(ctx.rooms.active?1:0)
      const bound=new Mix(a,text,undefined,()=>{},facts)
      bound.setLimit(limit)
      return {sample:()=>bound.sample(facts,a.pose.ear.y),stop:()=>bound.stop()}
    }),
    reset(){off?.();trace.length=0;undo?.();mix.reset();resample()},
    pose:(...args:Parameters<ReturnType<typeof audioQA>['pose']>)=>audio().pose(...args),
    step:(dt:number)=>audio().step(dt),
    pair(place:'O'|'P'|'fixed'){
      const keep=camera.clone()
      if(place!=='fixed'){
        camera.fov=76
        if(place==='O'){camera.position.set(-10.193976,9.763,52.377853);camera.lookAt(-13.771074,7.763,49.693757)}
        else{camera.position.set(-19.7,9.2,37.9);camera.lookAt(-24.45,8.15,38.69)}
        camera.updateProjectionMatrix();camera.updateMatrixWorld()
      }
      return ()=>{camera.copy(keep);camera.updateMatrixWorld()}
    },
    facts(mask?:number,ear?:number){
      if(mask===undefined)resample()
      else{
        const f=factsOf(mask)
        if(ear!==undefined)f.underwater=submerged(true,ear)
        mix.sample(f)
      }
      return mix.read()
    },
    clock:()=>sound.engine?.ctx.currentTime,
    levels:()=>mix.read(),configure:(patch:Patch)=>mix.configure(patch),
    preview:(patch:Patch)=>mix.preview(patch),
    dispatch:ui.dispatch,fault,
    language:()=>text.preview({locale:'fr-CA',text:1.25}),
    trace(enable?:boolean){
      if(enable!==undefined){
        off?.()
        if(enable){trace.length=0;off=mix.subscribe(s=>trace.push(s))}
      }
      return structuredClone(trace)
    },
    render:()=>render(text)
  }
  mixQA.set(sound,api)
  ctx.onCleanup(()=>{undo?.();off?.();if(mixQA.get(sound)===api)mixQA.delete(sound)})
  return api
}

async function render(text:TextService){
  const rate=48000,c=new OfflineAudioContext(2,rate*8,rate),g=graph(c,c.destination)
  const audio=new AudioService(),mix=new Mix(audio,text,undefined,()=>{},factsOf(0))
  g.sum.disconnect();g.sum.connect(c.destination)
  const targets=(at:number)=>{
    const {master,buses}=audio.levels()
    g.master(master,at)
    for(const [bus,ch] of g.channels){
      const f=buses[bus]
      ch.set(f.user*f.policy*f.duck,at)
    }
  }
  const pulse=(at:number,only?:typeof buses[number])=>{
    for(const bus of buses){
      if(only&&bus!==only)continue
      const src=c.createBufferSource(),buf=c.createBuffer(2,1,rate)
      buf.getChannelData(1)[0]=.1
      src.buffer=buf;src.connect(g.channels.get(bus)!.dry);src.start(at)
    }
  }
  targets(0);pulse(0)
  const indices=[0]
  for(let i=0;i<14;i++){
    const at=(i+1)/10,solo=buses[i%7]
    const patch:Patch={master:{percent:50,muted:false}}
    for(const bus of buses)patch[bus]={percent:50,muted:i>=7||bus!==solo}
    mix.configure(patch);targets(at);pulse(at+.05);indices.push(Math.round((at+.05)*rate))
  }
  // Measure each settled bus separately on the same graph, with the same
  // product as the live device. One impulse per 10 ms avoids summation.
  mix.reset();targets(1.5)
  const probes=Array.from({length:64},(_,mask)=>{
    const at=(16+mask)/10
    mix.sample(factsOf(mask));targets(at)
    return buses.map((bus,i)=>{
      const frame=Math.round((at+.025+i*.01)*rate)
      pulse(frame/rate,bus)
      return frame
    })
  })
  mix.sample(factsOf(0))
  const buffer=await c.startRendering()
  const left=buffer.getChannelData(0),right=buffer.getChannelData(1)
  const reverse=new OfflineAudioContext(2,1920,rate),faders=graph(reverse,reverse.destination)
  const ch=faders.channels.get('radio')!
  faders.sum.disconnect();ch.dry.connect(reverse.destination)
  const src=reverse.createConstantSource()
  src.connect(ch.dry);src.start()
  for(const [at,percent] of [[0,100],[0,0],[.01,100]]){
    mix.configure({radio:{percent,muted:false}})
    ch.set(audio.levels().buses.radio.user,at)
  }
  const ramp=(await reverse.startRendering()).getChannelData(1)
  mix.stop();audio.dispose()
  return {left:left.reduce((peak,v)=>Math.max(peak,Math.abs(v)),0),right:indices.map(i=>right[i]),
    masks:probes.map(times=>times.map(i=>right[i])),
    reversal:[0,480,960,1440].map(i=>ramp[i]),
    error:ramp.reduce((max,v,i)=>Math.max(max,Math.abs(v-(i<480?1-i/960:Math.min(1,.5+(i-480)/1920)))),0)}
}
