import {boxRing,local,inRing} from './geo.ts'
import {PLASTER,CARPET,LIGHT,STEEL,TILE,PANEL,WOOD,SLATS,STONE} from './mesh.ts'
import {flight,guard} from './stairs.ts'
import {projection,theatre} from './theatre.ts'
import type {Room} from './room.ts'
import {storey,partition,locked,deskLine} from './west-college.ts'
import {notice,writingBoard,panelLights,softSeat} from './west-furnish.ts'
import {sj2,sjSurvey,sjAcademic} from './west-jerome-plan.ts'
import {projector} from './west-grebel-rooms.ts'
import {half,pi,iron,cream} from './west-shell.ts'
import {light} from './park-club-kit.ts'

const rise=sjSurvey[sj2].rise[1],shell=0xece9e2,limestone=0xc9bfb0
const maple=0xcfa87a,grey=0x595f67,chartreuse=0xbeca43
const glassStair=[13.159,20.214],top=-67.693,foot=-60.777,width=2.174
const well=boxRing(16.702,-50.622,8.844,14.376,0)
const auditorium=boxRing(-1.465,-51.555,14.653,16.984,0)
const wells=[...glassStair.map(x=>boxRing(x,(foot+top)/2,width+.117,foot-top+.058,0)),well,auditorium]
const height=8.082

function atriumStairs(r:Room){
  const {m}=r,up=r.level===2
  for(const x of glassStair){
    flight(r,{from:[x,foot],to:[x,top],width,lower:1,y:up?-rise:0,rise,
      landing:1.151,steps:12,draw:!up,glazed:true,edge:0x9eaaac})
    if(up)guard(r,x,0,foot,width)
    else{
      r.wall([x-width/2,top],[x+width/2,top])
      m.box(x,1.977,top,width,3.953,.21,cream,PANEL)
    }
  }
  if(up){
    for(const s of [-1,1]){
      guard(r,16.702,0,-50.622+s*7.188,8.86)
      guard(r,16.702+s*4.422,0,-50.622,14.376,half)
      m.box(16.702,-.284,-50.622+s*7.188,8.86,.572,.13,shell,PANEL)
    }
    return
  }
  m.slab(well,9.361,shell,PANEL,[],true)
  for(const s of [-1,1]){
    const x=16.702+s*4.422
    m.box(x,8.693,-50.622,.14,1.344,14.376,shell,PLASTER)
    m.box(x-.079*s,4.548,-50.622,.121,1.16,14.376,maple,SLATS)
    m.box(x-.145*s,5.161,-50.622,.108,.043,14.376,0xfff3df,LIGHT)
    for(let i=0;i<5;i++){
      const z=-43.184-i*3.74
      m.box(x,4.676,z,.284,9.354,.284,grey,STEEL)
      r.block(x,z,.284,.284,0,8.871)
    }
    m.box(16.702,8.681,-50.622+s*7.188,8.86,1.375,.164,shell,PANEL)
  }
  for(const x of [14.831,18.629])for(const z of [-45.803,-50.648,-55.406]){
    m.post(x,7.104,z,2.271,.011,grey,6)
    m.post(x,5.485,z,1.732,.122,0xfffaeb,9,.122,LIGHT)
  }
  r.zone('SJ2 Atrium',16.682,-51.722,11,16)
}

// The two public floors share the stepped room and its side aisles.
// Ten movable seats at floor level leave the full width of all four
// aisle mouths open. The remaining 275 rise toward the west entrance.
function vanstone(r:Room){
  const {m}=r,up=r.level===2,z=-51.555
  theatre(r,{from:[2.175,z],to:[-8.791,z],rise,lower:1,rows:11,banks:[4,17,4],
    pitch:.501,aisle:1.024,seatScale:.898,steps:2,skirt:0x515862,chair:'chair-vanstone'})
  if(up){
    partition(r,[-8.787,-43.063],[5.862,-43.063],shell)
    partition(r,[5.862,-43.063],[5.862,-60.047],maple,SLATS)
    partition(r,[-10.476,-60.047],[5.862,-60.047],shell)
    r.zone('Vanstone Lecture Theatre',-9.542,z,1.757,17)
    return
  }
  r.zone('Vanstone Lecture Theatre',4.097,z,3.82,18)
  m.slab(auditorium,height,cream,PANEL,[],true)
  m.box(-6.527,7.232,z,.062,1.748,17.021,cream,PANEL)
  m.horizontal(3.998,.007,z,3.745,16.914,0x787979,CARPET)
  for(const k of [-1,1]){
    for(let j=0;j<5;j++){
      const t=z+k*(.892+j*.534)
      r.prop('chair-vanstone',2.899,t,half,0,.932)
      r.block(2.899,t,.434,.485,0,.963,false)
      r.seat(2.899,t,half)
    }
    const d=z+5.224*k
    writingBoard(r,5.711,d,1.453,-half)
    for(let i=0;i<5;i++)light(m,-5.443+2.446*i,7.953,z+4.286*k,1.585,.176)
  }
  m.box(5.821,3.918,z,.152,7.83,12.134,0xe8e5dc,PLASTER)
  r.block(5.822,z,.251,12.121,0,height)
  projection(r,5.629,z,-half,8.895,3.509,4.821,'SJ2 1004',[3.955,z-5.114])
  m.frame(4.623,0,z-5.128,-half,()=>{
    m.box(0,.533,0,1.473,1.066,.626,0x333436,STEEL)
    m.box(0,1.083,0,1.566,.087,.829,iron)
    m.box(0,1.214,-.051,.672,.262,.161,grey)
    m.face(0,1.214,.039,.621,.213,0x87b3c2,LIGHT)
  })
  r.block(4.623,z-5.128,.842,1.627,0,1.231)
  r.label('Vanstone Lecture Theatre',9.838,2.59,-44.591,2.827,.347,half,iron,cream)
}

function hallClass(r:Room,label:string,left:number,right:number,start:number,end:number,groups:number[],rows:number,missing=0){
  const {m}=r,w=right-left,d=end-start,x=(left+right)/2,z=(start+end)/2
  const north=left>20,angle=north?0:pi
  const p=(u:number,v:number)=>local(x,north?start:end,angle,u,v)
  const gap=1.048,count=groups.reduce((v,k)=>v+k,0)
  const pitch=Math.min(.703,(w-2.071-gap*(groups.length-1))/count)
  const spread=(count*pitch+(groups.length-1)*gap)*.5
  m.horizontal(x,.008,z,w-.166,d-.157,0x99978e,CARPET)
  const first=1.955,last=d-1.361
  for(let i=0;i<rows;i++){
    const v=first+(last-first)*i/(rows-1)
    let dx=-spread
    for(const [j,n] of groups.entries()){
      const seats=n-(j===0&&i===rows-1?missing:0)
      const centre=dx+pitch*n/2
      const swing=!north&&j!==1?(j===0?.081:-.081):0
      const a=angle+swing
      r.row(()=>deskLine(r,...p(centre,v),a,seats,pitch,north?0xe5e1d9:0xdeb682,grey))
      dx+=n*pitch+gap
    }
  }
  const screen=Math.min(w*.438,4.621)
  projector(r,p(0,.214),angle,screen,p(w*.247,1.017))
  for(const k of [-1,1])writingBoard(r,...p(w*.37*k,.182),w*.218,angle)
  r.zone(label,x,z,w,d)
  panelLights(r,x,z,north?3:4,4,w/(north?3:4),d/4)
  for(let j=0;j<2;j++){
    const [u,v]=p((j-.5)*(w-.376),d*.512)
    m.box(u,2.295,v,.162,.438,.232,iron,STEEL)
  }
}

function rooms(r:Room){
  const up=r.level===2
  const {m}=r
  const north=up?'SJ2 2002':'SJ2 1002'
  partition(r,[-6.662,-60.047],[7.626,-60.047],shell)
  r.divider(9.437,-66.266,12.438,half,shell,4.575,false,r.h,north)
  hallClass(r,north,-6.662,9.437,-72.485,-60.047,up?[4,10,4]:[5,11,5],up?5:6,up?0:1)
  r.elevator(8.195,-52.617,half,false,[1,2],'Academic Centre')
  const outer=9.701
  for(const [a,b,label] of [[-57.684,-54.178,'WASHROOMS'],[-51.013,-46.55,up?'AV':'WASHROOMS']] as const){
    const z=(a+b)*.5
    partition(r,[5.862,a],[outer,a],shell)
    partition(r,[5.862,b],[outer,b],shell)
    partition(r,[outer,a],[outer,b],shell)
    locked(r,9.794,z,half,label,chartreuse)
  }
  if(up){
    partition(r,[9.437,-60.047],[7.626,-60.047],shell)
    partition(r,[9.701,-57.684],[9.701,-60.047],shell)
    r.divider(9.701,-44.044,5.012,half,shell,.02,false,r.h,'SJ2 1004')
  }else{
    partition(r,[9.437,-60.047],[7.626,-60.047],shell)
    partition(r,[5.862,-57.684],[5.862,-46.55],shell)
    r.divider(9.701,-58.865,2.36,half,shell,0,false,r.h,'1004')
    r.divider(9.701,-44.044,5.012,half,shell,0,false,r.h,'1004')
  }
  // The east teaching rooms sit above the glazed student commons.
  if(up){
    for(const [a,b,name,places,n,unused] of [
      [-70.009,-61.024,'SJ2 2001',[5,5],4,0],
      [-61.024,-49.854,'SJ2 2003',[6,6],5,4],
      [-49.854,-39.613,'SJ2 2007',[4,5],5,0]
    ] as const){
      const span=b-a
      if(a!==-70.009)partition(r,[22.462,a],[33.056,a],maple,SLATS)
      r.divider(22.462,(a+b)/2,span,-half,maple,1.429-span/2,false,r.h,name)
      hallClass(r,name,22.462,33.056,a,b,[...places],n,unused)
    }
  }else{
    for(let i=0;i<3;i++){
      const z=-62.174+i*7.137
      for(const s of [-1,1])for(let j=-1;j<=1;j++)softSeat(r,27.483+j*1.349,z+s*1.26,s>0?pi:0,0x516875)
      for(const k of [-1,1]){
        const x=27.483+.817*k
        m.post(x,0,z,.397,.469,0xddd6c9,16,.469,STONE)
        m.post(x,.394,z,.037,.498,0xf1e9d7,16,.498)
        r.block(x,z,.812,.812,0,.412,false)
      }
    }
    notice(r,9.811,-48.535,2.135,half,'Upcoming events')
    for(const x of [23.069,30.838])for(let j=0;j<5;j++){
      const z=-43.216-5.771*j
      m.post(x,0,z,4.158,.166,0xa7a69b,10,.166,STONE)
      r.block(x,z,.306,.306,0,3.946)
    }
    panelLights(r,27.671,-54.486,2,7,6.201,4.15)
    r.zone('Student commons',27.451,-57.691,10.675,30.353)
  }
}

export function academicCentre(r:Room){
  const up=r.level===2
  storey(r,sjAcademic,up?3.915:rise-.165,limestone,TILE,up?wells:[],up?[well]:wells)
  r.headroom=(x,z)=>!up&&wells.some(p=>inRing(x,z,p))?height:r.h
  // The rear access aisle of Vanstone is under a lower section of
  // roof than either classroom. Keep a clear ceiling over its landing.
  if(up){
    r.m.box(-8.546,2.381,-50.825,3.955,.094,18.613,shell,PANEL)
    r.m.box(-6.638,3.096,-50.825,.11,1.568,18.624,shell,PLASTER)
    r.headroom=(x,z)=>x< -6.604&&z>=-60.133&&z< -41.538?2.334:r.h
  }
  atriumStairs(r)
  vanstone(r)
  rooms(r)
}
