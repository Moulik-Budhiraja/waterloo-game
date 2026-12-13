import {local,type Pt,type Ring} from './geo.ts'

// Slopes fitted to the spring laser cloud. The gazebo has eight hipped
// sides and an open lantern. The trail shelter has four folded gables.
export const gazeboY=-3.974,gazeboYaw=.097
export const gazebo=(x:number,z:number)=>local(1151.414,338.45,gazeboYaw,x,z)
export const gazeboEave=4.392,gazeboFrame=3.983
export const gazeboHeight=(r:number)=>r<2.27?5.171-.5674*r:3.703-.4969*(r-2.27)
export const gazeboEnds=(r:number)=>Array.from({length:8},(_,i):Pt=>{
  const a=i*Math.PI*.25
  return local(0,0,a,-r*Math.tan(Math.PI/8),r)
})
export const gazeboRing:Ring=gazeboEnds(gazeboEave).map(p=>gazebo(...p))

export const trailY=-4.032,trailYaw=-.287
export const pavilion=(x:number,z:number)=>local(1019.593,510.127,trailYaw,x,z)
export const trailHalf=1.918,trailPost=1.616
export const trailHeight=(u:number,v:number)=>4.303-.3697*Math.max(Math.abs(u),Math.abs(v))-.6163*Math.min(Math.abs(u),Math.abs(v))
export const trailRing:Ring=[[-2.126,-2.126],[-2.126,2.126],[2.126,2.126],[2.126,-2.126]].map(([u,v])=>pavilion(u,v))
export const blueRack:Pt=[1022.46,513.36]
export const cairn:Pt=[1009.271,506.868]
