import {inRing,type Ring} from './geo.ts'

// North-east corner of Lazaridis Hall, Lot 32. Local metres along the
// incoming walk and toward the hall. See tools/world/findings/reach-13.
const trace=(points:Ring):Ring=>points.map(([u,v])=>[1035.6+.88666*u+.46242*v,-624.77-.46242*u+.88666*v])
// The east edge nearly meets the mapped route at 9 m north. Keep the
// curb side wide until the taper returns to the cover grid at 16 m.
export const landing=trace([
  [-16,-1.12],[-9,-.4],[-1.65,-.4],[-1.8,-3.35],[-1.8,-11],[-1.12,-16],
  [1.12,-16],[.06,-11],[.06,-9.5],[.1,-9],[.14,-8.5],[.26,-8],[.4,-7.5],
  [.56,-6],[.8,-5],[1.1,-4],[1.37,-3],[1.9,-1],[1.9,3.15],
  [1.35,5.8],[-.92,5.8],[-1.05,3.15],[-9,3.05],[-16,1.12]
])
// Mask coarse paving on both shoulders. Join the strips inside the landing,
// which takes precedence over the verge in both Ground and the shader.
export const verge=trace([
  [-16,-1.12],[-16,-1.75],[0,-1.75],[0,-16],
  [1.65,-16],[1.65,-2],[0,0],[-9,0]
])
export function lazaridisSurface(x:number,z:number){
  if(x>1020&&x<1041&&z> -641&&z< -615){
    if(inRing(x,z,landing))return 3
    if(inRing(x,z,verge))return 1
  }
}
