import {action as boardAction} from './things/localized-text-system/controls.ts'
import {random} from './geo.ts'
import {silverGuide} from './field-guides.ts'
import {Batch,LIGHT,PLASTER,STEEL,UPHOLSTERY,WOOD,tint,type V} from './mesh.ts'
import type {Room} from './room.ts'
import {stageKeyboard} from './west-music.ts'

// Furniture and finishes follow the public photos of the arts collective's
// configuration. Art and the pocket walk are original, with local subjects.
const wood=0xcd9864,trim=0x926547,wall=0xf0ebdf,iron=0x24232a,green=0xbbd938,metal=0x7d8990
const pi=Math.PI,half=pi*.5
const palettes=[
  [0x61778c,0x293d63,0xf0ce92,0x9ebdc8,0x4c586e],
  [0xe99886,0x80384b,0xffecce,0x657793,0x383249],
  [0x406763,0x1e3848,0xffd166,0xc4d6ab,0x366757],
  [0x25507b,0x1b2446,0xb5d9ec,0xce8b9d,0x697bb0]
]
function print(m:Batch,x:number,y:number,z:number,a:number,w:number,h:number,id:number){
  const [sky,deep,lit,light,mid]=palettes[id%4],rnd=random(1724+id)
  m.frame(x,y,z,a,()=>{
    m.box(0,0,0,w+.051,h+.053,.047,id%3===0?iron:wall)
    m.face(0,0,.026,w,h,sky)
    const disc=(d:number,u:number,v:number,col:number)=>{
      const p=(t:number):V=>[u+d*Math.cos(t),v+d*Math.sin(t),.028]
      for(let i=0;i<18;i++)m.tri([u,v,.028],p(pi*i/9),p(pi*(i+1)/9),col)
    }
    disc(Math.min(w,h)*.137,(rnd()-.5)*.528*w,.274*h,lit)
    const base=-h*.183
    m.face(0,-h*.341,.03,w,h*.318,deep)
    const buildings=9
    for(let j=0;j<buildings;j++){
      const u=w*((j+.5)/buildings-.5),height=(rnd()*.331+.093)*h
      m.face(u,base+height*.5,.034,w/buildings+.001,height,j%2?mid:deep)
      if(j%2)m.face(u,base+height*.68,.036,w*.048,height*.052,light)
      const horizontal=w*(.041+.066*rnd())
      m.face(u,base-(.322*rnd())*h,.038,horizontal,.0096,j%3?light:lit)
    }
  })
}

export function galleryChair(m:Batch,x:number,z:number,a:number,lawn=false){
  m.frame(x,0,z,a,()=>{
    const colour=lawn?green:iron
    if(lawn){
      for(let j=-3;j<=3;j++){
        const u=j*.073,h=1.011-.011*j*j
        m.tube([u,.334,-.17],[u,h,-.334],.038,.038,colour,4,UPHOLSTERY)
        m.box(0,.421,.065+j*.062,.508,.037,.056,colour)
      }
    }else{
      m.box(0,.437,.026,.461,.049,.423,iron,UPHOLSTERY)
      m.box(0,.781,-.198,.473,.239,.042,iron,UPHOLSTERY)
    }
    for(const side of [-1,1]){
      const u=side*(lawn?.246:.218),rad=lawn?.036:.014
      const bar=(a:number,b:number,c:number,d:number)=>m.tube([u,a,b],[u,c,d],rad,rad,colour,7,STEEL)
      bar(.013,-.204,.462,.172)
      bar(.013,.238,.449,-.109)
      bar(.382,-.124,lawn?.86:.891,lawn?-.294:-.223)
      if(lawn){
        bar(.032,.219,.628,.186)
        m.box(u,.628,-.036,.142,.059,.573,colour)
      }
    }
    if(!lawn)m.tube([-.228,.147,-.071],[.228,.147,-.071],.016,.016,iron,7,STEEL)
  })
}
function chair(r:Room,x:number,z:number,a:number,lawn=false){
  galleryChair(r.m,x,z,a,lawn)
  r.block(x,z,lawn?.544:.433,.419,a,.916,false)
  r.seat(x,z,a)
}

function ceiling(m:Batch){
  const width=18.693,height=3.17
  m.box(0,height+.033,-2.331,width,.084,1.773,wall,PLASTER)
  m.box(0,height+.033,2.331,width,.084,1.773,wall,PLASTER)
  m.box(5.684,height+.03,0,7.321,.084,2.971,wall,PLASTER)
  m.box(-8.157,height+.03,0,2.378,.084,2.971,wall,PLASTER)
  m.box(-2.469,3.916,0,9.034,.088,2.943,wood,WOOD)
  for(const s of [-1,1]){
    m.box(-2.473,3.508,s*1.452,9.029,.762,.127,wood,WOOD)
    m.box(-2.473,3.242,s*1.361,8.819,.057,.083,0xffdf99,LIGHT)
    m.box(-2.473,3.104,s*1.452,9.03,.164,.192,wall)
    m.box(-2.471+4.494*s,3.509,0,.116,.766,2.913,wood,WOOD)
    m.box(-2.471+4.494*s,3.107,0,.144,.172,2.996,wall)
    m.box(-.243,3.094,s*2.654,16.876,.041,.057,metal)
    for(let j=-4;j<=4;j++){
      const u=j*1.862,v=s*2.654
      m.tube([u,3.079,v],[u,2.918,v+s*.105],.061,.084,metal,9,STEEL)
      m.tube([u,2.918,v+s*.105],[u,2.895,v+s*.122],.071,.071,0xffefc9,9,LIGHT)
    }
  }
  for(let i=0;i<72;i++)m.box(-6.931+i*.124,3.871,0,.009,.017,2.824,trim)
}

function acoustic(m:Batch,x:number,z:number){
  m.frame(x,0,z,0,()=>{
    const body=(u:number,v:number,colour=wood)=>{
      const point=(t:number,k:number):V=>[u+(.149-.028*Math.sin(t)-.061*Math.exp(-8*Math.sin(t)**2))*Math.cos(t),v+.226*Math.sin(t),k]
      for(let j=0;j<28;j++){
        const a=j*pi/14,b=a+pi/14
        m.tri([u,v,.044],point(a,.044),point(b,.044),colour,WOOD)
        m.quad(point(b,.044),point(a,.044),point(a,-.043),point(b,-.043),trim,WOOD)
      }
    }
    body(0,.253,0xe4a457)
    m.tube([0,.316,.044],[0,.316,.051],.054,.054,iron,15)
    m.box(0,.587,.018,.051,.523,.059,0x52372c,WOOD)
    m.box(0,.907,.018,.074,.142,.056,wood,WOOD)
    m.box(0,.148,.06,.151,.039,.019,trim)
    for(let j=0;j<6;j++){
      const u=(j-2.5)*.008
      m.tube([u,.147,.074],[u,.886,.064],.001,.001,metal,4,STEEL)
      m.box((j%2?1:-1)*.046,.861+Math.floor(j*.5)*.035,.021,.031,.014,.014,metal)
    }
  })
}

function stage(r:Room){
  const m=r.m
  stageKeyboard(r,-6.126,1.451,-half)
  m.frame(-7.926,0,1.162,-half,()=>{
    for(let i=0;i<29;i++){
      const u=(i-14)*.061
      m.box(u,1.076,.032*Math.cos(i*.761),.063,2.116,.063,tint(0xadadb2,.797+.105*(i*3%4)),UPHOLSTERY)
    }
    for(let i=0;i<11;i++){
      m.post((i-5)*.137,1.672+(i-5)**2*.015,-.076,.094,.067,i%2?0x4e558b:wall,7,.03)
    }
    acoustic(m,1.217,.017)
    m.post(-1.019,.014,-.792,1.247,.015,iron,7,.013,STEEL)
    m.box(-1.019,1.307,-.792,.518,.272,.029,iron)
    for(let i=0;i<6;i++)for(let j=0;j<3;j++)m.face(-1.201+i*.071,1.227+j*.078,-.812,.017,.028,metal,0,pi)
    m.post(-1.019,.02,-.792,.047,.171,iron,9)
  })
  r.block(-7.927,1.273,.217,2.772,0,2.107)
  r.block(-7.126,.142,.379,.319,0,1.424)
  for(const x of [-4.694,-3.347])for(let j=0;j<4;j++){
    const z=.094+j*.797
    chair(r,x-.179*Math.cos(j*1.94),z,-half+.181*(1.5-j))
  }
  chair(r,-5.672,-2.715,.076)
  chair(r,-4.994,-2.716,-.121)
  for(const x of [-1.914,-1.094])chair(r,x,2.461,pi+.124,true)
}

function guideDesk(r:Room){
  const m=r.m
  m.box(2.715,.106,-.676,3.072,.228,.679,iron)
  m.box(2.715,.539,-.676,3.216,.816,.732,wood,WOOD)
  m.box(2.715,.998,-.676,3.343,.104,.859,brownstone)
  m.box(2.715,.671,-.301,3.181,.036,.081,trim,WOOD)
  for(let i=0;i<9;i++)m.box(1.181+i*.379,.413,-.287,.047,.55,.044,trim,WOOD)
  r.gfx.poster.sign(m,'Waterloo',2.718,.684,-.222,1.447,.319,0,0x1b584c,wall)
  r.gfx.poster.sign(m,'Visitor information',2.924,2.091,-3.072,2.461,.383,0,0x1b584c,wall)
  for(let i=0;i<5;i++){
    const x=1.407+i*.163
    m.box(x,1.078,-.563,.157,.049,.241,wall)
    m.box(x,1.106,-.563,.158,.006,.233,palettes[i%4][0])
    m.box(x,1.111,-.611,.123,.004,.049,0xf5ede0)
  }
  m.box(3.642,1.16,-.729,.072,.206,.063,iron)
  m.box(3.642,1.395,-.704,.693,.392,.081,iron)
  m.box(3.642,1.077,-.738,.323,.051,.223,metal)
  m.face(3.642,1.405,-.751,.624,.342,0x466e85,0,pi)
  r.block(2.715,-.676,3.343,.824,0,1.094)
  r.block(3.642,-.704,.642,.112,0,1.608)
  const [x,z]=r.world(1.832,-.192)
  r.activity.points.add({x,y:r.y,z,radius:1.471,...boardAction('city.prompt.take-a-park-guide'),book:silverGuide},x,z,1.471)
}

const brownstone=0x8d6a55
function serviceRooms(r:Room){
  const m=r.m
  m.box(6.142,1.599,0,.146,3.195,6.286,wall,PLASTER)
  m.box(6.142,.514,0,.19,1.026,6.286,wood,WOOD)
  m.box(6.142,1.042,0,.224,.056,6.286,trim,WOOD)
  r.wall([6.142,-3.136],[6.142,3.136],.093,3.188)
  for(const side of [-1,1]){
    m.frame(6.036,0,1.687*side,-half,()=>{
      m.box(0,1.057,0,1.139,2.118,.091,trim)
      m.box(0,1.049,.046,1.07,2.088,.074,wood,WOOD)
      m.box(.412,.901,.091,.083,.263,.042,iron)
      m.box(.38,.971,.145,.134,.045,.042,iron)
      r.gfx.poster.sign(m,'Washroom',0,1.472,.09,.717,.171,0,0x434541,wall)
    })
  }
  m.box(7.73,1.52,0,3.16,3.04,.127,wall,PLASTER)
}

export function visitorInterior(r:Room){
  const {m}=r
  r.h=3.133
  r.zone('Gallery',-4.621,1.251,8.794,3.731)
  r.zone('Visitor information',2.733,.241,5.85,5.86)
  const rnd=random(121947)
  for(let i=0;i<42;i++){
    const x=-9.344+(i+.5)*18.688/42
    m.box(x,-.037,0,18.688/42-.004,.081,6.421,tint(0xc48957,.861+.223*rnd()),WOOD)
  }
  ceiling(m)
  for(const [i,u] of [-8.517,-6.478,-5.239,-4.092,-.548,.37,2.35,3.221,4.737,5.573].entries()){
    const w=(i===2||i===8)?.953:.687
    print(m,u,1.773,3.027,pi,w,1.099,i)
    if(i%3===1)print(m,u,2.686,3.031,pi,w,.512,7+i)
  }
  for(const [i,u] of [-8.645,-6.393,-5.172,-4.045,-.537,.301].entries()){
    print(m,u,1.795,-3.034,0,.636,.948,i+11)
  }
  serviceRooms(r)
  guideDesk(r)
  stage(r)
}
