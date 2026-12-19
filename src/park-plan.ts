import type {Grade,Ground} from './height.ts'
import {lawnHeight} from './west-lawn-plan.ts'
import {courtLevel} from './west-luther-court.ts'
import {heightsFloor} from './west-heights-plan.ts'
import {cricketRise} from './park-cricket-plan.ts'
import {innHeight,patioUV} from './park-inn-plan.ts'
import {lakeBridge} from './park-lake-plan.ts'
import {boxRing,local,clamp,smooth,type Pt,type Ring} from './geo.ts'

// Local metres. Boundaries follow the Region's spring 2026 ortho. In the
// published municipal survey, D4 still occupies the *old* east diamonds.
// The home plates, fence returns and gate openings locate the playable
// surfaces and equipment from one set of points.
export type Diamond={
  home:Pt
  direction:number
  back:Ring
  line:Ring
  skin:Ring
  dugouts:[number,number,number][]
  stands:[number,number,number][]
  lights:Ring
}
export const diamonds:Diamond[]=[
  {
    home:[614.08,482.01],direction:1.306,
    back:[[607.27,481.18],[610.27,485.82],[616.18,487.35],[621.82,484.13]],
    line:[[624.05,482.85],[675.34,450.79],[672,444.19],[667.01,436.83],[661.5,429.28],[655.86,424.14],[649.81,419.73],[643.24,416.33],[635.06,413.47],[626.02,411.69],[617.55,411.04],[609.54,411.45],[601.94,412.79],[595.14,415.03],[586.72,419.19],[577.76,424.32],[606.29,479.6]],
    skin:[[607.27,481.18],[610.27,485.82],[616.18,487.35],[641.03,471.97],[636.33,462.78],[633.84,458.77],[630.33,454.92],[626.4,452.83],[620.71,451.52],[615.97,451.08],[612.09,451.6],[608.68,453.24],[597.36,461.68]],
    dugouts:[[601.28,471.69,2.047],[629.13,481.99,3.702]],
    stands:[[619.35,490.73,3.692],[607.69,488.19,2.089]],
    lights:[[622.32,488.39],[605.58,483.86],[594.47,463.95],[580.59,437.63],[602.82,410.4],[647.48,409.55],[658.66,424.47],[666.76,459.29]]
  },
  {
    home:[599.3,352.72],direction:-.485,
    back:[[595.23,358.33],[593.57,352.18],[595.81,347.48],[601.95,345.87]],
    line:[[603.7,345.43],[667.43,329.28],[669.13,333.78],[671.91,342.78],[672.78,349.73],[673.36,375.28],[672.44,383.54],[670.94,387.48],[667.67,392.18],[662.51,397.26],[655.84,402.97],[648.7,408.26],[645.38,409.04],[615.46,407.26],[596.07,360.37]],
    skin:[[595.23,358.33],[593.57,352.18],[595.81,347.48],[623.84,340.38],[628.28,352.15],[630.53,359.43],[630.38,364.14],[628.98,369.37],[625.41,374.01],[621.01,377.22],[616.28,378.63],[604.79,381.04]],
    dugouts:[[594.92,367.57,1.959],[608.2,345.95,.269]],
    stands:[[611.2,341.12,.258],[590.73,370.32,1.976]],
    lights:[[593.25,359.88],[602.21,343.62],[624.39,339.28],[653.32,331.25],[674.22,359.91],[647.48,409.55],[612.58,405.69],[602.33,381.11]]
  },
  {
    home:[768.83,193.8],direction:1.572,
    back:[[760.76,192.67],[765.58,197.41],[771.97,197.57],[777.47,192.2]],
    line:[[778.62,191.09],[823.36,146.82],[818.2,141.5],[810.76,135.54],[802.3,130.3],[794.52,126.59],[785.47,123.66],[776.79,121.89],[769.64,121.17],[761.01,121.52],[753.24,122.77],[744.31,125.19],[735.41,129],[727.07,133.97],[719.39,140.15],[714.33,146.83],[759.4,191.35]],
    skin:[[746.1,178.27],[765.58,197.41],[771.97,197.57],[791.95,178.21],[786.8,173],[783.86,166.42],[780.65,161.96],[776.43,158.85],[771.39,157.03],[766.31,156.39],[761.43,157.79],[756.58,160.55],[752.2,165.22],[749.08,172.1],[745.4,176.75]],
    dugouts:[[755.25,189.97,2.366],[782.5,189.82,3.91]],
    stands:[[778.04,197.7,3.913]],
    lights:[[751.24,193.02],[786.14,192.87],[731.93,171.44],[806.02,171.23],[735.65,125.08],[802.6,125.64]]
  },
  {
    home:[817.62,50.81],direction:-1.888,
    back:[[810.31,46.83],[815.85,44.34],[822.05,45.43],[825.57,51.87]],
    line:[[826.32,53.51],[855.72,110.62],[850.21,113.98],[843.62,117.08],[836.46,119.85],[829.53,121.53],[822.3,122.63],[814.95,122.92],[806.57,122.34],[798.95,121.05],[791.93,119.21],[785.53,116.45],[779.65,113.23],[773.55,108.86],[768.04,104.36],[763.06,98.94],[759.27,93.26],[755.89,87.34],[751.76,78.61],[808.63,47.68]],
    skin:[[787.84,59.06],[815.85,44.34],[822.05,45.43],[836.68,73.27],[829.2,77.41],[826.34,81.86],[821.12,85.32],[815.57,87.03],[810.55,87.68],[805.39,86.46],[800.66,83.95],[796.37,80.88],[793.82,76.65],[792.43,70.04],[790.94,65.06]],
    dugouts:[[802.98,48.83,.476],[830.18,57.27,-1.099]],
    stands:[[811.48,43.62,.473],[828.38,48.55,-1.099]],
    lights:[[797.8,43.27],[830.64,43.84],[775.82,57.69],[848.03,79.86],[765.23,102.85],[829.96,122.06]]
  }
]

export function court(x:number,z:number,yaw:number,length:number,width:number){
  const at=(u:number,v:number)=>local(x,z,yaw,u,v)
  return {x,z,yaw,length,width,at,p:boxRing(x,z,length,width,yaw)}
}
export type Court=ReturnType<typeof court>
export const dogEntry=court(298.933,672.149,-.756,2.978,2.772)
export const dogFence:Ring=[
  dogEntry.at(-1.489,-1.386),[296.192,667.812],[299.034,664.245],[302.467,659.493],
  [304.839,653.74],[307.528,645.383],[311.588,636.405],[314.054,625.041],[336.409,625.379],
  [339.244,630.27],[341.211,639.483],[344.625,649.194],[345.23,652.524],
  [340.545,658.676],[329.006,665.213],[317.324,671.78],[311.392,674.703],
  [307.396,676.471],dogEntry.at(1.489,-1.386)
]
export const fetchRun=court(303.506,667.09,2.576,2,24)
// Local coordinates of the throwing hand, in the avatar's -Z frame.
export function tossGrip(t:number):[number,number,number]{
  const wind=smooth(0,.104,t)*(1-smooth(.116,.246,t))
  const release=smooth(.091,.25,t)*(1-smooth(.3,.551,t))
  const follow=smooth(.247,.423,t)*(1-smooth(.468,.872,t))
  return [.244+.243*wind-.347*follow,1.036+.476*wind+.739*release-.141*follow,-.207+.458*wind-.237*release-.211*follow]
}
export const soccer=[
  // Permanent goals visible either side of the whole east playing field,
  // across what the city's older ATOM survey lists as two youth fields.
  court(588.2,172.3,-.662,91.7,54),
  // The western goals are stored together for the winter. Summer
  // imagery shows two independent 45 x 30 m marked junior pitches.
  court(247.765,480.829,.427,45.16,30.045),
  court(263.506,515.465,.427,45.16,30.045)
]
export const penaltyMark=(c:Court)=>c.length<50?8.746:11
export const basketball=court(727.26,444.91,.526,28.04,14.91)
export const servery=court(483.46,502.68,.972,20.24,15.239)
export const basketOffset=12.451
// Four practice hoops face across the court, outside the shooting lanes
// of the two end baskets. Offsets are measured to the centre of each rim.
export const practiceHoops=[-1,1].flatMap(side=>[-1,1].map(end=>{
  const u=end*7.042,v=side*5.416
  const origin=basketball.at(end*5.42,side*2.738),rim=basketball.at(u,v)
  const aim=Math.atan2(rim[0]-origin[0],rim[1]-origin[1])
  return {side,rim,pole:basketball.at(u,side*7.875),origin,aim,yaw:basketball.yaw+(side<0?Math.PI:0)}
}))
export const courtShades=[[-20.446,-7.659],[-18.698,-3.539],[-18.63,2.989],[-19.835,7.238]]
export const bikeRoof=court(...basketball.at(-26.129,-.38),basketball.yaw+Math.PI*.5,14.278,5.429)
// Knight-Newbrough Field is set farther west than the oval it replaced.
// Its new stands are detached from the US gym. The near side faces +V.
export const seagram=court(957,-9,.4665,144.16,76.85)
export const seagramGrade=3.92
export function seagramUV(x:number,z:number){
  return local(0,0,-seagram.yaw,x-seagram.x,z-seagram.z)
}
export const seagramRing=(p:Ring)=>p.map(([x,z])=>seagram.at(x,z))
export const turf=court(...seagram.at(1.395,-1.912),seagram.yaw,144.16,76.85)
export const turfCorners:Ring=[
  [-70.67,-37.503],[-67.957,-40.27],[70.698,-40.27],[73.486,-37.503],
  [73.486,33.778],[70.738,36.56],[-67.957,36.56],[-70.67,33.778]
]
export const seagramYard=seagramRing([
  [-80.703,-60.226],[-70.723,-60.226],[-62.144,-64.391],[-38.47,-65.472],
  [-38.47,-80.188],[56.332,-80.188],[60.257,-60.278],[83.242,-60.278],
  [95.336,-32.77],[95.336,24.536],[76.438,50.725],[-80.703,50.725]
])
export const seagramSides=[
  {u0:-58.34,u1:59.82,front:-43.244,sign:-1,pitch:.826,rows:13,
    aisles:[-56.215,-38.987,-27.82,-19.873,-7.984,1.059,9.823,20.768,30.112,40.015,57.571]},
  {u0:-36.481,u1:37.5,front:39.126,sign:1,pitch:.889,rows:12,
    aisles:[-34.127,-22.631,-11.955,0,12.584,23.861,35.127]}
]
export const stepRise=.279
export function standLevel(x:number,z:number){
  const [u,v]=seagramUV(x,z)
  for(const s of seagramSides){
    const d=(v-s.front)*s.sign
    if(u<s.u0||u>s.u1||d<0||d>=s.pitch*s.rows)continue
    return stepRise*(1+Math.floor(d/s.pitch))
  }
  return 0
}
// The camera is behind the player. Looking down the field from a row
// therefore puts the lens higher up the bank, above the seats behind.
export function standPitch(x:number,z:number,yaw:number){
  if(x<875||x>1044||z< -92||z>70)return -.38
  const [u,v]=seagramUV(x,z)
  for(const s of seagramSides){
    const d=(v-s.front)*s.sign
    if(u<s.u0-3||u>s.u1+3||d< -3||d>s.pitch*s.rows+2)continue
    const blend=smooth(-3,0,Math.min(u-s.u0,s.u1-u,d))*smooth(-2,0,s.pitch*s.rows-d)
    const slope=Math.cos(yaw-seagram.yaw)*s.sign
    return -.38+blend*(.38+.433*slope)
  }
  return -.38
}
export const tennis=court(958.98,90.88,.443,103.52,36.84)
export const tennisCourts=[-42.35,-25.62,-7.71,10.14,26.86,43.63].map(u=>{
  const [x,z]=tennis.at(u,0)
  return court(x,z,tennis.yaw,10.97,23.77)
})
export const skate:Ring=[[688.31,499.12],[691.1,497.02],[696.1,495.23],[701.9,494.07],[709.68,493.89],[713.34,494.41],[715.28,496.68],[725.68,514.56],[726.7,517.12],[726.05,521.6],[724.33,525.31],[721.26,527.73],[716.46,529.08],[710.03,528.48],[705.46,525.65],[700.6,525.1],[694.98,524.76],[690.65,522.88],[686.91,519.75],[684.74,516.39],[683.63,511.04],[684.32,506.12],[686.27,501.93]]
export const spray:Ring=[[674.41,478.16],[692.08,468.08],[700.64,482.96],[695.51,483.37],[686.52,488.06]]
export const shelters=[
  court(679.55,471.26,.522,14.47,5.11),
  bikeRoof
]
export const washroom=court(668.97,478.01,-.623,5.96,5.58)
export const hilltop=court(444.37,537.01,.493,14.34,9.88)
export const gazebo=court(376.56,601.7,.592,6.51,6.51)
export const barn=court(837.15,307.73,.668,10.17,8.04)
export const westPlay:Ring=[[624.54,523.03],[636.22,544.22],[655.51,542.01],[655.85,537.48],[641.26,512.96],[636.8,505.55],[629.16,501.52],[622.95,505.65],[618.7,507.97]]
export const swings:Ring=[[636.13,506.4],[647.54,504.01],[651.93,511.56],[642.13,516.37]]
export const harvest=[court(653.47,503.72,-1.042,16.58,3.87),court(668.56,527.35,-1.042,16.24,3.87)]
// Ruth Abernethy's Choice forms along Father David Bauer Drive.
export const choice=[
  court(374.738,668.122,.976,1.124,1.073),court(428.18,619.616,-2.584,1.278,1.127),
  court(822.5,525.9,.181,1.127,1.071),court(950.337,521.832,1.08,1.227,1.187)
]
export const orchard=[court(905.69,355.81,-.128,4.33,4.33),court(919.78,351.17,.02,4.33,4.33),
  court(919.78,360.65,.02,4.33,4.33),court(926.58,360.65,.02,4.33,4.33)]
export const swingSet=court(644.76,509.46,.51,4.08,2.61)
export const eastSwingYard=court(943.11,262.018,-1.146,24.46,11.4)
export const eastSwingSets=[-6.457,-2.397,2.397,6.457].map(u=>
  court(...eastSwingYard.at(u,0),eastSwingYard.yaw,4.06,2.82))
export const eastCourt=court(959.997,316.779,.61,9.438,8.988)
export const serviceCenter=court(574.213,494.938,.1811948,39.355,14.351)
export const hydroFence:Ring=[[10.85,4.4],[10.64,-6.83],[-10.12,-6.38],[-9.91,4.85],[10.85,4.4]]
  .map(([u,v])=>local(840.35,411.33,-.8711094,u,v))
export const westGate:Ring=[[190.75,722.34],[193.42,722.69],[201.54,733.49],[201.85,735.76]]
export const parkLocators:Ring=[[954.446,294.358],[1028.49,92.67]]
// Table openings in the canopy. Cookhouse furniture is stacked over
// winter. Here it is set out in two groups on the same lawns.
export const meadowTables:[number,number,number][]=[
  [404.9,441.96,.02],[439.14,442.67,.487],[452.91,462.37,1.253],[449.935,465.57,-.717],
  [456.45,464.59,-.29],[455.33,469.11,.561],[456.575,473.89,.291],[462.391,458.43,-.479],
  [430.314,470.39,1.112],[424.4,417.13,1.24],[480.47,414.87,1.486],[879.41,207.68,.113],
  ...[[-3.098,-4.404,2.06],[.653,-4.741,2.013],[4.219,-4.226,2.068],[-3.693,-.36,1.954],
    [.462,-.134,2.022],[4.178,.159,2.109],[-2.957,4.045,2.081],[1.211,4.051,1.779],
    [2.177,-32.444,.387],[6.443,-32.724,.181],[2.482,-29.164,.393],[6.475,-29.293,.391],
    [2.046,-25.953,.393],[6.399,-25.797,.463],[2.014,-22.289,.411],[6.154,-22.284,.395]]
    .map(([x,z,a]):[number,number,number]=>[...local(943,210,.61,x,z),a])
]
export const eastPlay:Ring=[[875.36,313.88],[876.51,308.43],[880.37,304.13],[884.8,303.11],[890.07,305.42],[893.82,308.15],[897.16,307.91],[900.86,310.01],[901.91,315.45],[899.59,321.05],[893.52,330.16],[888.71,327.6],[884.43,325.92],[879.48,326.69],[871.99,326.24],[870.69,323.45],[872.29,318.07]]
export const eastTots:Ring=[[895.23,342.74],[895.75,340.96],[899.37,338.62],[903.69,337.22],[906.51,333.92],[907.96,326.44],[911.61,324.83],[915.33,326.77],[916.84,330.93],[913.76,338.02],[913.24,342.85],[915.49,344.97],[901.83,345.27],[898.05,344.59]]
export const bridges:[Pt,Pt,number][]=[
  [[369.74,370.84],[381.78,388.06],2.48],
  [[520.15,326.74],[513.19,340.57],2.73],
  [[798.94,444.37],[783.82,447.81],3.02]
]
// The creek banks dip independently on either side. Span the surveyed
// path endpoints with one plane for the walking surface, planks and rails.
export function creekGrades(ground:Ground):Grade[]{
  return bridges.map(([a,b,w])=>{
    const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)
    const start=ground.raw(...a),slope=(ground.raw(...b)-start)/len
    const margin=.36,apron=2.5
    return {
      box:[Math.min(a[0],b[0])-4,Math.min(a[1],b[1])-4,Math.max(a[0],b[0])+4,Math.max(a[1],b[1])+4],
      // Keep the whole terrain triangle under a board on the same plane,
      // including its far vertex up to sqrt(2) / 4 metres outside the edge.
      fine:()=>8,
      at(x,z,y){
        const u=((x-a[0])*dx+(z-a[1])*dz)/len,v=((z-a[1])*dx-(x-a[0])*dz)/len
        const d=Math.max(-u,u-len),edge=Math.abs(v)-w/2
        if(d>=apron||edge>=1.5)return y
        let level=start+slope*u
        if(d>margin){
          // Join the existing approach directly. Blending against each
          // successive grid sample would steepen the last part of the ramp.
          const shift=(apron-d)*(u<0?-1:1)
          const path=ground.raw(x+shift*dx/len,z+shift*dz/len)
          level+=(path-level-slope*shift)*(d-margin)/(apron-margin)
        }
        return y+(level-y)*(1-smooth(margin,1.5,edge))
      }
    }
  })
}
export const inParkBridge=(x:number,z:number)=>lakeBridge(x,z)||bridges.some(([a])=>Math.hypot(x-a[0],z-a[1])<.5)

// The striped cycleway and the parallel footway have separate alignments.
// Each cross section is [chainage, footway offset, cycleway offset] in a
// rotated frame along the old railway. Both bend to meet at the north end.
export const walkYaw=-.8775
export const walkPoint=(u:number,v:number)=>local(824,307,walkYaw,u,v)
export const walkProfile=[
  [-176.68,7.8,7.8],[-168.51,6.83,8.81],[-158.48,5.03,9.78],
  [-150.12,4.47,9.32],[-131.61,2.88,8.32],[-115,1.81,7.21],
  [-101.05,1.46,6.72],[-89.94,1.37,6.69],[-61.1,1.37,6.75],
  [-19.23,1.41,6.801],[-.22,1.406,6.823],[36.66,1.496,6.911],
  [59.03,1.54,6.946],[75.33,1.661,7.048],[85,1.943,7.34],
  [100.22,2.483,7.851],[118.93,2.842,8.235],[136.31,2.97,8.42],
  [149.77,2.921,8.361],[161.54,2.691,8.239],[172.25,1.981,7.64],
  [185.52,.25,5.88],[198.58,-1.906,4.18]
]
export const walkFoot:Ring=walkProfile.map(([u,f])=>walkPoint(u,f)).reverse()
export const walkCycle:Ring=walkProfile.map(([u,,b])=>walkPoint(u,b))
export function median(u:number){
  let i=1
  while(i<walkProfile.length-1&&walkProfile[i][0]<u)i++
  const [prev,p0,b0]=walkProfile[i-1],[next,p1,b1]=walkProfile[i]
  const f=(u-prev)/(next-prev)
  return walkPoint(u,((1-f)*(p0+b0)+f*(p1+b1))*.5)
}
export const medianTrees=[-146.17,-136.16,-122.61,-73.91,-58.7,-43.98,-28.12,-13.56,12.21,26.6,51.14,65.52,80.24,94.88,109.22,124.21,139.91,154.66,175.52]
export const medianLights=[-155.78,-140.97,-125.84,-111.26,-96.47,-81.28,-65.96,-50.79,-35.8,-21.03,-4.46,6.04,20.32,34.12,44.37,59.3,73.5,87.5,101.91,116.34,130.75,145.38,158.19,168.46,183.11]

export const bowl=court(703.02,509.37,.519,35.63,39.45)
const rimPoints=skate.map(([x,z])=>local(0,0,-bowl.yaw,x-bowl.x,z-bowl.z))
// The bowl and its collision profile share an angular cross section.
// Smooth banks face the centre and taper down at the street entrances.
export function rimRadius(angle:number) {
  const x=Math.cos(angle),z=Math.sin(angle)
  let r=Infinity
  for(let i=0;i<rimPoints.length;i++){
    const [a,b]=rimPoints[i],[u,v]=rimPoints[(i+1)%rimPoints.length]
    const dx=u-a,dz=v-b,d=x*dz-z*dx
    if(Math.abs(d)<.00001)continue
    const t=(a*z-b*x)/d
    if(t<-.0001||t>1.0001)continue
    const len=(a*dz-b*dx)/d
    if(len>0&&len<r)r=len
  }
  return r
}
export function bowlProfile(u:number,v:number,inset:number){
  const west=smooth(1,-8,u),north=smooth(-1,-7.5,v),south=smooth(8,17,v)
  const roll=clamp(Math.max(west,north,south),0,1)
  const rise=.81*roll*smooth(4.84,1.28,inset)*smooth(.04,1.139,inset)
  // The southeast landing has four risers between the two grind rails.
  const stair=.671*smooth(12.61,14.082,v)*smooth(22.219,18.587,v)*smooth(-3,3,u)*smooth(15.6,11.631,u)
  return Math.max(0,rise,stair*smooth(0,.83,inset))
}
export function parkRise(x:number,z:number){
  if(x>1011&&x<1102&&z>120&&z<178)return cricketRise(x,z)
  if(x>880&&x<1040&&z>-88&&z<66)return standLevel(x,z)
  if(x<683||x>727||z<493||z>530)return 0
  const [u,v]=local(0,0,-bowl.yaw,x-bowl.x,z-bowl.z)
  const inset=rimRadius(Math.atan2(v,u))-Math.hypot(u,v)
  return inset<0?0:bowlProfile(u,v,inset)
}
export function parkFloor(x:number,z:number,ground:number,near=ground){
  if(x>567&&x<591&&z>759&&z<803)return lawnHeight(x,z,ground)
  if(x>475&&x<509&&z>686&&z<716)return courtLevel(x,z,ground)
  if(x>664&&x<687&&z>899&&z<928)return heightsFloor(x,z,ground,near)
  if(x>962&&x<1024&&z>321&&z<379)return innHeight(...patioUV(x,z),ground)
  if(x>475&&x<498&&z>481&&z<501){
    const [u,v]=local(0,0,-servery.yaw,x-servery.x,z-servery.z)
    // Decking overhangs the head of the service ramp. The heightfield
    // follows the lower gravel road beneath the retaining wall.
    if(u>7.562&&u<15.061&&v> -10.913&&v<4.913)return 5.679
  }
  return ground+parkRise(x,z)
}
