import {busway} from './rail-line.ts'
import {clamp,type Pt,type Ring} from './geo.ts'
import type {Paint} from './streets-data.ts'

// Ring Road station and the adjoining returns, keyed by surveyed start
// points so reordering the street plan does not change walking contact.
const starts=new Set(['97.12,-279.24','107.64,-267.72','141.03,-230.8','103.51,-258.77',
  '7.93,-386.81','4.51,-410.59','-13.23,-424.87','15.59,-396.22',
  '11.93,-403.11','14.64,-395.7','-34.28,-371.7','0.44,-397.54','-0.84,-401.84',
  '19.17,-385.64','10.67,-402.45'])
const north=busway.world(-50.3,8.01)
export const stationFrontage=(line:Ring)=>line[0]===north||starts.has(String(line[0]))

// Use the same cutbacks in the mesh and the walking surface. The raw
// survey polylines continue across both running rails.
export function plazaCurbs(line:Ring):Ring[]|undefined{
  const [u,v]=busway.uv(...line[0])
  if(Math.hypot(u+28.05,v-6.43)<.1)return [
    [north,busway.world(-55,8.01),...line.slice(7)],
    [busway.world(-29.8,8.01),busway.world(-33,8.01),busway.world(-35.6,8.01)]
  ]
  if(Math.hypot(u+63.7,v-14.2)<.2)return [[line[0],busway.world(-55,14.94),busway.world(-49.3,14.94)]]
}

// Spring 2026 Waterloo imagery (archive layer 44). Fit the four ladders
// to the game road widths. Local +v follows Ring Road southeast.
const c=Math.sqrt(3)/2
function world(u:number,v:number):Pt{return [7.5+c*u+.5*v,-396.2-.5*u+c*v]}
export const stationPaint:Paint[]=[]
const walks=[
  // across Ring Road, centre, start, end, bar count
  [1,-6.9,-3.96,4.17,10],[1,6.9,-3.95,4.35,10],
  [0,-9.9,-4.70,2.03,9],[0,7.1,-3.25,3.56,9]
]
for(const [across,centre,start,end,count] of walks){
  const at=(s:number,t:number)=>across?world(s,centre+t):world(centre+t,s)
  const step=(end-start)/count
  for(let i=0;i<count;i++){
    const s=start+(i+.5)*step
    stationPaint.push({kind:'worn',w:step*.52,p:[at(s,-1.11),at(s,1.11)]})
  }
  for(const edge of [-1.17,1.17])stationPaint.push({kind:'worn',w:.12,p:[at(start,edge),at(end,edge)]})
}
// William Tutte Way stop line from ring-west-stop-bar-registration.
// The east approach already has paired stop bars at the rail crossing.
stationPaint.push({kind:'white',w:.39,p:[[-4.65781,-390.60877],[-3.3115,-387.92783]]})

// Keep the loading bay line and last southern bar short of the gutter.
stationPaint.push({kind:'yellow',w:.113,p:[[10.3,-381.71],[8.36,-380.57]]},
  {kind:'cross',w:.52,p:[[108.45,-266.73],[110,-265.05]]})

export function replacedStationPaint({kind,p:[[x,z]]}:Paint){
  if(kind==='yellow')return x===10.3&&z===-381.71
  if(kind==='cross')return x===108.45&&z===-266.73
  if(kind==='worn')return Math.hypot(x-7.5,z+396.2)<10
  return kind==='white'&&(x===11.07&&z===-398.29||x===1.99&&z===-393.37)
}

export function stationRise(x:number,z:number){
  const u=c*(x-7.5)-.5*(z+396.2),v=.5*(x-7.5)+c*(z+396.2)
  let rise=1
  for(const [across,centre,start,end] of walks){
    const s=across?u:v,t=across?v:u
    if(s>start-2&&s<end+2)rise=Math.min(rise,clamp((Math.abs(t-centre)-1.52)/1.12,0,1))
  }
  return rise
}
