// Request the whole playable outline plus support for roofs and approach
// roads that straddle its boundary. Pixel windows and municipal features
// share one frame, including the reach over Silver Lake.
import {CENTER,RADIUS,PARK_REACH,edgeRadius} from '../src/geo.ts'
import {east,south} from './elevation.mjs'

export const reach=RADIUS+PARK_REACH
export const regionKey=RADIUS+'-'+PARK_REACH
function envelope(){
  const x=[],z=[]
  for(let i=0;i<360;i++){
    const a=i*Math.PI/180,u=Math.cos(a),v=Math.sin(a)
    const r=edgeRadius(CENTER[0]+u,CENTER[1]+v)
    x.push(CENTER[0]+u*r)
    z.push(CENTER[1]+v*r)
  }
  const p=224
  return [[Math.min(...x)-p,Math.max(...z)+p],[Math.max(...x)+p,Math.min(...z)-p]]
    .flatMap(([u,v])=>[-80.542+u/east,43.47-v/south]).map(x=>x.toFixed(6)).join(',')
}
export const region=envelope()
