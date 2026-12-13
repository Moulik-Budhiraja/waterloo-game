import {clamp,local,lerp,type Pt,type Ring} from './geo.ts'
import {entry,exteriorOpening} from './west-openings.ts'
import {onSteps,type Steps} from './site-stairs.ts'
import type {Layout,Plan} from './layout.ts'

// Coordinates of Teeple's ground plan, normalized to 1100 px across the
// sheet. (441,241) is the junction of the new spine and the original hall.
// Point-cloud fit in tools/survey/perimeter.mjs. The second-floor sheet
// uses the same columns, but a different crop and graphic scale.
export const institute=240741299
export const piOrigin:Pt=[1146.7012,511.506],piYaw=.011303,unit=.149164
export const X=(u:number)=>(u-441)*unit,Z=(v:number)=>(v-241)*unit
export const P=(u:number,v:number):Pt=>[X(u),Z(v)]
export const piRing=(p:Ring)=>p.map(([u,v])=>P(u,v))
export const plot=(u:number,v:number)=>local(...piOrigin,piYaw,X(u),Z(v))
export const pixel=(x:number,z:number):Pt=>{
  const [u,v]=local(0,0,-piYaw,x-piOrigin[0],z-piOrigin[1])
  return [u/unit+441,v/unit+241]
}

export const piBase=-4.228,upperWalk=.67,piRise=upperWalk-piBase
export const piStops=[0,piRise,9.382,13.37,17.16]
export const piGrade:Ring=[
  [31,205],[290,205],[290,173],[397,173],[397,205],[441,205],
  [441,113],[644,113],[644,179],[721,179],[721,155],[774,155],
  [774,195],[783,195],[783,226],[775,226],[766,411],
  [478,478],[251,458],[312,404],[214,404],[214,369],
  [50,369],[50,297],[285,297],[285,249],[43,249],[43,242],[31,242]
]
// The lower wall follows the inside of the garden above the gym. A small
// planted court opens to the sky off the south side of the atrium.
export const reflecting:Ring[]=[
  [[44,102],[380,102],[380,173],[290,173],[290,205],[44,205]],
  [[420,110],[441,97],[696,106],[708,179],[644,179],[644,113],[441,113],[441,154],[420,154]],
  [[397,167],[441,167],[441,205],[397,205]]
]
export const piGarden:Ring=[[451,341],[451,369],[502,369],[502,341]]
export const piUpper:Ring=[
  [31,173],[443,173],[443,47],[770,47],[783,177],[783,368],
  [711,368],[711,307],[645,307],[645,369],[50,369],
  [50,297],[285,297],[285,249],[31,249]
]
export const piDoorways:[number,number,number][]=[
  [783,210.5,3.232], // Public doors from Caroline
  [441,159.6,1.832], // Bistro terrace
  [461,476.82,2.084] // South path to the University
]
export const deckCentre=289.76,deckWidth=1.923
export const piCourt:Pt=[285,deckCentre]
const stairEnd=plot(44,deckCentre)
export const piStair:Steps={origin:stairEnd,yaw:piYaw-Math.PI/2,high:-.274,low:-3.766,
  landing:.986,run:20.671,n:23,w:deckWidth,pickets:true,nosing:.042}
export const courtY=(u:number)=>lerp(piStair.high,upperWalk,clamp((u-44)/197,0,1))
export function piGround(x:number,z:number){
  if(x<1064||x>1200||z<486||z>551)return
  const [u,v]=pixel(x,z)
  const stair=onSteps(piStair,x,z)
  if(stair!==undefined)return stair
  if(u>=44&&u<=285&&v>=249&&v<=297){
    if(u>104||Math.abs(v-deckCentre)*unit<=deckWidth/2)return courtY(u)
    // The open well beside the narrow bridge is one storey lower.
    if(u>53&&u<95&&v>253)return -3.809
  }
  if(u>=380&&u<=441&&v>99.9&&v<=173.12&&(u<=420||v>=154)&&(u<=397||v<=167))return piBase+clamp((122-v)/22,0,1)*.272
}
export function planInstitute(l:Layout,plan:Plan){
  if(l.b.id!==institute||l.b.ref!=='PI')return false
  l.origin=piOrigin;l.yaw=piYaw
  for(const [u,v,w] of piDoorways)if(!entry(l,plan,plot(u,v),w))throw Error('Unaligned Perimeter entrance '+[u,v])
  if(!exteriorOpening(l,plan,plot(...piCourt),1.754,2,upperWalk,'Garden'))throw Error('Missing west garden gate')
  l.shellLimits=e=>{
    const [u,v]=pixel(e.x,e.z)
    const court=Math.abs(u-285)<.1&&Math.abs(v-273)<3
    return [piBase-4,court?upperWalk+4:upperWalk-.217]
  }
  return true
}
