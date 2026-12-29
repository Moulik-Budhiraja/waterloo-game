import {type Pt,type Ring,boxRing,inRing,local} from './geo.ts'
import {flight,guard,returnStair} from './stairs.ts'
import {half,pi,ivory} from './furniture.ts'
import type {Room} from './room.ts'
import {envSection,type Environment} from './environment-plan.ts'
import {STONE,STEEL,WOOD,PAINT} from './mesh.ts'

type Core={x:number,z:number,a:number,w:number,d:number,landing:number,mirror:number,low:number,top:number}
const cores:Record<Environment,Core[]>={
  EV1:[
    {x:-4.179,z:-2.537,a:half,w:1.779,d:2.825,landing:1.811,mirror:-1,low:1,top:3},
    {x:29.231,z:16.078,a:pi,w:1.635,d:2.73,landing:1.233,mirror:1,low:1,top:3}
  ],
  EV2:[],
  EV3:[
    {x:-13.307,z:-29.415,a:0,w:1.23,d:3.159,landing:1.38,mirror:1,low:1,top:4},
    {x:14.76,z:-29.619,a:-half,w:1.259,d:3.18,landing:1.276,mirror:-1,low:1,top:4}
  ]
}
export const coreRing=({x,z,a,w,d,landing}:Core)=>{
  const run=d+landing+.075
  return boxRing(...local(x,z,a,0,-run/2),w*2+.049,run,a)
}
export const envCourt=boxRing(10.849,-2.277,11.909,10.804,0)
export const envAtrium=boxRing(.526,-25.005,19.266,6.117,0)
const west=boxRing(-4.517,-25.005,9.169,6.117,0)
const east=boxRing(6.128,-25.005,8.048,6.117,0)
const ev2Cut:Ring=[[-29.173,4.306],[-25.624,4.306],[-25.624,5.88],[-24.086,5.88],[-24.086,7.275],[-29.173,7.275]]
export function envCuts(key:Environment,n:number){
  const holes:Ring[]=[]
  for(const c of cores[key])if(n>c.low&&n<=c.top)holes.push(coreRing(c))
  if(key==='EV1'&&n===3)holes.push(envCourt)
  if(key==='EV2'&&n===2)holes.push(ev2Cut)
  if(key==='EV3'){
    if(n===2)holes.push(west,east)
    if(n===3||n===4)holes.push(envAtrium)
  }
  return holes
}
export function withinCore(key:Environment,x:number,z:number){
  if(key==='EV2')return inRing(x,z,ev2Cut)
  for(const c of cores[key]){
    const [u,v]=local(0,0,-c.a,x-c.x,z-c.z)
    if(Math.abs(u)<c.w+.098&&v<.16&&v> -c.d-c.landing-.128)return true
  }
  return false
}
function folded(r:Room,key:Environment,c:Core){
  const {x,z,a,w,d,landing,mirror,low,top}=c,stops=envSection[key]
  const m=r.m,h=r.h
  for(let lower=low;lower<top;lower++)returnStair(r,x,z,a,w,d,landing,stops[lower]-stops[lower-1],lower,false,mirror)
  const run=d+landing+.108
  const p=(u:number,v:number)=>local(x,z,a,u,v)
  for(const s of [-1,1]){
    const u=(w+.076)*s,[x0,z0]=p(u,-run/2)
    m.box(x0,h/2,z0,.089,h+.18,run,key==='EV1'?0xddcbb1:0xe3e0d6,STONE,a)
    r.wall(p(u,-run),p(u,0),.061,h)
  }
  const [u,v]=p(0,-run)
  m.box(u,h/2,v,w*2+.239,h+.245,.131,0xebe6da,PAINT,a)
  r.wall(p(-w,-run),p(w,-run),.077,h)
  const [i,j]=p(0,-run+.095)
  r.label(String(r.level),i,1.664,j,.457,.576,a,0x384249,ivory)
  if(key==='EV1'&&z<0){
    m.frame(x,0,z,a,()=>{
      for(const s of [-1,1])m.box(s*(w+.074),1.1,-d*.5,.114,.09,d,0xaf7845,WOOD)
    })
  }
}
// The west stair in EV2 starts perpendicular to two shorter returning
// flights. Keeping the half and quarter landings separate prevents the
// main floor from pulling feet through the raised corner.
function bent(r:Room){
  const rise=envSection.EV2[1],n=r.level,y=n===1?0:-rise
  const options={width:1.227,lower:1,landing:0,steps:4,edge:0x9c4235,pair:true,draw:n===1}
  const low=rise*.337,mid=rise*.759
  flight(r,{...options,from:[-24.815,3.707],to:[-24.815,5.809],level:1,y,rise:low})
  flight(r,{...options,from:[-25.466,6.517],to:[-27.931,6.517],level:1,y:y+low,rise:mid-low,steps:5})
  flight(r,{...options,from:[-27.931,5.109],to:[-25.633,5.109],level:2,y:y+mid,rise:rise-mid,steps:3})
  const platform=(x:number,z:number,w:number,d:number,h:number,level:number)=>{
    r.stairs.push({bottom:r.world(x,z-d/2),top:r.world(x,z+d/2),width:w,y:r.y+y+h,rise:0,landing:0,lower:1,level})
    if(n===1)r.m.box(x,h-.099,z,w,.198,d,0xada9a5,STONE)
  }
  platform(-24.786,6.502,1.383,1.422,low,1)
  platform(-28.553,5.818,1.292,2.831,mid,1)
  if(n===2){
    // A short upper landing crosses the first run with 2.5 m of headroom.
    // Keep it as a separate surface so the feet cannot snap down below.
    r.stairs.push({bottom:r.world(-25.646,5.109),top:r.world(-24.038,5.109),
      lower:1,level:2,rise:0,y:r.y,width:1.558,landing:0})
    guard(r,-24.839,0,5.886,1.47)
    guard(r,-26.258,0,5.886,1.39)
  }
}
function atriumStairs(r:Room){
  const n=r.level,m=r.m,stops=envSection.EV3
  for(const [lower,from,to,landing,steps] of [[1,-6.729,.036,1.883,11],[2,2.105,10.161,1.918,13]]){
    if(n!==lower&&n!==lower+1)continue
    const rise=stops[lower]-stops[lower-1]
    flight(r,{from:[from,-27.05],to:[to,-27.05],width:1.475,rise,lower,steps,landing,
      y:n===lower?0:-rise,glazed:true,edge:0x505057,draw:n===lower})
  }
  returnStair(r,10.168,-24.528,half,1.574,3.104,1.461,stops[3]-stops[2],3,false,1)
  if(n===1)return
  // North catwalk, opposite gallery and end returns. Gaps line up with
  // the ends of the ascending and descending runs on each level.
  const bal=(x:number,z:number,end:number,Z:number)=>{
    const w=Math.hypot(x-end,z-Z)
    if(w<.05)return
    const a=Math.atan2(z-Z,end-x)
    guard(r,(x+end)/2,0,(z+Z)/2,w,a)
    m.box((x+end)/2,-.124,(z+Z)/2,w+.043,.25,.094,0x424348,STEEL,a)
  }
  if(n===2){
    for(const [x,u] of [[-9.1,.035],[2.114,10.156]]){
      bal(x,-28.059,u,-28.059)
      bal(x,-21.95,u,-21.95)
    }
    for(const x of [.038,2.112])bal(x,-26.231,x,-21.953)
    bal(10.155,-28.05,10.155,-21.956)
  }else{
    bal(-9.101,-28.059,10.157,-28.059)
    bal(-9.101,-21.957,10.157,-21.957)
    if(n===4)bal(10.159,-28.058,10.159,-26.126)
    bal(10.153,-22.935,10.153,-21.957)
  }
  bal(-9.1,-28.05,-9.1,-21.95)
}
export function environmentStairs(r:Room,key:Environment){
  for(const c of cores[key])folded(r,key,c)
  if(key==='EV1')r.elevator(-4.303,2.473,0,false,[1,2,3],'Environment 1',.355,.435,{x:.702})
  if(key==='EV2')bent(r)
  if(key==='EV3'){
    // Bring the doors past the upper gallery cladding and its left return.
    // Keep the call and arrival point in the same place on the walkway.
    const reveal=r.level===2?.3:0
    r.elevator(-.719,-30.786+reveal,0,true,[1,2,3,4],'Environment 3',r.level===1?.498:.694-reveal)
    atriumStairs(r)
  }
}
