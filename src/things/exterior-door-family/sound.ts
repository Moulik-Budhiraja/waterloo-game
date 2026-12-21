import type {Context} from '../feature-modules/index.ts'
import type {AudioService,Instrument} from '../audio-system/index.ts'
import type {Perception} from '../perception/index.ts'
import {id,point} from './fit.ts'
import type {Mechanism,Cue,Pose} from './mechanism.ts'

// Deterministic, original dry foley. Separate the resonant shell from the
// rolling noise. Both move with the latch, including during an interruption.
const pitch:Record<string,number>={wood:146,steel:372,storm:608,patio:824,french:208,sectional:116,rolling:174,service:294,lobby:226,shop:734,sensor:538}
export function samples(model:string,cue:Cue,rate:number){
  const loop=cue==='motion',duration=loop?1:cue==='click'||cue==='slap'?.25:.12
  const data=new Float32Array(Math.round(rate*duration)),f=pitch[model]
  const note=cue==='joint'?f*2.8:cue==='button'?940:cue==='rattle'?f*.63:cue==='lock'?540:cue==='unlock'?800:loop?f/2:f
  let seed=124,prior=0
  for(let i=0;i<data.length;i++){
    const t=i/rate,s=t/duration
    seed=(Math.imul(1664525,seed)+1013904223)>>>0
    const noise=seed/2147483648-1
    const ring=Math.sin(2*Math.PI*note*t+Math.sin(t*31))+.30*Math.sin(2*Math.PI*note*2.37*t)
    const envelope=loop?.55+.25*Math.sin(8*Math.PI*t):Math.exp(-s*(model==='steel'?4:7))
    const scrape=loop&&['patio','sensor','rolling'].includes(model)||cue==='slap'
    const attack=model==='rolling'&&loop?.3+.7*Math.cos(11*Math.PI*t)**6:cue==='rattle'?Math.cos(92*t)**4:model==='french'&&!loop?.55+.45*Math.cos(111*t):1
    data[i]=envelope*attack*(scrape?.36*(noise-prior)+.07*ring:.41*ring+.17*noise)*Math.min(1,t*900,(duration-t)*900)
    prior=noise
  }
  return data
}
function instrument(model:string,cue:Cue):Instrument{
  return (ctx,input,time,offset)=>{
    const src=ctx.createBufferSource(),data=samples(model,cue,ctx.sampleRate)
    src.buffer=ctx.createBuffer(1,data.length,ctx.sampleRate)
    src.buffer.copyToChannel(data,0);src.loop=cue==='motion'
    const ended=new Promise<void>(resolve=>{src.onended=()=>{src.disconnect();resolve()}})
    src.connect(input);src.start(time,offset%src.buffer.duration)
    return {ended,stop:()=>src.stop()}
  }
}
type Voice=ReturnType<AudioService['register']>
export function sounds(ctx:Context,bank:Mechanism,serial:()=>number,noiseSerial:()=>number,trace:(p:Pose,c:Cue)=>void){
  const counts={registered:0,started:0,skipped:0,stopped:0,incidents:0}
  const live=new Map<Voice,{p:Pose,until:number}>()
  const position=(p:Pose)=>point(bank.frame,p.m,p.q,p.m.sockets[0]?.center??[0,p.m.guide?0:1,0])
  bank.cue=(p,cue)=>{
    trace(p,cue)
    if(cue==='stop'){
      for(const [v,r] of live)if(r.p===p&&!Number.isFinite(r.until)){v.dispose();live.delete(v);counts.stopped++}
      return
    }
    const n=serial(),loop=cue==='motion',model=p.m.model,{x,y,z}=position(p)
    if(!loop)counts.incidents++
    if(!loop)ctx.get<Perception>('perception').emit({owner:id,serial:noiseSerial(),world:'waterloo',revision:0,
      time:ctx.player.elapsed,level:bank.assembly.cut.level,action:cue,actor:p.actor||undefined,
      points:[{x,y,z,role:'leaf',detail:'action'}],sound:{x,y,z,kind:cue==='slap'?'impact':'latch',subtype:model+'-'+cue}})
    const service=ctx.sound.service
    if(!service){counts.skipped++;return}
    const key=JSON.stringify([p.m.key,model,cue,n])
    const voice=service.register(id,key,{point:{x,y,z},asset:{instrument:instrument(model,cue)},bus:'effects',
      r:2,R:32,gain:loop?.40:cue==='slap'||cue==='click'?.55:.35,kind:'door'})
    counts.registered++
    if(!voice.start({loop})){voice.dispose();counts.skipped++}
    else{counts.started++;live.set(voice,{p,until:loop?Infinity:bank.time+.35})}
  }
  return {
    stats(){return {...counts,active:live.size}},
    update(){for(const [v,r] of live){
      if(r.until<=bank.time){v.dispose();live.delete(v)}
      else v.move(position(r.p))
    }},
    dispose(){for(const v of live.keys())v.dispose();live.clear()}
  }
}
