import type {Entrance,Layout,Plan} from './layout.ts'
import {clamp,local,type Pt,type Ring} from './geo.ts'
import {entry,exteriorOpening} from './west-openings.ts'

export const renison=1246717243
export const renOrigin:Pt=[-434.42,120.54],renYaw=-.17618834713
export const renWorld=(u:number,v:number)=>local(...renOrigin,renYaw,u,v)
export const renLocal=(x:number,z:number)=>local(0,0,-renYaw,x-renOrigin[0],z-renOrigin[1])

// All elevations use the local ground datum. The original college and
// academic centre have a higher sill than the English Language Institute.
export const renLevels=[0,1,2,3]
export const renY=[3.264,6.655,9.668,13.74,18.458]
export const renBase=renY[1],atriumY=5.092
export const northGate={x:-6.956,z:-40.844,w:3.178}
export const renRise=(level:number)=>renY[level]-renBase
export const entryRamp={start:-1.822,end:7.853,front:-29.867,back:-27.942,low:5.852}
export const rampY=(u:number)=>renBase+(entryRamp.low-renBase)*clamp((u-entryRamp.start)/(entryRamp.end-entryRamp.start),0,1)

// Trace the individual construction phases. A height break at the edge of
// one roof is also the corner of the adjacent façade. The 2019 third floor
// wraps around the existing limestone stair tower, stopping at the terrace.
export type RenWing='institute'|'atrium'|'renison'|'library'|'tower'|'dorm'|'luxton'|'west'
  |'kitchen'|'chapel'|'great'|'extension'|'link'|'south'|'founders'|'east'|'walk'|'annex'
export const renRoofs:Record<RenWing,number>={
  institute:15.579,atrium:14.601,renison:18.874,library:15.134,tower:19.197,
  dorm:12.61,west:11.653,luxton:15.034,kitchen:10.994,chapel:16.814,great:13.378,
  extension:10.572,link:17.098,south:15.996,founders:14.413,east:12.601,walk:10.041,annex:10.726
}
export const institute:Ring=[
  [-51.219,-60.377],[-51.219,-52.937],[-54.625,-52.937],[-54.625,-38.745],
  [-47.619,-38.745],[-47.619,-35.296],[-23.473,-35.296]
]
export const eliBack:Ring=[
  [-10.272,-40.844],[-10.272,-50.864],[-13.204,-50.864],[-13.204,-57.876],
  [-16.755,-57.876],[-16.755,-60.377]
]
export const luxtonNorth:Ring=[[-18.563,-5.476],[-48.863,-5.476],[-48.863,-.375],[-54.598,-.375]]
export const dorm:Ring=[[-54.598,-31.321],[-67.81,-31.321],[-67.81,2.758],[-60.706,2.758]]
export const west:Ring=[[-60.706,10.979],[-48.577,10.979],[-48.577,8.253]]
export const kitchen:Ring=[[-34.221,8.253],[-34.221,26.139],[-16.132,26.139]]
export const bede:Ring=[
  [-16.132,29.198],[-15.032,30.181],[-16.286,31.478],[-16.286,39.217],
  [-14.886,40.659],[-7.383,40.659],[-5.385,38.725],[-5.385,31.444]
]
export const linkSouth:Ring=[[-2.511,31.444],[-2.511,35.024],[28.393,35.024]]
export const south:Ring=[
  [28.393,59.263],[33.362,59.263],[33.362,61.561],[39.635,61.561],[39.635,59.263],[41.666,59.263],
  [41.666,37.268]
]
export const annex:Ring=[[59.072,30.923],[59.072,35.023],[69.371,35.023],[69.371,-3.511],
  [59.072,-3.511],[59.072,24.512]]
export const founderTop:Ring=[[48.996,9.307],[47.144,9.307],[47.144,-15.726],
  [41.578,-15.726],[41.578,-14.683],[34.462,-14.683],[34.462,9.307]]
export const porch:Ring=[[34.462,24.576],[28.461,24.576],[28.461,22.527]]
export const linkNorth:Ring=[[-2.537,22.527],[-2.537,23.145],[-3.108,23.145]]
export const extension:Ring=[[-3.108,19.037],[4.122,19.037],[4.122,5.073],[-2.779,5.073]]
export const library:Ring=[[7.849,-.735],[7.849,-1.734],[18.177,-1.734],[18.177,-19.265],[7.849,-19.265]]
export const tower:Ring=[[.163,-21.364],[.163,-27.891],[-3.982,-27.891]]
export const atrium:Ring=[[-3.982,-32.246],[-3.982,-40.844]]
export const northWest:Ring=[[-23.473,-23.672],[-20.864,-23.672],[-20.864,-14.169],[-18.563,-14.169]]
export const upper:Ring=[...northWest,[-18.563,-.735],library[0],library.at(-1)!,[7.849,-21.364],...tower,[-23.473,-27.891]]
export const renSections:[RenWing,Ring][]=[
  ['institute',institute.slice(0,-1)],['atrium',[institute.at(-1)!]],['renison',northWest],
  ['luxton',luxtonNorth.slice(0,-1)],['dorm',[luxtonNorth.at(-1)!,...dorm.slice(0,-1)]],
  ['west',[dorm.at(-1)!,...west.slice(0,-1)]],['luxton',[west.at(-1)!]],['kitchen',kitchen],
  ['chapel',bede],['link',linkSouth.slice(0,2)],['south',[linkSouth.at(-1)!,...south.slice(0,-1)]],
  ['founders',[south.at(-1)!,[48.996,37.268]]],['walk',[[48.996,30.923]]],['annex',annex.slice(0,-1)],
  ['walk',[annex.at(-1)!]],['founders',[[48.996,24.512],founderTop[0]]],['east',founderTop.slice(1,-1)],
  ['founders',[founderTop.at(-1)!,porch[0]]],['link',porch.slice(1).concat(linkNorth.slice(0,-1))],
  ['great',[linkNorth.at(-1)!]],['extension',extension.slice(0,-1)],['great',[extension.at(-1)!]],
  ['renison',[[-2.779,-.735]]],['library',library.slice(0,-1)],['renison',[library.at(-1)!,[7.849,-21.364]]],
  ['tower',tower.slice(0,-1)],['atrium',[tower.at(-1)!,...atrium]],['institute',eliBack]
]
export const renOutline:Ring=renSections.flatMap(([,p])=>p)
export const wingForEdge=renSections.flatMap(([wing,p])=>p.map(()=>wing))
export const eastExit=29.162,eastWidth=2.935
// Two short flights and a sloping path between them. The west end
// starts on the school landing, the east end meets the campus trail.
// Each point stores x, elevation and the step count to the next point.
export const eastApproach=[
  [69.371,renBase,0],[71.649,6.415,6],[73.262,5.482,0],
  [82.042,4.941,5],[83.633,4.091,0],[90.948,3.592,0]
]
// The south Link door is in a light well below the parking court.
// Three parallel runs climb the retaining wall, with shared flat landings.
export const linkDirectory={x:22.954,z:54.751,yaw:-.729,width:3.319,height:1.669}
export const linkBay={
  x:12.941,z:35.024,left:5.221,start:7.437,end:15.827,split:17.756,right:20.354,
  turns:[38.51,40.064,41.618,43.172],rise:[6.458,7.162,7.862,8.644],
  stairs:39.494,tail:46.33
}
export function linkY(x:number,z:number){
  const {left,start,end,split,right,z:door,turns:t,rise:h,stairs,tail}=linkBay
  if(x<left||x>right||z<door||z>tail)return
  if(z<t[0])return renBase+(h[0]-renBase)*(z-door)/(t[0]-door)
  if(x>=split)return h[0]+(h[3]-h[0])*clamp((z-stairs)/(t[3]-stairs),0,1)
  if(z>=t[3])return h[3]
  const i=z<t[1]?0:z<t[2]?1:2,u=clamp((x-start)/(end-start),0,1)
  return h[i]+(h[i+1]-h[i])*(i===1?1-u:u)
}
export const renDoors:[number,number,number,number,string][]=[
  [northGate.x,northGate.z,northGate.w,1,'ATRIUM'],
  [-3.982,-29.764,1.942,1,'ACADEMIC CENTRE'],
  [11.276,-1.734,2.483,1,'LUSI WONG LIBRARY'],
  [-2.779,2.173,2.051,1,'GREAT HALL'],
  [21.734,22.527,2.523,1,'THE LINK'],
  [30.446,24.576,1.956,1,'FOUNDERS'],
  [linkBay.x,linkBay.z,2.643,1,'THE LINK'],
  [69.371,eastExit,2.047,1,'EAST SIDE'],
  [-6.384,39.692,1.668,2,'CHAPEL'],
  [36.507,61.561,1.561,2,'RESIDENCE']
]
export function renEntries(l:Layout,plan:Plan){
  l.origin=renOrigin
  l.yaw=renYaw
  for(const [u,v,w,n,title] of renDoors){
    const p=renWorld(u,v)
    if(n===1){
      const d:Entrance|undefined=entry(l,plan,p,w)
      if(d&&title==='ATRIUM')d.rise=atriumY-renBase
    }else exteriorOpening(l,plan,p,w,n,renY[n]+.025,title)
  }
  return !!l.doors.length
}

// A thin landing above the planting bed is a separate surface. Do not
// pull the whole turn-around up a storey to match the second door.
export function renLanding(x:number,z:number){
  if(x> -438&&x< -418&&z>154&&z<170){
    const y=linkY(...renLocal(x,z))
    if(y!==undefined)return y
  }
  if(x> -373&&x< -347&&z>158&&z<171){
    const [u,v]=renLocal(x,z)
    if(Math.abs(v-eastExit)<eastWidth*.5+.037&&u>=69.371){
      for(let i=1;i<eastApproach.length;i++){
        const [a,b]=eastApproach[i-1],[c,d]=eastApproach[i]
        if(u<=c)return b+(d-b)*(u-a)/(c-a)
      }
    }
  }
  if(x< -461||x> -413||z<69||z>101)return
  const [u,v]=renLocal(x,z)
  if(u>=-3.982&&u< -1.721&&v>=-31.57&&v<=entryRamp.back)return renBase
  if(u>=-1.828&&u<=entryRamp.end&&v>=entryRamp.front&&v<=entryRamp.back)return rampY(u)
  if(Math.abs(u-northGate.x)<northGate.w*.5+.017&&v>=northGate.z-.28&&v<=northGate.z+.377)return atriumY
}
