import {west,south,landing} from '../src/needles-walk.ts'

// Preserve street indices and the two sidewalk junctions. The original
// stair junction was on the west wall rather than on the paved forecourt.
export function needlesPaths(streets){
  const replacements=[
    [[-157.24,39.9],west.slice(0,2),3.6],
    [[-153.24,39.02],west.slice(1,3),4],
    [[-148.44,37.98],west.slice(2),4],
    [[-145.59,44.44],landing,4.1],
    [[-149.72,48.32],south.slice(1),3.2],
    [[-153.85,52.2],south.slice(0,2),4]
  ]
  for(const [[x,z],p,w] of replacements){
    const s=streets.find(r=>r.type==='steps'&&r.p.at(-1)[0]===x&&r.p.at(-1)[1]===z)
    if(s)Object.assign(s,{p,w,type:p===landing?'foot':'steps'})
  }
}
