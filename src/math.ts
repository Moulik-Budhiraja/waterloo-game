import {bay,notices,offices,pane,suite,teaching,type Side,type Suite} from './academic-space.ts'
import {board,lecture} from './classroom.ts'
import {book,cup,half,ink,ivory,pi,silver,teal} from './furniture.ts'
import {local} from './geo.ts'
import {community} from './math-community.ts'
import {mathFloors} from './math-floors.ts'
import {BOARD,CARPET,LIGHT,PAINT,PLASTER,STEEL,TERMINAL,TILE,WOOD} from './mesh.ts'
import {board as framed} from './shoproom.ts'
import type {Room} from './room.ts'
const walls=0xe3ded4,pink=0xaf255e,dark=0x383839
const angles={east:half,west:-half,south:0,north:pi}

function computing(r:Room,b:Suite,id:number,side:Side,at=0,count=0){
  const name=id===3004?'MC 3004 · Trading Lab':id===3011?'MC 3011 · Collaboration':id===3022?'Math Tutoring Centre':id===3018?'MC 3018 · Real-Time Lab':'MC '+id
  suite(r,b,name,side,at,'half',walls,id===3003?2.21:1.659)
  if(!count){teaching(r,b,side,true,id!==3011&&id!==3022&&id!==3015);return}
  const a=angles[side],h=side==='east'||side==='west',W=h?b.d:b.w,D=h?b.w:b.d
  const q=(x:number,z:number)=>local(b.x,b.z,a,x,z)
  r.carpet(b.x,b.z,b.w-.267,b.d-.267,0x575a5b)
  const trading=id===3004
  if(trading){
    const u=q(0,-D/2+.289)
    framed(r,'Trading Floor',u[0],1.804,u[1],4.379,1.647,a)
    for(const sign of [-1,1]){
      const p=q(sign*3.832,-D/2+.264)
      framed(r,'Trading Floor',p[0],1.821,p[1],2.315,1.547,a)
    }
  }else board(r,...q(0,-D/2+.286),a,Math.min(W-.9,6.741))
  // Size the desk rails to leave a cross aisle between computer
  // rows. A fixed 1.36 m desk left no gap at all in MC 3008 and 3010.
  const perRow=Math.floor((W-1.73)/.997),rows=Math.ceil(count/perRow)
  const pitch=Math.min(1.087,(W-1.701)/perRow)
  for(let j=0;j<rows;j++){
    const v=(j+.5)*(D-(id===3010?1.532:1.163))/rows-D/2+.382
    const n=Math.round(count*(j+1)/rows)-Math.round(count*j/rows)
    r.row(()=>{
      for(let i=0;i<n;i++){
        const u=(i+.5-n/2)*pitch
        const at=q(u,v),e=r.items.add('workstation',at[0],0,at[1],a).elements
        for(let k=0;k<3;k++)e[k]*=(pitch-.019)/1.33
        const seat=q(u,v+.624)
        if((i+3*j)%8===3)r.patron('study',...seat,a+pi)
        else r.seat(...seat,a+pi)
        r.block(...q(u,v+.186),pitch-.014,1.165,a,1.256,false)
        if(trading&&j===0&&i<6)for(const sign of [-1,1]){
          r.prop('display',...q(u+sign*pitch*.335,v-.107),a-sign*.351,.772,.678)
        }
      }
    })
  }
}
function classroom(r:Room,b:Suite,id:number,side:Side,at=0,formal=false){
  suite(r,b,'MC '+id,side,at,'solid',walls,1.739)
  const h=side==='east'||side==='west'
  lecture(r,b.x,b.z,angles[side],(h?b.d:b.w)-.477,(h?b.w:b.d)-.682,'MC '+id,formal)
}
function tutoring(r:Room){
  const b=bay(-4.257,-17.382,4.557,-5.634)
  suite(r,b,'Math Tutoring Centre','east',-4.172,'half',walls)
  r.label('MC 3022',4.573,1.537,-8.789,.724,.257,half,ink,ivory)
  r.carpet(b.x,b.z,b.w-.28,b.d-.28,0x6e6965)
  for(const z of [-14.528,-8.984]){
    board(r,-4.037,z,half,5.123,true)
    r.pod(.566,z,half)
    r.pod(2.986,z,half)
    book(r.m,1.11,.763,z+.309,.337,pink)
    r.patron('study',-.269,z+.546,half)
    r.patron('study',1.389,z-.543,-half)
  }
  board(r,.17,-17.125,0,7.736,true)
  board(r,.17,-5.899,pi,7.736,true)
  for(const [x,z,a] of [[-3.372,-13.262,-half],[-2.315,-13.594,-half-.186],[-2.465,-12.333,-half+.376]])r.patron('staff',x,z,a)
  r.bench('workstation',3.691,-11.596,-half)
  r.prop('bin',-3.621,-16.731)
}
function artifacts(r:Room){
  const {m}=r
  for(const x of [-10.391,-2.539,5.306]){
    m.frame(x,0,-33.059,0,()=>{
      m.box(0,.391,0,5.717,.773,.697,0x474745,STEEL)
      m.box(0,1.51,-.342,5.677,1.509,.113,0x354142)
      m.box(0,2.267,0,5.737,.081,.741,silver,STEEL)
      m.box(0,2.215,0,5.609,.052,.081,0xfff8df,LIGHT)
      for(let i=-2;i<=2;i++){
        const u=i*1.101
        m.box(u,.849,.071,.716,.133,.427,0xb9b3a5)
        if(x< -6){
          m.box(u,1.152,0,.508,.522,.43,0xcdc9bd)
          m.box(u,1.176,.226,.43,.387,.07,0x252c2b)
          m.face(u,1.176,.261,.371,.311,0x537969,TERMINAL,0,[0,0,1,1])
          m.box(u,.939,.275,.439,.036,.128,0xc2bba6)
        }else{
          const col=x>0?0x363e3d:0xd6c7ad
          m.box(u,1.134,0,.373,.446,.181,col)
          m.box(u,1.221,.095,.297,.132,.013,0x232b23)
          for(let v=-1;v<=1;v++)for(let w=0;w<3;w++)
            m.box(u+v*.084,.963+w*.071,.113,.056,.043,.033,w===0&&v===1?0xbb4c21:0xa1a198)
        }
        m.face(u,.804,.227,.372,.043,0x322b27)
        m.box(u,1.785,-.262,.726,.339,.025,0xece7d9)
        for(let j=0;j<5;j++)m.face(u,1.872-j*.042,-.246,.623-.109*(j===4?1:0),.011,ink)
      }
      for(const dir of [-1,1])m.box(2.826*dir,1.531,.32,.062,1.456,.047,silver)
      r.label(x< -6?'Personal Computing':x>0?'Calculating Machines':'The Slide Rule',0,.585,.355,2.991,.311,0,0x474745,ivory)
    })
    r.glass.face(x,1.553,-32.706,5.638,1.308,0x8c9999)
    r.block(x,-33.059,5.741,.717,0,2.323)
  }
  r.zone('Computer Museum',-2.32,-31.438,22.31,3.886)
}
function third(r:Room){
  community(r)
  notices(r,-3.967,19.159,0,5.08,['MathSoc','Pi Day','mathNEWS','WiCS','CSC','Data Science','CS Club','Events'])
  notices(r,-20.451,19.247,0,2.975,['MFCF','Trading Lab','Bloomberg','Rotman'])
  notices(r,-21.343,-29.159,pi,3.291,['Graphics','Math','Seminars','Co-op','Research'])
  computing(r,bay(-24.021,7.976,-16.779,19.186),3004,'east',-3.997,26)
  computing(r,bay(-24.021,-5.118,-16.779,7.887),3006,'east',4.764)
  computing(r,bay(-24.021,-17.218,-16.779,-5.151),3008,'east',-4.534,32)
  computing(r,bay(-24.021,-22.994,-16.779,-17.25),3010,'east',-1.602,15)
  computing(r,bay(-24.021,-29.092,-16.779,-22.994),3011,'east',1.647)
  computing(r,bay(-13.225,7.144,4.568,19.087),3003,'east',4.111)
  computing(r,bay(-13.225,-4.831,-4.279,7.123),3005,'west',3.87)
  computing(r,bay(-4.265,-4.831,4.568,7.123),3027,'east',4.263)
  computing(r,bay(-13.225,-17.389,-4.279,-5.624),3007,'west',-4.65)
  computing(r,bay(-4.274,-29.21,4.557,-17.391),3018,'east',4.239)
  tutoring(r)
  computing(r,bay(8.327,-29.325,13.534,-23.241),3017,'west',-1.785)
  computing(r,bay(8.327,-23.228,16.946,-17.416),3061,'east')
  computing(r,bay(8.327,-17.414,16.946,-5.257),3026,'west',-4.15)
  offices(r,19.055,-17.226,23.691,-half,8,3052,0xd6c6ac,2)
  offices(r,14.02,-26.265,5.876,half,2,3067,0xddd2c3,-1)
  r.divider(21.512,-29.114,4.844)
  r.divider(21.512,-5.364,4.844)
  classroom(r,bay(-13.146,-43.127,12.833,-33.576),3015,'south',-5.993)
  classroom(r,bay(-21.796,-43.127,-13.168,-33.576),3012,'south',0)
  suite(r,bay(12.988,-43.127,20.835,-33.576),'MC 3016','south')
  r.pod(16.568,-40.073)
  r.pod(16.568,-36.919)
  board(r,16.773,-42.946,0,5.099)
  artifacts(r)
  for(const [x,z,a] of [[-14.912,19.308,0],[6.618,-15.743,0],[16.173,4.111,0]]){
    r.label('3001     •     3002    ↑',x,2.846,z,1.851,.286,pi,dark,ivory)
    r.m.box(x,2.838,z-.121,1.869,.304,.213,dark)
    for(const j of [-1,1])r.m.post(x+.814*j,2.937,z-.102,r.h-2.937,.012,silver)
  }
}

function desk(r:Room,x:number,z:number,start:number,end:number,id:string,what:string){
  const {m}=r
  const w=end-start
  m.box(x,.519,z,w,1.038,.717,0x9d7657,WOOD)
  m.box(x,1.078,z,w+.091,.092,.793,0x494547)
  r.block(x,z,w,.813,0,1.107)
  r.prop('display',x+.623,z,pi,1.124)
  r.prop('chair-grey',x+.467,z+.874,pi)
  r.patron('staff',x-.354,z+.822,pi)
  m.box(x,1.955,z+1.561,w+.162,.441,.034,dark)
  r.label(what,x,1.955,z+1.541,w+.121,.4,pi,dark,ivory)
  r.zone(id,x,z-.69,w+1.013,2.257)
}

export function mathInterior(r:Room){
  mathFloors(r)
  if(r.level===3)third(r)
  if(r.level===4)desk(r,-1.813,-35.17,-3.174,-.452,'MC 4019','Math Undergraduate Office')
  if(r.level===5)desk(r,-6.521,33.107,-8.005,-5.037,'MC 5209','Math Graduate Office')
}
