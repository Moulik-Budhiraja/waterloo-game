import {read} from '../crafting-materials/condition.ts'
import {allowed} from '../inventory-and-ownership/rights.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import type {Instrument} from '../audio-system/index.ts'

const modes=['wire-bundle','plug-cord','battery-pack']
export function testUnit(inv:Inventory,tray:string,actor:string,minute:number){
  return inv.contents(tray).filter(v=>'parent' in v.place&&v.place.slot==='input'&&modes.includes(v.def.kind)&&
    !v.sealedBy&&!v.def.fixed&&!['sealed','locked'].includes(v.def.closure??'')&&!inv.contents(v.id).length&&allowed(v,actor,'test',minute))
    .sort((a,b)=>modes.indexOf(a.def.kind)-modes.indexOf(b.def.kind)||(a.id<b.id?-1:1))[0]
}
export function reading(kind:string,condition?:string){
  if(!modes.includes(kind))return
  const state=read(condition)?.state,status=state?.state??condition??'intact'
  if(status==='broken'||status==='unseated'||status==='open')return 'OL'
  if(status!=='spent'&&status!=='intact'&&status!=='sound')return
  if(kind==='battery-pack')return status==='spent'||state?.charge===0?'0.0 V':'6.0 V'
  return status==='spent'?'OL':'0.4 Ω'
}

function tone(duration:number,hz:number):Instrument{
  return (ctx,destination,time)=>{
    const buffer=ctx.createBuffer(1,Math.round(ctx.sampleRate*duration),ctx.sampleRate),samples=buffer.getChannelData(0)
    for(let i=0;i<samples.length;i++){
      const t=i/ctx.sampleRate
      samples[i]=Math.sin(2*Math.PI*hz*t)*Math.min(1,t/.005,(duration-t)/.015)
    }
    const source=ctx.createBufferSource()
    source.buffer=buffer;source.connect(destination)
    const ended=new Promise<void>(resolve=>source.onended=()=>{source.disconnect();resolve()})
    source.start(time)
    return {ended,stop:()=>source.stop()}
  }
}

export const chirp=tone(.1,880),click=tone(.06,1400)

export function ease(t:number){
  t=Math.max(0,Math.min(1,t))
  return t*t*(3-2*t)
}
export function travel(t:number){return ease(t/.15)-ease((t-.15)/.15)}
export function iron(t:number,total:number){
  const i=Math.min(Math.floor((t+1e-9)/.6),Math.round(total/.6)-1),phase=t-i*.6
  const pad=(i:number)=>-.018+.012*(i%4)
  const move=ease((phase-.14)/.21),last=t>total-.1,back=last?ease((phase-.5)/.1):0
  const start=i?pad(i-1):.39
  const x=start+(pad(i)-start)*move
  const y=(i?.946:.96)+(i?.1:.086)*ease(phase/.35)-.12*ease((phase-.35)/.15)+(last?.034:.02)*ease((phase-.5)/.1)
  return {x:x+(.39-x)*back,y,z:.155*(i?1:move)*(1-back),tilt:.86*(i?1:move)*(1-back)}
}
