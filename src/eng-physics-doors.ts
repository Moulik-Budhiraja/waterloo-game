import {fillLeaves,type Leaf} from './eng-east-leaves.ts'
import type {Room} from './room.ts'

// Some swing symbols share strokes with a stair tread or a cupboard.
// Complete their jambs where the paired wall recognition misses one end.
const leaves:Record<number,Leaf[]>={
  1:[
    [-16.783,218.277,-16.783,220.264,'1001'],
    [-7.902,191.644,-6.554,191.644,'1002'],
    [-8.96,188.688,-8.96,191.685]
  ],
  2:[
    [-42.198,192.581,-42.198,198.874],[-43.875,198.812,-42.811,198.812,'241'],
    [-51.15,198.764,-50.502,200.845,'262'],
    [-27.33,195.242,-27.33,196.467],
    [-6.697,217.689,-6.697,219.351,'2006'],
    [-6.697,220.88,-6.697,222.426,'2004'],
    [-6.697,222.401,-6.697,225.514,'2002']
  ],
  3:[
    [-32.459,180.651,-32.459,184.531],[-32.459,202.671,-32.459,206.584],
    [-32.459,184.487,-30.047,184.487],[-32.459,202.744,-30.047,202.744],
    [-38.333,202.72,-30.057,202.72],[-38.333,206.53,-30.146,206.53],
    [-8.359,201.249,-8.359,207.705,'3012'],[-8.359,211.858,-8.359,212.925,'3006']
  ],
  4:[[-30.01,180.798,-29.093,180.798,'410']]
}
export function finishPhysics(r:Room){
  const n=r.level
  fillLeaves(r,leaves[n])
  if(n===4)return
  // These return walls get subsumed into the tread hatches in older
  // drawings. Closing the private rooms leaves both stair runs free.
  if(n>1)fillLeaves(r,[[-38.414,114.648,-29.887,114.648],[-27.267,114.648,-16.871,114.648]])
  for(const z of [116.515,153.221,219.298]){
    const start=n===1&&z>200?-26.83:-25.374
    if(z>120)fillLeaves(r,[[start,z-1.644,-17.071,z-1.644]])
    if(n>1||z<200)fillLeaves(r,[[n>1&&z>200?-22.831:start,z+1.644,-17.071,z+1.644]])
  }
  fillLeaves(r,[[-27.134,177.489,-24.089,177.489],[-27.134,180.671,-24.089,180.671]])
}
