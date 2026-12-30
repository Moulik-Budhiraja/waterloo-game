export const buses=['speech','effects','ambience','music','radio','interface','vehicles'] as const
export type Bus=typeof buses[number]
export type Point={x:number,y:number,z:number,shell?:string}
export type Pose={ear:Point,right:Point,forward:Point}
export function point(p:Point){
  if(![p.x,p.y,p.z].every(Number.isFinite))throw RangeError('Invalid position')
  return {x:p.x,y:p.y,z:p.z,shell:p.shell}
}
function attenuate(d:number,r:number,R:number){
  return r/Math.max(r,d)*Math.max(0,Math.min(1,4*(1-d/R)))
}
export function distanceGain({ear}:Pose,p:Point,r=2,R=32){
  return attenuate(Math.hypot(p.x-ear.x,p.y-ear.y,p.z-ear.z),r,R)
}
export function transfer({ear,right,forward}:Pose,p?:Point,r=2,R=32){
  const x=p?p.x-ear.x:0,y=p?p.y-ear.y:0,z=p?p.z-ear.z:0
  const d=Math.hypot(x,y,z),dot=(v:Point)=>x*v.x+y*v.y+z*v.z
  return {right:dot(right),forward:dot(forward),elevation:Math.atan2(y,Math.hypot(x,z)),
    pan:Math.max(-1,Math.min(1,dot(right)/Math.max(.25,d))),
    gain:attenuate(d,r,R)}
}
export function protect(x:number){
  const a=Math.abs(x)
  return !Number.isFinite(x)?0:a<=.8?x:Math.sign(x)*(.8+.2*Math.tanh((a-.8)/.2))
}
const curve=Float32Array.from({length:65537},(_,i)=>protect((i-32768)/4096))
export function ramp(param:AudioParam){
  let last:number|undefined,from=0,start=0
  return (target:number,t:number)=>{
    if(last===target)return
    if(last===undefined)from=target
    else from+=(last-from)*Math.min(1,(t-start)/.02)
    param.cancelScheduledValues(t)
    // Cancellation also removes the endpoint defining the *preceding*
    // segment. Preserve it up to t, including on an offline audio clock.
    if(last!==undefined&&t>start&&t<=start+.02)param.linearRampToValueAtTime(from,t)
    param.setValueAtTime(from,t)
    if(last!==undefined)param.linearRampToValueAtTime(target,t+.02)
    start=t;last=target
  }
}
import type {Response} from './index.ts'
export const outside={delay:.032,decay:.240,wet:.08},inside={delay:.016,decay:.9,wet:.24}
export function impulse(rate:number,r:Response){
  const first=Math.round(rate*r.delay),length=Math.round(rate*r.decay)
  const data=new Float32Array(first+length+1)
  data[first]=r.wet
  let seed=836005
  for(let i=1;i<=length;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    data[first+i]=r.wet*(seed<2147483648?.025:-.025)*10**(-3*i/(rate*r.decay))
  }
  return data
}
const key=(r:Response)=>[r.delay,r.decay,r.wet].join('/')
export type InsertStage='world'|'accessibility'
export type Insert=(context:BaseAudioContext,input:GainNode,output:GainNode)=>()=>void
export function graph(c:BaseAudioContext,output:AudioNode){
  const sum=c.createGain(),scale=c.createGain(),limit=c.createWaveShaper()
  scale.gain.value=.125
  limit.curve=curve
  const world=c.createGain()
  world.connect(sum).connect(scale).connect(limit).connect(output)
  // Keep the bypass intact until a complete stereo path has been built.
  function insert(stage:InsertStage,factory:Insert){
    const [from,to]=stage==='world'?[world,sum]:[sum,scale]
    const input=c.createGain(),out=c.createGain()
    input.channelCount=out.channelCount=2
    input.channelCountMode=out.channelCountMode='explicit'
    let dispose:(()=>void)|undefined
    try{
      dispose=factory(c,input,out)
      if(typeof dispose!=='function')throw TypeError('Missing insert disposer')
      out.connect(to);from.connect(input);from.disconnect(to)
    }catch(error){
      input.disconnect();out.disconnect()
      if(typeof dispose==='function')try{dispose()}catch{}
      throw error
    }
    return ()=>{
      if(!dispose)return
      from.disconnect(input);from.connect(to)
      input.disconnect();out.disconnect()
      const remove=dispose;dispose=undefined
      try{remove()}catch{}
    }
  }
  const channels=new Map(buses.map(bus=>{
    const dry=c.createGain(),wet=c.createGain()
    dry.connect(bus==='interface'?sum:world)
    return [bus,{dry,wet,set:ramp(dry.gain)}] as const
  }))
  const buffers=new Map<string,AudioBuffer>()
  function response(r:Response){
    const id=key(r)
    let buf=buffers.get(id)
    if(!buf){
      const samples=impulse(c.sampleRate,r)
      buf=c.createBuffer(1,samples.length,c.sampleRate)
      buf.getChannelData(0).set(samples);buffers.set(id,buf)
    }
    return buf
  }
  const defaults=[key(inside),key(outside)]
  function bank(r:Response){
    const buffer=response(r)
    const paths=[...channels.values()].map(({dry,wet})=>{
      const send=c.createGain(),verb=c.createConvolver()
      send.gain.value=0
      verb.channelCount=2;verb.channelCountMode="explicit"
      verb.normalize=false;verb.buffer=buffer
      wet.connect(send).connect(verb).connect(dry)
      return {send,verb,wet}
    })
    let from=0,to=0,start=0,end=0
    const weight=(t:number)=>t>=end?to:from+(to-from)*Math.max(0,(t-start)/(end-start))
    return {weight,expires:Infinity,
      set(value:number,t:number,snap:boolean){
        if(value===to&&!snap)return
        from=snap?value:weight(t);start=t;end=t+(snap?0:.12);to=value
        this.expires=value?Infinity:end+buffer.duration
        for(const {send} of paths){
          const p=send.gain
          p.cancelScheduledValues(t);p.setValueAtTime(from,t)
          if(!snap)p.linearRampToValueAtTime(value,end)
        }
      },
      close(){for(const {send,verb,wet} of paths){wet.disconnect(send);send.disconnect();verb.disconnect()}}
    }
  }
  const banks=new Map<string,ReturnType<typeof bank>>()
  function clear(){
    for(const b of banks.values())b.close()
    banks.clear();buffers.clear()
  }
  function profile(r:Response,t:number,snap=false){
    const id=key(r)
    if(!banks.size){
      banks.set(defaults[0],bank(inside));banks.set(defaults[1],bank(outside));snap=true
    }
    let live=0
    for(const [k,b] of banks){
      if(b.weight(t)>0)live++
      if(b.expires<=t&&!defaults.includes(k)){b.close();banks.delete(k);buffers.delete(k)}
    }
    // The next tick re-evaluates the latest request once a send falls silent.
    if(!snap&&live===2&&!banks.get(id)?.weight(t))return
    if(!banks.has(id))banks.set(id,bank(r))
    for(const [k,b] of banks)b.set(+(id===k),t,snap)
  }
  return {channels,insert,master:ramp(sum.gain),sum,profile,clear,weight:(r:Response,t:number)=>banks.get(key(r))?.weight(t)??0,
    voice(bus:Bus,spatial:boolean,send:number){
      const input=c.createGain(),channel=channels.get(bus)!,wet=c.createGain()
      let tail:AudioNode=input,position:((side:number,t:number,s:number)=>void)|undefined
      if(spatial){
        input.channelCount=1;input.channelCountMode='explicit'
        const stereo=c.createStereoPanner(),direct=c.createGain(),low=c.createBiquadFilter(),filtered=c.createGain()
        low.type='lowpass';low.Q.value=0
        input.connect(direct).connect(stereo)
        input.connect(low).connect(filtered).connect(stereo)
        const pan=ramp(stereo.pan),cut=ramp(low.frequency),dry=ramp(direct.gain),mix=ramp(filtered.gain)
        position=(side,t,s)=>{
          pan(side,t);cut(Math.min(c.sampleRate*.45,16000*16**-s),t);dry(1-s,t);mix(s,t)
        }
        tail=stereo
      }
      wet.gain.value=send
      tail.connect(channel.dry)
      tail.connect(wet).connect(channel.wet)
      const gain=ramp(input.gain)
      return {input,set:(level:number,side:number,t:number,s=0)=>{gain(level,t);position?.(side,t,s)},
        disconnect(){input.disconnect();tail.disconnect();wet.disconnect()}}
    }}
}
