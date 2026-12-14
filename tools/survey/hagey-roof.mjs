import {local} from '../../src/geo.ts'
import {register,roofPoints,edges} from './roof-register.mjs'

// The west auditorium is lower than the occupied roof. Use a separate
// height interval for the high fly tower and its two lower side wings.
const base=[30.15301,216.301807,-1.118185535242]
const diagonal=-Math.PI/4
const paper=[[-15.29,24.4],[35.373,41.332],local(0,0,diagonal,18.54,-11.43),
  [-37.38,-34.43],local(0,0,diagonal,18.54,-39.805)]
const search=[
  [-14.74,22.11,13.72,12.43,20.8,23.14,0],
  [35.34,38.2,12.43,13.16,20.84,22.58,0],
  [21.14,2.5,16.84,10.3,20.5,22.55,diagonal],
  [-36.75,-35.82,21.35,20.52,13.34,15.63,0],
  [40.68,-17.5,17.1,12.53,27.12,30.38,diagonal]
]
const control=[[-14.74254,22.08117],[35.31429,38.1067],[21.20164,2.42181],[-37.45866,-36.09008],[40.65821,-17.50573]]
const reserved=[[-14.62317,22.08968],[35.30409,38.18518],[21.22267,2.3912],[-37.30535,-36.12236],[40.73448,-17.40477]]
export function hageyRegister(cloud){
  const [x,z,yaw]=base
  let train=control,held=reserved
  if(cloud){
    const sample=roofPoints(cloud,[x,z],yaw,130,118)
    const locate=points=>search.map(([a,b,w,d,lo,hi,angle])=>edges(points,[a,b,w,d,lo,hi],2.21,angle).slice(0,2))
    train=locate(sample.train)
    held=locate(sample.held)
  }
  const marks=paper.map((p,i)=>p.concat(train[i]))
  const fit=register(marks)
  const error=(p,i,f)=>{
    const [a,b]=local(...f.origin,f.yaw,p[0]*f.scale,p[1]*f.scale)
    return Math.hypot(a-held[i][0],b-held[i][1])
  }
  // Withhold each complete building part in turn. Nearby points on
  // opposite strips alone would miss a displaced or mislabelled wing.
  const check=paper.map((p,i)=>error(p,i,fit))
  const omitted=paper.map((p,i)=>error(p,i,register(marks.filter((_,j)=>j!==i))))
  return {...fit,origin:local(x,z,yaw,...fit.origin),yaw:yaw+fit.yaw,check,omitted}
}
