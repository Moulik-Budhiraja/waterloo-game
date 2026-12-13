import {local,type Pt,type Ring} from './geo.ts'
import type {Layout,Plan} from './layout.ts'
import {entry,exteriorOpening} from './west-openings.ts'

// The original complex has a regular 3.65 m structural module. The
// apartment bar and the Green Wing turn independently towards Laurel Creek.
export const united=43250608,graduate=102691857
export const uOrigin:Pt=[-358.94,257.41],uYaw=1.999528
export const uWorld=(x:number,z:number)=>local(...uOrigin,uYaw,x,z)
export const uLocal=(x:number,z:number)=>local(0,0,-uYaw,x-uOrigin[0],z-uOrigin[1])
export const uBase=5.723,uRise=3.863,uDown=3.847,uLevels=[1,2,3]
export const uSteps=[-uDown*2,-uDown,0,uRise,7.811]
export const uRoof={west:18.028,east:12.536,green:26.927,main:13.561,lecture:14.118,
  chapel:10.342,hall:15.467,vent:17.391,apartments:18.621}

const chapelPath=():Ring=>Array.from({length:33},(_,i)=>{
  const angle=Math.PI+.506-i*(Math.PI+1.012)/32
  return [20.024+5.009*Math.cos(angle),22.246+5.009*Math.sin(angle)]
})
export const uChapel=chapelPath()
export const uWest:Ring=[
  [-.657,-14.386],[31.367,-14.386],[31.367,-18.897],[34.404,-18.897],
  [34.404,-24.434],[31.367,-24.434],[31.367,-25.622],[17.052,-25.622],
  [17.052,-30.091],[11.906,-30.091],[11.906,-25.622],[-21.103,-25.622],
  [-21.103,-30.091],[-26.252,-30.091],[-26.252,-25.622],[-40.562,-25.622],
  [-40.562,-24.434],[-43.606,-24.434],[-43.606,-18.897],[-40.562,-18.897],
  [-40.562,-14.386],[-8.481,-14.386]
]
export const uGreen:Ring=[
  [.047,25.479],[.047,32.436],[-14.152,56.941],[-7.478,60.795],[-6.077,58.37],
  [-1.867,60.799],[12.991,35.092],[12.991,25.479],[11.228,25.479]
]
export const uEast:Ring=[
  [-10.739,21.894],[-35.792,21.894],[-35.792,23.088],[-38.826,23.088],
  [-38.826,28.616],[-35.792,28.616],[-35.792,33.131],[-2.019,33.131],
  [-2.019,31.355],[.047,31.355]
]
export const uNorth:Ring=[
  [24.989,19.824],[24.989,19.381],[32.082,19.381],[33.824,20.073],
  [32.769,22.783],[33.291,22.991],[37.354,12.667],[41.407,12.667],
  [41.407,-1.741],[45.563,-1.741],[45.563,-9.213],[22.134,-9.213],[22.134,6.959]
]
export const uHall:Ring=[[17.476,6.959],[17.476,-.949],[1.032,-.949]]
const side:Ring=[[-10.739,7.952],[-15.191,7.952],[-15.191,12.671],[-10.739,12.671]]
const connector:Ring=[[1.032,-11.837],[-.657,-11.837],...uWest,[-8.481,-11.837],[-10.739,-11.837]]
const lobby:Ring=[[11.228,19.824],...uChapel,...uNorth,...uHall]
export const uOutline:Ring=[...lobby,...connector,...side,...uEast,...uGreen.slice(1)]
// Upper West Wing, mid-slope lobby and creek-facing lower floor. The
// central stair/lift bay lies inside the common part of all three shapes.
export const uThird:Ring=[...connector,[-10.739,17.284],[1.032,17.284]]
export const uSecond:Ring=[...lobby,[1.032,-11.837],[-10.739,-11.837],...side,...uEast,[.047,25.479],[11.228,25.479]]
export const uFirst:Ring=[...lobby,[-10.739,-.949],...uEast,...uGreen.slice(1)]
export const graduateOrigin:Pt=[-322.56,206.055],graduateYaw=.01731
export const graduatePath:Ring=[
  [-32.645,-2.057],[-36.276,-2.057],[-36.276,8.132],[6.31,8.132],[6.31,8.445],
  [13.439,8.445],[13.439,8.132],[36.166,8.132],[36.166,-8.142],[-32.645,-8.142]
]
export const uDoors:[number,number,number,number,string][]=[
  [28.524,19.381,2.696,2,'United College'],
  [13.429,19.824,1.998,2,'Watson Student Centre'],
  [-13.478,21.894,1.342,2,'Student Centre'],
  [-42.087,-18.897,1.584,3,'West Wing'],
  [32.866,-18.897,1.584,3,'West Wing'],
  [-4.169,59.471,1.39,1,'Green Wing']
]

export function unitedPlan(l:Layout,plan:Plan){
  l.origin=uOrigin;l.yaw=uYaw
  for(const [x,z,width,n,title] of uDoors){
    const p=uWorld(x,z)
    if(n===2)entry(l,plan,p,width)
    else exteriorOpening(l,plan,p,width,n,uBase+.025+uSteps[n],title)
  }
  return l.doors.length>0
}
