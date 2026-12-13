import {onSteps,type Steps} from './site-stairs.ts'
import type {Layout,Plan} from './layout.ts'
import type {Block} from './data.ts'
import {entry,exteriorOpening} from './west-openings.ts'
import {envGrade,envSection} from './environment-datum.ts'
export {envGrade,envSection}
import {joinFloors} from './joints.ts'
import {local,winding,type Pt,type Ring} from './geo.ts'

export const envYaw=.46190848,envAnchor:Pt=[-97.239695,226.56262]
export const envOne:Pt=[68.747,-6.784]
export const envOrigin=(code:string)=>code==='EV1'?local(...envAnchor,envYaw,...envOne):envAnchor
export const envPoint=(x:number,z:number)=>local(...envAnchor,envYaw,x,z)
export const envLocal=(x:number,z:number)=>local(0,0,-envYaw,x-envAnchor[0],z-envAnchor[1])
export type Environment=keyof typeof envSection
export const isEnv=(k?:string):k is Environment=>k==='EV1'||k==='EV2'||k==='EV3'
export const environment=(b:Block):b is Block&{ref:Environment}=>isEnv(b.ref)&&b.survey!==undefined&&b.levels===envSection[b.ref].length-1
export const envJoin=31.176,envRear=-21.041,envLeft=envJoin-envOne[0]
const one:Ring=[[envLeft,-17.118],[envLeft,12.021],[27.707,12.021],[27.707,14.11],[26.221,14.11],[26.221,20.147],[32.286,20.147],[32.286,14.11],[30.243,14.11],[30.243,12.021],[34.291,12.021],[34.291,-17.118]]
// The open deck on the second level continues past the vestibule below.
const two:Ring=[[-22.209,envRear],[-22.209,-6.845],[-29.425,-6.845],[-29.425,22.326],[21.224,22.326],[21.224,7.958],[envJoin,7.958],[envJoin,-5.063],[21.221,-5.063],[21.221,-6.781],[13.981,-6.781],[13.981,envRear]]
const three:Ring=[[-17.604,-43.735],[-17.604,-34.252],[-15.067,-34.252],[-15.067,envRear],[14.798,envRear],[14.798,-28.143],[19.813,-28.143],[19.813,-43.735],[0,-43.735]]
const upper:Ring=[[-18.753,-43.735],[-15.061,-32.066],[-15.061,23.384],[12.826,23.384],[12.826,28.604],[16.211,28.604],[16.211,22.773],[19.173,22.773],[19.173,-28.017],[19.813,-28.017],[19.813,-43.735]]
export function envPlate(key:Environment,n:number){
  const ring=key==='EV1'?one:key==='EV2'?two:n<=2?three:upper
  const out=ring.map(p=>p.slice() as Pt)
  if(winding(out)>0)out.reverse()
  return out
}
export const terraceDoor={x:-15.061,z:13.052,w:1.143}
export function envWalkPlate(key:Environment,n:number){
  const p=envPlate(key,n)
  if(key==='EV3'&&n===3)p.splice(2,0,[-15.061,3.407],[-22.214,3.407],[-22.214,16.038],[-15.061,16.038])
  return p
}
export const envDoors:Record<Environment,[number,number,number][]>={
  EV1:[[envLeft,-6.523,1.823]],
  EV2:[[-29.425,1.883,1.788],[27.075,-5.063,.993]],
  EV3:[[-6.81,-43.735,1.81],[5.337,-43.735,1.118],[14.798,-25.315,1.951],[-15.067,-25.315,1.952]]
}
export const envLandings:Pt[]=[[1.819,-17.118],[1.858,12.021]]
export function envEntries(l:Layout,plan:Plan){
  if(!environment(l.b))return false
  const k=l.b.ref
  for(const [u,v,w] of envDoors[k]){
    if(!entry(l,plan,local(...envOrigin(k),envYaw,u,v),w))throw Error('No wall for '+k+' at '+[u,v])
  }
  if(k==='EV1')for(const [u,v] of envLandings){
    if(!exteriorOpening(l,plan,local(...envOrigin(k),envYaw,u,v),3.216,2,envGrade+4.015))throw Error('No door at the head of the steps')
  }
  l.shellLimits=()=>[envGrade-6,envGrade+envSection[k][Math.min(k==='EV1'?3:2,envSection[k].length-1)]-.15]
  return true
}
export function joinEnvironment(plan:Plan){
  const get=(k:string)=>plan.layouts.find(l=>l.b.ref===k&&environment(l.b))
  const a=get('EV1'),b=get('EV2'),c=get('EV3')
  if(a&&b)for(let n=1;n<=2;n++)joinFloors(b,n,a,n,envPoint(envJoin,-2.958),envYaw+Math.PI/2,2.036)
  if(b&&c)for(let n=1;n<=2;n++)joinFloors(b,n,c,n,envPoint(n===1?-11.145:-12.358,envRear),envYaw+Math.PI,1.894)
}

export const envSteps:Steps[]=envLandings.map(([u,v],i)=>({
  origin:local(...envOrigin('EV1'),envYaw,u,v),yaw:envYaw+(i?0:Math.PI),
  high:envGrade+4.015,low:i?3.278:3.411,landing:i?3.421:2.973,run:i?3.715:3.349,
  n:i?11:10,w:4.369,flare:1.661,nosing:0xf3c133,pickets:true,plinth:envGrade-.324
}))
export function envGround(x:number,z:number){
  for(const s of envSteps){
    if(Math.abs(x-s.origin[0])>11||Math.abs(z-s.origin[1])>11)continue
    const y=onSteps(s,x,z)
    if(y!==undefined)return y
  }
}
