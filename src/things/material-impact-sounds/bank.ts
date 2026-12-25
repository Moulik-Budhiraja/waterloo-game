import levels from './levels.json' with {type:'json'}

// Original procedural effects, revision 1. Columns: modes, T60 ms, noise mix, band centre.
export const rows={
  wood:[205,537,180,.32,950],sheet:[112,293,430,.36,1850],pipe:[455,1140,600,.14,2450],
  glass:[1530,3670,520,.1,5200],plastic:[315,730,145,.44,1650],ceramic:[870,1980,320,.22,3350],
  cardboard:[138,309,115,.72,780],paper:[395,970,75,.94,3500],fabric:[92,178,95,.82,480],
  rubber:[156,385,125,.30,1170],concrete:[245,825,105,.61,2700],soil:[76,164,85,.90,360]
} as const
export type Face=keyof typeof rows
export const takes=[[.37,138,2],[.54,905,5],[.29,211,3],[.46,517,7]] as const
export type Strike={pair:readonly [Face,Face],firm:boolean,pitch:number}
const trims:Record<string,number[]>=levels
export function validate(){
  for(const face of Object.keys(rows))for(const strength of [0,1]){
    const gains=trims[face+strength]
    if(gains?.length!==4||!gains.every(x=>Number.isFinite(x)&&x>0))throw Error('Invalid impact recipe '+face)
  }
}
const banks=new WeakMap<BaseAudioContext,Map<number,AudioBuffer>>()
export const bytes=(c:BaseAudioContext)=>(banks.get(c)?.size??0)*96000*4
export function clear(c:BaseAudioContext){banks.delete(c)}
export function driver(c:BaseAudioContext,seed:number){
  let bank=banks.get(c)
  if(!bank)banks.set(c,bank=new Map())
  const cached=bank.get(seed)
  if(cached)return cached
  const buffer=c.createBuffer(1,96000,48000),out=buffer.getChannelData(0)
  const key=seed,head=new Float32Array(2400)
  for(let i=-2400;i<96000;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    const x=Math.fround(seed/2147483648-1)
    if(i<0)head[i+2400]=x
    else if(i<93600)out[i]=x
    else {const w=(i-93600)/2399;out[i]=x*(1-w)+head[i-93600]*w}
  }
  bank.set(key,buffer)
  return buffer
}
const curve=Float32Array.from({length:4097},(_,i)=>Math.tanh(3*(i/2048-1)))
export function play(c:BaseAudioContext,input:AudioNode,time:number,hit:Strike,take:number,raw=false,fail=false){
  const nodes:AudioNode[]=[],sources:AudioScheduledSourceNode[]=[]
  const own=<T extends AudioNode>(n:T)=>{nodes.push(n);return n}
  const gain=(to:AudioNode,v:number)=>{
    const n=own(c.createGain());n.gain.value=v;n.connect(to);return n
  }
  let finish!:()=>void,done=false
  const ended=new Promise<void>(resolve=>finish=resolve)
  function stop(){
    if(done)return
    done=true
    for(const s of sources){s.onended=null;try{s.stop()}catch{}}
    for(const n of nodes)n.disconnect()
    finish()
  }
  const [weight,seed,delay]=takes[take],w=weight*(hit.firm?2:1)
  const cap=(hz:number)=>Math.min(hz,c.sampleRate*.45)
  let pending=0
  function schedule(s:AudioScheduledSourceNode,start:number,end:number){
    sources.push(s);pending++
    s.onended=()=>{if(!--pending)stop()}
    s.start(start);s.stop(end)
  }
  function layer(face:Face,mix:number){
    const [low,high,ms,noise,hz]=rows[face],T=ms/1000,end=time+T
    const shaper=own(c.createWaveShaper())
    shaper.curve=curve
    shaper.connect(gain(input,mix*(raw?1:trims[face+Number(hit.firm)][take])))
    const sum=gain(shaper,1),edge=sum.gain
    edge.setValueAtTime(0,time).linearRampToValueAtTime(1,time+.001)
      .setValueAtTime(1,end-.005).linearRampToValueAtTime(0,end)
    function envelope(v:number,rate:number){
      const n=gain(sum,v)
      n.gain.setValueAtTime(v,time).exponentialRampToValueAtTime(v*10**(-3*rate),end)
      return n
    }
    const modes=envelope((1-noise)/(1+w),1)
    for(const [f,a] of [[low,1],[high,w]]){
      const osc=own(c.createOscillator())
      osc.frequency.value=cap(f*hit.pitch)
      osc.connect(gain(modes,a));schedule(osc,time,end)
    }
    if(fail)throw Error('Forced impact failure')
    const grit=envelope(noise/1.35,3)
    for(const [offset,a] of [[0,1],[delay/1000,.35]]){
      const src=own(c.createBufferSource()),filter=own(c.createBiquadFilter())
      src.buffer=driver(c,seed)
      filter.type='bandpass';filter.frequency.value=cap(hz);filter.Q.value=1
      src.connect(filter).connect(gain(grit,a));schedule(src,time+offset,end)
    }
  }
  try{
    const [a,b]=hit.pair
    if(a===b)layer(a,1)
    else {layer(a,.6);layer(b,.4)}
    return {stop,ended}
  }catch(error){stop();throw error}
}
