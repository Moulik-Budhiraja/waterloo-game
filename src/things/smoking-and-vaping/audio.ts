import type {Handle,Instrument} from '../audio-system/index.ts'
import type {Context} from '../feature-modules/index.ts'
import {owner} from './kit.ts'

function noise(duration:number,peak:number,decay:number):Instrument{
  return (ctx,input,t,offset)=>{
    const source=ctx.createBufferSource(),rate=ctx.sampleRate
    const buffer=ctx.createBuffer(1,Math.ceil(rate*duration),rate),data=buffer.getChannelData(0)
    let seed=37,low=0,max=0
    for(let i=0;i<data.length;i++){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0
      const n=seed/2147483648-1,u=i/data.length
      low+=(n-low)*(decay?.65:.19)
      data[i]=low*(decay?Math.min(1,u*80)*Math.exp(-u*decay):Math.sin(Math.PI*u))
      max=Math.max(max,Math.abs(data[i]))
    }
    for(let i=0;i<data.length;i++)data[i]*=10**(peak/20)/max
    source.buffer=buffer;source.connect(input)
    const ended=new Promise<void>(done=>{source.onended=()=>{source.disconnect();done()}})
    source.start(t,offset)
    return {ended,stop:()=>source.stop()}
  }
}

export function sounds(ctx:Context,pod:boolean){
  const voices=new Map<string,Handle>()
  const effects:Record<string,Instrument>={click:noise(.08,-15,8),breathStart:noise(pod?1.8:.72,-27,0),landed:noise(.06,-33,12)}
  if(pod)effects.mouth=noise(1.8,-30,0)
  return {
    play(marker:string,point:{x:number,y:number,z:number}){
      const service=ctx.sound.service
      if(!service||!ctx.sound.enabled)return
      if(marker==='interrupted')for(const voice of voices.values())voice.stop()
      const instrument=effects[marker]
      if(!instrument)return
      let voice=voices.get(marker)
      if(!voice){
        voice=service.register(owner,marker,{asset:{instrument},point,r:1,R:6})
        voices.set(marker,voice)
      }
      voice.move(point);voice.start()
    },
    dispose(){for(const voice of voices.values())voice.dispose();voices.clear()}
  }
}
