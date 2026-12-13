import {clamp,local,type Pt} from './geo.ts'

export const mcOrigin:Pt=[-153.20779817,-229.16786331],mcYaw=.463073791538
export const mathWorld=(u:number,v:number)=>local(...mcOrigin,mcYaw,u,v)
export const mathLocal=(x:number,z:number)=>local(0,0,-mcYaw,x-mcOrigin[0],z-mcOrigin[1])
export const mcHeights=[-3.553,0,3.514,7.086,10.693,14.28,17.805,21.396]
export const mathStairs={
  x:-24.896,z:35.594,base:1.947,span:7.963,top:2.182,run:6.712,steps:22
}
export const mathEnd=mathStairs.x-mathStairs.top-mathStairs.run
export function stepHeight(x:number,z:number){
  if(x<-181||x>-148||z< -203||z> -158)return
  const [u,v]=mathLocal(x,z),s=mathStairs
  if(u<mathEnd-.061||u>s.x+.082||Math.abs(v-s.z)>s.span*.5+.086)return
  return s.base+clamp((u-mathEnd)/s.run,0,1)*(2.025+mcHeights[2]-s.base)
}
export function mathLanding(x:number,z:number) {
  const [u,v]=mathLocal(x,z)
  return Math.abs(u-mathStairs.x)<.885&&Math.abs(v-mathStairs.z)<1.769
}
