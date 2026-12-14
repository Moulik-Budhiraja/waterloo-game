import {local,segments,type Pt,type Ring} from './geo.ts'
import {STEEL,STONE,PLASTER,WOOD,UPHOLSTERY,GLASS,LIGHT,PAINT,PANEL} from './mesh.ts'
import type {Room} from './room.ts'
import {cafeChair,writingBoard} from './west-furnish.ts'

export const pi=Math.PI,half=pi/2,ink=0x262d32,ivory=0xefede3,teal=0x326674,iron=0x41494c,concrete=0xcfcac1
export const birch=0xca9a60,alloy=0xa5aba9,white=0xe6e6e2,ocean=0x205890,steel=0x747a79
export const rise=4.45

export function siteWall(r:Room,a:Pt,b:Pt,col=white,h=r.h,d=.162,bottom=0,material=PLASTER){
  const angle=Math.atan2(a[1]-b[1],b[0]-a[0]),w=Math.hypot(b[0]-a[0],b[1]-a[1]),m=r.m
  if(w<.006)return
  m.frame((a[0]+b[0])/2,0,(a[1]+b[1])/2,angle,()=>{
    m.box(0,(h+bottom)*.5,0,w+.021,h-bottom,d,col,material)
    if(bottom>.123)return
    m.box(0,.071,0,w+.006,.142,d+.024,0x666763,STEEL)
  })
  if(bottom<1.758)r.wall(a,b,d*.5,h)
}
export const across=(r:Room,a:number,b:number,z:number,col=white,h=r.h,d=.162,bottom=0)=>
  siteWall(r,[a,z],[b,z],col,h,d,bottom)
export const along=(r:Room,x:number,a:number,b:number,col=white,h=r.h,d=.162,bottom=0)=>
  siteWall(r,[x,a],[x,b],col,h,d,bottom)
export function passage(r:Room,x:number,z:number,w:number,a:number,name='',top=r.h,glass=false){
  const h=2.422
  r.m.frame(x,0,z,a,()=>{
    r.m.box(0,(h+top)/2,0,w+.052,top-h,.188,glass?teal:white,PLASTER)
    r.m.box(0,h,0,w+.098,.103,.23,glass?teal:iron,STEEL)
    for(const s of [-1,1])r.m.box(s*(w*.5-.017),h/2,0,.091,h,.216,glass?teal:iron,STEEL)
    if(name)r.label(name,0,h+.296,.106,Math.min(w+.07,3.95),.391,0,teal,ivory)
  })
}
export function window(r:Room,a:Pt,b:Pt,h=r.h,sill=.253,head=h-.297,frame=iron,stride=1.673){
  const w=Math.hypot(a[0]-b[0],a[1]-b[1]),yaw=Math.atan2(a[1]-b[1],b[0]-a[0]),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2
  const n=Math.max(1,Math.round(w/stride)),m=r.m
  r.glass.face(x,(sill+head)/2,z,w,head-sill,0x91b1b1,0,yaw)
  m.frame(x,0,z,yaw,()=>{
    if(sill>.035)m.box(0,sill/2,0,w,sill,.164,white,PLASTER)
    if(h>head)m.box(0,(h+head)/2,0,w,h-head,.174,white,PLASTER)
    for(let j=0;j<=n;j++)m.box(w*(j/n-.5),(head+sill)/2,0,.06,head-sill,.138,frame,STEEL)
    for(const y of [sill,head,2.313])if(y>=sill&&y<=head)m.box(0,y,0,w,.072,.144,frame,STEEL)
    for(let i=-1;i<=1;i+=2)m.box(0,1.127,i*.027,w,.037,.084,0xcfd7ce,PAINT)
  })
  r.wall(a,b,.076,h)
}
export function closed(r:Room,x:number,z:number,a:number,name:string,w=1.034,col=0xb6b4ae){
  const m=r.m
  m.frame(x,0,z,a,()=>{
    m.box(0,1.121,0,w+.104,2.242,.11,iron,STEEL)
    const both=w>1.481
    for(const s of both?[-1,1]:[1]){
      const u=both?w*.25*s:0,width=both?w/2:w
      m.box(u,1.094,.058,width-.013,2.187,.058,col,STEEL)
      m.box(u,.134,.095,width-.071,.216,.017,alloy,STEEL)
      m.box(u-s*(width*.5-.16),1.052,.104,.064,.278,.026,alloy,STEEL)
      m.box(u-s*(width*.5-.224),1.062,.131,.174,.033,.042,ink,STEEL)
    }
    if(name)r.label(name,0,1.638,.107,Math.min(1.486,w-.118),.19,0,ink,white)
  })
}
export function bench(r:Room,x:number,z:number,a:number,n:number,wood=false,col=iron){
  const m=r.m,w=n*.586
  m.frame(x,0,z,a,()=>{
    for(let j=-2;j<=2;j++)m.box(0,.426,j*.097,w,.047,.082,col,wood?WOOD:STEEL)
    for(const j of [-1,1]){
      m.box(j*(w*.5-.115),.219,0,.052,.426,.444,iron,STEEL)
      if(wood)continue
      m.box(j*(w*.5-.115),.617,-.226,.041,.618,.059,iron,STEEL)
      m.box(j*(w*.5-.115),.652,.029,.049,.067,.485,iron,STEEL)
    }
    if(!wood)for(let j=0;j<5;j++)m.box(0,.566+.071*j,-.228,w,.05,.063,col,STEEL)
  })
  r.block(x,z,w,.505,a,.835,false)
  r.row(()=>{
    for(let i=0;i<n;i++)r.seat(...local(x,z,a,(i-(n-1)/2)*.568,.042),a)
  })
}
export function lightGrid(r:Room,x:number,z:number,w:number,d:number,h:number,count:number,rows:number){
  const m=r.m
  for(let j=0;j<count;j++)for(let i=0;i<rows;i++){
    const u=x+w*((j+.5)/count-.5),v=z+d*((i+.5)/rows-.5)
    m.box(u,h-.019,v,1.37,.035,.422,alloy,STEEL)
    m.box(u,h-.043,v,1.23,.023,.314,0xfff8e8,LIGHT)
  }
}
export function meetingRoom(r:Room,title:string,x:number,z:number,w:number,d:number,a=0,count=3,rows=3){
  const m=r.m
  r.zone(title,x,z,w,d,a)
  m.frame(x,0,z,a,()=>{
    m.horizontal(0,.017,0,w-.191,d-.16,0xacada7,6)
    m.box(0,2.119,-d/2+.143,w*.517,1.814,.176,ink,STEEL)
    m.face(0,2.146,-d/2+.25,w*.487,1.652,0x8898bd,GLASS)
    r.label(title,0,2.063,-d/2+.269,w*.418,.48,0,0x8898bd,white)
    m.box(0,r.h-.197,-d*.195,.481,.174,.501,iron,STEEL)
  })
  for(let j=0;j<rows;j++){
    const v=d*((j+.5)/rows-.5)*.746-.682
    const halfW=w*.297
    r.m.frame(x,0,z,a,()=>{
      r.m.box(0,.754,v,halfW*2,.049,.598,0xdad6c9,PLASTER)
      for(const s of [-1,1])r.m.box(s*(halfW-.141),.372,v,.081,.744,.501,iron,STEEL)
    })
    r.block(...local(x,z,a,0,v),halfW*2,.59,a,.784,false)
    for(let k=0;k<count;k++)cafeChair(r,...local(x,z,a,halfW*(2*(k+.5)/count-1),v+.65),pi+a,teal)
  }
}
export function plateGuard(r:Room,p:Ring,h:number){
  for(const [a,b] of segments(p,true)){
    if(Math.hypot(a[0]-112.292,a[1]-98.414)<.052&&Math.hypot(b[0]-105.657,b[1]-90.979)<.052)continue
    const gate=r.l.b.ref==='WPAV'?22.741:52.495
    if(Math.abs(a[0]-gate)<.018&&Math.abs(b[0]-gate)<.018&&Math.min(a[1],b[1])<85.7&&Math.max(a[1],b[1])>88.21){
      r.wall([gate,Math.min(a[1],b[1])],[gate,85.714],.088,h)
      r.wall([gate,88.224],[gate,Math.max(a[1],b[1])],.088,h)
    }else r.wall(a,b,.084,h)
  }
}
