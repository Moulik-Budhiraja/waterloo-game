import {hs,hsLevels,hsRise,hsEntries} from './west-health-plan.ts'
import {sjPart,sjLevels,sjRise,sjEntries,sjLanding} from './west-jerome-plan.ts'
import {renison,renLevels,renRise,renLanding,renEntries} from './west-renison-plan.ts'
import {grebel,grebelApts,gLevels,gRise,grebelLanding,grebelEntries} from './west-grebel-plan.ts'
import {icefieldPlan,southFloor} from './west-icefield-plan.ts'
import {united,graduate,unitedPlan,uLevels,uSteps} from './west-united-plan.ts'
import {entry} from './west-openings.ts'
import {villageTower} from './west-towers.ts'
import {along,clamp,distSq,local,type Pt,type Ring} from './geo.ts'
import type {Layout,Plan} from './layout.ts'

// Village 1 uses a structural grid that is close to those at the adjacent
// houses. Use this frame for the paved concourse, stairs and the roof court.
export const village=141712445
// The three grouped outlines are separated at the elevated walks. Their
// first houses retain the parent IDs so existing map references still work.
export const villageHouses=new Set([
  182922421,182922418,182922417,182922411,141712440,182922401,
  182922415,141718251,182922400,182922407,141718267,182922404,
  141712447,293225024,293225025,293225026,141712436,293225028,350394202,141711588,
  293219222,141712434,141712451,293219226,293219227,293219228
])
export const villageLinks=new Set([
  182922402,182922403,182922405,182922406,182922408,182922409,182922416,182922419,182922420,
  294030019,294030020,294030021,294269724,294269725,350394203,
  2146361000,2146361001,2146361002,2146361003,2146361004,2146361005,2146361006,2146361007,2146361008,2146361009
])
export const vOrigin:Pt=[-647.35,-174.22],vYaw=.47526885
export const vWorld=(u:number,v:number)=>local(...vOrigin,vYaw,u,v)
export const vLocal=(x:number,z:number)=>local(0,0,-vYaw,x-vOrigin[0],z-vOrigin[1])
export const vOutline:Ring=[
  [-40.276,-4.953],[-40.276,13.983],[-38.458,13.983],[-38.458,25.046],
  [4.028,25.046],[4.028,32.143],[27.19,32.143],[27.19,-1.351],
  [38.99,-1.351],[38.99,-31.866],[-11.938,-31.866],[-11.938,-4.953]
]
export const vTier=4.742,vBase=9.87
// Return stair at the east forecourt. In the 2018 laser data the lower
// flight also serves the North 6 path. The next two turn west, then south.
export const vSteps={
  left:38.99,right:40.961,outer:46.781,inner:43.497,
  foot:-16.886,first:-19.181,near:-21.837,back:-24.142,return:-17.371,
  top:-16.412,width:1.918,low:9.776,north:10.954,mid:12.322,high:vBase+vTier+.025
}
export function terraceGrade(u:number,v:number){
  const s=vSteps
  if(u>=s.inner)return s.low+(s.north-s.low)*clamp((s.foot-v)/(s.foot-s.first),0,1)
  if(u>s.right)return s.north+(s.mid-s.north)*(s.inner-u)/(s.inner-s.right)
  return s.mid+(s.high-s.mid)*clamp((v-s.near)/(s.return-s.near),0,1)
}
export function villageLanding(x:number,z:number){
  if(x< -629||x> -608||z< -221||z> -195)return
  const [u,v]=vLocal(x,z),s=vSteps
  if(u<s.left-.218||u>s.outer+.041||v<s.back-.034)return
  if(v<=(u<=s.right?s.top+s.width*.5:u<s.inner?s.near:s.foot)+.036)return terraceGrade(u,v)
}
export const vDock={x:-11.053,w:1.528,back:-32.937,front:-35.213,low:8.724}
export const vSidewalk=(v:number)=>9.679+.19*clamp((v+36.166)/4.081,0,1)+.089*clamp((-v-43)/7,0,1)
export function westLanding(x:number,z:number){
  if(x< -651&&x> -687&&z< -187&&z> -222){
    const [u,v]=vLocal(x,z),s=vDock
    if(v< -31.814&&v>s.front-.256&&Math.abs(u-s.x)<s.w*.5+.045){
      const t=clamp((v-s.front)/(s.back-s.front),0,1)
      return s.low+(vBase+.025-s.low)*t
    }
    if(u>=-14.781&&u<=-11.785&&v< -31.928&&v> -50.243)return vSidewalk(v)
  }
  if(x>=-360.417&&x<=-355.578&&Math.abs(z-215.866)<1.011){
    const ratio=clamp((-356-x)*.25,0,1)
    return 5.552+1.942*ratio
  }
  return sjLanding(x,z)??renLanding(x,z)??grebelLanding(x,z)??villageLanding(x,z)??southFloor(x,z)
}
export const vEast:Ring=[[11.844,-3.845],[11.844,30.117],[26.451,30.117],[26.451,-3.845]]
export const vNorth:Ring=[[-3.965,-30.361],[-3.965,-16.288],[8.132,-16.288],[8.132,-.813],
  [11.844,-.813],[11.844,-3.845],[23.995,-3.845],[23.995,-16.288],[30.688,-16.288],[30.688,-30.361]]
export const vCourt={x:-19.484,z:-17.854,width:16.59,length:26.92,hoop:10.383}
export const vDoors:[number,number,number][]=[
  [38.99,-14.016,2.637],[-40.276,.785,2.802],[-1.859,25.046,2.023],[vDock.x,-31.866,1.358]
]
const villageFloors=[0,1,2]
export function westLevels(id:number):number[]|undefined{
  if(id===hs)return hsLevels
  if(sjPart(id))return sjLevels(id)
  if(id===renison)return renLevels
  if(id===grebel)return gLevels
  if(id===united)return uLevels
  if(id===village)return villageFloors
}
export function westHeight(id:number,level:number):number|undefined{
  if(id===hs)return hsRise*(level-1)
  if(sjPart(id))return sjRise(id,level)
  if(id===renison)return renRise(level)
  if(id===grebel)return gRise(level)
  if(id===united)return uSteps[level]
  if(id===village)return [-3.276,0,vTier,9.697][level]
}
export function westPlace(id:number){
  return id===hs||sjPart(id)||id===renison||id===grebel||id===grebelApts||id===united||id===graduate||id===village||villageTower(id)||villageHouses.has(id)||villageLinks.has(id)
}

export function planWest(l:Layout,plan:Plan){
  if(l.b.id===hs)return hsEntries(l,plan)
  if(sjPart(l.b.id))return sjEntries(l,plan)
  if(l.b.id===renison)return renEntries(l,plan)
  if(l.b.id===grebel)return grebelEntries(l,plan)
  if(l.b.ref==='CIF')return icefieldPlan(l,plan)
  if(l.b.id===united)return unitedPlan(l,plan)
  if(l.b.id===village){
    l.origin=vOrigin;l.yaw=vYaw
    for(const [x,z,w] of vDoors)entry(l,plan,vWorld(x,z),w)
    const [x,z]=vWorld(vSteps.left,vSteps.top)
    const edge=l.edges.findIndex(e=>distSq(x,z,e.a,e.b)<.06**2)
    if(edge!==-1){
      const e=l.edges[edge]
      e.link={owner:l,x,z,y:vSteps.high,yaw:e.yaw,w:vSteps.width,edge,t:along(x,z,e.a,e.b)*e.length,
        label:'Village 1 terrace',level:2,official:false}
    }
    return l.doors.length>0
  }
  return false
}
