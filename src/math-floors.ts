import {half,ink,ivory,pi} from './furniture.ts'
import {boxRing,inRing,local,segments,bounds,type Pt,type Ring} from './geo.ts'
import {mcHeights,mcLifts,mcCourt,mcWell,mcSpan,mcMiddle,mcThird} from './math-plan.ts'
import {CMU,LIGHT,PANEL,STEEL,TILE,WOOD} from './mesh.ts'
import {guard,returnStair} from './stairs.ts'
import {partitions,perimeter} from './measured.ts'
import {mathTheatres,mcStageCut,mcServiceCut,underStage,stageSill} from './math-theatres.ts'
import {numberLine} from './math-constants.ts'
import {mathTeaching,classAt} from './math-teaching.ts'
import {workAreas} from './study.ts'
import type {Room} from './room.ts'

const clay=0xb2a18e,umber=0x584337,cream=0xe6e1d7
const court=boxRing(...mcCourt,mcSpan,mcSpan,0)
const well=boxRing(...mcWell,10.063,10.132,0)
type Well={x:number;z:number;angle:number;width:number;run:number;landing:number;mirror:number;min:number;max:number;label:string}
export const mcStairs:Well[]=[
  {x:-24.326,z:-35.926,angle:half,width:2.221,run:2.789,landing:1.861,mirror:1,min:1,max:6,label:'Northwest staircase'},
  {x:24.081,z:-35.926,angle:-half,width:2.221,run:2.789,landing:1.866,mirror:-1,min:1,max:6,label:'Staircase of Interesting Numbers'},
  {x:-25.734,z:22.71,angle:half,width:2.179,run:2.79,landing:1.741,mirror:-1,min:1,max:6,label:'Southwest staircase'},
  {x:24.076,z:24.348,angle:-half,width:2.152,run:2.764,landing:1.748,mirror:1,min:1,max:6,label:'Southeast staircase'},
  {x:1.658,z:-10.435,angle:-half,width:1.168,run:2.584,landing:1.127,mirror:-1,min:1,max:2,label:'North stairs'},
  {x:2.87,z:30.137,angle:pi,width:1.562,run:2.824,landing:1.483,mirror:-1,min:2,max:3,label:'Lecture hall stairs'},
  {x:3.053,z:27.103,angle:half,width:1.562,run:2.829,landing:1.837,mirror:-1,min:3,max:4,label:'C&D stairs'}
]
const steps=mcStairs.map(s=>{
  const {x,z,width,run,landing,angle}=s
  return {...s,hole:boxRing(...local(x,z,angle,0,-(run+landing)*.5),width*2,run+landing+.007,angle)}
})
function circulation(r:Room){
  const n=r.level
  for(const [i,s] of steps.entries()){
    if(n<s.min||n>s.max)continue
    const {x,z,width,run,landing,angle:a,mirror}=s
    for(let j=Math.max(n-1,s.min);j<=Math.min(n,s.max-1);j++){
      const rise=mcHeights[j+1]-mcHeights[j]
      returnStair(r,x,z,a,width,run,landing,rise,j,false,mirror,0,s.min===2,i===1?j<5?11:10:undefined)
    }
    if(i===1)numberLine(r,x,z,run)
    // Floor two continues down the other side into 2085 between the theatres.
    if((n===s.min&&s.min!==2)||n===s.max){
      const side=mirror*(n===s.min?1:-1)
      guard(r,...toY(local(x,z,a,side*width*.5,0),0),width,a,0x88857a,.089)
    }
    r.zone(s.label,...local(x,z,a,0,.473),width*2,1.482,a)
  }
  // North B has a concrete return on the right side of the approach.
  for(const [x,z,a,name] of mcLifts)r.elevator(x,z,a,false,undefined,name,1.252,0,name==='North B'?{x:-1.043}:undefined)
}
function toY(p:Pt,y:number):[number,number,number]{return [p[0],y,p[1]]}
function wells(r:Room){
  for(const hole of r.holes)for(const [a,b,len,angle] of segments(hole,true)){
    const {m,h}=r
    const x=(a[0]+b[0])*.5,z=(a[1]+b[1])*.5
    r.wall(a,b,.082,h)
    m.box(x,.439,z,len,.878,.19,clay,67,angle)
    m.box(x,h-.335,z,len,.969,.18,cream,67,angle)
    m.box(x,.898,z,len,.07,.251,0xc4baa6,WOOD,angle)
    const n=Math.round(len/1.484)
    for(let i=0;i<=n;i++){
      const p=local(x,z,angle,len*(i/n-.5),0)
      m.box(...toY(p,1.708),.077,1.722,.102,umber,STEEL,angle)
    }
    r.glass.face(x,1.716,z,len,1.668,0x9daeb1,0,angle)
  }
}
function walls(r:Room){
  const n=r.level
  const skip=(x:number,z:number)=>{
    if(mcLifts.some(([X,Z])=>Math.abs(x-X)<.52&&Math.abs(z-Z)<1.429))return true
    if(n===3&&x>-23.079&&x<24.181&&z>-32.29&&z<42.29)return true
    if(n===3&&Math.abs(x)<22.943&&z<=-33.09)return true
    if(steps.some(s=>n>=s.min&&n<=s.max&&(inRing(x,z,s.hole)||Math.hypot(x-s.x,z-s.z)<.066)))return true
    if(n>=5&&r.holes.some(p=>inRing(x,z,p)))return true
    return false
  }
  partitions(r,{cladding:.478,skip:(x,z,w,d)=>skip(x,z)||w<.319&&d<.098&&steps.some(s=>
    Math.hypot(x-s.x,z-s.z)<s.width+.079&&n>=s.min&&n<=s.max),trim:0x665c54,wood:0x8a5e40,color:0xeee8da,
    finish:(x,z,w,d)=>Math.min(w,d)>.302?67:CMU,
    paint:(x,z,w,d)=>Math.min(w,d)>.302?0xb9b3a6:0xe8e1d3,
    sill:(x,z)=>stageSill(n,x,z),
    top:(x,z,w,d)=>n===1&&z+d/2>28.82&&x+w/2> -13.53&&x-w/2<19.23?
      Math.max(1.554,underStage(x,z+d/2-.067)??r.h):r.h,
    door:(x,z)=>skip(x,z)?'omit':'open'})
}
export function mathFloors(r:Room){
  const {level:n,m}=r
  if(n===3||n===4){
    r.outer=(n===3?mcThird:mcMiddle).slice()
    r.bounds=bounds(r.outer)
  }
  const up=steps.filter(s=>n>=s.min&&n<s.max).map(s=>s.hole)
  const down=steps.filter(s=>n>s.min&&n<=s.max).map(s=>s.hole)
  r.h=mcHeights[n+1]-mcHeights[n]-.208
  r.holes=n>4?[court,well]:[]
  if(n===6){
    // The long, low return in the roof survey is open above floor five.
    const sky=boxRing(0,30.677,34.814,2.42,0)
    for(const [a,b] of segments(sky,true))r.wall(a,b,.135)
  }
  const ceiling=n===4?up:up.concat(r.holes)
  r.floorVoids=down.concat(r.holes)
  if(n===2)r.floorVoids.push(mcStageCut)
  if(n===1){
    r.floorVoids.push(mcServiceCut)
    ceiling.push(mcStageCut)
  }
  m.slab(r.outer,0,n===2?0xbdb0a0:n>4?0xaaa49b:0xbab4ac,TILE,r.floorVoids)
  m.slab(r.outer,r.h,0xdfddd3,PANEL,ceiling,true)
  if(n===5){
    m.horizontal(mcCourt[0],-.142,mcCourt[1],mcSpan+.02,mcSpan+.02,0x7d7772,4)
    m.horizontal(mcWell[0],-.127,mcWell[1],10.124,10.163,0xb5b7b1,6)
  }
  r.headroom=(x,z)=>(n===1?underStage(x,z):undefined)??(ceiling.some(p=>inRing(x,z,p))?r.h+3.882:r.h)
  perimeter(r)
  if(n===3){
    const passage=(x:number,u:number)=>{
      r.wall([x,25.298],[u,25.298],.092)
      r.m.box((x+u)/2,r.h*.5,25.298,u-x,r.h,.169,clay,67)
    }
    passage(-28.503,-23.668)
    passage(-22.725,-21.895)
    m.box(-23.196,3.047,25.298,.978,1.496,.182,clay,67)
    r.label('QNC',-23.196,2.539,25.196,.914,.293,pi,ink,ivory)
  }
  walls(r)
  wells(r)
  circulation(r)
  mathTeaching(r)
  mathTheatres(r)
  if(n!==3)workAreas(r,(id,x,z)=>id==='4019'||id==='5209'||Math.abs(x)>20.195||!!classAt(n,x,z))
  const dir=n===3?'MATH C&D     /     COMFY LOUNGE':n===2?'LECTURE HALLS':'SOUTH ELEVATORS'
  const way=n===3?'SLC      /     3004 – 3017       /      MATHSOC':n===2?'2054 – 2058       /       2061 – 2063':'CLASSROOMS       /       NORTH ELEVATORS'
  for(const [x,z,text] of [[-18.191,n===3?21.047:22.085,way],[16.248,n===3?22.64:22.012,dir]] as const){
    m.box(x,r.h-.397,z,3.263,.364,.113,ink)
    for(const s of [-1,1]){
      r.label(text,x,r.h-.39,z+s*.061,3.218,.32,s<0?pi:0,ink,ivory)
      m.post(x+s*1.477,r.h-.333,z,.318,.018,0xb4b6b3,5)
    }
  }
  for(let i=-9;i<=9;i++)for(let j=-13;j<=12;j++){
    const x=i*3.095+.05,z=j*3.362+1.144
    if(!r.inside(x,z,.907)||r.headroom(x,z)>r.h+.05||n<3&&x>-14.177&&x<19.868&&z>28.393)continue
    m.box(x,r.h-.038,z,1.265,.07,.607,0xa4a5a2,STEEL)
    m.box(x,r.h-.083,z,1.216,.029,.559,0xfff5dd,LIGHT)
  }
}
