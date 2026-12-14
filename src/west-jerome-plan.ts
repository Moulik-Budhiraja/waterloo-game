import type {Layout,Plan} from './layout.ts'
import {onSteps,stepPoint,type Steps} from './site-stairs.ts'
import {local,type Pt,type Ring} from './geo.ts'
import {entry} from './west-openings.ts'

// The original long H, the library and the chapel courtyard are three
// generations of construction. The addition to their west folds along
// the diagonal service road. Keep a single grid for the covered walks.
export const sjOrigin:Pt=[-320,72],sjYaw=-.140637
export const sjWorld=(u:number,v:number)=>local(...sjOrigin,sjYaw,u,v)
export const sjLocal=(x:number,z:number)=>local(0,0,-sjYaw,x-sjOrigin[0],z-sjOrigin[1])
// Point-cloud sections through the path to the Laurel Creek bridge
// show two short drops and an almost level landing in between.
const stepYaw=sjYaw+Math.atan2(6.76,5.35)
const high:Steps={origin:sjWorld(35.75,28.4),yaw:stepYaw,high:1.461,low:1.013,
  landing:1.932,run:.937,n:3,w:3.178,plinth:.577}
const low:Steps={origin:stepPoint(high,0,high.landing+high.run),yaw:stepYaw,high:high.low,
  low:.459,landing:1.254,run:1.173,n:3,w:high.w,plinth:-.09}
export const sjSteps=[high,low]
export function sjLanding(x:number,z:number){
  if(x< -291||x> -283||z<102||z>112)return
  return onSteps(high,x,z)??onSteps(low,x,z)
}
export const sj2=382758901,sweeney=43250612,sj1=43250618,louis=43250623,dorms=440380006
// Two wings previously grouped with Sweeney Hall in the source footprint.
export const letson=2146362000,finn=2146362001

export const sjAcademic:Ring=[
  [-6.662,-72.485],[-6.662,-60.133],[-10.476,-60.133],[-10.476,-41.538],
  [-6.662,-41.538],[-6.662,-39.613],[9.278,-39.613],[9.278,-41.538],
  [22.462,-41.538],[22.462,-39.613],[33.056,-39.613],[33.056,-70.009],
  [10.438,-70.009],[10.438,-72.485]
]
export const swOutline:Ring=[
  [-51.986,-33.681],[-51.986,-19.872],[-35.868,-19.872],[-35.868,2.62],
  [-41.939,2.62],[-41.939,10.454],[-39.433,10.454],[-39.433,16.523],
  [6.71,16.523],[6.71,2.62],[-10.986,2.62],[-10.986,-19.872],
  [9.865,-19.872],[9.865,-33.681]
]
export const sjCommunity:Ring=[
  [28.089,-27.367],[28.089,14.958],[38.806,14.958],[38.806,1.563],
  [45.829,-5.206],[45.829,-18.421],[44.676,-19.62],[50.121,-25.219],
  [50.121,-29.811],[51.824,-29.811],[51.824,-46.623],[40.681,-46.623],
  [40.681,-36.639],[37.046,-36.639],[37.046,-31.115],[33.227,-31.115],
  [33.227,-27.367]
]
export const sjResidence:Ring=[
  [-102.43,-20.756],[-102.43,-16.536],[-105.687,-12.644],[-68.876,18.081],
  [-69.968,19.389],[-33.181,50.094],[-33.181,53.52],[-10.204,53.52],
  [-10.204,33.322],[-33.181,33.322],[-33.181,34.759],[-38.425,34.759],
  [-45.976,28.457],[-44.551,28.457],[-44.551,3.477],[-74.719,3.477],
  [-74.719,-20.756]
]
export const finnOutline:Ring=[[39.441,1.958],[39.441,16.19],[82.43,16.19],[82.43,1.958]]
export const louisOutline:Ring=[
  [64.972,20.84],[64.972,22.631],[59.661,22.631],[59.661,42.397],
  [64.972,42.397],[64.972,51.085],[69.302,51.085],[69.302,51.871],
  [76.338,51.871],[76.338,49.274],[81.223,49.274],[81.223,46.331],
  [81.987,46.331],[81.987,39.117],[81.223,39.117],[81.223,32.209],
  [81.987,32.209],[81.987,23.282],[79.45,23.282],[79.45,20.84]
]
export const chapelOutline:Ring=[
  [48.423,61.286],[48.423,75.728],[55.179,82.618],[56.641,82.618],
  [66.912,72.58],[66.912,64.868],[56.491,54.574],[55.105,54.574]
]
export const sjLibrary:Ring=[
  [5.229,21.158],[5.229,38.014],[-2.926,38.014],[-2.926,50.752],
  [5.229,50.752],[5.229,54.688],[7.31,54.688],[7.31,56.784],
  [5.595,56.784],[3.891,58.404],[3.891,66.46],[6.191,66.46],
  [18.123,78.573],[24.496,78.573],[25.994,77.029],[25.994,73.499],
  [27.815,73.499],[27.815,77.361],[29.376,78.754],[29.376,79.814],
  [32.614,79.814],[32.614,80.972],[36.221,80.972],[36.221,82.14],
  [39.888,82.14],[39.888,83.201],[44.18,83.201],[44.18,75.728],
  ...chapelOutline.slice(1),[48.423,61.286],[45.968,61.286],[45.968,58.738],
  [36.438,58.738],[36.438,61.286],[33.318,61.286],[33.318,59.157],[30.511,59.157],
  [30.511,61.286],[27.922,61.286],[21.319,54.688],[25.363,54.688],[25.363,21.158]
]

type Section={
  name:string,ref:string,p:Ring,top:number,base:number,rise:number[],
  doors:[number,number,number,string][],floors:number
}
export const sjSurvey:Record<number,Section>={
  [sj2]:{name:'St. Jerome’s Academic Centre',ref:'SJ2',p:sjAcademic,top:13.487,base:1.693,
    rise:[0,4.147,8.341],floors:2,
    doors:[[16.768,-70.009,4.09,'ACADEMIC CENTRE'],[16.768,-41.538,3.485,'SJ2']]},
  [sweeney]:{name:'Sweeney Hall',ref:'SWH',p:swOutline,top:8.955,base:2.601,
    rise:[0,2.823,5.646],floors:2,
    doors:[[-51.986,-26.594,2.672,'SWEENEY HALL'],[9.865,-26.294,2.658,'SWEENEY HALL'],
      [-41.939,7.547,1.962,'FIREPLACE LOUNGE'],[6.71,12.463,2.084,'SWEENEY HALL']]},
  [sj1]:{name:'St. Jerome’s Classrooms and Library',ref:'SJ1',p:sjLibrary,top:11.447,base:.391,
    rise:[0,3.485,6.891,10.305],floors:3,
    doors:[[25.363,38.604,2.248,'FUNCKEN CAFÉ'],[41.077,58.738,2.524,'NOTRE DAME CHAPEL']]},
  [letson]:{name:'Douglas R. Letson Community Centre',ref:'DLR',p:sjCommunity,top:6.832,base:1.598,
    rise:[0,3.038],floors:1,
    doors:[[33.731,14.958,2.768,'LETSON COMMUNITY CENTRE'],[28.089,-24.623,2.357,'SERVERY']]},
  [dorms]:{name:'Ryan and Siegfried Halls',ref:'RSH',p:sjResidence,top:24.992,base:3.074,
    rise:[0,3.573],floors:7,
    doors:[[-74.719,-10.597,2.75,'RYAN HALL'],[-66.541,3.477,2.748,'SIEGFRIED HALL']]},
  [finn]:{name:'J. R. Finn Residence',ref:'JRF',p:finnOutline,top:10.798,base:.043,
    rise:[0,3.324],floors:3,
    doors:[[60.969,16.19,2.269,'J. R. FINN']]},
  [louis]:{name:'Louis Hall Graduate Residence',ref:'LOU',p:louisOutline,top:6.56,base:.497,
    rise:[0,3.127],floors:1,
    doors:[[59.661,31.44,1.705,'LOUIS HALL']]}
}
const stops=new Map(Object.values(sjSurvey).map(q=>[q,q.rise.slice(1).map((_,i)=>i+1)]))
export const sjPart=(id:number)=>!!sjSurvey[id]
export const sjLevels=(id:number)=>stops.get(sjSurvey[id])!
export const sjRise=(id:number,level:number)=>sjSurvey[id].rise[level-1]
export function sjEntries(l:Layout,plan:Plan){
  l.origin=sjOrigin
  l.yaw=sjYaw
  for(const [u,v,w] of sjSurvey[l.b.id].doors)entry(l,plan,sjWorld(u,v),w)
  return !!l.doors.length
}
