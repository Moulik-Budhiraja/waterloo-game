import {random} from '../../geo.ts'

export const count=18600
export function seeds(){
  const next=random(41210071)
  return Float32Array.from({length:4*count},()=>next())
}
export function profile(kind:string,r:number,rain:number,gain=1){
  if(!Number.isFinite(r)||r<0||r>1000||![rain,gain].every(v=>Number.isFinite(v)&&v>=0&&v<=1))
    throw RangeError('Invalid rainfall')
  const liquid=['drizzle','rain','freezingRain','mixed'].includes(kind)
  const D=!liquid||!rain?0:r<=.25?r*.5:r<=4?.125+(r-.25)*.1:Math.min(1,.5+(r-4)/16)
  return {D,F:rain?Math.min(gain,.24*gain+rain):0,weight:count*D}
}
// How many slots to simulate for this many visible drops. Growing a block early
// and shrinking it late keeps a wavering rate from restarting the shower.
export function slots(weight:number,held:number){
  const need=Math.min(count,Math.max(1,Math.ceil(weight)))
  if(need<=held&&held-need<=3072)return held
  return Math.min(count,Math.ceil((need+512)/1024)*1024)
}
export const length=(w:number,D:number)=>(.114+.152*w)*(.35+.65*D)
