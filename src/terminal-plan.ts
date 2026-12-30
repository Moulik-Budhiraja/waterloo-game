import {busway,stops} from './rail-line.ts'
import {local,clamp} from './geo.ts'

// Relative to the Transit Plaza Road survey. Each pair of ridges spans
// three pier spacings. The 61 m platform is the only three-ridge canopy.
// The platform-edge offsets are independent of the roof overhangs.
const survey=[
  [1035250376,3,-20.211,19.881,.841,4.386,-17.409],
  [1035250377,3,21.846,61.925,.841,4.386,24.453],
  [1035250378,4,.73,61.788,21.8566,4.06,3.658],
  [1035250380,5,108.81,149.04,.756,4.29,111.674],
  [1035250381,5,150.84,191.028,.468,4.29,153.547],
  [1035250382,6,150.85,191.061,22.496,4.115,153.547],
  [1035250383,6,108.96,149.136,22.723,4.115,111.674]
]
export const terminalRoofs=survey.map(([id,platform,left,right,v,high,first])=>{
  const stop=stops.find(q=>q.id===platform)!,side=stop.side,mid=(left+right)/2
  const long=platform===4,pitch=long?6.9444:6.968
  const piers=Array.from({length:long?9:6},(_,i)=>first+i*pitch)
  const rooms=(long?[2,5]:[2]).map(i=>(piers[i]+piers[i+1])/2)
  const freestanding=piers.filter((_,i)=>i!==2&&i!==3&&(!long||i!==5&&i!==6))
  // A slatted bench in each heated room, with a separate run of outdoor
  // benches between the open piers. All face the boarding side.
  const outside=(long?[.5,3.55,6.487,7.47]:[.5,4.5]).map(i=>first+i*pitch)
  const benches=outside.map(u=>[u,v,2.36]).concat(rooms.map(u=>[u,v-.066*side,3.103]))
  const rings=(long?[1.25,8.25]:[-.247,5.248]).map(i=>first+i*pitch)
  return {id,stop,platform,side,left,right,mid,v,high,piers,freestanding,rooms,benches,rings,pitch}
})
export type TerminalRoof=typeof terminalRoofs[number]
export function columnTop(r:TerminalRoof,u:number){
  // The caps on the long canopy rise slightly towards the west. The
  // longitudinal change is separate from the crossfall of the pavement.
  const crown=r.platform===4?2.94+.005716*(r.mid-u):r.high-1.215+.00205*(r.mid-u)
  return busway.y(u,r.v)+.16+crown
}

// GRT's signed platform map takes precedence over the approximate GPS
// positions in the regional feed, especially for the two facing stops.
export const terminalStops=[
  {code:1260,platform:3,u:-21.484,v:.618,routes:[
    ['31','Columbia / Sundew'],['201','Conestoga College']]},
  {code:1262,platform:3,u:20.864,v:.726,routes:[['13','The Boardwalk']]},
  {code:1223,platform:4,u:63.163,v:21.642,routes:[
    ['201','Conestoga Station'],['19A','St. Jacobs Market'],['19B','Northfield Station'],
    ['31','Conestoga Station'],['91','Queen Station']]},
  {code:1264,platform:5,u:107.291,v:.583,routes:[['30','Ring Road'],['301R','ION replacement shuttle']]},
  {code:1078,platform:6,u:149.944,v:22.717,routes:[['9','Conestoga Station']]},
  {code:102800,platform:6,u:192.792,v:22.488,routes:[
    ['17','Guelph Central / Hamilton'],['25','Square One'],['30','Bramalea']]}
]
export type TerminalStop=typeof terminalStops[number]

// Park as at layover. The first and centre doorways share their actual
// width with the wall segments, the step ramps and the collision model.
export const parked=[
  {u:-13.112,stop:1260,head:'201  Conestoga College',code:'21002',express:true},
  {u:28.727,stop:1262,head:'13   The Boardwalk',code:'2706'},
  {u:141.987,stop:1078,head:'9   Conestoga Station',code:'2207'},
  {u:183.624,stop:102800,head:'25   SQUARE ONE',code:'8373',go:true}
].map(t=>{
  const {platform}=terminalStops.find(q=>q.code===t.stop)!
  const {edge,side}=stops.find(q=>q.id===platform)!
  const {u,go}=t,w=go?6.9085:6.095,angle=busway.a+(side===1?Math.PI:0)
  const v=edge+side*1.468,y=busway.y(u,v)+.042
  const [x,z]=busway.world(u,v)
  return {...t,platform,v,x,z,w,y,angle,side,closed:false,doors:go?[w-1.068]:[w-.817,-1.551],span:go?1.289:1.148}
})
export const onDuty=(()=>{
  if(typeof location==='undefined'||!new URLSearchParams(location.search).has('shift'))return false
  try{
    const data=JSON.parse(localStorage.getItem('waterloo.city.1')||'null')
    return data?.busDuty?.owner==='relief'||(data?.busDuty?.owner==='driver'&&data.keys.includes('cab key'))
  }catch{return false}
})()
export const layovers=parked.filter(t=>!onDuty||t.stop!==1078)
export const route13=layovers.find(t=>t.stop===1262)!
export const reader13=()=>local(route13.x,route13.z,route13.angle,route13.doors[0]-.216,.089)
export type Layover=typeof layovers[number]
// The two-deck vehicle follows the Enviro500 body layout. The flight is
// on the cab side, rising towards the back, opposite the boarding door.
export const coach={high:4.104,low:.211,upper:2.147,foot:4.116,top:1.621,rail:-.368}
export const grabPoles=[[-2.106,.62],[-2.172,-.469],[-.861,.634],[-.221,-.615],[4.224,.622],[4.22,-.624]]
export const busAisle=(go:boolean|undefined,u:number)=>go?coach.low:.259+clamp((-u-2.221)*.591,0,.514)
export const busArea=(x:number,z:number)=>x>45&&x<248&&z> -526&&z< -416
export const accessDecks=new WeakMap<Layover,import('./things/grt-bus-fleet/access.ts').Equipment>()
export const fittedCoaches=new WeakSet<Layover>()
function busLevel(x:number,z:number,near:number,ceiling:boolean){
  if(!busArea(x,z))return
  for(const t of layovers){
    if(Math.abs(t.x-x)>7.65||Math.abs(t.z-z)>5.36)continue
    const [u,v]=local(0,0,-t.angle,x-t.x,z-t.z)
    const access=accessDecks.get(t)?.read()
    if(!ceiling&&access?.ramp===1&&Math.abs(u-5.278)<=.375&&v>=1.295&&v<=1.295+access.run)
      return t.y+access.front-access.rise*(v-1.295)/access.run
    if(Math.abs(u)>t.w-.113||v< -1.297||v>1.866)continue
    const upper=!!t.go&&near>t.y+1.18
    if(v>1.286&&(upper||ceiling))continue
    if(t.go){
      const {low,upper:high,foot,top,rail}=coach
      const stair=v<rail&&u>top&&u<foot
      if(ceiling)return t.y+(upper||stair?coach.high-.061:high-.061)
      if(stair)return t.y+low+(high-low)*(foot-u)/(foot-top)
      if(upper)return t.y+high
    }
    const dip=(access?.knee??0)*(.051+.051*(u+1.551)/6.829)
    if(ceiling)return t.y+2.958-dip
    const h=t.y+busAisle(t.go,u)+(fittedCoaches.has(t)?.097:0)-dip
    if(v<=1.05||access?.ramp===1&&u>4.7)return h
    if(!t.closed&&t.doors.some(a=>(a>=0||!access||access.rearDoor===1)&&Math.abs(u-a)<t.span/2)){
      const [a,b]=busway.uv(x,z),deck=busway.y(a,b)+.16
      return h+clamp((v-1.05)/.796,0,1)*(deck-h)
    }
    if(v<1.286)return h
  }
}
export const boardingFloor=(x:number,z:number,near=-Infinity)=>busLevel(x,z,near,false)
export const busCeiling=(x:number,z:number,near:number)=>busLevel(x,z,near,true)

export type SeatRow={u:number,v:number,a:number,n:number,y:number,upper:boolean,fold:boolean}
export function busRows(t:Layover){
  const rows:SeatRow[]=[]
  function row(u:number,v:number,n:number,a=Math.PI/2,upper=false,fold=false){
    rows.push({u,v,n,a,y:upper?coach.upper:busAisle(t.go,u),upper,fold})
  }
  const pair=(u:number,k:number,upper=false)=>row(u,k*.763,2,Math.PI/2,upper)
  if(t.go){
    row(-5.699,0,5,Math.PI/2,true)
    for(let j=0;j<14;j++){
      const u=-4.883+j*.813
      pair(u,1,true)
      if(j<7||j>=12)pair(u,-1,true)
    }
    row(-4.889,0,5)
    for(const u of [-4.056,-3.243,-2.43,-1.617])for(const k of [-1,1])pair(u,k)
    pair(-.804,-1)
    row(-.804,.964,1)
    row(.406,-.957,3,0,false,true)
    row(2.119,.957,3,Math.PI,false,true)
  }else{
    row(-5.207,0,5)
    for(const u of [-4.414,-3.63,-.576])for(const k of [-1,1])pair(u,k)
    pair(-1.574,-1)
    for(const k of [-1,1]){
      row(1.064,.957*k,4,k<0?0:Math.PI,false,true)
      row(2.731,.763*k,2,-Math.PI/2)
    }
  }
  return rows
}

export function onboardBus(x:number,z:number){
  if(!busArea(x,z))return
  return layovers.find(t=>{
    const [u,v]=local(0,0,-t.angle,x-t.x,z-t.z)
    return Math.abs(u)<t.w-.098&&Math.abs(v)<1.326
  })
}
