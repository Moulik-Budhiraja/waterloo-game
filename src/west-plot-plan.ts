import {local,type Pt} from './geo.ts'
import {vPoint,villageYaw} from './west-luther-plan.ts'

// The allotments have their own survey axis. The central gravel strip
// joins the two west paths to the walking circuit in the east.
export const plotYaw=villageYaw+.221
const origin=vPoint(-72,147)
export const plotPoint=(u:number,v:number)=>local(...origin,plotYaw,u,v)
export const plotFence:Pt[]=[
  [-19.557,-2.185],[-23.44,-10.619],[-23.52,-17.925],[-19.794,-20.966],
  [15.815,-20.967],[16.842,-19.91],[17.14,-4.114]
]
export const lowerFence:Pt[]=[[17.247,-.411],[17.372,14.871],[-23.509,15.274],[-23.367,2.804]]
export const plotBorder=[...plotFence.slice(1),...lowerFence].map(p=>plotPoint(...p))
