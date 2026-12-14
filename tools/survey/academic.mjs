import {mcLower,mcUpper,mcMiddle,mcThird} from '../../src/math-plan.ts'
import {m3Floor} from '../../src/m3-plan.ts'
import {compileRooms} from './precinct.mjs'
import {measureML} from './auditorium.mjs'
import {couttsRows} from './curves.mjs'
import {structure} from './structure.mjs'
import {tierLines} from './tiers.mjs'
import {mathChairs} from './math-seating.mjs'
import {classrooms} from './teaching.mjs'
import {bounds} from '../../src/geo.ts'

// Every entry registers a drawing, independently of the building's
// rendering scale. See stack.mjs for the inter-storey fit.
export const academic={
  MC:[
    [1,'MC-01',7.392115,733.131,337.8602,1],
    [2,'MC-02',7.392312,731.06439,339.70777,1],
    [3,'MC-03',7.391834,706.40828,331.64416,1],
    [4,'MC-04',7.392666,677.00124,338.57542,1],
    [5,'MC-05',7.391063,714.94394,330.4694,1],
    [6,'MC-06',7.390615,704.85625,331.94937,1]
  ],
  M3:[
    [1,'M3-01',9.3679,320.7507,271.6435,1],
    [2,'M3-02',9.36856,340.2798,320.85766,0],
    [3,'M3-03',9.36735,321.92331,271.24988,1],
    [4,'M3-04',9.90286,314.48994,270.03432,1]
  ],
  PAS:[
    [1,'PAS-01',7.89359,368.92295,681.28316,-1],
    [2,'PAS-02',7.8924,686.58851,447.67762,0],
    [3,'PAS-03',7.89206,623.18085,389.74289,0],
    [4,'PAS-04',7.88913,622.47544,388.78488,0]
  ],
  ML:[
    [1,'ML-01',7.875,312.5663,294.257,1],
    [2,'ML-02',7.875,312.5663,294.257,1],
    [3,'ML-03',7.8739,313.17312,295.66774,1]
  ],
  LIB:[
    [1,"LIB-01",11.811,844.96,410.555,0],
    [2,"LIB-02",11.811,439.014,778.343,-1],
    [3,"LIB-03",11.811,837.195,402.802,0],
    [6,"LIB-06",11.811,825.946,395.078,0],
    [7,"LIB-07",11.811,837.048,401.947,0],
    [8,"LIB-08",11.811,837.105,402.285,0],
    [9,"LIB-09",11.811,837.105,402.285,0],
    [10,"LIB-10",11.811,837.161,402.403,0]
  ],
  RCH:[
    [1,'RCH-01',7.9382,504.0564,287.1836,0],
    [2,'RCH-02',7.93717,513.04349,278.15607,0],
    [3,'RCH-03',7.94261,512.01338,278.39177,0]
  ],
  AL:[
    [0,'AL-B1',11.82729,491.85975,344.72917,-1],
    [1,'AL-01',11.8715,494.6401,342.7134,-1],
    [2,'AL-02',11.87092,496.0603,342.70201,-1]
  ]
}

export function academicSurvey(page,b,ref,n){
  if(!academic[ref])return
  const box=regions[ref]
  const clip=box?(x,z)=>x>=box[0]&&z>=box[1]&&x<=box[2]&&z<=box[3]:undefined
  if(ref==='MC'){
    const out=structure(page,b,{clip,gaps:true,sectors:true,projectLeaf:true})
    const plan=compileRooms(out,n>=5?mcUpper:n===3?mcThird:n===4?mcMiddle:mcLower,ref,n)
    if(n===4)plan.seating=mathChairs(page,b)
    return plan
  }
  // The fourth sheet contains paired outlines in place of wall fills.
  if(ref==='M3'){
    const out=structure(page,b,{clip,gaps:true,sectors:true,weights:n===4?[.24]:[]})
    // Parallel ticks dimension the ends of ramp 1819 and storage 1006C.
    // Neither pair of ticks has a door arc. Keep the actual exit leaves.
    if(n===1)out.doors=out.doors.filter(([x,z])=>!(x>12.2&&x<19.25&&
      (Math.abs(z+14.9)<.037||Math.abs(z+16.32)<.037)))
    return n===1?out:compileRooms(out,m3Floor(n),ref,n)
  }
  const out=structure(page,b,{clip,gaps:true,sectors:ref!=='AL'})
  if(ref==='LIB')return out
  if(ref==='ML'&&n===2){
    const fit=measureML(page,b)
    console.log('Theatre of the Arts',fit.each.reduce((a,b)=>a+b,0),'chair pans, worst radial residual',fit.error)
    return {...out,topics:classrooms(ref,n,box,out),rows:[],fan:fit}
  }
  const rows=ref==='RCH'?couttsRows(page,b,n):[]
  if(ref!=='RCH')for(const run of tierLines(page,b)){
    const [x,z,u,v]=run.box
    if(!run.curves||clip&&!clip((x+u)*.5,(z+v)*.5)||run.paired<3)continue
    rows.push(run.rows)
  }
  const topics=ref==='AL'?undefined:classrooms(ref,n,box,out)
  return {...out,rows,topics}
}
const regions={
  MC:[-37.29,-45.73,37.5,42.56],
  M3:[-24.15,-24.197,24.012,24.371],
  PAS:[-59.17,-40.63,58.47,40.25],
  ML:[-32.1,-32.7,30.2,34.45],
  LIB:[-25.33,-25.33,25.33,25.33],
  RCH:[-34,-23.2,34,21.88],
  AL:[-20.35,-21.36,20.65,21.83]
}
