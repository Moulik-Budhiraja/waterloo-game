import {callButtons} from './things/reach-and-press/surfaces.ts'
import {label as words} from './things/localized-text-system/city.ts'
import {notices,pane} from './academic-space.ts'
import {artsVoids,halls,bigEnd} from './arts-halls.ts'
import {alHeights,alOutline,west} from './arts-plan.ts'
import {board} from './classroom.ts'
import {half,pi,ink,ivory,silver,oak} from './furniture.ts'
import {bounds,boxRing,inRing,local,segments,type Pt,type Rect,type Ring} from './geo.ts'
import {edgeFrame} from './layout.ts'
import {partitions,lightGrid,stripLight,perimeter} from './measured.ts'
import {CARPET,LIGHT,PANEL,PAINT,PLASTER,STONE,STEEL,WOOD,SLATS,TILE} from './mesh.ts'
import type {Room} from './room.ts'
import {flight,guard} from './stairs.ts'

const sides:Ring=[[-19.33,-21.12],[-19.33,-2.77],[-18.07,-2.77],[-18.07,-.7],[-19.46,-.7],
  [-19.46,5.31],[-18.07,5.31],[-18.07,7.18],[-19.33,7.18],[-19.33,21.59],[19.69,21.59],[19.69,7.18],
  [18.47,7.18],[18.47,5.31],[19.82,5.31],[19.82,-.7],[18.47,-.7],[18.47,-2.77],[19.69,-2.77],...alOutline.slice(23)]
const cocoa=0x6d5142,trim=0x595650,wall=0xe0dcd0
const big=artsVoids().slice(0,2),little=artsVoids().slice(2)
// Two overlapping stair flights are aligned in plan but they terminate at
// different ends of split landings. Keep their apertures independent.
const eastHall:Ring=[...alOutline.slice(0,8),[-4.075,7.13],[-4.075,8.95],[-3.459,8.95],[-3.459,7.783],
  [-1.692,7.783],[-1.692,8.95],[4.206,8.95],[4.206,7.13],...alOutline.slice(15)]
const westHall:Ring=[...alOutline.slice(8,16),[4.206,7.13],[4.206,8.95],[1.208,8.95],[1.208,10.174],[-1.692,10.174],
  [-1.692,12.135],[-3.459,12.135],[-3.459,8.95],[-4.075,8.95],[-4.075,7.13]]
const atrium:Ring=[[-10.681,-2.673],[-10.681,7.172],[-3.323,7.172],[-3.323,11.57],[-1.751,11.57],[-1.751,7.172],[11.013,7.172],[11.013,-2.673]]
const stair:Ring=[[-3.459,7.783],[-3.459,12.135],[-1.692,12.135],[-1.692,7.783]]
const doors=[0,1,2]
const inShape=(x:number,z:number,p:Ring[])=>p.some(q=>inRing(x,z,q))
function floors(r:Room){
  const {m,level:n}=r
  r.h=alHeights[n+1]-alHeights[n]-.196
  r.outer=n===1?alOutline:sides
  r.bounds=bounds(r.outer)
  if(!n){
    m.slab(r.outer,0,0xbdb7aa,TILE)
    m.slab(eastHall,r.h,0xe8e5db,PANEL,big,true)
    m.slab(westHall,r.h+west,0xe8e5db,PANEL,little,true)
    r.headroom=(x,z)=>inShape(x,z,big)?9.16:inShape(x,z,little)?6.241:
      inRing(x,z,stair)?5.617:r.h+(z>8.92||z>7.13&&Math.abs(x)>4?west:0)
  }else if(n===1){
    m.slab(eastHall,0,0xb9b09f,TILE,big)
    m.slab(westHall,west,0xb9b09f,TILE,little)
    r.holes=[...big,...little,stair]
    m.slab(sides,r.h,0xe6e1d5,PANEL,[...big,atrium],true)
    for(const p of [atrium,...big])for(const [a,b,len,yaw] of segments(p,true)){
      m.box((a[0]+b[0])/2,r.h+.093,(a[1]+b[1])/2,len+.02,.203,.081,0xe6e0db,PLASTER,yaw)
    }
    r.headroom=(x,z)=>inShape(x,z,[atrium,...big])?6.131:r.h
    for(const s of [-1,1])m.box(.165+s*3.929,west*.5,8.95,.331,.849,.264,trim,STONE)
  }else{
    r.holes=[...big,atrium]
    m.slab(r.outer,0,0x847865,CARPET,r.holes)
    m.slab(r.outer,r.h,0xe7e3d9,PANEL,[],true)
  }
}
function steps(r:Room){
  const {level:n,m}=r
  const split=west-alHeights[0]
  const rail=0x584633
  if(n<=1)flight(r,{from:[-2.578,7.786],to:[-2.578,12.131],rise:split,y:n?alHeights[0]:0,
    width:1.592,lower:0,steps:7,landing:0,draw:n===0,openRail:rail,edge:trim})
  if(n>0)flight(r,{from:[-2.523,5.991],to:[-2.523,11.565],rise:alHeights[2],y:n===2?-alHeights[2]:0,
    width:1.427,lower:1,steps:10,landing:0,draw:n===1,openRail:rail,edge:trim})
  if(n===1){
    // Four tread lines between 106 and the lower west vestibule. The
    // shallow landing must not select the stair passing directly above.
    r.stairs.push({bottom:r.world(-.24,10.174),top:r.world(-.24,8.95),lower:1,level:1,
      y:r.y+west,rise:-west,width:2.89,landing:0})
    for(let j=0;j<5;j++){
      const z=8.95+1.224*(j+.5)/5
      const y=west*j/5
      m.box(-.238,y-.089,z,2.934,.179,.254,0xa8a59b,STONE)
      m.box(-.238,y+.002,z+.106,2.874,.008,.037,0x4e4a41)
    }
    const post=(x:number,z:number,y:number)=>m.post(x,y,z,1.011,.026,trim,7)
    for(const x of [-1.664,1.123]){
      post(x,8.95,0);post(x,10.174,west)
      m.tube([x,1,8.933],[x,1+west,10.174],.034,.034,rail,7,WOOD)
    }
    m.quad([-1.708,-.174,8.933],[1.232,-.174,8.933],
      [1.232,west-.174,10.174],[-1.708,west-.174,10.174],0x7e796f,STONE)
    guard(r,-3.699,0,7.74,.574,0,cocoa,.129)
  }
  if(n===2){
    for(const [x,z,w,a] of [[.166,-2.662,21.864,0],[-10.669,2.25,9.821,half],[11.026,2.25,9.821,half],
        [-7.006,7.192,7.337,0],[4.625,7.192,12.751,0]]){
      guard(r,x,0,z,w,a,0x806147,.124)
      m.box(x,1.149,z,w+.018,.061,.184,0xb99566,WOOD,a)
    }
  }
  if(n===2)r.elevator(2.331,11.794,0,false,doors,'Arts',.86)
  else r.elevator(2.325,n===0?8.207:8.302,pi,false,doors,'Arts',.928)
  if(n===1){
    const x=2.334,z=11.579
    m.frame(x,west,z,0,()=>{
      m.box(0,1.765,-.48,2.74,3.565,.97,0xb7a68c,STONE)
      m.box(0,1.181,0,1.797,2.376,.165,ink)
      for(const s of [-1,1])m.box(.394*s,1.15,.088,.776,2.299,.036,silver,STEEL)
      m.box(.972,1.162,.02,.085,.4,.042,ink)
      m.box(.973,1.238,.044,.054,.063,.014,0xffd56f,LIGHT)
    })
    r.wall([1.03,z],[3.69,z])
    const p=r.world(x,z+.926)
    const lift={name:'Arts',x:p[0],z:p[1],angle:r.yaw,stops:doors,home:1}
    r.elevators.push(lift)
    callButtons(r,lift,x,z,0,.973,.051,[1.238],.054,.063,west)
  }
}

// The black underside of a stepped room on the basement sheet is a
// sectional hatch. Its front edge must not become a wall across the stage.
function plans(r:Room){
  const n=r.level,m=r.m
  const inElevator=(x:number,z:number)=>x>1.046&&x<3.946&&z>8&&z<11.963
  const hatch=(x:number,z:number)=>(z< -2.696&&z> -16.862&&(x<2.679||x>4.068))||
    (z>7.283&&(x< -3.848||x>4.206)&&z<21.23)
  const skip=(x:number,z:number,w:number,d:number)=>{
    if(inElevator(x,z))return true
    if(n===0)return hatch(x,z)||x> -1.315&&x<1.384&&z>9.47&&z<12.419||
      z>7.463&&z<12.26&&x> -3.81&&x< -1.418
    // Small filled symbols at the ends of seat contours denote side
    // assemblies. Extruding them as walls strands the outside seats.
    if(n===1&&z< -6.714&&Math.max(w,d)<.813)return true
    if(n===1)return z>17.75&&z<20.404&&Math.abs(x)<6.31||
      z> -.183&&z<4.673&&Math.abs(x)>10.456||z> -2.21&&z<.681&&Math.abs(x)<4.053
    return z>7.415&&z<11.844&&x> -3.349&&x< -1.714
  }
  partitions(r,{cladding:.445,color:wall,trim,wood:0x986641,
    skip,paint:(x,z)=>z< -5.622||z>7.264&&Math.abs(x)>7.151?0xe3dac4:wall,
    sill:(x,z)=>n===1&&z>7.129?west:0,
    top:(x,z,w,d)=>!n&&z+d*.5>7.13?r.h+west:r.h,
    door:(x,z,vertical)=>{
      if(skip(x,z,1,1))return 'omit'
      if(n===0)return z< -18.922||Math.abs(x)>4&&z>4.4?'closed':'open'
      if(n===1){
        if(z< -7.233)return 'omit'
        if(z< -2.724&&z> -2.84&&Math.abs(x)>4)return 'open'
        if(x> -6.44&&x<6.835&&z>13.677||z<0)return 'closed'
      }
      return 'open'
    }
  })
  if(n===0){
    for(const p of [[-18.963,-2.657,21.585],[4.044,-2.657,15.238]]){
      const [x,z,w]=p
      r.divider(x+w/2,z,w,0,wall)
    }
    // Enclose the underside of the two rakes either side of corridor 007.
    for(const x of [2.621,4.082])r.divider(x,-9.224,13.254,half,wall)
    for(const s of [-1,1]){
      r.divider(.175+s*11.53,7.165,15.31,0,wall,NaN,false,r.h+west)
      r.divider(.175+s*1.059,16.287,8.536,half,wall,NaN,false,r.h+west)
    }
    return
  }
  if(n===1){
    for(const [x,dir] of [[-10.892,1],[11.25,-1]]){
      m.frame(x,0,2.33,dir*half,()=>{
        for(const v of [-2.274,-.629,0,1.704,2.282])m.box(v,1.215,0,.067,2.446,.123,0x544c44,STEEL)
        m.box(0,2.776,0,4.709,.717,.172,wall,PLASTER)
        m.box(0,2.417,0,4.714,.066,.182,trim,STEEL)
      })
      for(const v of [.056,1.697,2.344,4.034,4.574])r.wall([x,v],[x,v+.015],.042)
      r.label('EXIT',x+dir*.103,2.723,2.33,1.07,.267,dir*half,0x117449)
    }
    m.frame(0,west,0,0,()=>pane(r,.175,18,12.827,0,[0],'','full',3.475,wall,trim))
    m.horizontal(.175,west+.011,18.99,4.175,1.761,0x443f3e,CARPET)
    r.label('EXIT',.175,2.016,17.888,.956,.265,pi,0x0b673b)
    for(const [x,id] of [[-7.381,116],[8.303,113]]){
      const size=id===116?6.852:5.246
      m.box(x,2.637,-2.648,size,.641,.183,0x795239,WOOD)
      r.label('AL '+id,x,2.643,-2.547,1.182,.387,0,0x504438)
      for(const s of [-1,1])m.box(x+s*size*.445,2.625,-2.546,.424,.031,.022,0xffca50,LIGHT)
    }
    for(const [x,a,id] of [[-6.477,half,124],[6.844,-half,105]]){
      const dir=Math.sin(a)
      m.box(x,1.788,16.274,2.171,.454,.235,0x795239,WOOD,a)
      r.label('AL '+id,x+dir*.124,1.792,16.274,1.185,.338,a,0x504438)
    }
  }
}
function tutorials(r:Room){
  // AL 208 and 211 span the smaller theatres. The seminar pair between
  // them is shallow with boards along the end walls.
  const desk=(x:number,z:number,a:number,count:number,aisle?:Pt)=>{
    const pitch=.649,w=count*pitch
    r.m.box(x,.754,z,w,.056,.508,0xdec7a6,WOOD,a)
    r.m.box(x,.704,z,w,.048,.456,ink,STEEL,a)
    for(const s of [-1,1]){
      const [X,Z]=local(x,z,a,s*(w/2-.126),0)
      r.m.box(X,.351,Z,.061,.701,.416,ink,STEEL,a)
    }
    r.block(...local(x,z,a,0,.209),w,.849,a,.921)
    r.row(()=>{
      for(let i=0;i<count;i++)r.prop('chair-black',...local(x,z,a,(i-(count-1)/2)*pitch,.471),a+pi)
    },aisle)
  }
  for(const dir of [-1,1]){
    const x=.175+dir*13.097,a=-dir*half,z=15.28,code=dir===1?'211':'208'
    const p=(u:number,v:number)=>local(x,z,a,u,v)
    r.zone('Arts Lecture Hall · '+code,x,z,12.31,12.15)
    const [X,Z]=p(0,-5.692)
    r.m.box(X,1.497,Z,11.762,r.h,.129,0x60818e,PLASTER,a)
    for(const offset of [-3.143,0,3.143])board(r,...p(offset,-5.534),a,2.816,offset!==-3.143)
    for(let j=0;j<8;j++){
      const v=-3.563+j*1.079
      desk(...p(0,v),a,5)
      desk(...p(-3.964,v),a,4,p(0,v))
      desk(...p(3.964,v),a,4,p(0,v))
    }
    r.prop('register',...p(-4.27,-4.434),a+pi,.754)
    desk(...p(-4.28,-4.433),a+pi,2)
    const cx=.179+dir*2.746
    r.zone('Arts Lecture Hall · '+(dir===1?'210':'209'),cx,18.102,5.418,6.328)
    board(r,cx,21.013,pi,4.448,true)
    for(let j=0;j<4;j++){
      desk(cx+1.426,19.942-j*1.019,pi,j===(dir<0?3:0)?2:3,[cx,19.942-j*1.019])
      desk(cx-1.426,19.942-j*1.019,pi,j===(dir>0?3:0)?2:3,[cx,19.942-j*1.019])
    }
    // The doors either side of the thin dividing wall share a jamb.
    // The two gaps remain separate even if just one swing is drawn.
    const hinge=.179+dir*.677
    if(dir===1){
      r.m.box(hinge,2.501,15.023,.931,.521,.165,wall,PLASTER)
      r.m.box(hinge,2.25,15.023,.964,.059,.19,trim,STEEL)
      for(const s of [-1,1])r.m.box(hinge+s*.449,1.12,15.023,.042,2.25,.168,trim,STEEL)
      r.sight.box(...r.world(hinge,15.023),.948,.178,r.yaw,r.y+2.229,.591,true,r.l)
    }
    r.label('AL '+(dir===1?'210':'209'),hinge,2.472,14.937,.885,.28,pi)
    r.label('AL '+code,.176+dir*6.724,2.472,14.221,1.15,.293,a)
  }
}
function concourse(r:Room){
  const m=r.m
  pane(r,.183,.412,7.716,0,[],'','half',1.04,0xa57547,0x393732)
  m.box(.176,1.066,.547,7.211,.077,.381,0xd7c7b0,STONE)
  m.box(.176,2.749,.556,6.27,.53,.284,0xc9a47c,WOOD)
  r.label('ARTS STUDENT UNION',.176,2.751,.702,4.359,.403,0,0xf0a658,ink)
  for(let j=0;j<9;j++){
    const x=(j-4)*.584+.172
    m.box(x,1.21,.293,.442,.273,.36,[0xb52c38,0x45637f,0xdba642,0x205343][j%4],CARPET)
  }
  r.patron('counter',-.98,-.406,0)
  r.counter(words('arts.counter.get-a-snack'),-.32,.665,'snack')
  for(const s of [-1,1]){
    const X=s<0?-6.044:6.398
    m.frame(X,0,7.124,pi,()=>{
      m.box(0,1.158,0,2.746,2.304,.142,0x5c4d41,WOOD)
      m.box(0,2.18,.349,2.825,.187,.881,ink)
    })
    r.bench('vend',X-.58,6.645,pi)
    r.bench('drinks',X+.58,6.645,pi)
    r.counter(words('arts.counter.get-a-drink'),X+.58,6.106,'drink')
    notices(r,s<0?-12.664:13.126,4.419,pi,2.774,['ARTS','ASU','Co-op','Events'],0xefab20)
    for(const z of [1.257,4.429]){
      const x=.181+s*10.612
      m.box(x,3.063,z,.298,6.137,.284,0xdec5a1,STONE)
    }
  }
  for(const x of [-7.397,-3.741,.177,4.095,7.754])for(const z of [1.636,5.003]){
    m.post(x,4.104,z,1.987,.017,trim,6)
    m.post(x,3.913,z,.291,.187,0xf5efde,12,.174,LIGHT)
    m.post(x,4.197,z,.055,.212,0x44433f,12,.207,STEEL)
  }
}
export function artsRoom(r:Room){
  const {m,level:n}=r
  floors(r)
  if(n===0)r.h+=west
  perimeter(r,n===0)
  if(n===0)r.h-=west
  plans(r)
  steps(r)
  if(n<=1)halls(r)
  if(n===2)tutorials(r)
  else if(n===1)concourse(r)
  lightGrid(r,3.889,2.993,1.609,(x,z)=>Math.abs(r.headroom(x,z)-r.h)>.15||
    n===1&&(z>6.84||!inRing(x,z,alOutline))||n===0&&z>6.901)
  if(n===0)for(const z of [8.234,11.631,15.417,18.756])stripLight(r,-.007,z,1.47,0,r.h+west-.16)
  if(n===1)for(const z of [12.837,15.769,18.73])for(const x of [-2.725,2.976])stripLight(r,x,z,1.491)
  if(n===2)for(const x of [-2.904,2.907])stripLight(r,x,14.257,1.638)
}
