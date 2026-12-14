import {optGrade,optSection} from './optometry-plan.ts'
import {m3Grade,m3Stops} from './m3-plan.ts'
import {pasGrade,pasStops} from './psychology-plan.ts'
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
  OPT:{base:optGrade,stops:optSection,raised:[[[-328.53,-598.16],2.035,2]]},
  ML:{base:mlBase,stops:mlStops},
  M3:{base:m3Grade,stops:m3Stops},
  PAS:{base:pasGrade,stops:pasStops},
  EV1:{base:envGrade,stops:envSection.EV1},
  EV2:{base:envGrade,stops:envSection.EV2},
  EV3:{base:envGrade,stops:envSection.EV3},
  E2:{base:2.042}
}

export const facultySection=(b:Block)=>b.ref&&!(b.ref==='DWE'&&b.survey)?sections[b.ref]:undefined
export function facultyEntries(l:Layout,plan:Plan){
  const profile=facultySection(l.b)
  for(const [p,width,n] of profile?.raised??[]){
    const e=exteriorOpening(l,plan,p,width,n,l.b.base+profile!.stops![n-1]+.025)
    if(!e)throw Error('No fitted exterior wall at '+l.b.ref+' level '+n)
  }
  return profile?.deckEdge
}
