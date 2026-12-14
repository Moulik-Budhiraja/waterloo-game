import {pi,half,ivory,ink} from './furniture.ts'
import {local,clamp,type Pt,type Ring} from './geo.ts'
import {flight} from './stairs.ts'
import {CARPET,STEEL,WOOD,PAINT,PLASTER,TILE,LIGHT,WHITEBOARD,PANEL,type V} from './mesh.ts'
import {presentation} from './lecture.ts'
import type {Room} from './room.ts'

const left=-13.476,right=19.185,rear=28.83,front=41.141,west=.888,east=4.931
const depth=.916,first=30.339,elbow=4.879,angle=Math.atan(.479),step=.266
export const mcStage=-8*step
const cut=(x:number,u:number,z:number,v:number):Ring=>[[x,z],[x,v],[u,v],[u,z]]
export const mcStageCut=cut(left,right,rear,front)
export const mcServiceCut=cut(left,right,31.092,front)
export const theatres=[
  {x:-6.294,left,right:west,id:'MC 2066'},
  {x:12.069,left:east,right,id:'MC 2065'}
]
type Space=typeof theatres[number]
const axis=(x:number)=>x<west?theatres[0].x:theatres[1].x
const edge=(u:number,j:number)=>first+j*depth+Math.max(0,Math.abs(u)-elbow)*.479
const aisle=(u:number)=>Math.abs(u)>3.634&&Math.abs(u)<elbow
const lower=-.928
function serviceBegin(x:number){return x<west?33.171:31.212}

// Both arrows on the aisle nosings follow the raked row ends, while the
// central stair comes down underneath the switchback up to the C&D.
export function theatreHeight(x:number,z:number){
  if(z<rear||x<left-.133||x>right+.133)return
  if(x>=west&&x<=east)return mcStage*clamp((z-30.137)/4.735,0,1)
  if(z>=37.531)return mcStage
  const u=x-axis(x)
  let y=0
  for(let j=0;j<8;j++){
    const d=z-edge(u,j)
    if(aisle(u))y-=step*.5*(clamp(d/.266+1.061,0,1)+clamp(d/.266-.126,0,1))
    else y-=step*clamp(d/.279+.5,0,1)
  }
  return y
}
function serviceHeight(x:number,z:number){
  if(x<left-.131||x>right+.136||z<31.092)return
  return lower*clamp((z-serviceBegin(x))/1.513,0,1)
}
// Continue the adjacent lower room's cladding past the underside of
// the raked slab, including the returns at both low doors.
export function stageSill(n:number,x:number,z:number){
  if(z<28.37||x<left-.349||x>right+.464)return 0
  if(n===1)return z>=30.67?lower:0
  if(n===2&&z>29.512)return mcStage
  return 0
}
export function underStage(x:number,z:number){
  const depth=theatreHeight(x,z)
  return depth===undefined?undefined:3.891+depth-.176
}
function wing(r:Room,hall:Space,below:boolean){
  const {m}=r
  const xs=[hall.left,hall.x-elbow,hall.x-3.634,hall.x+3.634,hall.x+elbow,hall.right]
  for(let k=1;k<xs.length;k++){
    const a=xs[k-1],b=xs[k],steps=k===2||k===4
    const length=steps?16:8
    const at=(x:number,i:number)=>i<0?rear:i>=length?front:edge(x-hall.x,steps?i>>1:i)+(steps?(i%2?.167:-.167):0)
    for(let i=0;i<=length;i++){
      const height=mcStage*i/length+(below?3.891-.185:0)
      const A=at(a,i-1),B=at(b,i-1),C=at(b,i),D=at(a,i)
      const points:Ring=[[a,A],[b,B],[b,C],[a,D]]
      m.slab(points,height,below?0xeae8df:steps?0xbcb4aa:0xc8c1b7,below?PANEL:TILE,[],below)
      if(i===length)continue
      const rise=-mcStage/length
      const f:V=[a,height,D],g:V=[a,height-rise,D],q:V=[b,height-rise,C],p:V=[b,height,C]
      if(below)m.quad(p,q,g,f,0xc7c6bb,PLASTER)
      else{
        m.quad(f,g,q,p,0xaba092,PLASTER)
        if(steps){
          m.box((a+b)*.5,height+.003,D-.021,b-a,.007,.042,0x766c62,PAINT)
          m.box(a+.07,height-.057,D+.002,.069,.026,.012,0xfff1d3,LIGHT)
        }
      }
    }
    if(steps)for(const x of [a,b])for(let j=0;j<8;j++){
      const y=-j*step+(below?3.706:0)
      m.box(x,y-step*.5,edge(x-hall.x,j),.013,step,.342,0xa39c90,PLASTER)
    }
  }
}

function service(r:Room){
  const {m}=r
  r.decks.push(serviceHeight)
  for(const [x,u] of [[left,west],[west,right]]){
    const start=serviceBegin((x+u)*.5)
    for(let j=0;j<=6;j++){
      const a=j===0?31.092:start+(j-1)*1.513/5,b=j===6?front:start+j*1.513/5
      const y=lower*Math.min(1,j/5)
      m.box((x+u)/2,y-.112,(a+b)*.5,u-x,.224,b-a+.003,0xb1a79d,TILE)
      if(j>0&&j<6)m.box((x+u)/2,y+.003,a+.025,u-x,.007,.05,ink,PAINT)
    }
    const X=x===left?-11.38:8.339
    for(let k=0;k<3;k++){
      const z=35.741+k*1.792
      m.box(X,1.493,z,2.516,.069,.191,0x6b6f74,STEEL)
      m.box(X,1.449,z,2.434,.032,.147,0xfcf9eb,LIGHT)
    }
  }
  for(const h of theatres)wing(r,h,true)
  const x=(west+east)*.5
  const a=30.137,b=34.872
  m.box(x,3.631,(rear+a)/2,east-west,.147,a-rear,0xe9e1d6,PANEL)
  m.quad([west,3.713,a],[east,3.713,a],[east,3.713+mcStage,b],[west,3.713+mcStage,b],ivory,PLASTER)
  m.box(x,3.647+mcStage,(front+b)*.5,east-west,.137,front-b,0xd6d3c4,PANEL)
  for(const [a,b] of [[[left,33.149],[left,front]],[[left,front],[right,front]],
    [[1.047,31.046],[1.047,34.958]],[[right,31.092],[right,front]]] as [Pt,Pt][]){
    r.barriers.line(r.world(...a),r.world(...b),.105,r.y-1.047,r.y+1.591,true,r.l)
  }
}
function bank(r:Room,t:Space,j:number,s:number){
  const u=s*elbow,x=t.x+u,z=first+(j-.5)*depth,y=-j*step
  const a=-s*angle
  const n=s?(j===8?3:4):[14,14,13,13,13,13,14,14,13][j]
  const pitch=s?.545:n===14?.507:.541
  const chairs:Pt[]=[]
  for(let i=0;i<n;i++){
    const d=s?s*(i+.5)*pitch:(i+.5-n/2)*pitch
    chairs.push(local(x,z,a,d,0))
  }
  const firstSeat=chairs[0],last=chairs.at(-1)!
  const w=(n-1)*pitch+.416
  const mid:Pt=[(firstSeat[0]+last[0])*.5,(firstSeat[1]+last[1])*.5]
  r.barriers.box(...r.world(...mid),w,.432,a+r.yaw,r.y+y-.081,1.056,false,r.l)
  r.row(()=>{
    for(const p of chairs){
      // Seating actions here use the height of the row beneath the seat.
      r.prop('chair-mc',...p,a,y,1,t.id,false)
      if(r.rnd()<.105)r.patron('study',...p,a,y)
      else r.seat(...p,a,y)
    }
  },s?[x,z]:undefined)
}
function lectern(r:Room,t:Space){
  const {m}=r,x=t.x,y=mcStage,z=40.512,a=pi
  const h=r.h-y
  const screen=10.614
  m.frame(x,y,z,a,()=>{
    m.box(0,h*.5,-.047,14.11,h,.131,0xeceae6,PLASTER)
    m.box(0,.076,.046,14.134,.146,.043,ink)
    m.box(0,1.63,.072,12.981,1.361,.087,0xb1b1a7,STEEL)
    for(let j=-2;j<=2;j++){
      m.box(j*2.569,1.631,.131,2.549,1.298,.047,0xf9f9f2,WHITEBOARD)
      m.box(j*2.569,.946,.148,2.572,.038,.175,0xbab9ae,STEEL)
    }
    m.box(0,3.898,.104,screen+.133,2.717,.087,ink)
    m.box(0,3.898,.152,screen,2.59,.034,0xf9f8f1,PLASTER)
    for(const s of [-1,1]){
      m.box(s*6.172,3.456,.044,.417,.412,.069,silver,STEEL)
      m.box(s*6.172,3.456,.091,.367,.364,.026,0xe3e0d7)
    }
    m.box(-.643,.493,1.469,.898,.986,.585,0x53524f,STEEL)
    m.box(-.643,.573,1.776,.861,.459,.042,0xc7a77d,WOOD)
    m.box(-.643,1.018,1.471,.955,.064,.636,0xc2b297,WOOD)
    m.box(-.626,1.203,1.562,.627,.317,.061,0x393c3e,STEEL)
    m.box(1.51,.758,1.131,1.794,.05,.733,0xd5b773,WOOD)
    for(const u of [.733,2.287])for(const v of [.848,1.431])m.box(u,.367,v,.055,.74,.058,ink,STEEL)
  })
  const p:Pt=[x+.643,z-1.469]
  presentation(r,x,z-.225,a,screen,3.898+y,2.59,p,y)
  r.screens.at(-1)!.owner=t.id
  for(const [u,v,w,d,top] of [[p[0],p[1],.973,.629,1.361],[x-1.51,z-1.131,1.787,.735,.813]])
    r.barriers.box(...r.world(u,v),w,d,r.yaw,r.y+y-.044,top,true,r.l)
  for(const side of [-1,1]){
    const u=side<0?t.left+.144:t.right-.143
    const inner=t.id==='MC 2066'?side>0:side<0
    for(let i=0;i<20;i++){
      const v=29.852+i*.529,drop=.679+Math.sin(i*pi/19)*1.235
      m.box(u,r.h-drop/2,v,.168,drop,.063,0x49adae,STEEL)
    }
    const run=inner?8.038:11.141
    m.box(u+.054*side,(r.h+mcStage)*.5,29.393+run*.5,.052,h,run,0xeceae3,PLASTER)
    if(inner){
      m.box(u+.054*side,(r.h+mcStage+2.257)*.5,38.223,.057,h-2.257,1.621,0xeceae3,PLASTER)
      r.label('EXIT',u-.098*side,mcStage+2.507,38.221,.682,.266,-side*half,0x117753,ivory)
      m.box(u-.074*side,mcStage+2.512,38.221,.058,.314,.771,0x194940)
    }
    r.label(t.id,x+side*3.467,2.555,24.883,.857,.227,pi,ink,ivory)
  }
  for(let j=-7;j<=7;j++){
    const u=x+j*.927
    m.box(u,r.h-.14,34.89,.664,.163,10.913,0x31373c,STEEL)
    if(j%3===0){
      m.box(u,r.h-.264,34.89,.127,.108,10.803,0x54585a,STEEL)
      m.box(u,r.h-.329,34.89,.094,.035,10.719,0xfff6de,LIGHT)
    }
  }
  for(const s of [-1,1])m.box(x+s*.667,2.722,29.52,.693,.512,.132,0x2c3236,STEEL)
}
const silver=0x585757
function lowerLanding(r:Room){
  const x=3.795,m=r.m
  flight(r,{from:[x,34.872],to:[x,30.137],width:1.593,lower:2,level:2,y:mcStage,rise:-mcStage,firstSteps:8,steps:7,landing:0})
  const stage=34.871
  m.box((west+east)/2,mcStage-.115,(stage+front)/2,east-west+.002,.23,front-stage,0xb9afa4,TILE)
  m.box((west+east)/2,-.105,(rear+30.137)*.5,east-west,.21,30.137-rear,0xb9afa4,TILE)
  m.box(2.927,mcStage*.5,32.515,.127,2.001-mcStage,4.79,0xd3cdc2,PLASTER)
  m.box(2.003,-.252,34.828,1.836,3.978,.159,0xd3cdc2,PLASTER)
  m.box(2.048,-.133,32.518,1.966,.264,4.786,0xd0cbc3,PLASTER)
  const lock=(p:Pt,q:Pt)=>r.barriers.line(r.world(...p),r.world(...q),.098,r.y+mcStage-.16,r.y+1.22,true,r.l)
  lock([2.92,30.137],[2.92,34.838])
  lock([1.094,34.842],[2.92,34.842])
  lock([west,40.629],[east,40.629])
  m.box(2.913,(mcStage+r.h)*.5,40.665,4.041,r.h-mcStage,.144,0xe6e0d8,PLASTER)
  for(const [x1,x2] of [[left,west],[east,right]]){
    for(const u of [x1,x2]){
      const flank=west===u||east===u
      const a:Pt=[u,29.435],b:Pt=[u,flank?37.427:40.613]
      lock(a,b)
      if(flank)lock([u,39.045],[u,40.616])
    }
    lock([x1,40.616],[x2,40.616])
  }
}
export function mathTheatres(r:Room){
  if(r.level===1){service(r);return}
  if(r.level!==2)return
  r.decks.push(theatreHeight)
  lowerLanding(r)
  for(const hall of theatres){
    wing(r,hall,false)
    for(let j=0;j<9;j++)for(const s of [-1,0,1])bank(r,hall,j,s)
    lectern(r,hall)
    r.zone(hall.id,hall.x,34.878,14.136,11.303)
  }
}
