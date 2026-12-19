import {clamp,distSq} from './geo.ts'
import type {Ring} from './geo.ts'
import type {Grade} from './height.ts'

// West forecourt, Waterloo spring 2026. The last turn is under the overhang.
// Keep the two stair approaches separate until they meet outside the recess.
export const west:Ring=[[-157.24,39.9],[-153,41.1],[-149,42.4],[-145.8,43.1]]
export const south:Ring=[[-153.85,52.2],[-148,49.3],[-145.8,43.1]]
export const landing:Ring=[[-145.8,43.1],[-143,41.65],[-139.8,40.87],[-135.82,38.89]]

// Continuous walking surface for the stair rises. Only the sidewalk and
// threshold elevations are known. Blend the outer banks back into the survey.
export const needlesWalk:Grade={
  box:[-162,34,-131,57],fine:()=>8,
  at(x,z,y){
    let distance=Infinity
    for(const line of [west,south,landing])for(let i=1;i<line.length;i++)
      distance=Math.min(distance,distSq(x,z,line[i-1],line[i]))
    const weight=clamp((4-Math.sqrt(distance))/2.3,0,1)
    if(!weight)return y
    // Stop at the sidewalk so the verge and service lane keep their grade.
    const sidewalk=-157.24+Math.min(0,z-39.9)*.144+clamp(z-39.9,0,5.34)*1.97/5.34+Math.max(0,z-45.24)*.204
    const run=Math.hypot(Math.min(0,x+145.8),Math.max(0,z-43.1))
    const level=2.08-2.24*clamp((run-.2)/10,0,1)
    // Leave the metre of paving east of the centreline plus one terrain
    // facet untouched. Limit the lift from the survey on the hall side.
    const bank=x-sidewalk-1.35
    // The brick apron flares out between the two concrete approaches.
    const flare=.8*clamp(Math.min(z-41,51-z)/1.75,0,1)
    const rise=Math.max(0,Math.min(level,-.16+bank*.255)-y)
    return y+rise*weight*clamp((bank-flare)/(.4+flare),0,1)
  }
}
