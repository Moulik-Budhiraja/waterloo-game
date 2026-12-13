import {qHeights,qOuter} from './quantum-plan.ts'
import {inRing,segments,type Pt,type Ring,type Rect} from './geo.ts'
import {flight,guard,returnStair} from './stairs.ts'
import {half,pi,ink,silver} from './furniture.ts'
import {LIGHT,STEEL,STONE,TILE,PLASTER,PANEL,BOARD} from './mesh.ts'
import type {Room} from './room.ts'

const rectangle=([x,z,u,v]:Rect):Ring=>[[x,z],[u,z],[u,v],[x,v]]
const gallery:Rect=[-2.261,-27.571,5.253,-17.223]
const lightwell:Rect=[13.372,-11.871,27.362,-7.628]
const sky:Rect=[-16.708,-11.714,5.118,-5.985]
const hall:Rect=[-48.428,-30.634,-36.049,-15.234]
const turn:Rect=[-2.261,-23.692,.831,-17.223]
const entry:Rect=[10.153,-9.678,21.808,-8.123]
const upper:Rect=[12.804,-12.014,24.172,-10.186]
const auditorium:Rect=[-44.597,-15.032,-36.185,-13.574]
const iqc:Rect=[-2.168,-27.586,5.224,-17.388]
// Store slab openings separately from ceiling cuts. The garden above the
// lecture hall is outdoors, while its neighbour is a glazed meeting room.
const cuts=(n:number)=>(
  n===1?[hall,entry,turn,auditorium]:
  n===2?[gallery,sky,upper]:
  n===3||n===4?[gallery,lightwell]:
  n===5?[iqc,lightwell]:[]
).map(rectangle)
const rise=(n:number)=>qHeights[n+1]-qHeights[n]
const truss=0x87939d
function rim(r:Room,q:Ring){
  const {m}=r
  for(const [a,b,len,yaw] of segments(q,true)){
    const x=(a[0]+b[0])*.5,z=(a[1]+b[1])*.5
    m.box(x,-.157,z,len+.046,.318,.107,0x9da0a1,STEEL,yaw)
    m.box(x,-.253,z,len+.046,.019,.122,0xd1d6d7,STEEL,yaw)
  }
}
export function quantumFloors(r:Room) {
  const {m,level:n}=r
  r.h=rise(n)-.274
  r.holes=cuts(n)
  const ceiling=cuts(n+1)
  if(n===2)ceiling.push(rectangle([-48.728,-31.084,-31.499,-13.578]),rectangle([.984,-11.868,5.08,-5.97]))
  if(n===5)ceiling.push(rectangle([-6.68,-28.961,7.55,-16.7]),rectangle([7,-10.582,21.201,-6.408]))
  r.headroom=(x,z)=>ceiling.some(p=>inRing(x,z,p))?25.62-qHeights[n]:r.h
  m.slab(r.outer,0,0xdad4c9,TILE,r.holes)
  m.slab(r.outer,r.h,0xebeae5,PANEL,ceiling,true)
  if(n<5)for(const p of ceiling)rimAtCeiling(r,p)
  for(const p of r.holes)rim(r,p)
  if(n<=4){
    const rect:Rect=n===0?[-12.66,-27.581,12.236,-14.92]:n===1?[-4.515,-28.404,7.759,-12.491]:[-4.319,-29.87,7.876,-15.508]
    m.slab(rectangle(rect),.011,0xb58762,BOARD,n<=3?cuts(n).filter(p=>p[0][0]>-3&&p[0][0]<0):[rectangle(gallery)])
  }
}
function rimAtCeiling(r:Room,q:Ring) {
  for(const [p,v,l,a] of segments(q,true))r.m.box((p[0]+v[0])/2,r.h+.112,(p[1]+v[1])/2,l+.028,.233,.066,0xa2a6a5,STEEL,a)
}
export function quantumSteps(r:Room){
  const {level:n}=r
  const straight=(lower:number,a:Pt,b:Pt,w:number,landing:number,wood=false)=>{
    if(n!==lower&&n!==lower+1)return
    const dh=rise(lower)
    flight(r,{from:a,to:b,width:w,rise:dh,lower,y:n===lower?0:-dh,draw:n===lower,steps:Math.round(dh/.347),landing,edge:wood?0xb5794c:0x435e83,timber:wood,glazed:!wood})
  }
  straight(0,[entry[2],-8.901],[entry[0],-8.901],1.546,1.203)
  straight(1,[upper[0],-11.094],[upper[2],-11.094],1.819,1.269)
  // The west lecture theatre opens to the concourse and is overlooked
  // from a small gallery beside the ground-floor foyer.
  straight(0,[-44.597,-14.307],[-36.185,-14.307],1.387,1.093,true)
  for(const floor of [0,1])returnStair(r,-.715,-17.223,0,1.543,4.895,1.574,rise(floor),floor,true)
  straight(2,[4.435,-17.223],[4.435,-27.571],1.608,1.426,true)
  returnStair(r,-.481,-27.571,pi,1.596,4.674,1.58,rise(3),3,true)
  const across=(x:number,u:number,z:number)=>{if(u-x>.051)guard(r,(x+u)/2,0,z,u-x)}
  const along=(z:number,v:number,x:number)=>{if(v-z>.051)guard(r,x,0,(z+v)/2,v-z,half)}
  const skirt=([x,z,u,v]:Rect)=>{
    across(x,u,z);across(x,u,v);along(z,v,x);along(z,v,u)
  }
  if(n===1){
    along(entry[1],entry[3],entry[2])
    along(auditorium[1],auditorium[3],auditorium[0])
    across(turn[0],turn[2],turn[1])
  }
  if(n===2){
    skirt(sky)
    along(upper[1],upper[3],upper[0])
    across(gallery[0],gallery[2],gallery[1]);along(gallery[1],gallery[3],gallery[0])
    across(.831,3.617,gallery[3])
    along(-27.561,-23.656,.817)
  }
  if(n===3){
    across(-2.261,-2.062,gallery[1]);across(1.109,3.63,gallery[1])
    across(gallery[0],3.656,gallery[3]);along(gallery[1],gallery[3],gallery[0])
    along(-21.342,-17.22,gallery[2])
  }
  if(n===4){
    across(gallery[0],-2.068,gallery[1]);across(1.114,gallery[2],gallery[1])
    across(gallery[0],gallery[2],gallery[3]);along(gallery[1],gallery[3],gallery[0]);along(gallery[1],gallery[3],gallery[2])
  }
  if(n===5)skirt(iqc)
  if(n>=3){
    for(const [p,v,l,a] of segments(rectangle(lightwell),true)){
      const x=(p[0]+v[0])/2,z=(p[1]+v[1])/2,h=r.h
      r.wall(p,v)
      r.glass.face(x,h/2,z,l,h,0x7dbcc4,0,a)
      const count=Math.ceil(l/1.466)
      r.m.frame(x,0,z,a,()=>{
        for(let i=0;i<=count;i++)r.m.box(l*(i/count-.5),h/2,0,.047,h,.063,truss,STEEL)
        for(const y of [.072,1.164,h-.068])r.m.box(0,y,0,l,.058,.125,silver,STEEL)
      })
    }
  }
}
