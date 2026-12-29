import type {Input} from '../../physics.ts'

export const speeds=[1.4,3,5.8,7]
const sprintRim=.91,tolerance=4*Number.EPSILON
const rim=[0,.25,.5,sprintRim,1]
export function analogSprint(magnitude:number){return magnitude-sprintRim>tolerance}
export function pad(x:number,y:number):[number,number]{
  const r=Math.hypot(x,y)
  if(!Number.isFinite(r)||r<=.1)return [0,0]
  const gain=Math.min(1,(r-.1)/.9)/r
  return [x*gain,-y*gain]
}
function analogSpeed(m:number){
  // Pad rescaling and hypot can land a few ulps either side of a rim.
  // Return the authored speed directly: even endpoint interpolation can round down.
  const j=rim.findIndex(n=>m-n<=tolerance)
  if(rim[j]-m<=tolerance)return speeds[j-1]??0
  const a=speeds[j-2]??0
  return a+(speeds[j-1]-a)*(m-rim[j-1])/(rim[j]-rim[j-1])
}
export function demand(input:Readonly<Input>){
  const m=Math.min(1,Math.hypot(input.forward,input.right))
  const speed=!m?0:input.runAllowed===false?1.4*m:
    input.explicit?7*m:!input.source||input.source==='keyboard'?((input.explicit??input.run)?7:1.4)*m:
    analogSpeed(m)
  return {speed,full:speeds.find(s=>s>=speed)??7,sprint:speed>5.8,magnitude:m}
}
export function mix(speed:number){
  const i=Math.max(0,speeds.filter(v=>v<=speed).length-1),j=Math.min(3,i+1)
  const x=Math.max(0,Math.min(1,(speed-speeds[i])/(speeds[j]-speeds[i]||1)))
  const t=x*x*(3-2*x)
  const blend=(a:number,b:number)=>a+(b-a)*t
  return {i,j,t,blend,index:t>=.5-1e-12?j:i}
}
