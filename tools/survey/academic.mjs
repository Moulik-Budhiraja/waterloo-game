import {couttsRows} from './curves.mjs'
import {structure} from './structure.mjs'
import {tierLines} from './tiers.mjs'
import {classrooms} from './teaching.mjs'
import {bounds} from '../../src/geo.ts'

// Every entry registers a drawing, independently of the building's
// rendering scale. See stack.mjs for the inter-storey fit.
export const academic={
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
  const out=structure(page,b,{clip,gaps:true})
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
  RCH:[-34,-23.2,34,21.88],
  AL:[-20.35,-21.36,20.65,21.83]
}
