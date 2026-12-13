import {local,type Pt} from './geo.ts'

// The SLC and PAC use the orientation of the original square halls. The
// expansion follows the angle of the MC building across the green.
export const gridAngle=1.2796
export const unionOrigin:Pt=[-258.4074,-228.9661]
export const unionWorld=(x:number,z:number)=>local(...unionOrigin,gridAngle,x,z)
export const unionLocal=(x:number,z:number)=>local(0,0,-gridAngle,x-unionOrigin[0],z-unionOrigin[1])
export const upper=5.196,third=9.564,lower=-4.152
export const studentHeights=[lower,0,upper,third,14.014]
export const courtyard={x:-13.31,z:19.307,r:15.237}
export const expansionAngle=.464-gridAngle
const axis=unionLocal(-257.44,-259.911)
export const east=(u:number,v:number)=>local(...axis,expansionAngle,u,v)
export const inEast=(x:number,z:number)=>local(0,0,-expansionAngle,x-axis[0],z-axis[1])
export const slcPublic=(ref?:string)=>ref==='SLC'||ref==='PAC'
export const green=(u:number,v:number)=>unionWorld(...east(u,v))
export const gathering:Pt=[-246.955,-299.3]
export const pavilionHeight=4.051

export const redSouth={
  x:-380.817,z:-236.298,yaw:-1.85577,
  platform:2.66,tread:.352,count:18,ground:4.613,top:2.55+upper,w:8.381
}
export const redPoint=(u:number,v:number)=>local(redSouth.x,redSouth.z,redSouth.yaw,u,v)
export function redGrade(v:number){
  const {platform,tread,count,ground,top}=redSouth
  return top-(top-ground)*Math.min(1,Math.max(0,(v-platform)/(tread*count)))
}
export function redFloor(x:number,z:number){
  const {platform,tread,count,w}=redSouth
  if(Math.abs(x-redSouth.x)>12||Math.abs(z-redSouth.z)>12)return
  const [u,v]=local(0,0,-redSouth.yaw,x-redSouth.x,z-redSouth.z)
  if(Math.abs(u)<w/2+.091&&v>=-.08&&v<=platform+tread*count+.241)return redGrade(v)
}
