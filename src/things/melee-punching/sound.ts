import type {AudioService,Instrument,Point} from '../audio-system/index.ts'

const lengths={breath:.12,cloth:.09,body:.13,head:.1,solid:.09,metal:.24,glass:.18,wood:.16,plastic:.12,guard:.11}
type Cue=keyof typeof lengths
function voice(cue:Cue):Instrument{
  return (ctx,input,at)=>{
    const src=ctx.createBufferSource(),rate=ctx.sampleRate
    const buffer=ctx.createBuffer(1,Math.round(rate*lengths[cue]),rate)
    const data=buffer.getChannelData(0)
    let seed=421,low=0
    for(let i=0;i<data.length;i++){
      const t=i/rate,u=i/data.length
      seed=(Math.imul(seed,1664525)+1013904223)>>>0
      low+=(seed/2147483648-1-low)*(cue==='body'?.11:.42)
      const wave=cue==='metal'?757:cue==='glass'?1950:cue==='wood'?305:cue==='plastic'?590:cue==='solid'?363:cue==='head'?202:138-420*t
      data[i]=cue==='breath'?low*Math.sin(Math.PI*u)**3:cue==='cloth'?low*Math.sin(Math.PI*u)**2:
        ((cue==='head'?.3:.7)*Math.sin(2*Math.PI*t*wave)+(cue==='head'?1:.55)*low)*Math.exp((cue==='metal'?-4:-6)*u)
    }
    src.buffer=buffer;src.connect(input)
    const ended=new Promise<void>(resolve=>src.onended=()=>resolve())
    src.start(at)
    return {ended,stop:()=>src.stop()}
  }
}
export function sounds(audio:AudioService){
  const voices=new Map<Cue,ReturnType<AudioService['register']>>()
  const dispose=()=>{for(const h of voices.values())h.dispose();voices.clear()}
  try{
    for(const cue of Object.keys(lengths) as Cue[]){
      voices.set(cue,audio.register('melee-punching',cue,{
        point:{x:0,y:0,z:0},gain:cue==='breath'?.25:cue==='cloth'?.2:.65,r:2,R:cue==='cloth'||cue==='breath'?4:12,asset:{instrument:voice(cue)}}))
    }
  }catch(error){dispose();throw error}
  return {dispose,ready:Promise.all([...voices.values()].map(h=>h.ready)),play(point:Point,cue:Cue='cloth',gain=.65){
    const h=voices.get(cue)!
    h.move(point);if(cue!=='cloth'&&cue!=='breath')h.setGain(gain)
    return h.start()
  }}
}
