import type {AudioService,Instrument} from '../audio-system/index.ts'
import type {Fire,Mount,Kind} from './index.ts'
export function wave(kind:Kind,rate:number){
  const click=kind==='single'||kind==='double'
  const samples=new Float32Array(Math.round(rate*(click?.04:4)))
  let peak=0,seed=37,low=0,high=0
  for(let i=0;i<samples.length;i++){
    const t=i/rate,u=t%1,d=click?.04:.5
    if(t>=2.5||u>=d)continue
    const phase=u*Math.PI*2
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    const noise=seed/2147483648-1
    low+=(noise-low)*(1-Math.exp(-2*Math.PI*500/rate))
    high+=(noise-high)*(1-Math.exp(-2*Math.PI*4000/rate))
    const v=click?high-low:kind==='horn'?Math.sign(Math.sin(phase*520)):
      kind==='domestic'?Math.sin(phase*2400):(Math.sin(phase*900)+.5*Math.sin(phase*1420))*(1-u/d)
    samples[i]=v*Math.min(1,u/.005,(d-u)/.005)
    peak=Math.max(peak,Math.abs(samples[i]))
  }
  return samples.map(x=>x/peak)
}
export function sound(service:AudioService,owner:string,m:Mount,fire:Fire){
  const click=['single','double'].includes(m.kind)
  if(!click&&!['horn','bell','large','domestic'].includes(m.kind))return
  const instrument:Instrument=(ctx,input,time,offset)=>{
    const data=wave(m.kind,ctx.sampleRate),node=ctx.createBufferSource()
    node.buffer=ctx.createBuffer(1,data.length,ctx.sampleRate)
    node.buffer.getChannelData(0).set(data);node.loop=!click;node.connect(input)
    const ended=new Promise<void>(resolve=>node.onended=()=>{node.disconnect();resolve()})
    node.start(time,offset%node.buffer.duration)
    return {stop:()=>node.stop(),ended}
  }
  const handle=service.register(owner,m.id,{asset:{instrument},point:m.point,bus:'effects',r:2,R:click?8:48,
    gain:click?.08:.20,priority:click?40:90,send:.5,kind:click?'latch':'alarm',textKey:'subtitles-and-captions.sound.alarm'})
  const unsubscribe=fire.observe(e=>{if(click&&e.device===m.id&&e.event==='pulled')handle.start()})
  let active=false
  return {ready:handle.ready,update(on:boolean){
    if(click||active===on)return
    active=on
    const programme=()=>Math.max(0,fire.time-(fire.snapshot(m.circuit)?.since??fire.time))
    if(on)handle.start({loop:true,programme,offset:programme()%4})
    else handle.stop()
  },dispose(){unsubscribe();handle.dispose()}}
}
