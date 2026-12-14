import type {Layout,Plan} from './layout.ts'
import {clamp,distSq,local,type Pt,type Ring} from './geo.ts'
import {entry,exteriorOpening} from './west-openings.ts'

// Grebel uses the old residence as a baseline. Its repetitive gables and
// the diagonal academic wing provide independent controls for alignment.
export const grebel=43250610,grebelApts=130345096
export const gOrigin:Pt=[-258.81,389.73],gYaw=-.63617187677
export const gWorld=(x:number,z:number)=>local(...gOrigin,gYaw,x,z)
export const gLocal=(x:number,z:number)=>local(0,0,-gYaw,x-gOrigin[0],z-gOrigin[1])
export const gLevels=[1,2,3,4]
export const gElev=[0,.829,4.135,7.336,10.478,13.331]
export const gHallSill=.183
export const gBase=gElev[2]
export const gRise=(level:number)=>gElev[level]-gBase
export const gAcademic=(along:number,depth:number)=>local(32.514,-10.381,Math.PI/4,along,depth)
export const gRidge={start:-67.716,end:8.867,bays:21.5,pitch:3.562,top:14.173,low:13.348}
export const gLounge=gRidge.start+gRidge.pitch*10.5
export const gLibraryTop=16.513,gMusicTop=12.468,gAtriumTop=14.119
// The lounge and the organ loft are on an axis between the brick
// returns. The roof crest sits closer to the east wall, where it joins
// the covered walk. The upper pitch is measured on each side.
export const gPeak=-37.488,gNave=-38.021,gEaves=[-46.533,-29.787]
export const gChapel:Ring=[
  [-42.166,-11.387],[gEaves[0],-13.077],[gEaves[0],-23.149],
  [gPeak,-26.455],[-29.787,-23.149],[-29.787,-13.077],[-34.932,-11.387]
]
export const gKitchen:Ring=[
  [-16.049,7.632],[-16.049,15.498],[-13.727,15.498],[-8.822,23.721],
  [6.861,23.721],[6.861,14.441],[6.051,14.441],[6.051,7.632]
]
export const gAtrium:Ring=[
  gAcademic(0,0),[26.985,-15.949],[25.033,-15.949],[18.956,-9.869]
]
export const gWing:Ring=[[0,14.786],[12.587,14.786],[24.949,14.786],[24.949,17.823],[32.247,17.823],
  [32.247,14.194],[31.417,14.194],[31.417,0]].map(([x,z])=>gAcademic(x,z))
export const gPorch:Ring=[
  [18.956,7.632],[18.956,18.179],[19.162,20.84],[20.241,24.988],
  [40.412,24.988],[40.412,12.026],[41.919,12.026],[41.919,7.101],
  [40.412,7.101],[40.412,2.089]
]
// Beyond the lobby the two upper storeys overhang both the drop-off
// and the curved bed below the library. Leave the colonnade walkable.
export const gProjection:Ring=[
  [18.956,7.632],[18.956,18.179],[19.162,20.84],[19.712,23.394],[20.535,25.877],
  [21.581,28.092],[22.231,28.894],[23.01,29.569],[24.115,30.028],[25.184,30.181],
  [40.981,29.016],[41.854,28.776],[42.675,28.341],[43.371,27.641],[43.835,26.786],
  [44.036,25.986],[47.234,5.735],[47.267,5.03],[47.08,4.21],[46.704,3.49],
  [46.272,3.046]
]
const west:Ring=[
  [-42.166,-11.387],[-43.976,-11.387],[-43.976,-6.724],[-67.716,-6.724],
  [-67.716,7.632]
]
const patio:Ring=[
  [-.281,-9.821],[-.281,-11.667],[-14.441,-11.667],[-26.684,-11.667],
  [-29.787,-11.667],[-29.787,-13.077],...gChapel.slice(1,5).reverse()
]
const vestibule:Ring=[[-34.832,-11.387],...gChapel.slice(1,-1).reverse()]
const roofHall:Ring=[[18.956,-6.724],[-34.832,-6.724]]
export const gOutline:Ring=[...west,...gKitchen,...gPorch,...gWing,...gAtrium,
  [6.868,-9.869],...patio]
export const gOne:Ring=[[-.281,-9.821],[-.281,-10.248],[-29.312,-10.248],[-29.312,6.942],[10.574,6.942],
  ...gPorch,...gWing,...gAtrium,[6.868,-9.869]]
// Floor three and four run out to the library and gallery above the
// porte-cochère. Both step back from the atrium, leaving the bridges open.
export const gGallery:Ring=[gAtrium[0],[30.802,-8.143],[23.511,-8.143],
  [23.511,-5.957],[18.956,-5.957]]
export const gHigh:Ring=[gWing[0],[40.412,2.497],[40.412,-1.719],[30.802,-1.719],
  [30.802,-8.143],[23.511,-8.143],[23.511,-5.957],
  [19.641,-2.289],[18.956,-2.289]]
export const gThree:Ring=[...west,...gProjection,...gWing,...gGallery,...roofHall,...vestibule]
export const gFour:Ring=[[-67.716,-6.724],[-67.716,7.632],...gProjection,...gHigh,[18.956,-6.724]]
export const gRes:Ring=[[-67.716,-6.724],[-67.716,7.632],[8.867,7.632],[8.867,-6.724]]
export const gAptOrigin:Pt=[-272.75,326.89],gAptYaw=.469615
export const gApt:Ring=[
  [-17.223,-7.529],[-17.223,-1.057],[-13.527,-1.057],[-13.527,.363],[-14.258,.363],
  [-14.258,3.187],[-8.741,3.187],[-8.741,7.511],[-2.46,7.511],[-2.46,8.371],
  [2.411,8.371],[2.411,7.511],[8.711,7.511],[8.711,3.377],[13.368,3.377],
  [13.368,.527],[12.462,.527],[12.462,-.968],[17.245,-.968],[17.245,-7.529],
  [11.082,-7.529],[11.082,-8.414],[6.308,-8.414],[6.308,-7.529],
  [-6.124,-7.529],[-6.124,-8.414],[-10.898,-8.414],[-10.898,-7.529]
]
export const gAptWorld=(x:number,z:number)=>local(...gAptOrigin,gAptYaw,x,z)
export const gStair={x:67.855,z:12.933,angle:-.0834,width:2.489,length:2.945,top:3.127,low:1.576}
export const gStairPoint=(u:number,v:number)=>local(gStair.x,gStair.z,gStair.angle,u,v)
export const gColumns:Ring=[[46.91,6.523],[45.826,13.244],[44.693,20.314],[43.304,26.589],
  [37.712,28.113],[31.278,28.622],[24.842,29.072]]

export const gDoor:[number,number,number,number,string][]=[
  [41.919,9.574,2.467,2,'CONRAD GREBEL'],
  [-28.239,-11.667,2.137,2,'STUDENT SERVICES'],
  [-22.881,-11.667,2.156,2,'DINING ROOM'],
  [-2.341,-11.667,2.124,2,'DINING ROOM'],
  [2.242,-9.869,2.432,1,'MUSIC'],
  [...gAcademic(11.256,14.786),1.927,1,'GREAT HALL'],
  [-43.976,-9.144,2.341,3,'CHAPEL']
]
export function grebelEntries(l:Layout,plan:Plan){
  l.origin=gOrigin;l.yaw=gYaw
  for(const [x,z,w,n,title] of gDoor){
    const p=gWorld(x,z)
    if(n===2)entry(l,plan,p,w)
    else exteriorOpening(l,plan,p,w,n,(title==='GREAT HALL'?gHallSill:gElev[n])+.025,title)
  }
  // The glazed lobby stops below the projecting library. The short
  // diagonal return into the academic wing is part of the lobby too.
  const lobby=[...gPorch,gWing[0]]
  l.shellLimits=e=>{
    const [u,v]=gLocal(e.x,e.z)
    if(gPorch.some((a,i)=>distSq(u,v,a,lobby[i+1])<.015**2))return [-6.131,gElev[3]-.11]
    return [-6.131,18.922]
  }
  return l.doors.length>0
}

export function grebelLanding(x:number,z:number){
  if(x< -338||x> -193||z<300||z>490)return
  const [u,v]=gLocal(x,z)
  if(u>66&&u<72){
    const [a,b]=local(0,0,-gStair.angle,u-gStair.x,v-gStair.z)
    if(Math.abs(b)<gStair.width*.5+.047&&a>=-.324&&a<=gStair.length+.284){
      return gStair.top+(gStair.low-gStair.top)*clamp(a/gStair.length,0,1)
    }
  }
  if(u>=-29.826&&u<-.114&&v<=-11.664&&v>=-20.494)return gBase+.013
  if(u>=-29.842&&u<=-23.714&&v<=-20.461&&v>=-25.237)return 4.056+.092*clamp((v+25.237)/4.743,0,1)
}
