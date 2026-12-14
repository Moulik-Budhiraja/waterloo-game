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
    const v=(j+.5)*(D-1.163)/rows-D/2+.382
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
  computing(r,bay(-24.884,7.976,-16.779,19.186),3004,'east',-3.997,26)
  computing(r,bay(-24.884,-5.118,-16.779,7.887),3006,'east',4.764)
  computing(r,bay(-24.884,-17.218,-16.779,-5.151),3008,'east',-4.534,32)
  computing(r,bay(-24.884,-22.994,-16.779,-17.25),3010,'east',-1.789,15)
  computing(r,bay(-24.884,-29.092,-16.779,-22.994),3011,'east',1.647)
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
  r.divider(21.738,-29.114,5.394)
  r.divider(21.738,-5.364,5.394)
  classroom(r,bay(-13.146,-43.686,12.833,-33.576),3015,'south',-5.993)
  classroom(r,bay(-21.796,-43.686,-13.168,-33.576),3012,'south',0)
  suite(r,bay(12.988,-43.786,21.877,-33.576),'MC 3016','south')
  r.pod(16.568,-40.073)
  r.pod(16.568,-36.919)
  board(r,16.773,-43.507,0,5.099)
  artifacts(r)
  for(const [x,z,a] of [[-14.912,19.308,0],[6.618,-15.743,0],[16.173,4.111,0]]){
    r.label('3001     •     3002    ↑',x,2.846,z,1.851,.286,pi,dark,ivory)
    r.m.box(x,2.838,z-.121,1.869,.304,.213,dark)
    for(const j of [-1,1])r.m.post(x+.814*j,2.937,z-.102,r.h-2.937,.012,silver)
  }
}

function second(r:Room) {
  // Large paired halls south of the central flight. The door positions,
  // cross corridors and small rooms around them follow the second-floor plan.
  for(const [left,right,no] of [[-14.334,.025,2066],[4.593,19.345,2065]]){
    const mid=(left+right)*.5,w=right-left
    pane(r,mid,27.049,w,pi,[-w*.39,w*.39],'MC '+no,'solid',1.666)
    pane(r,left,35.424,16.697,-half,[],'','solid')
    pane(r,right,35.424,16.697,half,[],'','solid')
    pane(r,mid,43.727,w,0,[-w*.362,w*.362],'MC '+no,'solid',1.646)
    lecture(r,mid,35.391,pi,w-.464,15.993,'MC '+no,true,9.164)
  }
  for(const [i,x] of [-12.612,-5.065,2.456,10.059].entries()){
    const b=bay(x,7.568,x+7.462,21.002)
    computing(r,b,2063-i,'south',0)
  }
  classroom(r,bay(-12.521,-5.234,2.45,7.546),2017,'north',3.553)
  classroom(r,bay(2.465,-5.234,18.126,7.546),2054,'north',-5.426)
  classroom(r,bay(-15.424,-17.344,-.687,-8.167),2018,'south',-1.31)
  const v=bay(.328,-17.344,14.264,-8.167)
  teaching(r,suite(r,v,'MC 2018B','east',1.526), 'east',true,true)
  computing(r,bay(-18.936,-26.47,-2.315,-17.444),2036,'north',-.935)
  computing(r,bay(.091,-26.47,8.951,-17.444),2037,'north',.538)
  computing(r,bay(8.964,-26.47,17.96,-17.444),2044,'north',-1.306)
  for(const [i,x] of [-18.81,-6.433,5.951].entries())classroom(r,bay(x,-43.067,x+12.308,-30.162),[2034,2035,2038][i],'south',i%2?-4.045:4.233)
  for(const [x,a,n] of [[-21.341,half,2031],[20.134,-half,2041]]){
    const d=x<0?-2.384:2.233
    offices(r,x,-4.313,45.279,a,12,n,0xd4c0a8,2)
    for(const z of [-26.957,18.331])r.divider(x+d*.714,z,Math.abs(d*1.5))
  }
  for(const [i,z] of [-5.053,2.466,13.167].entries()){
    const b=bay(-18.015,z,-12.679,z+[7.411,10.629,7.996][i])
    const id=[2015,2009,2005][i]
    teaching(r,suite(r,b,'MC '+id,'west',0,'solid'),'west',true,i===0)
  }
  for(const z of [29.625,32.732,35.883,39.057]){
    r.bench('sofa-black',-15.253,z,-half)
    r.bench('sofa-black',20.141,z,half)
    if(z<32||z>38){
      r.prop('coffee',-16.212,z,half)
      r.block(-16.212,z,1.236,.648,half,.468)
    }
  }
  for(const [i,x] of [-22.361,-21.213,22.044,23.212].entries())r.bench(i%2===0?'vend':'drinks',x,42.283,pi)
  r.zone('Mathematics & Computer · Floor 2',-20.772,34.891,8.685,14.934)
}
function ground(r:Room){
  // Mechanical and service areas remain behind closed doors.
  const m=r.m
  for(const side of [-1,1]){
    const x=side*19.436
    offices(r,x,-16.185,20.275,-side*half,5,side===1?1051:1011)
    offices(r,x,6.652,20.912,-side*half,6,side===1?1061:1021)
    for(const z of [-26.297,-6.04,-3.796,17.111])r.divider(x+side*2.701,z,5.45)
    for(const [i,z] of [31.486,37.457].entries()){
      const b=bay(side*15.341-6.489,z-2.972,side*15.341+6.489,z+2.917)
      const name='MC '+((side===1?1068:1006)+i)
      suite(r,b,name,side===1?'west':'east',0,'half')
      r.pod(b.x-3.821,b.z)
      r.pod(b.x,b.z)
      r.pod(b.x+3.821,b.z)
      board(r,b.x+side*6.219,b.z,-side*half,4.412)
    }
    for(let j=0;j<3;j++){
      const u=side*8.437,z=-18.187+j*13.719
      const b=bay(u-6.954,z-6.732,u+6.954,z+6.746)
      const title='MC '+((side===1?1046:1031)+j)
      suite(r,b,title,side===1?'east':'west',.41,j===0?'solid':'half')
      if(j!==0)teaching(r,b,side===1?'east':'west',true,true)
      else{
        // Racks viewed from the corridor.
        for(let k=-2;k<=2;k++)for(let f=-1;f<=1;f++){
          const v=z+k*2.235,q=u+f*4.017
          m.box(q,1.084,v,3.148,2.168,.964,0x30363b)
          for(let j=0;j<5;j++){
            m.box(q+(j-2)*.593,1.131,v+.492,.539,1.886,.039,0x454c4c,13)
            m.box(q+(j-2)*.593,1.523,v+.528,.037,.243,.026,0x83e683,LIGHT)
          }
          r.block(q,v,3.174,1.013,0,2.217)
        }
      }
    }
    for(let j=0;j<4;j++)r.column(side*7.13,22.211+j*6.003,0xb3aea4,.671)
  }
  for(let j=-1;j<=1;j++){
    const b=bay(j*12.603-6.27,-43.364,j*12.603+6.27,-30.064)
    teaching(r,suite(r,b,'MC '+(1038+j),'south',.571,'solid'),'south',true,j===0)
  }
  notices(r,-10.694,16.174,0,3.533,['Mathematics','Computing','Co-op','Talks','Events'])
  notices(r,-15.1,28.44,pi,4.338,['CS Club','MathSoc','Orientation','Students','WUSA','Campus'])
  r.carpet(2.893,42.314,4.946,5.211,0x353435)
  r.bench('drinks',-1.327,44.414,pi)
  r.bench('vend',-2.485,44.414,pi)
  for(const [x,z,a] of [[-.234,30.772,half],[4.979,30.772,-half],[-.228,37.236,half],[5.041,37.236,-half]])r.bench('sofa-grey',x,z,a)
  r.label('MATHEMATICS & COMPUTER',-8.761,1.862,31.338,4.214,.587,half,ink,ivory)
  r.label('MC',-8.761,2.418,31.348,1.067,.386,half,pink,ivory)
  for(const x of [-5.821,7.877])r.plant(x,41.169,true,1.177)
}


export function mathInterior(r:Room){
  mathFloors(r)
  if(r.level===1)ground(r)
  if(r.level===2)second(r)
  if(r.level===3)third(r)
  if(r.level>3)upper(r)
}

function upper(r:Room){
  const {m,level:n}=r,top=n>4,sign=n*1000
  // Repeated offices look onto long corridors on both sides of the two
  // light wells. Keep the wings entirely inside the upper concrete shell.
  const office=(x:number,z:number,w:number,a:number,k:number,no:number,inc=2)=>{
    offices(r,x,z,w,a,k,sign+no,n===5?0xd5ccbe:0xe2ded4,inc,n===6)
  }
  if(top){
    office(-25.526,-4.776,44.322,half,14,108)
    office(25.576,-4.076,44.481,-half,14,306)
    for(const x of [-27.971,27.916])for(const z of x<0?[-26.922,17.31]:[-26.302,18.144])r.divider(x,z,4.746)
    for(const [x,z,start] of [[-11.165,-22.61,430],[11.106,-22.61,461]]){
      const v=x<0?-half:half
      office(x,z,11.522,v,4,start)
      for(const u of [z-5.747,z+5.748])r.divider((x+(x<0?-7.226:4.15))*.5,u,x<0?3.966:6.957)
    }
    office(-11.639,6.807,20.956,-half,7,410)
    office(12.147,6.862,21.136,half,7,454)
    office(-.12,19.252,23.487,0,8,442)
    for(const [x,d] of [[-11.102,1.069],[9.769,4.997]])for(const z of [-3.604,17.305])r.divider(x,z,d)
    for(const [x,start] of [[-18.276,164],[18.311,370]]){
      const left=x<0
      for(let k=0;k<4;k++){
        const z=-22.947+k*11.752
        const b=bay(x-4.095,z-5.807,x+4.095,z+5.807)
        const a=left?'west':'east'
        const name=n===5&&k===0&&!left?'Pure Mathematics':n===6?'MC '+(sign+start+2*k):''
        suite(r,b,name,a,3.557,'solid')
        if(k%2){
          r.pod(x,z-1.576)
          r.pod(x,z+1.573)
          board(r,x+(left?1:-1)*3.837,z,left?-half:half,4.921)
          for(const s of [-1,1])r.shelf(x,z+s*5.213,3,s>0?pi:0,'lowStack')
        }else teaching(r,b,a,true,n===6)
      }
    }
    office(.617,-4.956,21.327,pi,7,447)
    r.divider(.247,-2.246,20.693)
    for(const x of [-9.998,11.27])r.divider(x,-3.537,2.682,half)
    for(let i=0;i<3;i++){
      const b=bay(-11.589+7.957*i,-15.869,-3.716+7.957*i,-9.50)
      suite(r,b,n===6?'MC '+(sign+424-i*2):'','south',-.17,'solid')
      r.pod(b.x,b.z)
      board(r,b.x,b.z-2.931,0,4.175)
    }
    for(const x of [-22.976,21.433]){
      office(x,30.657,16.487,x<0?half:-half,5,x<0?201:236)
      for(const v of [22.418,38.897])r.divider(x+(x<0?-.937:1.577),v,x<0?1.884:3.056)
    }
    office(-.056,39.343,41.647,pi,14,240)
    office(-1.046,34.263,36.114,0,12,221)
    r.divider(-.918,37.157,36.559)
    for(const x of [-18.914,17.069])r.divider(x,35.725,2.92,half)
    for(const [i,x] of [-17.486,-10.412,-3.331,3.758,10.835].entries()){
      const b=bay(x,22.317,x+7.042,30.883)
      if(i===4&&n===5){
        suite(r,b,'Graduate Office','north',0,'full')
        serviceDesk(r,b)
        continue
      }
      const id=sign+[207,209,211,214,222][i]
      if(n===6&&i===1)classroom(r,b,id,'north',-.47)
      else teaching(r,suite(r,b,n===6?'MC '+id:'','north',1.592,'half'),'north',true)
    }
    if(n===5){
      // Mathematics timeline on the approach to the northern lift lobby.
      const display=['Counting','Geometry','Algebra','Calculus','Computing']
      for(const [i,t] of display.entries()){
        const x=10.713+i*2.151
        m.box(x,1.514,-32.741,2.17,1.719,.12,0xf3e6c6)
        r.label(t,x,1.992,-32.661,1.283,.262,0,0xf3e6c6,0x4c3025)
        m.box(x,1.689,-32.661,2.155,.032,.024,0x963335)
        for(let j=0;j<7;j++)m.box(x,1.516-j*.087,-32.656,1.121+r.rnd()*.51,.026,.008,dark)
      }
      r.zone('Timeline of Mathematics',15.022,-31.174,11.487,3.576)
    }
  }else{
    const muo=bay(-12.682,-28.092,2.058,-16.061)
    suite(r,muo,'MC 4022','west',-2.892,'full')
    serviceDesk(r,muo)
    for(const s of [-1,1]){
      const x=s*19.785
      office(x,-5.979,43.481,s<0?half:-half,13,s<0?0:43)
      for(const z of [-27.697,15.764])r.divider(s*22.257,z,4.943)
      for(let j=0;j<2;j++){
        const b=bay(s*8.223-6.114,-13.943+16.42*j,s*8.223+6.114,.387+16.42*j)
        const a=s>0?'east':'west'
        teaching(r,suite(r,b,'',a,3.347,'half'),a,true,j===0)
      }
    }
    const b=suite(r,bay(2.219,-28.094,14.554,-16.079),'','east',0,'half')
    r.pod(8.977,-22.634)
    for(const s of [-1,1])r.pod(8.977,-22.634+s*3.751)
    for(const x of [-14.079,-4.842,4.4,13.639]){
      teaching(r,suite(r,bay(x-4.571,23.16,x+4.571,34.38),'','north',.287,'half'),'north')
    }
    office(.087,39.642,39.03,pi,12,15)
  }
  office(-.407,-40.98,44.517,0,14,602,-2)
  for(const [i,x] of [-17.602,-8.381,.853,10.079].entries()){
    const b=bay(x,-38.075,x+9.163,-32.82)
    suite(r,b,n===6?'MC '+(sign+524-2*i):'','north',2.493,'solid')
    r.pod(b.x,b.z)
    board(r,b.x,b.z+2.369,pi,4.68)
  }
  for(const [x,z,a] of [[-20.239,-35.556,half],[20.679,-35.588,-half],[-18.375,19.693,0],[15.734,19.553,0]]){
    r.bench('sofa-grey',x,z,a)
    const p=local(x,z,a,0,1.031)
    r.prop('coffee',...p,a)
    r.block(...p,1.237,.649,a,.464)
  }
}
function serviceDesk(r:Room,b:Suite){
  const {m}=r,z=b.z+.439
  m.box(b.x,.503,z,4.164,1.006,.856,0xa3825c,WOOD)
  m.box(b.x,1.044,z,4.234,.08,.899,0x464649)
  r.block(b.x,z,4.179,.904,0,1.121)
  for(const s of [-1,1]){
    r.prop('display',b.x+1.204*s,z,pi,1.089)
    r.prop('chair-grey',b.x+1.142*s,z+.912,pi)
    r.bench('sofa-black',b.x+1.807*s,b.z-b.d/2+.8,0)
  }
  r.patron('staff',b.x-.366,z+.892,pi)
  const name=r.level===4?'Math Undergraduate Office':'Math Graduate Office'
  r.label(name,b.x,1.893,b.z+b.d*.5-.179,5.094,.689,pi,dark,ivory)
  m.box(b.x,1.864,b.z+b.d*.5-.161,5.179,.791,.027,dark)
}
