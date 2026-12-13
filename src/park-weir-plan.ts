import {clamp,distSq,lerp,local,segments,smooth,type Pt,type Ring} from './geo.ts'
import {silverLevel} from './park-lake-plan.ts'

// The mill dam is an arc of exposed blocks, with the strongest discharge
// near its east end. The creek drops over this rim then enters the culvert
// under the drive. Coordinates follow the orthophoto and laser profile.
export const tailLevel=-7.774,fallHeight=silverLevel-tailLevel
export const weirName='Laurel Creek spillway'
export const crest:Ring=[
  [1272.88,493.674],[1274.37,494.904],[1275.812,495.473],[1277.314,495.612],
  [1278.666,495.773],[1280.246,495.315],[1281.716,494.953],[1283.033,494.323],
  [1284.475,493.349],[1285.811,492.178],[1286.751,490.431],[1287.269,488.74],
  [1287.72,487.214],[1287.81,485.453],[1287.998,483.789],[1287.68,482.671]
]
export const spillPool:Ring=[
  ...crest.slice(6),[1290.08,483.189],[1291.911,486.331],[1293.925,490.016],
  [1295.641,494.091],[1296.661,497.484],[1297.664,501.919],[1297.415,505.816],
  [1296.737,508.261],[1294.532,511.816],[1287.492,508.335],[1286.414,506.732],
  [1285.662,502.225],[1284.941,499.301],[1283.776,497.176],[1280.351,496.584]
]
export const spillPath:Ring=[[1259.51,501.74],[1264.95,497.03],[1268.96,496.28],[1278.24,498.53]]
export const cutStone:Ring=[[1269.524,501.042],[1276.616,501.473],[1280.59,501.985],
  [1282.693,503.223],[1284.147,505.85],[1285.662,508.38],[1295.641,513.063],[1298.827,506.129],
  [1298.847,498.782],[1298.16,495.138],[1296.228,491.217],[1294.551,487.926],
  [1293.21,484.426],[1290.674,481.051],[1288.181,480.103]]
const levels=[-4.63,-5.079,-5.65,-7.342]
const line=[...segments(spillPath)]
const over=[...segments(crest)]
export const beds=over.map(([a,,length,yaw],i)=>{
  const previous=over[i-1]?.[3]??yaw,next=over[i+1]?.[3]??yaw
  const k=Math.tan((previous-yaw)*.5),l=Math.tan((next-yaw)*.5)
  const at=(t:number,outward:number)=>local(...a,yaw,length*t+outward*lerp(k,l,t),outward)
  return {at,length,yaw}
})
export function outletApproach(x:number,z:number){
  for(const [i,[a,b,d,yaw]] of line.entries()){
    if(distSq(x,z,a,b)>9.75)continue
    const [u,v]=local(0,0,-yaw,x-a[0],z-a[1])
    if((u<0&&i!==0)||(u>d&&i+1<line.length))continue
    return {y:lerp(levels[i],levels[i+1],clamp(u/d,0,1)),
      mix:smooth(3.11,1.033,Math.sqrt(distSq(x,z,a,b))),cross:v}
  }
}
export function spillDistance(x:number,z:number){
  let d=25
  for(const [a,b] of over)d=Math.min(d,distSq(x,z,a,b))
  return Math.sqrt(d)
}
