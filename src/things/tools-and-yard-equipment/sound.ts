import type {AudioService,Instrument,Point,Handle} from '../audio-system/index.ts'

// Local fallback until a seasonal machine bank is available. The mixer owns
// spatial attenuation, occlusion, voice admission and suspension.
function cue(kind:string,hz:number):Instrument{
  return (ctx,input,time,offset)=>{
    const loop=kind==='run',duration=loop?1:.19,rate=ctx.sampleRate
    const src=ctx.createBufferSource(),b=ctx.createBuffer(1,Math.round(rate*duration),rate)
    const data=b.getChannelData(0)
    let seed=421,filtered=0
    for(let i=0;i<data.length;i++){
      const t=i/rate
      seed=(Math.imul(seed,1664525)+1013904223)>>>0
      filtered=.8*filtered+.2*(seed/2147483648-1)
      const pitch=kind==='stop'?1-.45*t/duration:kind==='start'?.45+.28*t/duration:1
      const a=2*Math.PI*t*hz*pitch
      const envelope=loop?1:Math.min(1,t*450)*Math.exp(-t*(kind==='strike'?36:20))
      data[i]=envelope*(kind==='strike'?.38*filtered+.12*Math.sin(6*a):.044*Math.sin(a)+.026*Math.sin(a*3)+.07*filtered)
    }
    src.buffer=b;src.loop=loop;src.connect(input)
    const ended=new Promise<void>(resolve=>{src.onended=()=>{src.disconnect();resolve()}})
    src.start(time,offset%duration)
    return {ended,stop:()=>src.stop()}
  }
}
export function sounds(service:AudioService|undefined,id:string,model:string,point:()=>Point){
  const voices=new Map<string,Handle>()
  function play(kind:string){
    if(!service)return
    if(kind==='stop'){voices.get('run')?.stop();voices.get('start')?.stop()}
    let voice=voices.get(kind)
    if(!voice){
      voice=service.register('tools-and-yard-equipment',JSON.stringify([id,kind]),{kind:'equipment-'+kind,
        point:point(),asset:{instrument:cue(kind,model==='drill'?294:model==='chainsaw'?156:83)},r:1,gain:1})
      voices.set(kind,voice)
    }
    voice.move(point());voice.start({loop:kind==='run'})
  }
  return {play,update(){for(const v of voices.values())if(v.requested)v.move(point())},
    release(){for(const v of voices.values())v.dispose();voices.clear()}}
}
