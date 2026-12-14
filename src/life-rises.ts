import {clamp,type Pt} from './geo.ts'
import {officeBlend,officeFall} from './life-centre-plan.ts'
import {east,inEast,unionGrade,athleticGrade} from './union-plan.ts'

// The PAC doors are six risers above the marketplace. The accessible
// routes run along the window line, parallel to the two short flights.
export const pacLanding=1.014,midLanding=pacLanding/2
export type Drop={start:number,end:number,head:number,toe:number,rail:number,inside:number,aisles:number}
export const foyerDrops:Drop[]=[
  {start:-7.344,end:-6.235,head:-15.693,toe:-6.092,rail:-2.432,inside:-10.116,aisles:3},
  {start:7.161,end:8.269,head:7.024,toe:19.984,rail:-2.602,inside:-7.512,aisles:2}
]
export const galleryDrop:Drop={start:16.215,end:17.655,head:7.354,toe:20.233,rail:-2.546,inside:-6.382,aisles:2}
const ramp=(v:number,a:number,b:number)=>clamp((b-v)/(b-a),0,1)
export function crossing(u:number,v:number,q:Drop,east=u>q.rail){
  return east?ramp(v,q.head,q.toe):ramp(v,q.start,q.end)
}
export const lobbyEdge=-10.643
// At the west edge of the atrium a diagonal stair and a ramp rise to
// the turnstiles. These axes follow the old PAC, not the new window wall.
export const deskRise=athleticGrade-unionGrade-pacLanding
export const deskAngle=.807
export const deskOrigin:Pt=[-16.535,-14.148]
const c=Math.cos(deskAngle),s=Math.sin(deskAngle)
export const deskLeft=-3.951,deskFoot=.24,deskEnd=1.981,deskRail=.104,deskRight=1.83,deskRamp=10.316
export function deskAxis(u:number,v:number):Pt{
  u-=deskOrigin[0]
  v-=deskOrigin[1]
  return [c*u-s*v,-s*u-c*v]
}
export function deskGrade(q:number,t:number,lane=q){
  if(t<=0||q>4.491)return 0
  if(lane<deskLeft)return ramp(t,5.132,2.191)
  if(lane<deskRail)return ramp(t,deskEnd,deskFoot)
  if(lane<=deskRight)return ramp(t,deskRamp,0)
  return ramp(t,deskRamp,4.022)*ramp(q,1.83,4.491)
}
export function lifeRise(u:number,v:number,level=1,section=u,lane?:number){
  if(level===2){
    const west=officeBlend(east(u,v)[0])
    if(west)return west*officeFall
  }
  if(level<=0||v>27.116||u< -30&&v> -8)return 0
  const h=level===1?
    (section<lobbyEdge?ramp(v,-9.764,-7.793):crossing(u,v,foyerDrops[0],section>foyerDrops[0].rail))+
    (section<lobbyEdge?ramp(v,.891,5.346):crossing(u,v,foyerDrops[1],section>foyerDrops[1].rail)):
    crossing(u,v,galleryDrop,section>galleryDrop.rail)+ramp(v,20.421,27.116)
  if(level===1&&v< -8&&u< -11){
    const [q,t]=deskAxis(u,v)
    return midLanding*h+deskRise*deskGrade(q,t,lane)
  }
  return midLanding*h*ramp(u,-20.419,-29.662)+midLanding*h*ramp(u,-29.662,-20.419)*ramp(v,4.078,13.625)
}
export function lifeDeck(x:number,z:number,level=1){
  return lifeRise(...inEast(x,z),level)
}
export function gateRise(edge:number){
  return edge===23?midLanding:edge===24?pacLanding:undefined
}
export const foyerColumns:Pt[]=[[-10.856,-10.981],[-14.128,-10.164],[-11.841,-20.002],[-9.839,-2.002]]
