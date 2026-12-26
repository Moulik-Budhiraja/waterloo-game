import {driver,rows,takes,type Face} from './bank.ts'
import levels from './motion-levels.json' with {type:'json'}

export const rates=[7,9,6,8]
export type Texture={family:'roll'|'scrape',pitch:number,q:number,pair:readonly [Face,Face]}
const trims:Record<string,number[]>=levels
export function validateMotion(){
  for(const face of Object.keys(rows))for(const family of ['roll','scrape']){
    const a=trims[face+family]
    if(a?.length!==4||!a.every(v=>v>0&&Number.isFinite(v)))throw Error('Bad motion trim '+face)
  }
}
export function motion(m:number,s:number,u:number){
  if(!Number.isFinite(m)||!Number.isFinite(s)||!Number.isFinite(u)||m<=0||s<0||u<0||Math.max(s,u)<.15)return
  const scrape=s>=.15&&s>=u/2,v=scrape?s:u
  return {family:scrape?'scrape' as const:'roll' as const,
    gain:.4*Math.min(1,(m/8)**.25)*Math.min(1,Math.sqrt(v/4)),
    pitch:2**(-Math.max(-2,Math.min(6,Math.log2(m)))/12),q:Math.min(2,.5+v/4)}
}

const curve=Float32Array.from({length:4097},(_,i)=>Math.tanh(5*(i/2048-1)))
export function sustain(c:BaseAudioContext,input:AudioNode,time:number,t:Texture,take:number,
  offset=0,cycles=0,attack=false,raw=false){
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
    for(const s of sources)try{s.stop()}catch{}
    for(const n of nodes)n.disconnect()
    finish()
  }
  const roll=t.family==='roll',[weight,seed,delay]=takes[take]
  const controls:((v:Texture,at:number)=>void)[]=[]
  function tune(param:AudioParam,hz:(v:Texture)=>number){
    const value=(v:Texture)=>Math.min(c.sampleRate*.45,hz(v))
    let target=value(t)
    param.setValueAtTime(target,time)
    controls.push((v,at)=>{
      if(target===value(v))return
      target=value(v)
      param.cancelAndHoldAtTime(at)
      param.linearRampToValueAtTime(target,at+.02)
    })
  }
  function layer(face:Face,mix:number,to:AudioNode){
    const [low,high,,noise,hz]=rows[face]
    const shaper=own(c.createWaveShaper())
    shaper.curve=curve
    shaper.connect(gain(to,mix*(raw?1:trims[face+t.family][take])))
    const band=(stream:number,f:(v:Texture)=>number,Q:number,a:number,lag=0)=>{
      const src=own(c.createBufferSource()),filter=own(c.createBiquadFilter())
      sources.push(src)
      src.buffer=driver(c,stream);src.loop=true
      filter.type='bandpass';filter.Q.value=Q;tune(filter.frequency,f)
      src.connect(filter).connect(gain(shaper,a))
      src.start(time+Math.max(0,lag-offset),Math.max(0,offset-lag)%2)
    }
    const w=(1-noise)/(1+weight)
    band(seed,v=>low*v.pitch,roll?3:6,w)
    band(seed+1,v=>high*v.pitch,roll?3:6,w*weight)
    band(seed,v=>hz*v.q*(roll?.5:1),1,roll?noise:noise/1.35)
    if(!roll)band(seed+1,v=>1.4*hz*v.q,1,.35*noise/1.35,delay/1000)
  }
  try{
    const fade=gain(input,1)
    if(attack)fade.gain.setValueAtTime(0,time).linearRampToValueAtTime(1,time+.02)
    const sum=gain(fade,roll?.65:1)
    if(roll){
      const osc=own(c.createOscillator()),phase=2*Math.PI*cycles
      sources.push(osc)
      osc.setPeriodicWave(c.createPeriodicWave([0,Math.cos(phase)],[0,-Math.sin(phase)],{disableNormalization:true}))
      tune(osc.frequency,v=>rates[take]*v.q)
      const depth=own(c.createGain());depth.gain.value=.35
      osc.connect(depth).connect(sum.gain);osc.start(time)
    }
    const [a,b]=t.pair
    layer(a,a===b?1:.6,sum)
    if(a!==b)layer(b,.4,sum)
    return {stop,ended,update(v:Texture,at:number){for(const fn of controls)fn(v,at)}}
  }catch(error){stop();throw error}
}
