import type {Instrument} from '../audio-system/index.ts'
export const winded:Instrument=(ctx,input,time,offset)=>{
  const noise=ctx.createBuffer(1,3*ctx.sampleRate,ctx.sampleRate)
  const samples=noise.getChannelData(0)
  let seed=138
  for(let i=0;i<samples.length;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    samples[i]=seed/2147483648-1
  }
  const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),amp=ctx.createGain()
  source.buffer=noise;filter.type='bandpass';filter.frequency.value=900;filter.Q.value=.8
  source.connect(filter).connect(amp).connect(input)
  amp.gain.setValueAtTime(0,time)
  for(let i=0;i<3;i++){
    amp.gain.linearRampToValueAtTime(1,time+i+.35)
    amp.gain.linearRampToValueAtTime(0,time+i+1)
  }
  const ended=new Promise<void>(resolve=>{source.onended=()=>{
    source.disconnect();filter.disconnect();amp.disconnect();resolve()
  }})
  source.start(time,offset)
  return {ended,stop:()=>source.stop()}
}
