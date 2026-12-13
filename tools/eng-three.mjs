import {halfSwings} from './survey/leaves.mjs'
import {structure} from './survey/structure.mjs'
import {tracedLeaves,moduleDoors,pairedLeaves} from './survey/eng-doors.mjs'
import {glazing} from './survey/eng-glazing.mjs'

// The east stair is drawn on both the DC and E3 sheets. Register both
// stair runs, then check the lengths against E2's boundary and the roof.
// The CIM wing also contains the two stacked landings of the DC bridge.
export const threePlacements={
  E3:[
    [1,'E3-01',5.280459,1326.407925,22.080033,-1],
    [2,'E3-02',5.232642,1323.117834,22.922366,-1],
    [3,'E3-03',5.239591,1323.396314,25.648681,-1],
    [4,'E3-04',5.303559,1332.758514,23.283952,-1]
  ],
  CIM:[
    [1,'DC-01',5.332602,402.536458,670.29259,2],
    [2,'DC-02',5.208345,671.113255,409.695311,-1],
    [3,'DC-03',5.270548,616.018293,403.933888,-1]
  ]
}

export function surveyThree(page,b,ref,n){
  if(!threePlacements[ref])return
  // The north entrance and offices appear on both lower sheets. There
  // is a continuous sloping corridor beside the glazing between them.
  const clip=ref==='CIM'?
    (x,z)=>x>=20.902&&z>=57.724&&z<89.652&&(x<55.122||n===1&&x<62.898&&z>85.91):
    n===1?(x,z)=>x>=62.563&&x<104.111&&z>57.177&&(z<76.53||x<66.381&&z<83.531):
    n===2?(x,z)=>x>8.964&&x<136.19&&z<179.81&&(z>76.175||x>=62.563&&x<66.408&&z>71.496):
    (x,z)=>x>54.828&&x<110.209&&z>57.092&&z<113.296
  const out=structure(page,b,{clip,sectors:true,weights:[.24]})
  out.doors.push(...tracedLeaves(page,b,out.doors).filter(([x,z])=>clip(x,z)))
  out.doors.push(...pairedLeaves(page,b,out.doors).filter(([x,z])=>clip(x,z)))
  out.doors.push(...halfSwings(page,b,out.doors).filter(([x,z])=>clip(x,z)))
  out.doors.push(...moduleDoors(out.rect,out.doors))
  // The long east side of 1154 continues south on the second sheet.
  // Cut where the two slabs meet, preserving its solid lower section.
  if(ref==='E3'&&n===2)for(const wall of out.rect){
    const [x,z,u,v]=wall
    if(x>66.152&&u<66.493&&z<77.14&&v>83.436)wall[1]=76.291
  }
  const panes=glazing(page,b,{clip,doors:out.doors,traceFrames:true,maxWidth:.06})
  return {...out,topics:[],rows:[],glazing:panes}
}
