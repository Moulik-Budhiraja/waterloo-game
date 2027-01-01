import type {Context} from '../feature-modules/index.ts'
import type {AudioService,Instrument} from '../audio-system/index.ts'
import type {Perception} from '../perception/index.ts'
import {id,point,type Vec} from './fit.ts'
import type {Mechanism,Cue,Pose} from './mechanism.ts'

// Deterministic, original dry foley. Separate the resonant shell from the
// rolling noise. Both move with the latch, including during an interruption.
const pitch:Record<string,number>={wood:146,steel:372,storm:608,patio:824,french:208,sectional:116,rolling:174,service:294,lobby:226,shop:734,sensor:538}
const force=(cue:Cue)=>cue==='torn'||cue==='impact'||cue==='shatter'||cue==='slam'
export type Foley=(event:{key:string,part:string,model:string,cue:Cue,serial:number,point:Vec,gain:number})=>void
export function samples(model:string,cue:Cue,rate:number){
  const loop=cue==='motion',duration=loop?1:force(cue)?.60:cue==='click'||cue==='slap'?.25:.12
  const data=new Float32Array(Math.round(rate*duration)),f=pitch[model]
  const note=cue==='shatter'?3100+f:cue==='torn'?f*.72:cue==='joint'?f*2.8:cue==='button'?940:cue==='rattle'?f*.63:cue==='lock'?540:cue==='unlock'?800:loop?f/2:f
  let seed=124,prior=0
  for(let i=0;i<data.length;i++){
    const t=i/rate,s=t/duration
    seed=(Math.imul(1664525,seed)+1013904223)>>>0
    const noise=seed/2147483648-1
    const ring=Math.sin(2*Math.PI*note*t+Math.sin(t*31))+.30*Math.sin(2*Math.PI*note*2.37*t)
    const envelope=loop?.55+.25*Math.sin(8*Math.PI*t):Math.exp(-s*(model==='steel'?4:7))
    const scrape=cue==='shatter'||loop&&['patio','sensor','rolling'].includes(model)||cue==='slap'
    const attack=cue==='shatter'?.6+.4*Math.cos(t*92)**4:cue==='torn'?.6+.4*Math.cos(t*44)**4:model==='rolling'&&loop?.3+.7*Math.cos(11*Math.PI*t)**6:cue==='rattle'?Math.cos(92*t)**4:model==='french'&&!loop?.55+.45*Math.cos(111*t):1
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
  const live=new Map<Voice,{p:Pose,until:number,at?:Vec}>()
  const position=(p:Pose,at?:Vec)=>point(bank.frame,p.m,p.q,at??p.m.sockets[0]?.center??[0,p.m.guide?0:1,0])
  let foley:Foley|undefined
  bank.cue=(p,cue,part='leaf',at,actor)=>{
    trace(p,cue)
    const n=serial(),loop=cue==='motion',model=p.m.model==='trim'?bank.assembly.options.stock:p.m.model
    const {x,y,z}=position(p,at)
    const gain=force(cue)?.90:loop?.40:cue==='slap'||cue==='click'?.55:.35
    if(foley)try{foley({key:p.m.key,part,model,cue,serial:n,point:[x,y,z],gain})}catch{/* never play twice */}
    if(cue==='stop'){
      for(const [v,r] of live)if(r.p===p&&!Number.isFinite(r.until)){v.dispose();live.delete(v);counts.stopped++}
      return
    }
    if(!loop)counts.incidents++
    // A forced or broken door is an act that people remember. The rest is ordinary use.
    if(!loop)ctx.get<Perception>('perception').emit({owner:id,serial:noiseSerial(),world:'waterloo',revision:0,
      routine:!['torn','impact','shatter'].includes(cue),
      time:ctx.player.elapsed,level:bank.assembly.cut.level,action:cue,actor:actor||p.actor||undefined,
      points:[{x,y,z,role:'leaf',detail:'action'}],sound:{x,y,z,kind:force(cue)||cue==='slap'?'impact':'latch',subtype:model+'-'+cue}})
    if(foley)return
    const service=ctx.sound.service
    if(!service){counts.skipped++;return}
    const key=JSON.stringify([p.m.key,part,model,cue,n])
    const voice=service.register(id,key,{point:{x,y,z},asset:{instrument:instrument(model,cue)},bus:'effects',
      r:2,R:32,gain,kind:'door'})
    counts.registered++
    if(!voice.start({loop})){voice.dispose();counts.skipped++}
    else{counts.started++;live.set(voice,{p,at,until:loop?Infinity:bank.time+(force(cue)?.70:.35)})}
  }
  return {
    bind(owner:Foley){
      for(const [v,r] of live)if(!Number.isFinite(r.until)){v.dispose();live.delete(v);counts.stopped++}
      foley=owner
      return ()=>{if(foley===owner)foley=undefined}
    },
    stats(){return {...counts,active:live.size}},
    update(){for(const [v,r] of live){
      if(r.until<=bank.time){v.dispose();live.delete(v)}
      else v.move(position(r.p,r.at))
    }},
    dispose(){for(const v of live.keys())v.dispose();live.clear()}
  }
}
