import {aerosol,type RGB} from '../sky-and-atmosphere/optics.ts'
import {transport,type Layer} from '../sky-and-atmosphere/transport.ts'
import {diffuseTable} from '../sky-and-atmosphere/diffuse.ts'
import {k,uniform} from './field.ts'

// Detached homogeneous exterior. World coordinates are at optical datum,
// one metre above water. Enclosed and submerged lengths have identity T,I.
export function section(distance:number,pool=true,excluded=0,sun:RGB=[0,1,0],pane=0){
  if(![distance,excluded,pane].every(Number.isFinite)||pane<0||pane>1||excluded<0||distance<excluded)throw RangeError('Invalid section')
  const length=distance-excluded,m=aerosol(150)
  const layers:Layer[]=pool?[uniform(0,length,k)]:[]
  // Black pane at the midpoint. Its front leg contributes air light even
  // for a solid door. Coverage is applied once to the rear leg only.
  if(pane)layers.push({distance:length/2,T:[1-pane,1-pane,1-pane],I:[0,0,0]})
  const {T,I}=transport({m,sun,table:diffuseTable(m),cloud:1},
    {dir:[1,0,0],h:0,length,spherical:false},layers)
  return {T,I,lit:T.map((t,i)=>t+I[i]),black:I}
}
