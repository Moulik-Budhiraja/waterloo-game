import {inRing,type Ring} from './geo.ts'

// North-east corner of Lazaridis Hall, Lot 32. Local metres along the
// incoming walk and toward the hall. See tools/world/findings/reach-13.
const trace=(points:Ring):Ring=>points.map(([u,v])=>[1035.6+.88666*u+.46242*v,-624.77-.46242*u+.88666*v])
export const landing=trace([
  [-16,-1.12],[-9,-.4],[-1.65,-.4],[-1.8,-3.35],[-1.12,-11],
  [1.12,-11],[1.14,-5.9],[1.7,-3.1],[1.9,-1],[1.9,3.15],
  [1.35,5.8],[-.92,5.8],[-1.05,3.15],[-9,3.05],[-16,1.12]
])
// Cover the old path's exposed strip on the parking side of the turn.
export const verge=trace([[-16,-1.12],[-16,-1.75],[-1.65,-1.75],[-1.65,0],[-9,0]])
export function lazaridisSurface(x:number,z:number){
  if(x>1020&&x<1041&&z> -636&&z< -615){
    if(inRing(x,z,landing))return 3
    if(inRing(x,z,verge))return 1
  }
}
