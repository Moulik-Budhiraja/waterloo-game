import {bench,rush,providers} from './rush.ts'
import {session} from '../subtitles-and-captions/session.ts'
import type {TextService} from '../localized-text-system/index.ts'
import type {Signal} from './events.ts'
import type {Context} from '../feature-modules/index.ts'
import {AudioService,type Cue} from '../audio-system/index.ts'
import {combine,dry} from '../ground-material-behaviour/feel.ts'
import {createSkid} from '../ground-material-behaviour/skid.ts'
import type {Name} from '../ground-material-behaviour/rolling.ts'
import {vehicleLabs} from '../vehicle-framework/lab.ts'
import {createAudio,type VehicleAudio,type Sample} from './index.ts'

type Input=Partial<Sample>&{signal?:Partial<Signal>,gate?:boolean,travel?:boolean,retire?:boolean,rebind?:boolean,finishOld?:boolean,time:number,material?:Name,wet?:boolean,slip?:number,lift?:boolean,solved?:boolean}
function fixture(){
  const detector=createSkid()
  let serial=0
  return (v:Input)=>{
    const {material='asphalt',wet,slip=0,lift,solved}=v
    const kind=material==='slush'?'asphalt':material
    const feel={kind,...combine(kind,{...dry,...(material==='slush'?{wetness:1,snowDepthM:.03}:wet?{wetness:1}:{})},kind==='mud'?{soft:1}:{})}
    if(!solved)detector.step(lift?undefined:slip)
    const wheels=Array.from({length:4},()=>({feel,down:!lift,slip,skidding:solved?slip>1.2:detector.active}))
    return {id:'test/0',generation:1,point:{x:2,y:-.6,z:0},halfLength:2,yaw:0,gear:'drive' as const,
      profile:'four' as const,rpm:3000,load:0,speed:0,ready:true,wheels,...v,serial:++serial}
  }
}
function encode(data:Float32Array){
  const bytes=new Uint8Array(data.buffer,data.byteOffset,data.byteLength)
  let s=''
  for(let i=0;i<bytes.length;i+=16384)s+=String.fromCharCode(...bytes.subarray(i,i+16384))
  return btoa(s)
}
// Pause on the render quantum immediately before each solver edge. Web Audio
// automation and source starts are stamped at the exact requested sample.
async function offline(text:TextService,events:Input[],duration:number,open=true,fault=false){
  const rate=48000,c=new OfflineAudioContext(2,Math.round(duration*rate),rate)
  let now=0
  const clock=new Proxy(c,{get(target,k){
    if(k==='currentTime')return now
    if(fault&&k==='createBufferSource')return ()=>{fault=false;throw Error('Injected motor failure')}
    const v=Reflect.get(target,k)
    return typeof v==='function'?v.bind(target):v
  }}) as unknown as AudioContext
  const captions=session(text,{speech:true,sounds:true},()=>now*1000,()=>{})
  captions.start()
  let generation=1
  const audio=new AudioService(()=>()=>{}),service=createAudio(audio,captions.service,true,()=>now,()=>generation)
  audio.observe(e=>captions.receive(e))
  // Hold the first motor's completion across release. Stop still tears down
  // its graph at the normal time, just as on a delayed device callback.
  let finishOld:(()=>void)|undefined
  if(events.some(e=>e.finishOld)){
    const allocate=audio.register.bind(audio)
    let first=true
    audio.register=(name,key,source)=>{
      if(first&&source.kind==='motor'&&'instrument' in source.asset){
        first=false
        const build=source.asset.instrument
        source={...source,asset:{instrument:(...args)=>{
          const live=build(...args)
          return {...live,ended:new Promise<void>(resolve=>{finishOld=resolve})}
        }}}
      }
      return allocate(name,key,source)
    }
  }
  let priorities:number[]=[]
  audio.setPolicy(list=>{
    priorities=list.map(q=>q.priority)
    return list.map(q=>q.id)
  })
  const notices:unknown[]=[]
  service.observe(e=>notices.push(e))
  const output=c.createGain(),cues:Cue[]=[],make=fixture()
  output.connect(c.destination);audio.attach(clock,output);audio.observe(e=>cues.push(e));audio.gate(open)
  function send(e:Input){
    now=e.time
    if(e.finishOld){
      if(!finishOld)throw Error('Missing old completion')
      finishOld()
    }
    if(e.gate!==undefined)audio.gate(e.gate)
    if(e.travel)service.interrupt(true)
    if(e.travel!==undefined)audio.travel(e.travel)
    if(e.rebind){audio.detach();generation++;audio.attach(clock,output);audio.gate(true)}
    const s=make(e)
    let q
    audio.batchLevels(()=>{
      if(e.retire)service.remove(s.id)
      else{
        q=service.feed(s)
        if(e.signal)service.signal({id:s.id,generation:s.generation,serial:s.serial,receipt:String(s.serial),time:now,...e.signal} as Signal,s)
      }
    })
    service.sweep()
    return {time:now,q,priorities,active:audio.stats().active,descriptions:captions.active().map(r=>r.entry)}
  }
  const trace=[send(events[0])]
  const holds=events.slice(1).map(e=>c.suspend(Math.floor(e.time*rate/128)*128/rate))
  const rendered=c.startRendering()
  for(const [i,hold] of holds.entries()){
    await hold
    trace.push(send(events[i+1]))
    await c.resume()
  }
  const pcm=await rendered
  service.dispose();service.dispose()
  const handles=audio.stats().handles
  audio.dispose();captions.stop()
  return {trace,cues,notices,handles,pcm:[0,1].map(i=>encode(pcm.getChannelData(i)))}
}
export const vehicleAudioLabs=new WeakMap<object,unknown>()
export function install(ctx:Context,service:VehicleAudio,inventory:()=>unknown){
  const render=offline.bind(null,ctx.get<TextService>('localized-text-system'))
  const markers:unknown[]=[]
  ctx.onCleanup(service.observe(e=>{
    if(e.phase==='committed'&&e.reason!=='sample'){
      markers.push({...e,time:ctx.player.elapsed})
      if(markers.length>256)markers.shift()
    }
  }))
  const lab=()=>vehicleLabs.get(ctx.city)!
  let queue:Input[]=[],open=true,fail=false
  vehicleAudioLabs.set(ctx.city,{
    inventory,providers:()=>providers(fixture()({time:0})),pool:(mode:Parameters<typeof rush>[1])=>rush(fixture()({time:0}),mode,encode),performance:(now:()=>number)=>bench(fixture()({time:0}),now),reset:(p:'A'|'C')=>{markers.length=0;queue=[];open=true;fail=false;return lab().reset(p)},wait:()=>lab().wait('ready'),
    get record(){return lab().record},feed:(v:Input)=>queue.push(structuredClone(v)),
    step:(duration:number)=>render(queue,duration,open,fail),offline:render,markers:()=>markers.slice(),trace:service.trace,
    gate:(v:boolean)=>open=v,fault:(v=true)=>fail=v,bench:(samples:Input[])=>{
      const make=fixture(),audio=new AudioService(),test=createAudio(audio)
      for(const v of samples)test.feed(make(v))
      const trace=test.trace()
      test.dispose();audio.dispose()
      return trace
    }
  })
  ctx.onCleanup(()=>vehicleAudioLabs.delete(ctx.city))
}
