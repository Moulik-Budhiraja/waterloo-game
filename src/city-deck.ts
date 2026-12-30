import {rejectCap} from './things/ledge-grab-and-mantle/caps.ts'
import {clamp,local,smooth,type Pt,type Ring} from './geo.ts'
import type {Bounds} from './physics.ts'
import type {Block} from './data.ts'

// OpenText phase II. Local axes follow the double tees and the 55 m ramp.
// At the foot of the ramp the two lanes continue under the north cross aisle.
export const parkingDeck=306589233
export const deckAngle=.4557,deckLevel=19.061
export const deckPoint=(u:number,v:number)=>local(-837,-845.99,deckAngle,u,v)
export const deckLocal=(x:number,z:number)=>local(0,0,-deckAngle,x+837,z+845.99)
export const deckOutline:Ring=[[-7.02,-1.982],[-7.02,67.79],[10.46,67.79],[10.46,102.17],[80.56,102.17],[80.56,-1.982]].map(([u,v])=>deckPoint(u,v))
export const nearDeck=(x:number,z:number)=>x> -846&&x< -718&&z> -885&&z< -757
export const onDeck=(u:number,v:number)=>v>=-1.982&&v<=102.17&&u<80.56&&u>=(v<67.79?-7.02:10.46)
export const rampStart=10.94,rampEnd=65.6,rampWest=28.12,rampEast=45.34
export const rampLevel=(v:number)=>15.778+3.283*clamp((v-rampStart)/(rampEnd-rampStart),0,1)
export const deckStairs=[
  {u:46.519,v:1.479,a:0,base:15.59,cap:22.72},
  {u:-3.55,v:65.836,a:Math.PI/2,base:15.52,cap:22.906},
  {u:77.115,v:100.195,a:-Math.PI/2,base:15.81,cap:22.833}
]
export const crossRows=[10.55,28.15,45.48,62.93]
export const deckPots:Pt[]=[[10.53,31.875],[62.958,31.889],[10.611,65.088],[62.929,65.102]]
export const deckMasts:Pt[]=[[10.75,20.77],[11.77,54.79],[62.96,20.42],[63.29,55.85],[29.1,77.46],[63.49,77.38]]
export const deckStops=[
  [-6.842,30.918,.356,65.8],[1.674,67.602,17.364,.374],[10.64,84.977,.36,34.383],
  [41.924,101.99,62.934,.36],[80.382,48.216,.356,100.391],
  [18.778,-1.801,51.606,.362],[64.5,-1.801,32.136,.362],
  [36.733,10.81,17.72,.26],[27.975,38.181,.293,54.98],[45.485,38.181,.29,54.98]
]
export function setDeck(b:Block){
  b.p=deckOutline.slice()
  b.name='OpenText parking garage'
  b.base=15.44
  b.h=7.47
  b.levels=2
  b.city={style:'deck',wall:0xb2aba0,roof:0xb3afa6}
}

function deckBed(u:number,v:number){
  const north=14.288+1.403*smooth(-10,42,u)
  const south=15.976-.231*smooth(10,80,u)
  let y=north+(south-north)*smooth(-9,94,v)
  const strip=(1-smooth(5.04,14,Math.abs(v-10.43)))*(1-smooth(6.98,27,Math.abs(u-36.736)))
  y+=strip*(15.778-y)
  for(const core of deckStairs){
    const d=Math.hypot(u-core.u,v-core.v)
    y+=(1-smooth(5,12,d))*(core.base-y)
  }
  return y
}
// The original bare-earth raster had mistaken the open ramp for a hill
// that continued sideways through the whole storey.
export function gradeDeck(field:Float32Array|Float64Array,ix:(a:number,b:number)=>number){
  for(let j=-446;j<=-374;j++)for(let i=-428;i<=-352;i++){
    const [u,v]=deckLocal(i*2,j*2)
    const dist=Math.max(-7.02-u,u-80.56,-1.982-v,v-102.17,Math.min(10.46-u,v-67.79))
    if(dist>5.5)continue
    const k=ix(i,j)
    field[k]+=(deckBed(u,v)-field[k])*(1-smooth(1.1,5.5,dist))
  }
}
export function deckWalk(x:number,z:number,y:number){
  const [u,v]=deckLocal(x,z)
  if(!onDeck(u,v))return
  for(const core of deckStairs){
    const [s,t]=local(0,0,-core.a,u-core.u,v-core.v)
    if(Math.abs(s)>1.967||Math.abs(t)>3.443)continue
    const f=clamp((2.437-t)/4.1,0,1)
    return core.base+(deckLevel-core.base)*(s<0?f:2-f)*.5
  }
  if(v>=rampStart&&v<=rampEnd&&u>rampWest&&u<rampEast){
    // The upper landing is over the lower entrance. Don't pull the
    // player up through it on first entering from below.
    return rampLevel(v)
  }
  return y>17.863?deckLevel:undefined
}
export function deckHeadroom(x:number,z:number,y:number){
  if(y>17.863)return Infinity
  const [u,v]=deckLocal(x,z)
  if(!onDeck(u,v))return Infinity
  if(u>rampWest&&u<rampEast&&v>=rampStart&&v<rampEnd)return Infinity
  for(const core of deckStairs){
    const [s,t]=local(0,0,-core.a,u-core.u,v-core.v)
    if(Math.abs(s)<1.967&&Math.abs(t)<3.443)return core.cap-.205
  }
  return 18.42
}
export const gridSupports:Pt[]=[]
for(const u of [-6.665,...crossRows,80.164])for(let i=0;i<=13;i++){
  const v=-1.578+7.946*i
  if(u<0&&v>63||u===80.164&&v>97||u===10.55&&v>98||u===45.48&&v<5)continue
  gridSupports.push([u===28.15?27.85:u===45.48?45.62:u,v])
}
export function deckBounds(b:Bounds){
  for(const [x,z,w,d] of deckStops)b.box(...deckPoint(x,z),w,d,deckAngle,18.166,2.245)
  for(const [x,z] of gridSupports)b.box(...deckPoint(x,z),.502,.692,deckAngle,13.84,4.949)
  for(const [x,z] of deckPots){
    rejectCap(b.box(...deckPoint(x,z),11,2.4,deckAngle,19,.926)[0],'planter','soil .0985 below narrow rim')
    b.line(deckPoint(x-4.3,z),deckPoint(x+4.3,z),1.2,19,19.987)
  }
  for(const [x,z] of deckMasts)b.circle(...deckPoint(x,z),.137,19,6.84)
  for(const u of [27.978,45.484])b.box(...deckPoint(u,38.232),.29,54.8,deckAngle,13.9,5.178)
  b.box(...deckPoint(36.725,65.44),17.133,.284,deckAngle,13.9,5.153)
  for(const {u,v,a,base,cap} of deckStairs){
    const pt=(s:number,t:number)=>deckPoint(...local(u,v,a,s,t))
    const stop=(x:number,z:number,w:number,d:number,floor=base-.5,top=cap)=>b.box(...pt(x,z),w,d,a+deckAngle,floor,top-floor)
    for(const side of [-1,1])stop(side*1.887,0,.159,6.866)
    stop(0,-3.356,3.845,.16)
    stop(0,.761,.104,5.313)
    stop(-.956,3.369,1.907,.143,deckLevel-.751)
    stop(.956,3.369,1.907,.141,base-.41,deckLevel-.066)
  }
}

export type ParkingSpace={u:number,v:number,a:number,sloped:boolean}
// Painted lines digitised on the rectified 2026 tile. Head-to-head pairs
// alternate with 6.6 m aisles. The two middle rows climb with the ramp.
export const bays:ParkingSpace[]=[]
for(const u of [-3.968,7.69,13.484,25.1,31.081,42.355,48.31,60.09,65.851,77.46]){
  const sloped=u>rampWest&&u<rampEast
  let row=0
  for(let v=12.36;v<90;v+=2.793,row++){
    if(u<0&&v>62.1||u===7.69&&v>64.4||u===13.484&&v>63&&v<74||u===77.46&&v>89)continue
    if(deckPots.some(([x,z])=>Math.abs(x-u)<8.12&&Math.abs(v-z)<2.318))continue
    if(deckMasts.some(([x,z])=>Math.abs(x-u)<2.81&&Math.abs(v-z)<1.43))continue
    if(sloped&&v>62.82&&v<67.3)continue
    bays.push({u,v,a:Math.PI/2,sloped:sloped&&v<65.6})
  }
}
for(const v of [1.015,99.102])for(let u=v<5?.588:17.94;u<75.1;u+=2.866){
  if(v<5&&u>42.44&&u<52.45||v>95&&u>71.37)continue
  bays.push({u,v,a:0,sloped:false})
}
export const deckSpot=(a:ParkingSpace)=>a.sloped?rampLevel(a.v):deckLevel
