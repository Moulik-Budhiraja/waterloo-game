import {local,smooth,type Pt} from './geo.ts'

// The SLC and PAC use the orientation of the original square halls. The
// expansion follows the angle of the MC building across the green.
export const gridAngle=1.2796
export const unionOrigin:Pt=[-258.4074,-228.9661]
export const unionWorld=(x:number,z:number)=>local(...unionOrigin,gridAngle,x,z)
export const unionLocal=(x:number,z:number)=>local(0,0,-gridAngle,x-unionOrigin[0],z-unionOrigin[1])
export const unionGrade=3.14,upper=4.154,third=8.081,lower=-3.574
export const athleticGrade=4.984
// Basement lockers run under the shared lobby for the first ten
// metres of the side wall, beyond the old line of the two buildings.
export const annexSoffit=athleticGrade-.258,annexLength=10.112
export const smallGym={end:-58.736,back:-22.638,front:14.558}
// SLC sheets B1, 01 and 02 label the adjoining PAC floors 1, 2, 3.
// Entry from the raised court is at 2. The courts are a storey lower.
export const athleticHeights=[0,-3.524,0,3.324,8.202]
export function adjoiningLevel(ref:string|undefined,n:number){
  if(ref==='PAC')return n===1?undefined:n-1
  if(ref==='SLC')return n===1||n===2?n+1:undefined
  return n
}
export const studentHeights=[lower,0,upper,third,14.014]
export const courtyard={x:-13.31,z:19.307,r:15.237}
export const lifeYaw=.4728
export const expansionAngle=lifeYaw-gridAngle
export const lifeOrigin:Pt=[-258.168,-259.9045]
const axis=unionLocal(...lifeOrigin)
export const east=(u:number,v:number)=>local(...axis,expansionAngle,u,v)
export const inEast=(x:number,z:number)=>local(0,0,-expansionAngle,x-axis[0],z-axis[1])
export const slcPublic=(ref?:string)=>ref==='SLC'||ref==='PAC'
export const green=(u:number,v:number)=>unionWorld(...east(u,v))
export const gathering:Pt=[-246.955,-299.3]
export const pavilionHeight=4.051

// The paver court at PAC South has a broad lower stair and two separate
// flights up to the corner exits, on opposite sides of a planted bank.
export const pacOrigin:Pt=[-329.126,-266.221]
export const pacPoint=(u:number,v:number)=>local(...pacOrigin,gridAngle,u,v)
export const pacAt=(x:number,z:number)=>local(0,0,-gridAngle,x-pacOrigin[0],z-pacOrigin[1])
export type CourtStair={x:number,z:number,yaw:number,platform:number,tread:number,count:number,ground:number,top:number,w:number,rails:number[]}
const stair=(u:number,v:number,a:number,platform:number,tread:number,count:number,ground:number,top:number,w:number,rails:number[]):CourtStair=>{
  const [x,z]=pacPoint(u,v)
  return {x,z,yaw:gridAngle+a,platform,tread,count,ground,top,w,rails}
}
export const redSouth=stair(-54.366,20.334,-Math.PI/2,1.465,.354,12,3.139,4.984,6.716,[-3.148,-1.208,1.208,3.148])
export const southEast=stair(-44.536,31.164,0,1.946,.35,12,3.139,4.984,4.189,[-1.954,1.954])
// The return faces Ring Road. At the corner each tread terminates
// against the same tread of the perpendicular flight.
export const redLower=stair(-63.723,29.65,-Math.PI/2,.09,.371,10,1.462,3.139,25.178,[])
export const redReturn=stair(-73.9265,42.239,Math.PI,.09,.371,10,1.462,3.139,20.407,[])
export const lowerFlight=(s:CourtStair)=>s===redLower||s===redReturn
export const redWest=stair(-54.834,-29.426,-Math.PI/2,1.391,.357,12,3.144,4.973,6.346,[-3.057,3.057])
export const pacSteps=[redSouth,southEast,redLower,redWest,redReturn]
export const redPoint=(u:number,v:number,{x,z,yaw}:CourtStair=redSouth)=>local(x,z,yaw,u,v)
export function redGrade(v:number,{platform,tread,count,ground,top}:CourtStair=redSouth){
  return top-(top-ground)*Math.min(1,Math.max(0,(v-platform)/(tread*count)))
}
export const redApron=1.487
export function redFloor(x:number,z:number,ground:{at:(x:number,z:number)=>number}){
  if(x< -394||x> -299||z< -247||z> -162)return
  for(const s of pacSteps){
    const [u,v]=local(0,0,-s.yaw,x-s.x,z-s.z)
    const end=s.platform+s.tread*s.count
    if(Math.abs(u)>s.w/2+.061||v< (lowerFlight(s)?-redApron:-.08)||v>end+redApron)continue
    if(s===redLower&&u>s.w/2-Math.max(0,v))continue
    if(s===redReturn&&u< -s.w/2+Math.max(0,v)-.001)continue
    const grade=redGrade(v,s)
    const edge=lowerFlight(s)?Math.max(-v,v-end):v-end
    if(edge<=0)return grade
    return grade+(ground.at(x,z)-grade)*smooth(.025,redApron,edge)
  }
}
