import {marketPoint,market} from '../src/city-university-plan.ts'

// Two adjacent DSM peaks near the overhead span represent one small
// roadside tree in the July 2025 aerial. Keep its crown out of the walk.
export function cityTrees(layouts,trees){
  if(!layouts.some(l=>l.b.id===market&&l.b.entries))return
  const targets=[[46.03,28.96],[54.97,28.84]].map(p=>marketPoint(...p))
  for(let j=trees.length-1;j>=0;j--){
    const [x,z]=trees[j]
    if(targets.some(p=>Math.hypot(x-p[0],z-p[1])<1.056))trees.splice(j,1)
  }
  const [u,v]=marketPoint(48.374,28.711)
  if(!trees.some(([x,z])=>Math.hypot(x-u,z-v)<3.47))trees.push([u,v,4.651,0])
}
