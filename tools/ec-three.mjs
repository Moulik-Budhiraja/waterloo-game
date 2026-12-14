import {ecThreeBase,ecThreeOutline,ecThreePoint,ecThreeRise,ecThreeDoors} from '../src/ec-three-plan.ts'
export function ecThreeMap(blocks,_streets,areas){
  const b=blocks.find(b=>b.ref==='EC3')
  if(!b)return
  const site=(x,z)=>ecThreePoint(x,z).map(v=>+v.toFixed(4))
  Object.assign(b,{p:ecThreeOutline.map(([x,z])=>site(x,z)),base:ecThreeBase,h:2*ecThreeRise,
    levels:2,publicLevels:2,visit:true,entries:ecThreeDoors.map(d=>site(d.x,d.z))})
  // The April 2026 orthophoto shows a fan in front of the projecting
  // entrance, a narrower slab at the stair and a walk along the lot.
  const apron=points=>areas.push({type:'paved',surface:'concrete',surveyed:true,
    p:points.map(([x,z])=>site(x,z))})
  apron([[19.16,18.36],[23.92,18.26],[25.59,20.17],[26.84,23.78],
    [24.72,24.57],[19.42,24.55],[18.18,23.74],[19.77,21.48]])
  apron([[-30.97,15.92],[-25.697,15.92],[-25.697,19.933],[-30.81,19.933]])
  apron([[-28.73,23.453],[-26.943,23.524],[19.748,23.49],[19.748,25.128],[-28.73,25.082]])
}
