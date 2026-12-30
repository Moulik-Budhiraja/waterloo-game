import {layoutLabel,layoutCode,mounted} from './things/campus-building-registry/presentation.ts'
import {Room,storeys} from './room.ts'
import {core,desk,hanging,studyCluster} from './library.ts'
import {board,lecture,studyBooth} from './classroom.ts'
import {kiosk,foodColor} from './venues.ts'
import {livingWall,museum} from './exhibits.ts'
import {elevator,findSpace,routes} from './routes.ts'
import {footprint} from './layout.ts'
import {BOARD,BRICK,CARPET,GLASS,LIGHT,PAINT,PLASTER,SLATS,STEEL,STONE,TILE,WOOD} from './mesh.ts'
import {amber,book,cup,half,ink,ivory,mahogany,oak,pi,red,silver,teal} from './furniture.ts'
import {boxRing,clamp,local,random,winding,type Pt} from './geo.ts'

const lectures=['RCH','AL','HH','E2','DWE','PAS','STC','PHY','B1','B2','C2','ESC','CPH','EV1','EV2','M3','QNC','ML','STJ','E3']
const clinics=['HS','OPT','BMH','HLTH']
const sciences=['E5','E6','PSE','EIT','PHY','ESC','B1','B2','C2','QNC','STC','E2','E3','DWE','EV3','CPH']
const color=(s:string)=>s==='PSE'||s==='E5'||s==='E2'?0x583169:s==='M3'?0xbd386f:s==='HH'||s==='AL'||s==='ML'?0xc16926:s.startsWith('EV')?0x34815b:clinics.includes(s)?0x08777c:sciences.includes(s)?0x1d5681:0x232d31
function lounge(r:Room,x:number,z:number,a:number,pal:string) {
  const p=(u:number,v:number)=>local(x,z,a,u,v)
  r.carpet(x,z,4.818,3.982,0x837871,a)
  for(const side of [-1,1]){
    r.bench('sofa-'+pal,...p(-.336,side*1.192),a+(side>0?pi:0))
    r.bench('seat-'+pal,...p(1.106*side,0),a-side*half)
  }
  r.prop('coffee',x,z,a)
  r.block(x,z,1.291,.654,a,.46,false)
  book(r.m,x,.43,z,a+.339,teal)
  r.plant(...p(1.721,1.298))
  r.reserve(x,z,4.594,4.387,a)
}
function lab(r:Room,x:number,z:number,a:number,n:number) {
  const {m}=r
  r.carpet(x,z,7.661,5.434,0x929796,a,TILE)
  m.frame(x,0,z,a,()=>{
    m.box(0,.448,-1.681,5.861,.899,.841,0x8a9390,STEEL)
    m.box(0,.934,-1.681,6.076,.081,.916,0x252e32)
    m.box(0,.375,.341,5.722,.75,1.116,0xabafaa,PLASTER)
    m.box(0,.774,.341,5.961,.079,1.248,0x3d4040)
    for(let i=0;i<5;i++){
      const u=-2.233+i*1.124
      m.box(u,.366,.916,1.066,.648,.076,0x627a84)
      m.box(u,.547,.963,.39,.036,.039,silver)
      m.box(u,1.229,-1.734,.578,.482,.51,ivory)
      m.box(u,1.241,-1.472,.472,.393,.029,ink)
      if(i%2===0){
        m.box(u,1.252,-1.451,.362,.311,.015,0x2f5c67,LIGHT)
        m.post(u,1.296,.328,.343,.017,ink)
        m.box(u,1.074,.216,.109,.528,.114,0x444c4c)
      }else{
        m.box(u,.961,.163,.481,.317,.423,0x485860)
        m.box(u,1.151,.137,.416,.066,.369,ivory)
      }
    }
  })
  for(let i=0;i<5;i++)r.prop('stool',...local(x,z,a,-2.293+i*1.142,1.353),a)
  r.block(...local(x,z,a,0,.607),5.941,1.814,a,1.12,false)
  r.block(...local(x,z,a,0,-1.69),5.972,.938,a,1.444)
  hanging(r,'Teaching lab',x,z,a,3.911,Math.min(2.767,r.h-.38),0x1e4855)
  r.reserve(x,z,7.73,5.913,a)
}
function storefronts(r:Room) {
  const b=r.l.b,food=r.plan.data.foods.filter(f=>footprint(b,...f.p))
  const pts:Pt[]=[]
  if(r.ground)for(const f of food){
    const u=r.toRoom(f.p)
    const c=findSpace(r,u,5.717,3.224,0,13.85)
    if(!c)continue
    const {x,z,a}=c,name=f.name.split(' - ')[0]
    kiosk(r,name,x,z,a,5.69,2.774,foodColor(name),false,true)
    r.zone(name,...local(x,z,a,0,1.946),10.053,8.723,a)
    const near=local(x,z,a,0,3.186)
    pts.push(near)
    for(const dir of [-1,1]){
      const [u,v]=local(x,z,a,dir*2.341,5.275)
      if(!r.fits(u,v,2.833,2.427,a,.502))continue
      studyCluster(r,u,v)
      r.reserve(u,v,2.488,2.41)
    }
  }
  return pts
}
function reception(r:Room){
  const b=r.l.b
  if(!r.ground||!b.name||Math.abs(winding(r.outer))<135)return
  const names:Record<string,string>={AL:'Arts Lecture Hall',TC:'Career Centre',NH:'The Centre',SCH:'W Store',HS:'Health Services',OPT:'Reception',RCH:'Coutts Lecture Hall',M3:'Mathematics 3',E5:'Student Design Centre',PSE:mounted('PSE').short,QNC:'Quantum-Nano Centre',HH:'Arts',EV3:'Environment',STC:'Science',CIF:'Warriors',PAC:'Athletics'}
  const name=names[b.ref||'']||layoutLabel(b.ref)?.short||b.name
  const d=r.l.doors[0],a=d.yaw-r.yaw
  const p=r.toRoom(local(d.x,d.z,d.yaw,-3.242,-8.157))
  const pos=findSpace(r,p,5.312,3.159,a,8.94)
  if(pos){
    const {x,z,a}=pos
    desk(r,x,z,4.309,a,name,0x9d7549,1)
    r.reserve(x,z,5.419,3.991,a)
    r.plant(...local(x,z,a,2.48,.576))
  }
}
function academicRoom(r:Room){
  const b=r.l.b,s=b.ref||''
  const [l,t,q,u]=r.bounds,w=q-l,d=u-t,area=Math.abs(winding(r.outer))
  const pal=s.startsWith('EV')?'green':sciences.includes(s)?'blue':'yellow'
  const service=clinics.includes(s)
  const isMall=b.id===225058918
  const market=isMall||s==='SCH'
  if(r.ground&&s==='EIT')museum(r)
  const food=storefronts(r)
  routes(r,food)
  reception(r)
  if(s==='EV3'||s==='EV2'||s==='EV1'||s==='QNC'){
    const d=r.l.doors[0]
    const pos=findSpace(r,r.toRoom(local(d.x,d.z,d.yaw,0,-10.813)),6.12,1.577,0,15.51)
    if(pos)livingWall(r,pos.x,pos.z,pos.a,6.113,Math.min(r.h-.117,4.19))
  }
  if((lectures.includes(s)||s==='PSE'||s==='E5')&&area>750){
    const count=area>3600&&lectures.includes(s)?2:1
    for(let k=0;k<count;k++){
      const start:Pt=[l+w*(k?.73:.242),t+d*(r.level%2?.266:.713)]
      const hall=findSpace(r,start,12.982,14.635,0,21.05)
      if(!hall)continue
      const {x,z,a}=hall
      const label=s+'   '+(k?'Seminar room':'Lecture theatre')
      for(const j of [-1,1])r.divider(...local(x,z,a,j*6.396,0),14.479,a+half,0xaba598,4.73,true)
      r.divider(...local(x,z,a,0,7.187),12.794,a,0xc3bab0,0,false,r.h,label)
      r.divider(...local(x,z,a,0,-7.187),12.794,a,0xc3bab0)
      lecture(r,x,z,a,11.648,13.824,label,s!=='M3')
      r.reserve(x,z,13.744,15.382,a)
    }
  }
  const n=Math.max(1,Math.floor(w/8.96)),rows=Math.max(1,Math.floor(d/8.411))
  let number=0
  // Modules face the nearest circulation axis and leave cross aisles at
  // irregular wings. The layout stays seeded when the player returns.
  for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
    const x=l+(i+.5)*w/n,z=t+(j+.5)*d/rows
    if(!r.fits(x,z,6.678,5.976,0,.238))continue
    const choice=r.rnd(),a=j<rows/2?0:pi
    const name=service?'Consultation':sciences.includes(s)?'Project Room':'Study Room'
    const ref=r.level*1000+117+number++
    if(market){
      for(let k=0;k<3;k++)r.shelf(x+(k-1)*2.116,z,4,half,'market')
      r.reserve(x,z,6.528,6.261)
      if(number%3===1)hanging(r,s==='SCH'?'Waterloo   /   W Store':'Westmount Place',x,z,a,3.412,Math.min(r.h-.33,2.731),ink,amber)
    }else if(choice<.25||choice<.47&&service){
      studyBooth(r,x,z,6.156,5.391,a,name,choice<.117)
    }else if(choice<.514&&sciences.includes(s)&&r.fits(x,z,7.64,5.913)){
      lab(r,x,z,a,ref)
    }else if(choice<.645){
      r.divider(...local(x,z,a,0,-2.617),6.131,a,0xc2c0b4)
      board(r,...local(x,z,a,0,-2.473),a,4.487,s==='M3')
      for(let k=0;k<3;k++)r.bench('workstation',...local(x,z,a,(k-1)*1.599,-1.036),a)
      r.bench('sofa-'+pal,...local(x,z,a,0,1.835),a+pi)
      r.reserve(x,z,6.48,5.826)
    }else if(choice<.811){
      lounge(r,x,z,a,pal)
    }else{
      for(const s of [-1,1])r.pod(x+s*1.825,z,half)
      r.reserve(x,z,6.68,3.499)
    }
  }
  let seating=0
  const step=Math.max(3.99,Math.min(6.39,Math.max(w,d)/17))
  for(let z=t+step*.7;z<u-1;z+=step)for(let x=l+step*.7;x<q-1;x+=step){
    const option=r.rnd()
    if(option<.084&&r.fits(x,z,1.4,1.478,0,.27)){
      r.plant(x,z,true,1.38)
      r.reserve(x,z,1.483,1.527)
    }else if(option<.147&&r.fits(x,z,2.8,1.248,0,.5)){
      r.bench('drinks',x-.613,z);r.bench('vend',x+.614,z)
      r.reserve(x,z,2.809,1.695)
    }else if(option<.291&&r.fits(x,z,1.167,1.151))r.column(x,z,0xb1ae9f,.415)
    else if(option<.819&&r.fits(x,z,2.531,2.25,0,.673)){
      if(service||option<.47)r.bench('sofa-'+pal,x,z,z>(t+u)*.5?pi:0)
      else if(sciences.includes(s))r.pod(x,z)
      else studyCluster(r,x,z)
      r.reserve(x,z,2.538,2.291)
      if(++seating%7===1&&r.inside(x,z+1.55,.601))r.patron('browse',x,z+1.55,0)
    }
  }
  const d0=r.l.doors[0]
  if(r.ground&&(s||b.name)&&!r.l.b.shop){
    for(const door of r.l.doors){
      const p=r.toRoom(local(door.x,door.z,door.yaw,0,-3.771))
      if(r.inside(...p,.81))hanging(r,layoutLabel(b.ref)?.short||b.name||s,...p,door.yaw-r.yaw,Math.min(5.461,door.w+2.12),Math.min(3.016,r.h-.372),color(s))
    }
  }
  if(r.lift){
    const [x,z]=r.toRoom([r.lift.x,r.lift.z])
    r.label((layoutCode(s)||'UW')+'   '+(r.ground?'MAIN':'LEVEL '+r.level),...labelPos(x,z,r.lift.angle-r.yaw),1.277,.267,r.lift.angle-r.yaw,color(s),ivory)
  }
}
function labelPos(x:number,z:number,a:number):[number,number,number]{
  const p=local(x,z,a,0,-1.292)
  return [p[0],2.551,p[1]]
}
export function academic(r:Room){
  const s=r.l.b.ref
  elevator(r)
  academicRoom(r)
}
