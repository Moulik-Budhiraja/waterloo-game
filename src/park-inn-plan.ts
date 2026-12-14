import {local,lerp,smooth,type Pt} from './geo.ts'

// The Park Inn and the rebuilt plaza are on separate grids. The upper
// sidewalk runs 10.8 degrees off the serving windows. Coordinates on the
// lower level use the corner of the two planter runs as the origin.
export const innId=157650799,innY=1.034,innYaw=2.38142952,patioYaw=innYaw-.188
export const inn=(x:number,z:number)=>local(990.55643,356.19375,innYaw,x,z)
export const innUV=(x:number,z:number)=>local(0,0,-innYaw,x-990.55643,z-356.19375)
// The OSM polygon includes part of the overhang. The counter wall,
// roof edge and rooftop letters are separate survey controls.
export const innFrame=(u:number,v:number)=>inn(-1.137+u,-.639+v)
export const innWalls=[innFrame(-4.955,3.22),innFrame(4.955,3.22),innFrame(4.955,-4.105),innFrame(-4.955,-4.105)]
export const counterPitch=3.032,counterFront=3.22,counterY=.87
export const roofW=12.532,roofD=10.084,eaveY=2.586
const [cx,cz]=inn(6.97,17.548)
export const patio=(u:number,v:number)=>local(cx,cz,patioYaw,u,v)
export const patioUV=(x:number,z:number)=>local(0,0,-patioYaw,x-cx,z-cz)
export const innTables:Pt[]=[
  [-7.014,11.192],[-3.818,9.306],[-1.689,12.453],[1.497,10.411],[4.176,13.64],
  [-15.921,8.763],[-12.431,6.721]
]
export const innMaples:Pt[]=[[-26.032,-1.123],[-21.143,-1.035],[-15.111,-.907],[-9.614,-.88],[-4.325,-.904],[-.869,-4.76],[-.912,-10.178]]
export const patioStairs=[[-11.867,0],[-6.634,0],[0,-7.231],[0,-12.862]] as const
export const innRisers=[-.283,.076,.435]
const apron=(u:number,v:number)=>Math.max(u-2.24,v-1.864,-v-13.77,-26.931+.066*(v+2.6)**2-u)
export const pavingWeight=(u:number,v:number)=>smooth(1.413,-.115,apron(u,v))
export const paverY=(u:number,v:number)=>1.202+.018*u+.004*v
const rise=(u:number,v:number)=>.423*(.55+.45*smooth(-17.5,-1,u)*smooth(-15,-2,v))
export function innHeight(u:number,v:number,ground:number){
  const f=pavingWeight(u,v)
  if(!f)return ground
  // Three shallow treads link both sidewalk faces to the lower court.
  // At the low (western) end the last two entries are flush.
  const high=Math.max(u,v)
  const count=high<innRisers[0]?0:high<innRisers[1]?1:high<innRisers[2]?2:3
  return lerp(ground,paverY(u,v)+count*rise(u,v)*smooth(-18.2,-13.131,u)/3,f)
}
export function innGrade(u:number,v:number,h:number){
  // The 2 m heightfield supports the apron and the planting pockets.
  // Leave room for physical step faces on the 36 cm grid above.
  const edge=apron(u,v)
  if(edge>5.26)return h
  const d=Math.max(u,v)
  const y=paverY(u,v)+rise(u,v)*smooth(-18.2,-13.131,u)*smooth(1.228,3.166,d)
  return lerp(h,y-.094*smooth(2.53,1.109,edge),smooth(5.26,.31,edge))
}
