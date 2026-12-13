import inventory from './survey/inventory.json' with {type:'json'}
import {moduleDoors,tracedLeaves} from './survey/eng-doors.mjs'
import {glazing} from './survey/eng-glazing.mjs'
import {structure} from './survey/structure.mjs'

// Curved roads and slanted walls in the municipal outlines are a poor
// guide to alignment. The indoor links use the common Davis column grid.
// The Earth Sciences sheets overlap the museum by up to sixteen metres.
export const eastPlacements={
  E2:[
    [1,'E2-01',5.883065,-728.047152,800.530384,1],
    [2,'E2-02',5.883296,7.294231,-692.438088,0],
    [3,'E2-03',5.883165,29.269223,-840.25414,0]
  ],
  PHY:[
    [1,'PHY-01',7.355509,1883.606183,724.528863,-1],
    [2,'PHY-02',7.356354,1886.32467,691.942508,-1],
    [3,'PHY-03',7.356802,1880.559812,684.231024,-1],
    [4,'PHY-04',7.369242,1905.861794,708.22992,-1]
  ],
  ESC:[
    [1,'ESC-01',7.814588,188.173517,-283.841488,1],
    [2,'ESC-02',7.814429,188.175088,-283.910954,1],
    [3,'ESC-03',7.813784,1113.391634,228.987995,0]
  ]
}

// Front-wall direction, measured clear envelope, doorway group centres
// and number of table rows. Capacity and table style come from the
// Registrar inventory. The four canted walls of 145 are built in 3D.
const classrooms={
  E2:{
    1:[
      ['1736',1,[4.46,203.789,18.013,212.872],[[8.57,213.05],[16.01,213.05]],8],
      ['1732',1,[18.294,203.682,30.757,212.981],[[20.53,213.16],[29.12,213.16]],7]
    ]
  },
  PHY:{
    1:[
      ['145',2,[-65.87,172.72,-51.74,185.54],[[-63.465,185.774],[-54.147,185.774]],8],
      ['150',1,[-80.86,194.255,-69.787,203.061],[[-69.69,195.608]],7]
    ],
    2:[['235',0,[-38.315,176.19,-30.46,193.604],[[-30.378,178],[-30.378,186.54]],4]],
    3:[['313',2,[-27.173,201.976,-16.997,213.752],[[-27.29,203.695],[-27.29,211.65]],7]]
  }
}
function teaching(ref,n,marks){
  return (classrooms[ref]?.[n]||[]).map(([id,a,box,targets,rows])=>{
    const [capacity,layout]=inventory[ref][id]
    const doors=marks.filter(([x,z])=>targets.some(([u,v])=>Math.hypot(x-u,z-v)<.631))
      .map(([x,z,vertical])=>[x,z,vertical?x<(box[0]+box[2])/2?-1:1:z<(box[1]+box[3])/2?2:0])
    return {id,box,a,rows,capacity,layout,doors}
  })
}
export function eastSurvey(page,b,ref,n){
  if(!eastPlacements[ref])return
  const clip=ref==='E2'?(x,z)=>x>3.913&&x<122.61&&z>161.66&&z<297.049:ref==='PHY'?
    (x,z)=>n===4?x>=-33.4&&x< -23.8&&z>=176&&z<=207.1:x>=-86.9&&x< -1.82&&z>=114.3&&z<=232.9:
    (x,z)=>x>=-122.18&&x< -71.803&&z>=30.963&&z<=123.512
  const out=structure(page,b,{clip,sectors:true,weights:[.24]})
  if(ref==='PHY'&&n===2)out.rect=out.rect.flatMap(q=>{
    const [x,z,u,v]=q
    return x>=-38.623&&u<=-38.13&&z<193.64&&v>193.7?
      [[x,z,u,193.64],[x,193.64,u,v]]:[q]
  })
  // In the third Physics sheet the sill on the east elevation is one
  // long filled polyline shared by the laboratories and classroom 313.
  if(ref==='PHY'&&n===3)out.rect=out.rect.flatMap(q=>{
    const [x,z,u,v]=q
    return x>=-17.236&&u<=-16.73&&z<201.916&&v>213.788?
      [[x,z,u,201.916],[x,201.916,u,213.788],[x,213.788,u,v]]:[q]
  })
  if(ref==='PHY'||ref==='E2')out.doors.push(...tracedLeaves(page,b,out.doors).filter(([x,z])=>clip(x,z)))
  out.doors.push(...moduleDoors(out.rect,out.doors))
  const panes=glazing(page,b,{clip,doors:out.doors,traceFrames:true,maxWidth:.06})
  return {...out,topics:teaching(ref,n,out.doors),rows:[],glazing:panes}
}
