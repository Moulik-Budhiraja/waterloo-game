import {half,ink,ivory,pi,silver} from './furniture.ts'
import {boxRing,inRing,local,segments,type Pt,type Ring} from './geo.ts'
import {edgeFrame,strips} from './layout.ts'
import {mcHeights} from './math-plan.ts'
import {CARPET,LIGHT,PANEL,PAINT,PLASTER,STEEL,TILE,WOOD} from './mesh.ts'
import {flight,guard} from './stairs.ts'
import type {Room} from './room.ts'

const clay=0xb2a18e,umber=0x584337,cream=0xe6e1d7
type Step={floor:number,a:Pt,b:Pt,w:number,hole:Ring}
const stairs:Step[]=[]
function add(floor:number,a:Pt,b:Pt,w:number){
  const length=Math.hypot(a[0]-b[0],a[1]-b[1])
  const ang=Math.atan2(a[1]-b[1],b[0]-a[0])
  stairs.push({floor,a,b,w,hole:boxRing((a[0]+b[0])/2,(a[1]+b[1])/2,length,w+.109,ang)})
}
for(let n=1;n<6;n++){
  const west=n%2!==0,z=west?-36.849:-34.737
  const a:Pt=[-28.677,z],b:Pt=[-22.358,z]
  add(n,west?a:b,west?b:a,1.693)
}
add(2,[1.911,35.338],[1.911,29.21],3.102)
const court=boxRing(-1.568,6.891,17.641,17.641,0)
const well=boxRing(-1.548,-22.554,11.473,11.393,0)
const cut=(floor:number)=>[...stairs.filter(s=>s.floor+1===floor).map(s=>s.hole),...floor>4?[court,well]:[]]
function circulation(r:Room){
  const {level,m}=r
  for(const s of stairs){
    const {floor,a,b,w}=s
    const up=level===floor
    if(!up&&level!==floor+1)continue
    const rise=mcHeights[floor+1]-mcHeights[floor]
    const main=floor===2&&a[1]>30
    const dir=Math.atan2(a[1]-b[1],b[0]-a[0])
    flight(r,{from:a,to:b,width:w,lower:floor,rise,y:up?0:-rise,
      steps:11,landing:main?.447:.529,edge:main?0xb1a28c:0xaa9c88,openRail:main?umber:0x434346,draw:up})
    const p=up?b:a
    guard(r,p[0],0,p[1],w+.15,dir+half,main?clay:cream,.115)
    if(!up)for(const sign of [-1,1]){
      const x=(a[0]+b[0])*.5,z=(a[1]+b[1])*.5
      guard(r,...toGuard(local(x,z,dir,0,sign*(w/2+.064))),Math.hypot(a[0]-b[0],a[1]-b[1]),dir,main?clay:cream,.093,false)
    }
    if(main||!up)continue
    // The west stairwell has an illustrated number panel for each step.
    const length=Math.abs(a[0]-b[0]),adj=(length-.529)*.5
    for(let i=0;i<22;i++){
      const k=(floor-1)*22+i+1
      const u=(i+.5)*adj/11+(i>=11?.529:0)
      const x=a[0]+u*Math.cos(dir),h=rise*(i+.53)/22
      const z=a[1]+(floor%2?-1:1)*1.056
      const angle=floor%2?0:pi
      m.frame(x,h,z,angle,()=>{
        const col=[0xeac528,0xb82f53,0x2575a0,0x448e66][(k*k+k+floor)%4]
        m.box(0,1.418,0,.243,.354,.041,col)
        r.label(String(k),0,1.449,.024,.224,.259,0,col,ivory)
        m.box(0,1.292,.024,.177,.012,.004,ivory)
      })
    }
  }
  for(const z of [-37.976,-33.638])r.divider(-25.517,z,6.572,0,0xd6d0c3)
  r.zone('Staircase of Interesting Numbers',-25.311,-35.782,9.104,4.568)
  r.elevator(-29.549,18.476,0,false,undefined,'South')
  r.elevator(31.187,-30.641,-half,false,undefined,'North')
  for(const [x,z,a] of [[-26.671,18.019,0],[26.999,-32.889,0],[23.411,23.277,-half]]){
    const p=local(x,z,a,0,-1.233)
    m.box(...toGuard(p,r.h/2),2.597,r.h,2.453,0xc6c2b9,PLASTER,a)
    r.block(...p,2.597,2.453,a,r.h)
    m.frame(x,0,z,a,()=>{
      m.box(0,1.123,0,1.24,2.246,.122,umber)
      m.box(0,1.111,.038,1.105,2.16,.081,0x9a7650,WOOD)
      m.box(.437,.998,.129,.169,.051,.085,silver,STEEL)
      r.label('WASHROOM',0,1.545,.086,.803,.223,0,ink,ivory)
    })
  }
  for(const [x,z,angle] of [[-29.55,18.513,0],[31.04,-30.65,-half]]){
    m.frame(x,0,z,angle,()=>{
      m.box(1.828,1.396,-.098,.811,2.88,.079,0x98395f)
      r.label(String(level),1.828,1.917,-.048,.65,.847,0,0x98395f,0xfffdeb)
      r.label('MC',1.828,1.24,-.041,.378,.258,0,0x98395f,0xfffdeb)
    })
  }
}
function toGuard(p:Pt,y=0):[number,number,number]{return [p[0],y,p[1]]}
function envelope(r:Room) {
  const {m,h}=r
  for(const edge of edgeFrame(r.outer)){
    const {length:w,a,yaw}=edge,gate=r.entranceEdge(edge),d=gate?.door
    if(!r.ground)for(const [u,v] of strips({...edge,door:d}))r.wall(local(...a,yaw,u,0),local(...a,yaw,v,0),.116)
    if(!d)continue
    const p=local(...a,yaw,d.t,0)
    m.frame(...toGuard(p),yaw,()=>{
      const exit=r.ground||gate?.link?.label==='EXIT'
      const label=exit?'EXIT':gate!.link!.label+'   ↑'
      m.box(0,2.952,-.112,1.284,.363,.194,0x125739,STEEL)
      r.label(label,0,2.952,-.218,1.223,.314,pi,0x125739,0xffffff)
      m.horizontal(0,.017,-1.15,d.w+.371,2.269,0x484549,CARPET)
    })
  }
  for(const hole of r.holes)for(const [a,b,len,angle] of segments(hole,true)){
    const x=(a[0]+b[0])*.5,z=(a[1]+b[1])*.5
    r.wall(a,b,.082,h)
    m.box(x,.439,z,len,.878,.19,clay,67,angle)
    m.box(x,h-.335,z,len,.969,.18,cream,67,angle)
    m.box(x,.898,z,len,.07,.251,0xc4baa6,WOOD,angle)
    const n=Math.round(len/1.563)
    for(let i=0;i<=n;i++){
      const p=local(x,z,angle,len*(i/n-.5),0)
      m.box(...toGuard(p,1.708),.077,1.722,.102,umber,STEEL,angle)
    }
    r.glass.face(x,1.716,z,len,1.668,0x9daeb1,0,angle)
  }
}

export function mathFloors(r:Room){
  const {level,m}=r
  const y=mcHeights[level]
  const roof=cut(level+1)
  r.h=mcHeights[level+1]-y-.208
  r.holes=level>4?[court,well]:[]
  const ceiling=level===6?[]:level===4?roof.filter(p=>p!==court&&p!==well):roof
  m.slab(r.outer,0,level===2?0xbdb0a0:level>4?0xaaa49b:0xbab4ac,TILE,cut(level))
  m.slab(r.outer,r.h,0xdfddd3,PANEL,ceiling,true)
  if(level===5){
    m.horizontal(-1.568,-.14,6.891,17.641,17.643,0x7d7772,4)
    m.horizontal(-1.548,-.127,-22.554,11.461,11.392,0xb5b7b1,6)
  }
  r.headroom=(x,z)=>ceiling.some(p=>inRing(x,z,p))?r.h+3.48:r.h
  envelope(r)
  circulation(r)
  const dir=level===3?'MATH C&D     /     COMFY LOUNGE':level===2?'LECTURE HALLS':'SOUTH ELEVATOR'
  const way=level===3?'SLC      /     3004 – 3017       /      MATHSOC':level===2?'2054 – 2058       /       2061 – 2063':'CLASSROOMS       /       NORTH ELEVATOR'
  for(const [z,text] of [[19.966,way],[25.338,dir]] as const){
    const x=level>3?14.123:.094
    m.box(x,r.h-.397,z,3.263,.364,.113,ink)
    for(const s of [-1,1]){
      r.label(text,x,r.h-.39,z+s*.061,3.218,.32,s<0?pi:0,ink,ivory)
      m.post(x+s*1.477,r.h-.333,z,.318,.018,silver,5)
    }
  }
  for(let i=-9;i<=9;i++)for(let j=-13;j<=12;j++){
    const x=i*3.095+.05,z=j*3.362+1.144
    if(!r.inside(x,z,.907)||r.headroom(x,z)>r.h+.05)continue
    m.box(x,r.h-.038,z,1.265,.07,.607,0xa4a5a2,STEEL)
    m.box(x,r.h-.083,z,1.216,.029,.559,0xfff5dd,LIGHT)
  }
}
