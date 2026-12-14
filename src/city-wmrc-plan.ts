import {local,type Pt,type Ring} from './geo.ts'
import type {Block} from './data.ts'
import type {Layout,Plan} from './layout.ts'
import {entry} from './west-openings.ts'

// City of Waterloo's public visitor tour, registered on the east and west
// arena roof edges in the spring laser survey. The Pavilion and activity
// court are newer, so those use the two spring orthophotos instead.
export const wmrcId=109829663,wpavId=1158581704
export const wmrcPublic=(b:Block)=>b.visit&&(b.id===wmrcId&&b.ref==='WMRC'||b.id===wpavId&&b.ref==='WPAV')
export const wmrcBase=-3.322,wpavBase=-3.963,wmrcDeck=1.128
export const wmrcYaw=.53294
export const wmrcOrigin=local(780.371,685.457,wmrcYaw,-79.67,-136.9)
export const wmrcWorld=(u:number,v:number)=>local(...wmrcOrigin,wmrcYaw,u,v)
export const wmrcLocal=(x:number,z:number)=>local(0,0,-wmrcYaw,x-wmrcOrigin[0],z-wmrcOrigin[1])
export const arenaTop=(x:number)=>Math.max(10.416,15.528-.00559*(x-80.482)**2)
export const bridgeLine:Ring=[[23.03,86.97],[52.495,86.97]]
export const eastArc:Ring=[[121.54,86.97],[122.32,89.82],[123.23,92.12],[124.37,94.33],
  [125.77,96.45],[127.39,98.43],[129.24,100.21],[131.24,101.81],[134.03,103.411]]
export const westArc:Ring=Array.from({length:11},(_,i)=>{
  const a=2.17+i*(Math.PI*2-4.34)/10
  return [49.74-8.723*Math.sin(a-.5*Math.PI),55.797-7.04*Math.sin(a)] as Pt
}).reverse()
// Building rings follow the principal outside faces of the walls. The
// curved entrance has three pairs of independently sliding doors.
export const wmrcRing:Ring=([
  [44.739,41.037],[54.067,41.037],[54.067,38.58],[82.34,38.58],[82.34,35.513],[87.995,35.513],
  [87.995,32.57],[96.405,32.57],[96.405,35.513],[101.95,35.513],[101.95,38.58],[105.011,38.58],
  [105.011,41.037],[117.923,41.037],[117.923,70.02],[119.4,70.02],[120.746,73.872],
  [121.54,77.123],[122.192,77.123],[122.192,80.313],[122.192,83.832],[122.192,86.97],
  ...eastArc,[134.03,105.288],[143.303,105.288],[143.303,139.224],[143.303,146.018],[120.119,146.018],[120.119,143.17],
  [114.222,143.17],[114.222,146.08],[112.292,146.08],[112.292,159.042],[116.124,159.042],
  [116.124,174.94],[112.345,174.94],[104.912,182.203],[104.912,185.878],[95.852,185.878],
  [95.852,182.203],[65.712,182.203],[65.712,185.878],[56.562,185.878],[56.562,182.203],
  [49.207,174.94],[45.566,174.94],[45.566,159.042],[49.205,159.042],[49.205,114.847],
  [45.566,114.847],[45.566,98.632],[49.908,98.632],[55.163,93.137],[52.495,90.481],
  [52.495,84.154],[52.495,79.73],[44.739,79.73],[44.739,61.96],...westArc,[44.739,49.66]
] as Ring).reverse()
export const wpavRing:Ring=([
  [-11.12,63.464],[6.17,63.464],[6.17,67.555],[11.837,67.555],[11.837,63.303],
  [22.741,63.303],[22.741,97.703],[5.168,97.703],[5.168,94.571],[-11.283,94.571],
  [-11.283,88.11],[-10.514,88.11],[-10.514,85.31],[-15.964,85.31],[-15.964,81.425],
  [-10.514,81.425],[-10.514,69.705],[-11.12,69.705]
] as Ring).reverse()
export const wpavUpper:Ring=([
  [-12.162,64.045],[4.758,64.045],[4.758,62.915],[22.741,62.915],[22.741,99.436],
  [11.128,99.436],[11.128,95.202],[-11.964,95.202],[-11.964,85.896],[-15.964,85.896],
  [-15.964,82.238],[-12.162,82.238]
] as Ring).reverse()
export const wmrcUpper:Ring=([
  [52.495,71.343],[91.52,71.343],[99.725,71.343],[104.626,65.772],[104.626,41.037],
  [117.923,41.037],[117.923,70.02],[111.896,70.02],[111.896,76.148],[105.657,76.148],
  [105.657,90.979],[112.292,98.414],[116.124,98.414],[116.124,114.847],[112.292,114.847],
  [112.292,159.042],[116.124,159.042],[116.124,174.94],[112.345,174.94],[104.912,182.203],
  [104.912,185.878],[95.852,185.878],[95.852,182.203],[65.712,182.203],[65.712,185.878],
  [56.562,185.878],[56.562,182.203],[49.207,174.94],[45.566,174.94],[45.566,159.042],
  [49.205,159.042],[49.205,114.847],[45.566,114.847],[45.566,98.632],[49.279,98.632],
  [56.306,91.654],[52.495,91.654]
] as Ring).reverse()
export const wmrcDoors=[
  {x:122.192,z:82.074,w:2.018,code:'A'},{x:122.192,z:78.637,w:1.996,code:'A'},
  {x:122.192,z:85.583,w:1.995,code:'A'},{x:52.495,z:82.206,w:2.123,code:'B'},
  {x:52.495,z:86.069,w:1.91,code:'B'},{x:122.993,z:146.018,w:2.715,code:'D'}
]
export const wpavDoors=[{x:5.168,z:96.096,w:2.631,code:'C'}]
export function planWmrc(l:Layout,plan:Plan){
  if(!wmrcPublic(l.b))return false
  l.origin=wmrcOrigin;l.yaw=wmrcYaw
  if(l.b.id===wpavId)l.shellLimits=()=>[l.b.base-8,wmrcDeck-.166]
  for(const d of l.b.id===wpavId?wpavDoors:wmrcDoors){
    const door=entry(l,plan,wmrcWorld(d.x,d.z),d.w)
    if(door)Object.assign(door,{height:2.267})
  }
  return true
}
