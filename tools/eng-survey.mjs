import {engDoors,engOutline,engWorld,e5Gate,e6Gate} from '../src/eng-plan.ts'
import {sixFootprint,sixWorld,sixBase,sixPortal} from '../src/eng-six-plan.ts'

export function surveySix(blocks,streets){
  const b=blocks.find(b=>b.ref==='E6')
  b.p=sixFootprint.map(p=>sixWorld(...p))
  b.entries=[sixWorld(-24.876,16.871),sixWorld(-24.876,-16.818)]
  b.levels=5
  b.base=sixBase
  b.h=22.92
  streets.find(s=>s.name==='E6 Bridge').p[0]=sixWorld(...sixPortal)
}

// Replace the overpass-inclusive outlines with the actual entrance level.
// Upper floors and the roof garden are cut independently in engOutline.
export function surveyEngineering(blocks,streets){
  for(const seven of [true,false]){
    const b=blocks.find(b=>b.ref===(seven?'PSE':'E5'))
    const outline=engOutline(seven,seven?1:2)
    b.p=outline.map(p=>engWorld(...p))
    b.entries=engDoors(seven).map(([i,t])=>seven&&i<7?engWorld(outline[i][0],t):engWorld(t,outline[i][1]))
  }
  const five=streets.find(s=>s.name==='E5 Bridge'),six=streets.find(s=>s.name==='E6 Bridge')
  five.p[0]=engWorld(...e5Gate)
  six.p[six.p.length-1]=engWorld(...e6Gate)
}
