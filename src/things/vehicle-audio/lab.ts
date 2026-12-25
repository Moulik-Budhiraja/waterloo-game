import type {Context} from '../feature-modules/index.ts'
import {AudioService,type Cue} from '../audio-system/index.ts'
import {combine,dry} from '../ground-material-behaviour/feel.ts'
import {createSkid} from '../ground-material-behaviour/skid.ts'
import type {Name} from '../ground-material-behaviour/rolling.ts'
import {vehicleLabs} from '../vehicle-framework/lab.ts'
import {createAudio,type VehicleAudio,type Sample} from './index.ts'

type Input=Partial<Sample>&{time:number,material?:Name,wet?:boolean,slip?:number,lift?:boolean,solved?:boolean}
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
async function offline(events:Input[],duration:number,open=true,fault=false){
  const rate=48000,c=new OfflineAudioContext(2,Math.round(duration*rate),rate)
  let now=0
  const clock=new Proxy(c,{get(target,k){
    if(k==='currentTime')return now
    if(fault&&k==='createOscillator')return ()=>{fault=false;throw Error('Injected motor failure')}
    const v=Reflect.get(target,k)
    return typeof v==='function'?v.bind(target):v
  }}) as unknown as AudioContext
  const audio=new AudioService(()=>()=>{}),service=createAudio(audio,undefined,true)
  const output=c.createGain(),cues:Cue[]=[],make=fixture()
  output.connect(c.destination);audio.attach(clock,output);audio.observe(e=>cues.push(e));audio.gate(open)
  function send(e:Input){
    now=e.time
    const s=make(e)
    let q
    audio.batchLevels(()=>{q=service.feed(s)})
    return {time:now,q}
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
  service.dispose();audio.dispose()
  return {trace,cues,pcm:[0,1].map(i=>encode(pcm.getChannelData(i)))}
}
export const vehicleAudioLabs=new WeakMap<object,unknown>()
export function install(ctx:Context,service:VehicleAudio){
  const lab=()=>vehicleLabs.get(ctx.city)!
  let queue:Input[]=[],open=true,fail=false
  vehicleAudioLabs.set(ctx.city,{
    reset:(p:'A'|'C')=>{queue=[];open=true;fail=false;return lab().reset(p)},wait:()=>lab().wait('ready'),
    get record(){return lab().record},feed:(v:Input)=>queue.push(structuredClone(v)),
    step:(duration:number)=>offline(queue,duration,open,fail),offline,trace:service.trace,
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
