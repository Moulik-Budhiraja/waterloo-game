import type {AudioService,Instrument,Point} from '../audio-system/index.ts'

export function tick(t:number){
  const env=Math.max(0,Math.min(t/.002,(.12-t)/.118))
  return env*(Math.sin(4400*Math.PI*t)+.5*Math.sin(7400*Math.PI*t))/6
}
const instrument:Instrument=(ctx,input,time,offset)=>{
  const src=ctx.createBufferSource(),rate=ctx.sampleRate
  const buffer=ctx.createBuffer(1,Math.ceil(rate*.12),rate)
  const data=buffer.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=tick(i/rate)
  src.buffer=buffer;src.connect(input)
  const ended=new Promise<void>(resolve=>{src.onended=()=>{src.disconnect();resolve()}})
  src.start(time,offset)
  return {ended,stop:()=>src.stop()}
}
export function snaps(audio:AudioService){
  const voices=new Set<ReturnType<AudioService['register']>>()
  return {
    play(key:string,point:Point){
      const voice=audio.register('ice-and-black-ice',key,{kind:'ice-crack',point,bus:'effects',asset:{instrument}})
      if(!voice.start()){voice.dispose();return false}
      voices.add(voice)
      return true
    },
    sweep(all=false){
      for(const v of voices)if(all||!v.requested){v.dispose();voices.delete(v)}
    }
  }
}
