import {along,clamp,distSq,inRing,lerp,local,segments,smooth,type Pt,type Ring} from './geo.ts'
import {islandFloor} from './park-island-plan.ts'

// The pre-renewal DEM still contains the old pool and waterfront.
// Heights are relative to the same geodetic reference as the terrain.
export const silverLevel=-6.267
export const silverDeck=-4.549
export const quay=-4.821
export const beach=quay-.56
export const plaza=quay+1.8
export const terrace=plaza+1.8
export const lot=terrace+.75
export const plazaYaw=.6012
export const fountain=(u:number,v:number)=>local(1067.435,358.537,plazaYaw,u,v)
export const plazaUV=(x:number,z:number)=>local(0,0,-plazaYaw,x-1067.435,z-358.537)
export const plazaRing=(ring:Ring)=>ring.map(([u,v])=>fountain(u,v))
export const upperPool:Pt=[.19,.33],lowerPool:Pt=[.16,37.75]
export const pier:Ring=[[.15,26.98],[-4.17,31.24],[-4.97,35.06],
  ...Array.from({length:16},(_,i):Pt=>[.16-5.09*Math.cos(Math.PI*i/15),37.75+5.09*Math.sin(Math.PI*i/15)]),
  [5.12,34.37],[4.44,31.45],[3.84,27.12]]

// Surveyed in the axial frame of the cascade, from the park drive to
// the lake. The side ramps follow the grade continuously between landings.
// The three bands above the cascades align to the bright landings.
// The lower tactile bands lead the treads by the same 38 cm.
export const parkingFlight=[-31.168]
export const upperFlights=[-16.961,-12.447,-7.436]
export const lowerFlights=[7.717,12.947,18.221]
export const steps=(v:number,starts:number[],n=4,run=.344)=>
  starts.reduce((sum,s)=>sum+clamp(Math.ceil((v-s)/run),0,n),0)
export function stairY(v:number){
  return lot-.15*(steps(v,parkingFlight,5)+steps(v,upperFlights)+steps(v,lowerFlights))
}
export const upperPath=plazaRing([[-36.28,-5.35],[-29.72,-3.69],[-24.31,-1.92],[-15.69,-.69],[-9.36,-.11],[-3.73,.16]])
export const lowerPath=plazaRing([[4.3,.19],[10.71,.09],[19.63,-.21],[24.9,-.08],[32.5,1.13],[37.44,2.28]])
export const loop=plazaRing([
  [7.02,24.24],[12.77,23.76],[19.29,22.05],[25.15,19.44],[29.9,15.44],[33.26,11.16],
  [35.48,6.77],[37.44,2.28],[37.56,-2.6],[36.26,-7.16],[34.32,-10.46],[30.31,-15.17],
  [25.6,-18.65],[20.54,-20.54],[14.71,-21.68],[6.29,-21.78],[.17,-21.89],
  [-13.52,-21.83],[-18.85,-21.05],[-23.03,-19.63],[-27.77,-16.66],[-31.22,-13.54],
  [-34.26,-9.34],[-36.28,-5.35],[-37.48,-.83],[-37.16,4.29],[-35.35,9.06],
  [-32.04,13.68],[-28.12,17.32],[-22.72,20.31],[-16.3,22.95],[-10.79,23.8],[-6.85,24.26]
])
export const westLakeside:Ring=[
  [925.78,433.53],[931.15,430.26],[937.62,428.48],[942.18,425.67],[951.09,414.84],
  [956.89,409.78],[963.35,405.44],[972.5,400.9],[983.41,395.97],[991.58,393.62],
  [998.4,392.77],[1003.92,392.35],[1012.55,392.83],[1027.34,394.26],
  ...plazaRing([[-49.9,10.23],[-42.04,15.94],[-35.08,20.17],[-29.98,22.59],
    [-23.57,24.52],[-16.83,26.28],[-10.41,27.21],[-6.85,27.4]])]
export const eastLakeside:Ring=[
  ...plazaRing([[7.02,27.4],[12.04,27.01],[18.66,25.95],[23.27,24.93],[30.1,23.72],
    [36.68,22.76],[42.46,22.81],[48.73,23.33],[52.07,24.07],[58.01,25.98]]),
  [1139.56,346.06],[1148.21,344.52],[1156.65,344.47],[1162.86,346.36]]
export const millWalk:Ring=[
  [1162.86,346.36],[1175.19,352.16],[1181.97,356.27],[1190.28,362.44],[1204.71,376.99],
  [1213.99,382.13],[1223.65,385.64],[1245.19,390.56],[1254.68,395.05],[1260.81,399.43],
  [1265.86,405.32],[1269.72,411],[1271.78,416.35],[1272.91,422.35],[1273.79,435.28],
  [1276.33,444.58],[1278.12,448.47],[1277.66,451.34],[1278.31,455.41]]
// Sections through both littoral terraces. u, wall at the high walk,
// outer margin of the sand. Stair widths are horizontal, not along the arc.
export const coves=[
  [[-57.96,7.516,11.111],[-55.962,8.889,12.884],[-52.32,11.684,15.931],[-47.94,14.887,20.411],[-41.18,19.083,25.644],[-35.72,23.54,29.78],
    [-29.17,26.46,33.91],[-22.83,28.67,35.81],[-16.78,29.89,37.29],[-12.21,30.53,37.86],[-7.14,30.738,38.51]],
  [[7.43,30.716,38.348],[12.4,30.26,37.47],[18.75,29.07,36.08],[25.39,27.72,33.315],
    [31.28,26.51,30.73],[36.88,25.84,29.74],[42.68,25.68,29.69],[48.04,26.412,31.047],[50.43,27.009,31.365],[52.633,27.51,31.731]]
]
export const sandStairs=[-9.117,9.142,50.84]
export const sandRamps=[-54.429,28.876]
export function coveAt(u:number){
  const c=coves[u<0?0:1]
  if(u<c[0][0]||u>c[c.length-1][0])return
  let i=1
  while(c[i][0]<u)i++
  const a=c[i-1],b=c[i],t=(u-a[0])/(b[0]-a[0])
  // The lower course in northBeach is offset along v, then rotated
  // along the shore. Project its half depth onto this section.
  const scale=Math.hypot(1,(b[2]-a[2])/(b[0]-a[0]))
  const edge=lerp(a[2],b[2],t)
  return {wall:lerp(a[1],b[1],t),edge,face:edge+.223+.4965*scale,scale}
}
// Signed metres out from the rock face, positive into the lake.
export function coveClearance(x:number,z:number){
  if(x<1014||x>1131||z<301||z>422)return Infinity
  const [u,v]=plazaUV(x,z),c=coveAt(u)
  return c&&v>c.wall?(v-c.face)/c.scale:Infinity
}
export function sandY(u:number,v:number){
  const c=coveAt(u)
  if(!c||v<c.wall-3.816||v>c.face)return
  if(v<=c.wall)return quay
  if(v>=c.edge)return beach+.095
  const t=v-c.wall
  if(sandRamps.some(x=>Math.abs(u-x)<1.641))return quay-.56*smooth(0,3.11,t)
  if(sandStairs.some(x=>Math.abs(u-x)<1.29))return quay-.14*clamp(Math.ceil(t/.331),0,4)
  return beach
}

// Deck heights refer to the top of the planks. Each bridge has a
// separate railway or trail approach. The railings stop at the landing.
export type Crossing={p:Ring,w:number,y:number,end:number,entry:number,exit:number,kind:'deck'|'truss'|'mill'|'service'}
const crossing=(kind:Crossing['kind'],w:number,p:Ring,entry=0,exit=0,y=silverDeck,end=y):Crossing=>
  ({p,w,entry,exit,y,end,kind})
export const westDeck=crossing('deck',2.122,[
  [996.85,486.5],[997.97,484.03],[1005.4,474.28],[1016.7,469.4],[1029.59,466.46],[1038.07,470.01],
  [1042.73,469.16],[1054.5,459.9],[1058.47,459.13],[1074.52,459.72],[1086.34,464.01],
  [1093.94,472.33],[1095.65,474.18],[1095.78,476.27]],.59,2.43)
export const eastDeck=crossing('deck',2.091,[
  [1150.01,465.24],[1151.75,461.56],[1158.05,453.95],[1163.11,451.68],[1173.11,450.14],
  [1177.56,450.68],[1182.31,452.32],[1186.15,455.33],[1188.56,459.83],[1193.8,461.08],
  [1202.98,460.62],[1210.68,462.97],[1217.7,465.73],[1224.17,473.08],[1226.52,486.33]],2.474,2.67)
export const lookout:Ring=[[982.04,484.08],[985.65,489.48],[990.82,493.54],[996.18,496.23],
  [997.79,487.02],[996.85,486.5],[985.94,477.51],[977.52,479.6]]
export const millPier:Ring=[[1282.36,457.83],[1280.62,458.36],[1279.58,455.02],[1276.95,455.83],
  [1278,459.23],[1276.55,459.67],[1281.27,474.98],[1287.1,473.2]]
export const millDeck=-4.663
export const millId=149976432,millYaw=1.82983
export const mill=(u:number,v:number)=>local(1291.6133,465.9657,millYaw,u,v)
export const millUV=(x:number,z:number)=>local(0,0,-millYaw,x-1291.6133,z-465.9657)
export const millWalls:Ring=[
  [-8.196,-3.711],[-8.196,4.619],[4.212,4.619],[4.212,3.756],
  [6.908,3.756],[6.908,-2.664],[4.212,-2.664],[4.212,-3.711]
].map(([u,v])=>mill(u,v))

// The former station canopy reaches well beyond the ticket hall's west
// end. Its open waiting area belongs to the trail, outside the walls.
export const visitorId=149976259,visitorYaw=-.29199,visitorY=-5.73
export const visitorRoof={u:.541,w:21.301,d:8.583,eave:3.139,rise:3.428}
export const visitorGable={u:-2.035,front:4.3965,w:3.769,eave:3.124,rise:1.571}
export const visitorOpening={west:-9.344,front:3.21,door:-1.373,h:2.108,westWindow:1.589,southWindow:-7.644}
export const visitor=(u:number,v:number)=>local(1219.78,612.32,visitorYaw,u+.233,v+2.33)
const visitorCentre=visitor(0,0)
export const visitorUV=(x:number,z:number)=>local(0,0,-visitorYaw,x-visitorCentre[0],z-visitorCentre[1])
export const visitorWalls:Ring=[
  [-9.344,-3.21],[-9.344,-2.657],[-9.344,-.089],[-9.344,3.21],[9.344,3.21],[9.344,-3.21]
].map(([u,v])=>visitor(u,v))
export const visitorSurvey:Ring=[
  [-9.344,-3.21],[9.344,-3.21],[9.332,3.21],[-9.332,3.21]
].map(([u,v])=>visitor(u,v))
export const visitorDoor=visitor(visitorOpening.west,visitorOpening.door)
// The trail arrives flush with the north edge of the station platform.
// At the lawn edge three shallow risers take up the surveyed 36 cm drop.
export const visitorSteps=[.444,.773,1.102]
export function visitorPlatform(u:number,v:number){
  if(u< -21.096||u> -9.344||v< -5.588||v>1.464)return
  return visitorY-(v<=visitorSteps[0]?0:v<=visitorSteps[1]?.122:v<=visitorSteps[2]?.244:.366)
}
export const lakeCrossings=[
  westDeck,eastDeck,
  crossing('truss',3.907,[[947.693,462.408],[972.47,485.92]],.82,.21),
  crossing('truss',3.683,[[952.374,458.518],[976.33,480.75]],.074,.16),
  crossing('service',2.219,[[903.45,453.03],[881.56,426.4]],1.15,.46,-4.459,-4.705),
  crossing('mill',3.642,[[1285.45,475.87],[1255.25,489.68]],1.542,.1,millDeck),
  crossing('deck',2.84,[[1302.76,478.66],[1285.45,475.87]],.53,2.09,-3.542,millDeck),
  crossing('deck',2.59,[[1286.6,476.06],[1279.32,459],[1278.31,455.41]],3.07,1,millDeck)
]
export const lakeBridge=(x:number,z:number)=>x>879&&z>414&&lakeCrossings.some(q=>
  Math.abs(q.p[0][0]-x)<.084&&Math.abs(q.p[0][1]-z)<.084)
export function deckY(q:Crossing,t:number,lateral=0){
  if(q.end===q.y)return q.y
  if(q.kind==='service')return lerp(q.y,q.end,t)+lateral*lerp(.044,.227,smooth(.39,.985,t))
  return lerp(q.y,q.end,clamp((t-.034)/.827,0,1))
}
const spans=lakeCrossings.flatMap(q=>[...segments(q.p)].map(([a,b,d])=>({a,b,q,d})))
export function deckFloor(x:number,z:number){
  if(x>977&&x<998&&z>477&&z<497&&inRing(x,z,lookout))return silverDeck
  if(x>1276&&x<1288&&z>454&&z<476&&inRing(x,z,millPier))return millDeck
  for(const {a,b,q,d} of spans){
    if(x<Math.min(a[0],b[0])-2||x>Math.max(a[0],b[0])+2)continue
    if(distSq(x,z,a,b)<(q.w*.5+.08)**2)
      return deckY(q,along(x,z,a,b),((b[0]-a[0])*(z-a[1])-(b[1]-a[1])*(x-a[0]))/d)
  }
}
export function silverFloor(x:number,z:number){
  if(x>1105&&x<1123&&z>325&&z<331)return islandFloor(x,z)
  if(z>598&&z<618&&x>1194&&x<1215)return visitorPlatform(...visitorUV(x,z))
  if(x<878||x>1306||z<301||z>500)return
  if(z>422)return deckFloor(x,z)
  if(x<1014||x>1131)return
  const [u,v]=plazaUV(x,z)
  const d=Math.abs(u-.16)
  if(d<7.002&&v>23.36&&v<37.787||Math.hypot(u-.16,v-37.75)<7.006)return quay
  if((d<2.48||Math.abs(u+19.08)<1.09||Math.abs(u+35.92)<1.09)&&v> -33.5&&v< -27.23||d<2.509&&v> -19.976&&v< -4.25||d<5.548&&v>4.717&&v<=23.545)
    return stairY(v)
  if(Math.hypot(u-.19,v-.33)<5.515)return plaza
  if(v<2||v>40)return
  return sandY(u,v)
}
