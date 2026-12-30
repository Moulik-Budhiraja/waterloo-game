import {callButtons} from './things/reach-and-press/surfaces.ts'
import {cup,half,ink,ivory,pi,silver} from './furniture.ts'
import {local,type Pt} from './geo.ts'
import {swingDoors} from './room-door.ts'
import {foyerFurnishings} from './health-commons.ts'
import {desks} from './health-furniture.ts'
import {expHeights,foyer,hallHeights,vestibule} from './health-plan.ts'
import {aluminium,frame,gallery,snow} from './health-structure.ts'
import {stripLight} from './measured.ts'
import {CARPET,LIGHT,PAINT,PLASTER,STEEL,STONE,TILE,UPHOLSTERY,WOOD} from './mesh.ts'
import type {Room} from './room.ts'

const pale=0xe7e7e3,dark=0x333b3d,oakWall=0xc5935b
const top=expHeights[3]-.265,link=hallHeights[2]

// The sandblasted strip on the sidelights continues across the corner.
// Leave each vestibule its own level section between the changes in grade.
export function glassWall(r:Room,x:number,z:number,a:number,w:number,y:number,h:number,doors:Pt[]=[]){
  const {m}=r,head=z>50?2.027:2.317
  const glass=(left:number,right:number,base:number,height:number)=>{
    const d=right-left,t=(left+right)/2
    if(d<.035)return
    const [u,v]=local(x,z,a,t,0)
    r.glass.face(u,y+base+height/2,v,d,height,0xbcdada,0,a)
    for(const k of [base+.026,base+height-.026])m.box(t,k,0,d,.053,.119,aluminium,STEEL)
    if(base===0){
      const n=Math.max(1,Math.round(d/1.362))
      for(let i=0;i<=n;i++)m.box(left+d*i/n,height/2,0,.054,height,.113,silver,STEEL)
      m.box(t,Math.min(1.411,height-.089),.016,d,.127,.025,0xb9c5c4,PAINT)
      r.wall(local(x,z,a,left,0),local(x,z,a,right,0),.054,h+y)
    }
  }
  m.frame(x,y,z,a,()=>{
    let last=0
    for(const [b,c] of doors){
      glass(last,b,0,h)
      glass(b,c,head+.067,h-head-.067)
      m.box((b+c)/2,head+.047,0,c-b+.09,.103,.167,silver,STEEL)
      for(const p of [b+.208,c-.208]){
        m.box(p,head-.024,0,.358,.098,.229,aluminium,STEEL)
        m.box(p,head-.055,0,.332,.037,.233,0x737679,STEEL)
      }
      last=c
    }
    glass(last,w,0,h)
  })
  for(const [b,c]of doors)swingDoors(r,...local(x,z,a,(b+c)/2,0),a,c-b,{
    name:z>50?'Hallman vestibule':'Ring Road vestibule',height:head,base:y,
    swing:z>50?1:-1,color:0xc4c4c2
  })
}

function entry(r:Room){
  const m=r.m
  glassWall(r,32.12,2.375,0,7.41,vestibule,3.144,[[1.405,3.316],[3.784,5.678]])
  glassWall(r,32.41,51.15,0,6.482,0,2.539,[[1.273,3.076],[3.373,5.173]])
  m.box(35.647,3.236,51.103,6.764,1.407,.421,snow,PLASTER)
  r.sight.box(...r.world(35.647,51.103),6.764,.421,r.yaw,r.y+2.522,1.451,true,r.l)
  glassWall(r,20.953,53.396,0,11.457,0,3.193)
  glassWall(r,32.41,53.396,half,2.246,0,3.193)
  glassWall(r,38.892,53.396,half,2.246,0,3.193)
  glassWall(r,19.276,7.359,0,11.255,foyer,3.252)
  m.box(24.912,4.176,7.359,11.31,.718,.132,snow,PLASTER)
  m.horizontal(35.741,vestibule+.014,.502,6.855,3.261,0x5e6161,CARPET)
  m.horizontal(35.76,.014,53.059,5.903,2.549,0x72736e,CARPET)
  for(const [x,z,y,a] of [[35.722,2.375,vestibule,0],[35.652,50.891,0,pi],[22.295,57.832,0,pi]]){
    m.frame(x,y,z,a,()=>{
      m.box(0,2.653,.073,.668,.288,.111,whiteTrim)
      r.label('EXIT',0,2.652,.133,.603,.244,0,0x19724e,ivory)
    })
  }
  for(const x of [33.283,38.143]){
    m.box(x,vestibule+1.123,2.467,.124,.131,.078,steelBlue,STEEL)
    m.tube([x,vestibule+1.123,2.49],[x,vestibule+1.123,2.524],.048,.048,silver,9,STEEL)
  }
  for(const z of [1.223,4.578])stripLight(r,35.83,z,3.453,0,4.375)
  for(const x of [22.5,26.611,30.27,35.718])stripLight(r,x,54.352,1.981,0,3.082)
  stripLight(r,35.758,57.218,2.526,0,3.082)
}
const whiteTrim=0xf3f4f2,steelBlue=0x2d597c
function clock(r:Room,x:number,y:number,z:number,a=pi){
  const m=r.m
  m.frame(x,y,z,a,()=>{
    m.tube([0,0,0],[0,0,.062],.194,.194,ink,26,STEEL)
    m.tube([0,0,.061],[0,0,.072],.172,.172,ivory,26,PLASTER)
    for(let i=0;i<12;i++){
      const angle=i*pi/6
      m.face(.142*Math.sin(angle),.142*Math.cos(angle),.077,.012,.018,ink)
    }
    m.tube([0,0,.08],[-.042,.084,.08],.007,.006,ink,5)
    m.tube([0,0,.08],[.115,.064,.08],.006,.004,ink,5)
  })
}

export function expansionLift(r:Room){
  const {m,level:n}=r,grade=n===1?foyer:0
  const x=28.876,z=n===2?32.706:32.537
  const [u,v]=r.world(x,z-1.024)
  const lift={x:u,z:v,angle:pi+r.yaw,name:'Expansion',stops:[1,2,3,4],home:1}
  callButtons(r,lift,x,z,pi,.915,.19,[1.064,1.199],.052,.052,grade)
  r.elevators.push(lift)
  r.lift=lift
  r.block(x,z+1.051,2.728,2.117,0,r.h)
  m.frame(x,grade,z,pi,()=>{
    const height=r.h-grade
    m.box(0,height/2,-1.071,2.729,height,2.121,pale,PLASTER)
    m.box(0,1.398,.057,2.918,2.796,.098,oakWall,WOOD)
    m.box(0,1.227,.126,1.484,2.454,.066,0x827e77,STEEL)
    for(const side of [-1,1]){
      m.box(side*.335,1.191,.173,.659,2.382,.034,0xaaa9a6,STEEL)
      m.box(side*.729,1.226,.174,.042,2.452,.089,0x6f706b,STEEL)
    }
    m.box(0,2.435,.174,1.479,.091,.086,silver,STEEL)
    m.box(0,2.577,.133,.359,.157,.062,aluminium,STEEL)
    r.label(String(n),0,2.579,.168,.168,.095,0x162443,0x86c2f4)
    m.box(.914,1.13,.15,.104,.431,.063,silver,STEEL)
    for(const h of [1.064,1.199])m.tube([.915,h,.18],[.915,h,.19],.026,.026,ink,8,STEEL)
  })
  if(n===1){
    m.box(30.819,foyer+1.397,z-.063,2.797,2.795,.112,oakWall,WOOD)
    m.box(31.221,foyer+1.318,z-.127,1.481,2.636,.021,oakWall,WOOD)
    m.box(31.219,foyer+1.311,z-.163,.064,.611,.052,silver,STEEL)
    clock(r,30.432,foyer+3.128,z-.083)
  }else if(n===2)clock(r,30.432,3.117,z-.093)
}

function pillars(r:Room){
  const m=r.m
  const column=(x:number,z:number,b:number,t:number,w:number)=>{
    m.box(x,(b+t)*.5,z,w,t-b,w,pale,PLASTER)
    m.box(x,b+.068,z,w+.031,.136,w+.031,0xbebbb3,STONE)
    r.barriers.box(...r.world(x,z),w,w,r.yaw,r.y+b-.122,t-b+.234,true,r.l)
  }
  const cols=[9.477,16.178,23.052]
  for(const z of cols)column(32.345,z,foyer,top,.592)
  for(const [x,z,w] of [[32.34,32.813,.414],[32.406,43.688,.468],[39.292,33.116,.289],
      [39.317,38.667,.385],[39.313,43.681,.429],[39.293,53.292,.334],[43.195,47.641,.399]]){
    column(x,z,z<35?foyer:0,top,w)
  }
  for(const z of [...cols,29.877]){
    m.horizontal(32.444,foyer+.013,z,14.203,.565,0xc5b99f,TILE)
    m.horizontal(32.444,foyer+.015,z-.291,14.203,.037,0xaca99d,STONE)
  }
  for(const z of [38.65,43.68,50.158])m.horizontal(37.002,.013,z,6.693,.572,0xccc0ac,TILE)
  const north=15.575,south=32.943,high=expHeights[2]
  // The soffit opposite the glazed stairs has paired dark return slots.
  const fascia=high-3.496
  m.box(32.503,high-fascia*.5,(north+south)*.5,.311,fascia,south-north,pale,PLASTER)
  m.box(34.904,high-fascia*.5,north-.081,4.613,fascia,.402,pale,PLASTER)
  r.label('FACULTY OF HEALTH',34.925,4.079,north+.134,2.826,.427,0,pale,ink,'shop')
  for(const z of [16.963,19.792,22.114,24.541,27.357,30.219]){
    for(const h of [.728,.606])m.box(32.664,high-h,z,.027,.052,1.385,ink)
  }
  m.box(36.033,link-.485,38.646,7.062,.97,.411,pale,PLASTER)
  m.box(36.033,2.712,38.449,7.062,.024,.038,ink,STEEL)
  r.label('FACULTY OF HEALTH',35.942,3.039,38.426,2.819,.376,pi,pale,ink,'shop')
  m.box(30.062,link-.247,43.926,18.443,.535,.271,pale,PLASTER)
  for(let j=0;j<13;j++){
    const z=10.442+j*3.215
    stripLight(r,35.784,z,5.189,0,top-.085,0xfffaf1)
    for(const x of [33.791,35.819,37.844]){
      m.box(x,top-.023,z+1.18,.145,.052,.145,0x848783,STEEL)
      m.box(x,top-.055,z+1.18,.09,.021,.09,0xfff2d8,LIGHT)
    }
  }
  for(const z of [40.144,42.561])stripLight(r,36.122,z,4.641,0,link-.42)
}
function loungeChair(r:Room,x:number,z:number,a:number){
  const m=r.m,brown=0x726861
  m.frame(x,0,z,a,()=>{
    for(const side of [-1,1]){
      const u=.39*side
      m.box(u,.433,0,.116,.496,.817,0x555350,UPHOLSTERY)
      m.box(u,.067,0,.052,.041,.813,silver,STEEL)
      for(const k of [-1,1])m.tube([u,.074,k*.374],[u,.252,k*.312],.019,.019,silver,5,STEEL)
      for(let j=0;j<8;j++)for(let p=0;p<4;p++){
        const c=[0x7ba3b1,0xd6caba,0xaf8a54,whiteTrim][Math.floor(r.rnd()*4)]
        m.face(u+side*.062,.241+p*.12+.021*(j%2),j*.096-.335,.021,.023,c,PLASTER,side*half)
      }
    }
    m.box(0,.321,.035,.704,.206,.743,brown,UPHOLSTERY)
    m.box(0,.704,-.308,.782,.555,.189,brown,UPHOLSTERY)
  })
  r.block(x,z,.881,.826,a,.91,false)
  if(r.rnd()<.36)r.patron('study',x,z,a)
  else r.seat(x,z,a)
}

// Five paired study positions continue around the angled window wall
// into Matthews. The two ends share the lower second-floor datum.
export function galleryDesks(r:Room){
  if(r.level!==2)return
  const exp=r.l.b.ref==='HLTH',q=desks(r,0,exp?gallery:0)
  const centres=[[40.523,39.968],[42.439,41.652],[44.281,43.46],[46.123,45.335],[47.898,47.061]]
  for(let j=0;j<5;j++){
    const [u,v]=centres[j],x=u-.371,z=v+.374,a=-.788
    const own=r.inside(x,z)
    if(own)q.table(x,z,1.191,1.212,a)
    for(const s of [-1,1]){
      const p=local(x,z,a,s*.881,0)
      if(r.inside(...p))q.chair(...p,a-s*half,'grey')
      if(own)q.prop('laptop',...local(x,z,a,s*.319,.012),a+s*half,.761)
    }
  }
}

function galleryDetails(r:Room){
  const m=r.m
  r.zone('EXP 2691 · Study space',35.831,7.398,7.188,14.47)
  r.zone('EXP 2834 · Study gallery',37.195,41.44,13.017,5.433)
  // The upper end of the foyer is open across the doors below.
  glassWall(r,32.281,2.361,0,7.137,0,1.135)
  for(const z of [9.477,16.178,23.052])r.block(32.345,z,.592,.592,0,r.h)
  m.horizontal(35.887,.009,5.238,7.303,5.674,0xbca17b,25,half)
  m.horizontal(35.962,.009,11.785,7.162,7.433,0xbca17b,25,half)
  for(const s of [-1,1]){
    const x=35.862+1.763*s
    for(const k of [-1,1]){
      loungeChair(r,x+.479*k,3.211,-k*.113)
      loungeChair(r,x+.479*k,5.94,pi+k*.143)
    }
    loungeChair(r,x+1.115*s,4.556,-s*half)
    m.post(x,.026,4.396,.396,.035,silver,7,.035,STEEL)
    m.post(x,.418,4.396,.047,.397,ivory,16,.397,PLASTER)
    r.barriers.circle(...r.world(x,4.396),.394,r.y-.114,.592,false)
    if(s===1)cup(m,x-.138,.465,4.417)
  }
  for(const z of [8.634,9.724])loungeChair(r,38.763,z,-half)
}

export function atrium(r:Room){
  if(r.level===1){
    entry(r)
    pillars(r)
    foyerFurnishings(r)
    r.zone('EXP 1821 · Foyer',32.086,20.889,14.683,24.781)
    r.zone('EXP 1834 · Atrium',37.093,42.566,8.227,17.497)
  }else if(r.level===2)galleryDetails(r)
}
