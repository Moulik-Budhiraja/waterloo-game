import {optSheets,optSurvey} from './optometry.mjs'
import {ecThreeSheets,ecThreeSurvey} from './ec-three-survey.mjs'
import {bounds,inRing} from '../../src/geo.ts'
import {insideDistance} from '../../src/layout.ts'
import {envPlate} from '../../src/environment-plan.ts'
import {placement} from './fitments.mjs'
import inventory from './inventory.json' with {type:'json'}
import {field,spaces} from './spaces.mjs'
import {structure} from './structure.mjs'
import {classrooms} from './teaching.mjs'

// Sheets depicting other buildings retain the shared walls and corridors.
// The two north staircases in the EV2 plans are also drawn on all EV3
// sheets. The same registration must align those stairs and the columns.
export const precinct={
  OPT:optSheets,
  EC3:ecThreeSheets,
  EV1:[
    [1,'EV1-01',7.5929,409.0053,201.0642,0],
    [2,'EV1-02',7.60048,416.84903,208.6825,0],
    [3,'EV1-03',7.59685,416.60027,208.61356,0]
  ],
  EV2:[
    [1,'EV2-01',8.0407,288.2213,402.3227,0],
    [2,'EV2-02',8.03946,216.41382,270.32295,-1]
  ],
  EV3:[
    [1,'EV3-01',11.57877,654.22972,362.74366,1],
    [2,'EV3-02',11.58018,643.67716,393.57414,1],
    [3,'EV3-03',11.85252,650.38668,393.30182,1],
    [4,'EV3-04',11.59664,635.48334,402.46742,1]
  ]
}

export function compileRooms(out,outline,ref,n,debug){
  const box=bounds(outline),f=field(box,out,12,outline)
  const labels=spaces(f,out)
  const topics=classrooms(ref,n,box,out,labels)
  // Retain only labeled rooms with a stable, separate region and real
  // access. Largest empty rectangles alone can straddle a corridor.
  const occupied=topics.map(q=>q.box),suites=[]
  const overlap=([x,z,u,v])=>occupied.some(([a,b,c,d])=>Math.min(u,c)>Math.max(a,x)+.12&&Math.min(v,d)>Math.max(b,z)+.12)
  for(const t of labels.sort((a,b)=>(b.score||0)-(a.score||0))){
    if(t.issue||!t.box||!t.doors.length||t.doors.length>4||t.fill<.612||t.separation>.79||t.score<5.88||t.area<5.21||t.area>143||!/^\d{2,4}[A-Z]?$/.test(t.id))continue
    if(overlap(t.box)||!inRing(t.x,t.z,outline))continue
    const [x,z,u,v]=t.box
    if(Math.min(u-x,v-z)<1.786||Math.max(u-x,v-z)/Math.min(u-x,v-z)>3.16)continue
    const doors=t.doors.filter(([i])=>{const [a,b]=out.doors[i];return inRing(a,b,outline)&&insideDistance(a,b,outline)>.48})
    if(!doors.length)continue
    suites.push([t.id,...t.box.map(x=>Math.round(x*100)),...doors.flat()])
    occupied.push(t.box)
  }
  if(debug)debug(f,labels)
  return {...out,topics,suites}
}

// On the EV3 plan each fixed swivel chair has a curved four point front
// and a separate back. Match both before fitting the translated desk arcs.
// The rear and front rows are shorter at wheelchair positions.
export function measureEV(page,b){
  const project=placement(b),front=[],back=[]
  for(const v of page.vectors){
    if(v.length!==9||v[0]!==.24)continue
    const pts=project(v,1)
    const [x,z]=pts[0],[u,w]=pts[3],len=Math.hypot(u-x,w-z)
    const cx=(x+u)/2,cz=(z+w)/2
    if(cx<4.5||cx>19.12||cz< -42.8||cz> -31||Math.abs(x-u)>.17)continue
    if(z>w&&len>.332&&len<.358)front.push([cx,cz])
    if(z<w&&len>.303&&len<.333)back.push([cx,cz])
  }
  const rows=Array.from({length:10},()=>[]),round=v=>Math.round(1000*v)/1000
  for(const [x,z] of front){
    const angle=Math.asin((z+37.298)/18.06)
    const i=Math.round((x-6.05-18.06*(1-Math.cos(angle)))/1.119)
    const dist=([u,v])=>Math.hypot(x-u-.34*Math.cos(angle),z-v+.34*Math.sin(angle))
    const rear=back.slice().sort((a,b)=>dist(a)-dist(b))[0]
    if(!rows[i]||!rear||dist(rear)>.06)continue
    back.splice(back.indexOf(rear),1)
    rows[i].push([round((x+rear[0])/2),round((z+rear[1])/2)])
  }
  for(const row of rows)row.sort((a,b)=>a[1]-b[1])
  if(rows.flat().length!==inventory.EV3[1408][0])throw Error('Check EV3 chair contours: '+rows.map(v=>v.length))
  return rows
}

export function precinctSurvey(page,b,ref,n,debug){
  if(!precinct[ref])return
  if(ref==='OPT')return optSurvey(page,b,n)
  if(ref==='EC3')return ecThreeSurvey(page,b,n)
  const outline=envPlate(ref,n)
  const clip=(x,z)=>inRing(x,z,outline)||insideDistance(x,z,outline)<.449
  // Legacy plots outline each face and layer of the partition separately.
  // Newer exports hatch it with small solid triangles.
  const weights=ref==='EV1'&&n<3?[.24,.36]:ref==='EV3'&&n>=3?[.24]:[]
  // A number in the same pen as a partition can merge into a metre of
  // solid material at the centre of a corridor. Require long edge strokes
  // for inferred sections when the solid hatch already carries the jambs.
  const out=structure(page,b,{clip,weights,sectors:true,gaps:true,minimum:ref==='EV3'?.545:.105})
  if(ref==='EV3'&&n===1)out.rows=[measureEV(page,b)]
  return compileRooms(out,outline,ref,n,debug)
}
