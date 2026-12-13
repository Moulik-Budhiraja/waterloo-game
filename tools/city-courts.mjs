// At 250 Keats a group of four units opens onto one paved courtyard.
// The central pair share a ridge. Two shorter houses project forward,
// and each single-storey garage has two doors facing inward.
import {clamp,midpoint,local,segments,along} from '../src/geo.ts'
import {orientation,sampleRoof,quantile} from './city-roofs.mjs'
import {offset} from './elevation.mjs'

const groups=[
  [85,86,84,87,83,88],[91,92,90,93,89,94],[97,98,96,99,95,100],[103,104,102,105,101,106],
  [109,110,108,111,107,112],[115,116,114,117,113,118],[121,122,120,123,119,124],[127,129,125,130,126,128]
]
const round=x=>+x.toFixed(2)
function* courtyard(blocks){
  const lookup=new Map()
  for(const b of blocks)if(b.id>=837001083&&b.id<=837001130)lookup.set(b.id-837001000,b)
  for(const ids of groups){
    const units=ids.map(i=>lookup.get(i))
    if(!units.every(b=>b?.city))continue
    const [a,b,,,left,right]=units
    const middle=(a,b)=>midpoint([midpoint(a.p),midpoint(b.p)])
    const [x,z]=middle(a,b),[u,v]=middle(left,right)
    const yaw=Math.atan2(u-x,v-z)
    const world=(i,j)=>local(x,z,yaw,i,j).map(round)
    const project=p=>local(0,0,-yaw,p[0]-x,p[1]-z)
    yield {units,yaw,world,project}
  }
}
function onFace(b,a,target){
  let best,distance=Infinity
  for(const [u,v,d,yaw] of segments(b.p,true)){
    if(Math.cos(yaw-a)<.912||d<1.5)continue
    const t=clamp(along(...target,u,v)*d,1,d-1)
    const point=local(...u,yaw,t,0)
    const delta=Math.hypot(point[0]-target[0],point[1]-target[1])
    if(delta<distance){best=point;distance=delta}
  }
  return best?.map(round)
}
export function shapeCourts(blocks,dsm,dtm){
  for(const {units,yaw,world,project} of courtyard(blocks)){
    const slab=round(dtm[offset(...world(0,5.75))]-329.84)
    for(const [i,b] of units.entries()){
      const [x,z]=project(midpoint(b.p)),s=Math.sign(x)
      const central=i<2,garage=i>=4
      const target=central?world(s*1.247,5.17):world(s*5.706,garage?z:6.51)
      const face=central?yaw:yaw-s*Math.PI*.5
      const front=onFace(b,face,target)
      if(!front)continue
      const c=b.city
      c.front=front
      c.wall=0x9f6245
      const rise=central?2.58:garage?1.263:2.123
      c.form={...orientation(b.p,central?yaw:yaw+Math.PI*.5),rise,hip:0}
      b.base=garage?round(dtm[offset(...front)]-329.98):slab
      const observed=quantile(sampleRoof(b,dsm),.84)
      const eave=garage?2.75:6.186
      b.h=round(clamp(observed||eave+rise,eave+rise-.237,eave+rise+.43))
      b.levels=garage?1:2
    }
  }
}
export function courtPaving(blocks){
  const patches=[]
  for(const {world} of courtyard(blocks)){
    const apron=[[-5.94,16.94],[5.94,16.94],[5.94,5.78],[2.38,5.78],[2.38,5.01],
      [-2.38,5.01],[-2.38,5.78],[-5.94,5.78]]
    patches.push({surface:'paved',p:apron.map(p=>world(...p))})
  }
  return patches
}
