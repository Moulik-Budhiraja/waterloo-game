export const buses=['speech','effects','ambience','music','radio','interface','vehicles'] as const
export type Bus=typeof buses[number]
export type Point={x:number,y:number,z:number,shell?:string}
export type Pose={ear:Point,right:Point,forward:Point}
export function point(p:Point){
  if(![p.x,p.y,p.z].every(Number.isFinite))throw RangeError('Invalid position')
  return {x:p.x,y:p.y,z:p.z,shell:p.shell}
}
export function transfer({ear,right,forward}:Pose,p?:Point,r=2,R=32){
  const x=p?p.x-ear.x:0,y=p?p.y-ear.y:0,z=p?p.z-ear.z:0
  const d=Math.hypot(x,y,z),dot=(v:Point)=>x*v.x+y*v.y+z*v.z
  return {right:dot(right),forward:dot(forward),elevation:Math.atan2(y,Math.hypot(x,z)),
    pan:Math.max(-1,Math.min(1,dot(right)/Math.max(.25,d))),
    gain:r/Math.max(r,d)*Math.max(0,Math.min(1,4*(1-d/R)))}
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
    param.setValueAtTime(from,t)
    if(last!==undefined)param.linearRampToValueAtTime(target,t+.02)
    start=t;last=target
  }
}
export function graph(c:BaseAudioContext,output:AudioNode){
  const sum=c.createGain(),scale=c.createGain(),limit=c.createWaveShaper()
  scale.gain.value=.125
  limit.curve=curve
  sum.connect(scale).connect(limit).connect(output)
  const channels=new Map(buses.map(bus=>{
    const dry=c.createGain(),wet=c.createGain()
    dry.connect(sum)
    return [bus,{dry,wet,set:ramp(dry.gain)}] as const
  }))
  return {channels,master:ramp(sum.gain),sum,
    voice(bus:Bus,spatial:boolean,send:number){
      const input=c.createGain(),channel=channels.get(bus)!,wet=c.createGain()
      let tail:AudioNode=input,pan:ReturnType<typeof ramp>|undefined
      if(spatial){
        input.channelCount=1;input.channelCountMode='explicit'
        const stereo=c.createStereoPanner()
        tail=input.connect(stereo);pan=ramp(stereo.pan)
      }
      wet.gain.value=send
      tail.connect(channel.dry)
      tail.connect(wet).connect(channel.wet)
      const gain=ramp(input.gain)
      return {input,set:(level:number,side:number,t:number)=>{gain(level,t);pan?.(side,t)},
        disconnect(){input.disconnect();tail.disconnect();wet.disconnect()}}
    }}
}
