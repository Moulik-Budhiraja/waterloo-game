import {local,type Pt,type Ring} from './geo.ts'

// Both the apartments and the garage have their own outline in OSM.
// Heights use the same datum as the ground survey. The low concrete
// roof around the Y is the residents' patio, one floor above the drive.
export const heightsTower=43325843,heightsDeck=155037254
export const heightsCentre:Pt=[681.896,907.669],heightsYaw=.531407
export const garageYaw=heightsYaw-Math.PI/4
export const heightsPoint=(x:number,z:number)=>local(...heightsCentre,heightsYaw,x,z)
export const garagePoint=(u:number,v:number)=>local(...heightsCentre,garageYaw,u,v)
export const garageLocal=(x:number,z:number)=>local(0,0,-garageYaw,x-heightsCentre[0],z-heightsCentre[1])
export const heightsRoof=24.574,heightsTerrace=3.556,heightsBase=.867,garageCeiling=3.321
export const entranceY=.903,entranceX=-10.183,entranceZ=11.245
export const heightsShape:Ring=[
  [10.428,34.613],[10.428,9.489],[10.536,7.717],[11.006,6.481],[11.934,5.356],
  [38.154,-20.864],[23.376,-35.642],[0,-12.266],
  [-23.546,-35.812],[-38.293,-21.065],[-11.907,5.321],[-11.013,6.466],
  [-10.589,7.781],[-10.492,9.425],[-10.492,34.613]
]
export const heightsDrive:Ring=[
  [-41.745,-17.001],[-41.745,20.917],[-39.593,23.121],[-6.611,23.121],
  [14.663,44.395],[44.425,14.633],[22.059,-7.733],[22.059,-39.814],[20.054,-41.819],
  [-17.884,-41.819],[-19.479,-40.224],[-19.479,-19.347],[-39.399,-19.347]
]
export const sunRoom:Ring=[
  [22.059,-7.733],[28.112,-1.68],[33.058,-1.68],[33.058,-18.853],[22.059,-18.853]
]
export const garageEdge:Ring=[...heightsDrive.slice(0,6),...sunRoom,...heightsDrive.slice(7)]
// The covered driveway enters beneath the south lane of the approach,
// wraps behind the centre wall and passes the lobby glazing at the turn.
export const lobbyCut:Ring=[
  [entranceX,3.18],[1.422,3.18],[1.422,16.451],[entranceX,16.451]
]
export const garageWall:Ring=[
  heightsDrive[0],[-41.745,-13.421],[-40.659,-13.421],[-40.659,-18.949],
  [-20.191,-18.949],[-20.191,-14.348],[entranceX,-14.348],...lobbyCut,
  [entranceX,18.484],[-29.069,18.484],[-29.069,22.771],[-40.659,22.771],
  [-40.659,18.484],[-41.745,18.484],...garageEdge.slice(1)
]
export const garageCore:Ring=[
  [-41.745,-7.593],[-41.745,10.868],[-40.659,10.868],[-40.659,5.568],
  [-19.971,5.568],[-19.971,-2.567],[-40.659,-2.567],[-40.659,-7.593]
]
export const garageCars=[
  [-38.953,20.138,0,11],[-31.376,20.148,1,1],[-34.705,8.114,2,4],
  [-24.167,8.165,0,11],[-36.452,-16.209,1,6],[-28.566,-5.134,3,9]
]

// The foyer opens into a double-height space with a curved stair
// around the left-hand side. The top landing ends at a closed corridor.
export const foyerHead=6.043,loftY=3.518
export const well:Ring=[[-9.927,3.391],[-9.927,10.806],[-.761,10.806],[-.761,3.391]]
export const stairX=-5.813,stairZ=7.473,stairR=2.295,stairHalf=.762,firstZ=9.323
export const loftMin=stairZ-stairR-stairHalf,loftMax=stairZ-stairR+stairHalf,loftStop=-1.663
export function heightStep(t:number,offset=0):Pt{
  const a=(t*3-1)*Math.PI/4
  const r=stairR+offset
  return a<0?[stairX-r,firstZ+t*3*(stairZ-firstZ)]:[stairX-r*Math.cos(a),stairZ-r*Math.sin(a)]
}
export const entranceWindow:Ring=[
  [entranceX,3.18],[entranceX,10.187],[entranceX,12.303],[entranceX,16.451]
]
export const garagePosts:Ring=[
  ...[-14.348,-7.593,10.868,18.484].flatMap(z=>[-34.802,-27.044,-19.286].map(x=>[x,z] as Pt)),
  [-12.982,-7.593],[-12.982,5.568]
]
export const entryPiers=[4.274,7.058,9.765,12.751,15.589]

export function heightsFloor(x:number,z:number,ground:number,near=ground){
  const [u,v]=garageLocal(x,z)
  if(u<entranceX-.79||u>1.51||v<3.171||v>16.46)return ground
  if(u<entranceX)return ground+(entranceY-ground)*(.79+u-entranceX)/.79
  if(u>=stairX){
    if(near>2.97&&u<loftStop+.18&&v>=loftMin-.18&&v<=loftMax+.18)return loftY
    return entranceY
  }
  if(v>=stairZ){
    if(Math.abs(u-stairX+stairR)>stairHalf+.18||v>=firstZ)return entranceY
    return entranceY+(loftY-entranceY)/3*(firstZ-v)/(firstZ-stairZ)
  }
  const t=Math.atan2(stairZ-v,stairX-u),r=Math.hypot(stairZ-v,stairX-u)
  if(Math.abs(r-stairR)>stairHalf+.18)return entranceY
  return entranceY+(loftY-entranceY)*(1+4*t/Math.PI)/3
}
export function heightsCeiling(x:number,z:number,height:number){
  if(heightsDeckLevel(x,z,height)!==undefined)return
  const [u,v]=garageLocal(x,z)
  if(u< -41.745||u>1.446||v< -18.949||v>22.771)return
  if(height<2.97&&u>stairX&&u<loftStop&&v>=loftMin&&v<=loftMax)return loftY-.211
  if(u>=well[0][0]&&u<well[2][0]&&v>=well[0][1]&&v<well[2][1])return foyerHead
  if(u>entranceX&&(v<3.18||v>16.451))return
  return garageCeiling
}

// The west flight is skew to the building. Its top landing meets the
// outer railing before crossing the wall of the covered driveway.
export const westFlight={base:-46.519,landing:-42.427,end:-41.745,left:-12.369,right:-14.417,
  half:.796,low:.669,count:16}
export function westStep(i:number,side=0):Pt{
  const q=westFlight
  return [q.base+(q.landing-q.base)*i,q.left+(q.right-q.left)*i+side*q.half]
}
export function heightsDeckLevel(x:number,z:number,near:number){
  const [u,v]=garageLocal(x,z),q=westFlight
  if(u<q.base||u> -19.361||v< -19.538||v> -8.08)return
  if(u<q.end){
    const t=Math.min(1,(u-q.base)/(q.landing-q.base))
    if(Math.abs(v-q.left-(q.right-q.left)*t)<q.half+.132)
      return q.low+(heightsTerrace-q.low)*t
    return
  }
  if(near>3.01)return heightsTerrace
}
export const upperRail:Ring=[
  [-41.684,-15.213],[-41.684,-16.986],[-39.378,-19.277],[-19.683,-19.277],
  [-19.683,-8.933],[-41.684,-8.933],[-41.684,-13.621]
]
export const upperBeds:Pt[]=[[-33.569,-11.741],[-25.576,-11.741]]
export const openUmbrella:Pt=[-34.637,-13.118]

// Angled parking court along Dietz. Coordinates follow the long rows
// of stalls, rotated 45 degrees relative to the two garage openings.
export const heightsLot=222368042
export const heightsParking=(u:number,v:number)=>local(623.925,908.345,heightsYaw,u-29,v-16)
export const heightsParkingUV=(x:number,z:number):Pt=>{
  const [u,v]=local(0,0,-heightsYaw,x-623.925,z-908.345)
  return [u+29,v+16]
}
export const shuttle={u:33.817,v:27.073,yaw:heightsYaw-.23}
