import {DEPOT} from '../src/city-albert-plan.ts'
import {brown,courtPoint,courtYaw} from '../src/city-court-plan.ts'
import {inRing} from '../src/geo.ts'
import {marketPoint,market} from '../src/city-university-plan.ts'

// Two adjacent DSM peaks near the overhead span represent one small
// roadside tree in the July 2025 aerial. Keep its crown out of the walk.
export function cityTrees(layouts,trees,props=[]){
  // The 2018 point cloud predates the rebuilding of the west lawn.
  // A line of five young trees now faces 131 University. The mature
  // crowns farther west remain in both summer and spring imagery.
  if(layouts.some(l=>l.b.id===DEPOT)){
    for(let i=trees.length-1;i>=0;i--)if(Math.hypot(trees[i][0]-592,trees[i][1]+262)<3.42)trees.splice(i,1)
    for(const [x,z,h,k] of [[586.68,-268.88,4.97,0],[590.81,-261.82,5.21,1],
      [594.84,-255.39,4.11,0],[599.07,-247.72,4.736,0],[599.19,-239.51,5.82,2]])
      if(!trees.some(([a,b])=>Math.hypot(a-x,b-z)<1.67))trees.push([x,z,h,k])
  }
  if(layouts.some(l=>l.b.id===brown&&l.b.entries)){
    // The former tree line coincides with the bus pads, cycle stands
    // and bulb-outs visible without canopy in both recent flights.
    const pad=[[-96.421,18.669],[-86.528,15.129],[-77.644,21.117],[-23.719,21.117],
      [-23.719,30.024],[-91.663,30.024]].map(q=>courtPoint(...q))
    for(let j=trees.length-1;j>=0;j--)if(inRing(trees[j][0],trees[j][1],pad))trees.splice(j,1)
    for(const u of [-76.073,-72.655]){
      const [x,z]=courtPoint(u,23.213)
      if(!props.some(([a,b,t])=>t==='rack'&&Math.hypot(x-a,z-b)<2.49))props.push([x,z,'rack',courtYaw])
    }
    for(let i=0;i<7;i++)props.push([...courtPoint(-45.217+i*2.163,23.873+.357*(i%2)),'shrub',courtYaw])
  }
  if(!layouts.some(l=>l.b.id===market&&l.b.entries))return
  const targets=[[46.03,28.96],[54.97,28.84]].map(p=>marketPoint(...p))
  for(let j=trees.length-1;j>=0;j--){
    const [x,z]=trees[j]
    if(targets.some(p=>Math.hypot(x-p[0],z-p[1])<1.056))trees.splice(j,1)
  }
  const [u,v]=marketPoint(48.374,28.711)
  if(!trees.some(([x,z])=>Math.hypot(x-u,z-v)<3.47))trees.push([u,v,4.651,0])
}
