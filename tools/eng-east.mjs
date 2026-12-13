import {moduleDoors} from './survey/eng-doors.mjs'
import {glazing} from './survey/eng-glazing.mjs'
import {structure} from './survey/structure.mjs'

// Curved roads and slanted walls in the municipal outlines are a poor
// guide to alignment. The indoor links use the common Davis column grid.
// The Earth Sciences sheets overlap the museum by up to sixteen metres.
export const eastPlacements={
  ESC:[
    [1,'ESC-01',7.814588,188.173517,-283.841488,1],
    [2,'ESC-02',7.814429,188.175088,-283.910954,1],
    [3,'ESC-03',7.813784,1113.391634,228.987995,0]
  ]
}

export function eastSurvey(page,b,ref,n){
  if(!eastPlacements[ref])return
  const clip=(x,z)=>x>=-122.18&&x< -71.803&&z>=30.963&&z<=123.512
  const out=structure(page,b,{clip,sectors:true,weights:[.24]})
  out.doors.push(...moduleDoors(out.rect,out.doors))
  const panes=glazing(page,b,{clip,doors:out.doors,traceFrames:true,maxWidth:.06})
  return {...out,topics:[],rows:[],glazing:panes}
}
