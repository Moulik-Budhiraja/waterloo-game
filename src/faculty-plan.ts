import {envGrade,envSection} from './environment-datum.ts'
import {mlBase,mlStops} from './languages-plan.ts'
import type {Block} from './data.ts'
import type {Pt} from './geo.ts'
import type {Layout,Plan} from './layout.ts'
import {exteriorOpening} from './west-openings.ts'

// Local vertical datum is 330 m. A single fitted grade per footprint puts
// doors on the wrong plate when the building is cut into a hill. The stops
// include the ceiling above the highest occupied floor. Levels start at 1.
type Section={
  base:number
  stops?:number[]
  raised?:[Pt,number,number][]
  deckEdge?:number
}

const sections:Record<string,Section>={
  DWE:{base:1.691,stops:[0,3.727,7.488,11.349],raised:[[[119.77,22.65],2.971,2]]},
  OPT:{base:8.143,stops:[0,3.81,7.503,11.211,14.941],raised:[[[-328.53,-598.16],2.035,2]]},
  ML:{base:mlBase,stops:mlStops},
  PAS:{base:2.118,stops:[0,4.054,7.932,11.806,15.734],raised:[[[-10.48,276.01],1.472,2]],deckEdge:23},
  EV1:{base:envGrade,stops:envSection.EV1},
  EV2:{base:envGrade,stops:envSection.EV2},
  EV3:{base:envGrade,stops:envSection.EV3},
  STC:{base:1.472},
  E2:{base:2.042},
  B1:{base:1.747,stops:[0,3.728,7.506,11.301]}
}

export const facultySection=(b:Block)=>b.ref?sections[b.ref]:undefined
export function facultyEntries(l:Layout,plan:Plan){
  const profile=facultySection(l.b)
  for(const [p,width,n] of profile?.raised??[]){
    const e=exteriorOpening(l,plan,p,width,n,l.b.base+profile!.stops![n-1]+.025)
    if(!e)throw Error('No fitted exterior wall at '+l.b.ref+' level '+n)
  }
  return profile?.deckEdge
}
