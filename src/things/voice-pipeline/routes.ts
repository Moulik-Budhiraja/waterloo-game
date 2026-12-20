import {point,transfer,type AudioService,type Point} from '../audio-system/index.ts'

export const paths={
  direct:{bus:'speech',role:'resident',gain:1,r:2,R:32,high:0,low:0},
  phone:{bus:'speech',role:'phone',gain:.8,r:1,R:8,high:300,low:3400},
  speaker:{bus:'speech',role:'phone',gain:.8,r:1,R:8,high:300,low:3400},
  radio:{bus:'radio',role:'radio',gain:.75,r:2,R:24,high:80,low:12000},
  pa:{bus:'speech',role:'announcement',gain:.9,r:4,R:64,high:180,low:6500},
  walkie:{bus:'speech',role:'radio',gain:.7,r:1,R:12,high:450,low:2600}
} as const
export type Route=keyof typeof paths
export type Receiver=Readonly<{key:string,point:Point}>
export type Endpoints=Readonly<{point?:()=>Point|undefined,receivers?:()=>readonly Receiver[]}>

// The mixer applies the row gain exactly once, and owns the spatial path.
export function filter(ctx:BaseAudioContext,input:AudioNode,route:Route){
  const {high,low}=paths[route]
  if(!high)return {input,dispose(){}}
  const cap=.45*ctx.sampleRate
  if(!(Math.min(high,cap)<Math.min(low,cap)))throw RangeError('Empty voice band')
  const hp=ctx.createBiquadFilter(),lp=ctx.createBiquadFilter()
  hp.type='highpass';lp.type='lowpass'
  hp.Q.value=lp.Q.value=-3.0103
  hp.frequency.value=Math.min(high,cap);lp.frequency.value=Math.min(low,cap)
  hp.connect(lp).connect(input)
  return {input:hp,dispose(){hp.disconnect();lp.disconnect()}}
}

export function receiver(audio:AudioService,route:Route,providers:Endpoints,leader?:string):Receiver|undefined{
  if(!providers.receivers){
    const p=providers.point?.()
    return p&&{key:'point',point:point(p)}
  }
  const {r,R}=paths[route],strength=audio.geometry.paths(audio.pose.ear)
  const seen=new Set<string>()
  let best:Receiver|undefined,current:Receiver|undefined,max=-1,held=0
  for(const row of providers.receivers()){
    const p=point(row.point),key=row.key
    if(!key.trim()||seen.has(key))throw Error('Invalid receiver')
    seen.add(key)
    const distance=transfer(audio.pose,p,r,R).gain
    const gain=distance&&distance*4**-strength(p)
    if(key===leader){current={key,point:p};held=gain}
    if(gain>max||gain===max&&key<best!.key){best={key,point:p};max=gain}
  }
  return held>0&&max<=held+.05?current:best
}
