import {engDoors,engOutline,engWorld,e5Gate,e6Gate} from '../src/eng-plan.ts'
import {sixFootprint,sixWorld,sixBase,sixPortal} from '../src/eng-six-plan.ts'
import {eastSections,earthLocal,earthWorld} from '../src/eng-east-plan.ts'
import {dcWorld,dcYaw} from '../src/davis-plan.ts'
import {local,inRing} from '../src/geo.ts'

// Canopy peaks beside the museum include the roof over the passage.
export function surveyCourt(trees,areas){
  // The orthophoto sees the roof of the southwest wing. At grade this
  // is a concrete passage across the court above the mine tunnel.
  areas.push({type:'paved',surface:'concrete',p:[
    [-71.931,107.073],[-71.931,107.816],[-73.491,107.816],[-73.491,111.004],
    [-71.931,111.004],[-71.931,111.354],[-65.231,111.354],[-65.231,125.757],
    [-41.828,125.757],[-41.828,114.58],[-46.295,114.58],[-46.295,119.398],
    [-49.956,119.398],[-49.956,110.713],[-48.41,110.713],[-48.41,108.194],
    [-51.827,108.194],[-51.827,107.073]
  ].map(p=>earthWorld(...p))})
  // At both ends the gallery shadows cover a surfaced path, not lawn.
  areas.push({type:'paved',surface:'paving_stones',p:[
    [-88.962,20.618],[-88.962,31.144],[-86.201,31.144],[-86.201,32.388],
    [-84.02,32.388],[-84.02,31.144],[-81.187,31.144],[-81.187,20.618]
  ].map(p=>earthWorld(...p))})
  const overhead=eastSections.filter(s=>s.ref==='EIT'||s.ref==='ESC').map(s=>s.outline(3))
  for(let i=trees.length-1;i>=0;i--){
    const [x,z]=earthLocal(...trees[i])
    if(overhead.some(p=>inRing(x,z,p)))trees.splice(i,1)
  }
}

export function surveyEast(blocks,streets,active=['EIT','ESC']){
  for(const s of eastSections){
    if(!active.includes(s.ref))continue
    const b=blocks.find(b=>b.ref===s.ref)
    const loc=([x,z])=>local(...s.origin,dcYaw,x,z)
    b.p=s.grade.map(loc)
    b.survey=s.outline(3).map(loc)
    b.levels=s.stops.length+s.first-2
    b.h=+(s.roof-s.base).toFixed(3)
    b.base=s.base
    b.entries=s.doors.map(loc)
    if(s.ref==='EIT'){
      const bridge=streets.find(t=>t.name==='CIM to EIT')
      bridge.p=[dcWorld(21.576,82.185),earthWorld(1.527,82.008),earthWorld(1.527,90.145)]
    }
  }
}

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
