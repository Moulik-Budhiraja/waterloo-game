import {oblique} from './oblique.mjs'
import {stcSeats} from './stc.mjs'
import {biologyTiers} from './biology.mjs'
import {inRing} from '../../src/geo.ts'
import {insideDistance} from '../../src/layout.ts'
import {scienceSections} from '../../src/science-plan.ts'
import {compileRooms} from './precinct.mjs'
import {cutDrawnDoors} from './annotations.mjs'
import {structure,reveals,linework} from './structure.mjs'
import {glazing} from './eng-glazing.mjs'
import {tracedLeaves} from './eng-doors.mjs'
import {halfSwings} from './leaves.mjs'

// Shared classroom walls, columns and stair wells in the neighbouring
// sheets constrain scale as well as translation. See neighbours.mjs.
export const scienceUploads={
  NH:[
    [0,'NH-B1',7.8745,1998.17836,-1005.81998,0],
    [1,'NH-01',7.8823,2005.5268,-1062.95804,0],
    [2,'NH-02',7.88248,1990.52463,-1038.970094,0],
    [3,'NH-03',9.47965,2431.05497,-1235.19727,0]
  ],
  C2:[
    [0,'C2-B1',7.860012,974.359291,382.259797,0],
    [1,'C2-01',7.858987,229.757591,973.545259,-1],
    [2,'C2-02',7.856487,233.267673,971.350662,-1],
    [3,'C2-03',7.859069,274.217241,991.856554,-1]
  ],
  B1:[
    [1,'B1-01',5.916335,-388.676775,-401.326897,1],
    [2,'B1-02',5.91501,-388.204075,-407.027764,1],
    [3,'B1-03',8.03004,-452.567169,-571.406816,1]
  ],
  B2:[
    [1,'B2-01',7.884871,1807.44741,-600.811833,0],
    [2,'B2-02',7.883868,1807.283547,-600.729182,0],
    [3,'B2-03',7.88566,1807.435251,-600.907665,0]
  ],
  STC:[
    [-1,'STC-B1',9.566746,2488.029612,-913.120907,0],
    [0,'STC-MB',9.566825,2488.046687,-913.136636,0],
    [1,'STC-01',9.626808,1714.892491,2500.85206,-1],
    [2,'STC-02',9.48575,2473.096509,-903.5943,0],
    [3,'STC-03',9.485794,2473.108001,-903.600498,0],
    [4,'STC-04',9.485794,2473.109021,-903.599008,0],
    [5,'STC-05',9.626499,2500.930008,-922.779249,0]
  ]
}

export function scienceSurvey(page,b,ref,n,debug){
  const s=scienceSections.find(q=>q.ref===ref)
  if(!s)return
  const outline=s.outline(n)
  const clip=(x,z)=>inRing(x,z,outline)||insideDistance(x,z,outline)<.418
  const stc=ref==='STC'
  const senate=ref==='NH'&&n===3
  const weights=stc?n===5?[.72]:n<2?[.24]:[.24,.72]:senate?[.27]:ref==='C2'?[.24]:[]
  const out=structure(page,b,{clip,sectors:true,minimum:stc?.421:.477,weights})
  if(stc)out.slants.push(...oblique(page,b,{clip,weights,minimum:.408,thinnest:.065,thickest:n<1?.422:.326}))
  if(senate)out.slants.push(...oblique(page,b,{clip,weights,minimum:.49,thinnest:.079,thickest:.365}))
  if(stc&&[-1,1,2].includes(n))out.seating=stcSeats(page,b,n)
  const {rect,doors}=out
  for(const measure of [halfSwings,tracedLeaves])doors.push(...measure(page,b,doors).filter(([x,z])=>clip(x,z)))
  out.cuts=cutDrawnDoors(rect,doors,linework(page,b))
  const inferred=reveals(rect,doors,1.075)
  out.observed=doors.length
  out.inferred=inferred.length
  doors.push(...inferred)
  const panes=glazing(page,b,{clip,doors,traceFrames:true,maxWidth:.06})
  const rows=ref==='B1'&&n===2?[biologyTiers(page,b)]:undefined
  return compileRooms({...out,glazing:panes,rows},outline,ref,n,debug)
}
