import type {Instrument} from '../audio-system/index.ts'

const outward=28/60,cycle=64/60,epsilon=1e-9
export function orient(box:readonly number[],bed:readonly number[]){
  if([box,bed].some(b=>b.length!==3||!b.every(n=>Number.isSafeInteger(n)&&n>0)))return
  const [w,d,h]=box
  if(h>bed[2])return
  if(w<=bed[0]&&d<=bed[1])return [w,d,h]
  if(d<=bed[0]&&w<=bed[1])return [d,w,h]
}

// Snap the clock, not an arbitrary fraction of a layer. Very long jobs
// still cross an edge only within one nanosecond of the boundary.
function units(t:number,seconds:number,count:number){
  const q=t/seconds*count,k=Math.round(q)
  return Math.abs(t-k*seconds/count)<=epsilon?k:q
}
export function sample(elapsed:number,run=30,grams=30,[width,depth,height]=[60,30,15]){
  if(!Number.isInteger(run)||run<1||run>86400||!Number.isFinite(elapsed))throw RangeError('print time')
  const t=Math.min(run,Math.max(0,elapsed-.6)),p=units(t,run,1)
  const total=height*5,slices=units(t,run,total),complete=Math.floor(slices)
  const passes=Math.floor((t+epsilon)/cycle),time=Math.max(0,t-passes*cycle)
  const back=time>=outward-epsilon
  const u=back?Math.min(1,(cycle-time)/(cycle-outward)):time/outward
  const row=depth===1?0:(2*passes+Number(back))%(2*(depth-1))
  return {t,p,total,complete,fraction:slices-complete,bands:Math.floor(complete/5),drop:height*p,
    grams:grams-Math.floor(units(t,run,grams)),turns:t/15,radius:55-30*p,
    segments:Math.floor(units(t,run,10)),remaining:run-Math.floor(units(t,run,run*10))/10,
    x:width*(u-.5),z:Math.abs(row-depth+1)-(depth-1)/2,hz:340+240*u}
}

// Integrate the piecewise linear frequency so there is no click at reversal.
// Three traversals out and back contain 1472 full tone and 576 fan cycles.
export const motor:Instrument=(ctx,input,at,offset)=>{
  const buffer=ctx.createBuffer(1,Math.round(ctx.sampleRate*cycle*3),ctx.sampleRate)
  const a=buffer.getChannelData(0)
  let peak=0
  for(let i=0;i<a.length;i++){
    const t=i/ctx.sampleRate,k=Math.floor(t/cycle),s=t-k*cycle,b=s-outward
    const phase=k*460*cycle+(b<0?340*s+120*s*s/outward:460*outward+580*b-120*b*b/(cycle-outward))
    a[i]=.35*Math.sin(2*Math.PI*180*t)+.65*Math.sin(2*Math.PI*phase)
    peak=Math.max(peak,Math.abs(a[i]))
  }
  for(let i=0;i<a.length;i++)a[i]/=peak
  const source=ctx.createBufferSource()
  source.buffer=buffer
  source.loop=true
  source.connect(input)
  const ended=new Promise<void>(resolve=>source.onended=()=>{source.disconnect();resolve()})
  source.start(at,offset%buffer.duration)
  return {ended,stop:()=>source.stop()}
}

export const supported=new Set(['camera-mount','desk-hook','phone-stand','watch-stand'])

// A short, deterministic noise burst through a resonator at 2.4 kHz.
export const snap:Instrument=(ctx,input,at)=>{
  const rate=ctx.sampleRate,b=ctx.createBuffer(1,Math.round(rate*.07),rate),a=b.getChannelData(0)
  const decay=Math.exp(-Math.PI*650/rate),pole=2*decay*Math.cos(2*Math.PI*2400/rate)
  let seed=37,last=0,older=0,peak=0
  for(let i=0;i<a.length;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    const value=seed/2147483648-1+pole*last-decay*decay*older
    older=last;last=value
    a[i]=(value-older)*Math.min(1,i/(rate*.005),(a.length-1-i)/(rate*.015))
    peak=Math.max(peak,Math.abs(a[i]))
  }
  for(let i=0;i<a.length;i++)a[i]/=peak
  const source=ctx.createBufferSource()
  source.buffer=b
  source.connect(input)
  const ended=new Promise<void>(resolve=>source.onended=()=>{source.disconnect();resolve()})
  source.start(at)
  return {ended,stop:()=>source.stop()}
}
