import {ink,pi,silver} from './furniture.ts'
import {local,type Pt} from './geo.ts'
import {presentation} from './lecture.ts'
import {LIGHT,PAINT,PLASTER,SLATS,STEEL,UPHOLSTERY} from './mesh.ts'
import type {Room} from './room.ts'

const chalk=0xe6e6de,dark=0x373d41,frame=0xbdbbb4
// Acoustical tiles, paired lamps, air returns and the suspended projector.
// Both 1736 and 150 use the longer white two-foot by four-foot troffers.
export function tileCeiling(r:Room,bounds:number[],y:number,long=true){
  const {m}=r,[l,t,u,v]=bounds,w=u-l,d=v-t,x=(l+u)/2,z=(t+v)/2
  const nx=Math.round(w/.6096),nz=Math.round(d/.6096),dx=w/nx,dz=d/nz
  m.box(x,y+.045,z,w,.09,d,0xebe9e2,PLASTER)
  for(let i=1;i<nx;i++)m.box(l+i*dx,y-.004,z,.017,.014,d,frame,STEEL)
  for(let j=1;j<nz;j++)m.box(x,y-.004,t+j*dz,w,.014,.017,frame,STEEL)
  for(let i=1;i<nx-1;i+=4)for(let j=1;j<nz-1;j+=4){
    const X=l+(i+1)*dx,Z=t+(j+.5)*dz
    if(i%12===5&&j%12===5){
      m.box(X,y-.009,Z,2*dx-.019,.021,dz-.027,0xbcbeb9,PAINT)
      for(const s of [-1,1])for(let k=0;k<4;k++)
        m.box(X+s*dx*.492,y-.022-k*.012,Z,dx-.056-k*.109,.014,dz-.057-k*.11,k%2?frame:0x686969,STEEL)
      continue
    }
    m.box(X,y-.013,Z,2*dx-.021,.029,dz-.019,silver,STEEL)
    m.box(X,y-.027,Z,2*dx-.058,.024,dz-.066,0xfff7e7,LIGHT)
    if(long){
      for(let k=-5;k<=5;k++)m.box(X+k*.1,y-.047,Z,.009,.024,dz-.061,0xcdcfcb,STEEL)
      m.box(X,y-.048,Z,2*dx-.061,.028,.018,0xb9b9b6,STEEL)
    }
  }
  for(const s of [-1,1])m.post(x+s*w*.212,y-.017,z+s*d*.268,.018,.146,0xbfbfb8,16,.146,SLATS)
}

export function avDesk(r:Room,x:number,z:number,a:number,w:number,y=0,light=true){
  const {m}=r,color=light?0xd3d0c8:0x4c5055
  m.frame(x,y,z,a,()=>{
    m.box(0,.479,0,w,.874,.621,color,PAINT)
    m.box(0,.946,0,w+.067,.056,.679,light?0xeae9e4:0x76757a,PAINT)
    m.box(0,.048,0,w-.093,.096,.586,dark,STEEL)
    m.box(-w*.006,.503,.312,.016,.841,.014,0x55565a,STEEL)
    for(const s of [-1,1])m.box(.055*s,.732,.32,.062,.013,.015,silver,STEEL)
    m.box(.246,.722,-.311,Math.min(.622,w*.44),.234,.027,dark,SLATS)
    m.box(-.225,.978,-.242,.398,.023,.129,dark)
    m.box(.413,.986,.012,.167,.049,.19,ink)
    m.tube([.413,1.005,.013],[.408,1.212,.002],.016,.016,dark,7)
    m.tube([.408,1.212,.002],[.362,1.363,-.167],.014,.014,dark,7)
    m.box(.361,1.363,-.192,.053,.056,.111,0x44534a)
  })
  r.prop('display',...local(x,z,a,-.224,.037),a+pi,y+.973,.817)
  r.block(x,z,w+.041,.651,a,1.016+y)
}

// The projection roll fits above a writing surface. The screen sits
// ahead of the marker trough, so slides never clip through that surface.
export function roll(r:Room,name:string,x:number,z:number,a:number,w:number,h:number,y:number,ceiling:number,control:Pt,base=0,idle=chalk,twin=false,retract=false,output?:{available:boolean,sync?:()=>void}){
  const {m}=r
  presentation(r,x,z,a,w,y,h,control,base,undefined,[],{retract,output})
  r.screens[r.screens.length-1].owner=name
  r.block(x,z,w+.224,.144,a,y+h/2+.176)
  m.frame(x,0,z,a,()=>{
    if(!retract)m.box(0,y,0,w+.089,h+.128,.04,ink,PAINT)
    if(!retract)m.box(0,y,.031,w,.999*h,.032,idle)
    m.box(0,y+h/2+.117,-.013,w+.253,.143,.197,frame,STEEL)
    if(!retract)m.box(0,y-h/2-.053,.017,w+.112,.061,.067,ink,STEEL)
    for(const offset of twin?[-.458,.458]:[0]){
      m.box(offset+.014,ceiling-.123,3.896,.061,.253,.061,silver,STEEL)
      m.box(offset+.014,ceiling-.309,3.896,.536,.144,.364,0x414649,PAINT)
      m.box(offset-.013,ceiling-.332,4.078,.421,.072,.012,dark,SLATS)
      m.box(offset-.156,ceiling-.315,3.695,.113,.104,.046,ink)
      m.box(offset-.156,ceiling-.318,3.667,.082,.073,.012,0xeff5ee,LIGHT)
    }
  })
}

export function wallClock(r:Room,x:number,z:number,a:number,y=2.487){
  const {m}=r
  m.frame(x,y,z,a,()=>{
    m.tube([0,0,-.035],[0,0,.035],.186,.186,0x292b2a,24)
    m.tube([0,0,.035],[0,0,.047],.169,.169,chalk,24)
    m.box(0,.063,.055,.013,.129,.014,ink)
    m.box(-.048,0,.055,.102,.017,.014,ink)
  })
}

export function looseBank(r:Room,name:string,table:Pt,a:number,count:number,pitch:number,blue=false,aisle?:Pt,chair?:string){
  const [x,z]=table,{m}=r,w=count*pitch,step=blue?2:3
  m.frame(x,0,z,a,()=>{
    for(let j=0;j<count;j+=step){
      const seats=Math.min(step,count-j),length=pitch*seats
      const u=-w/2+(j+seats/2)*pitch
      m.box(u,.723,0,length-.012,.043,.596,chair?0x3b3530:0x696966,STEEL)
      m.box(u,.742,0,length-.016,.032,.591,blue&&chair?0xe6c895:0xede8dd,PAINT)
      for(const s of [-1,1]){
        const u0=u+s*(length/2-.061)
        m.box(u0,.358,.015,.048,.689,.092,blue?frame:silver,STEEL)
        m.box(u0,.038,.007,.046,.043,.534,blue?frame:silver,STEEL)
        for(const k of [-1,1])m.box(u0,.021,k*.244,.061,.043,.058,ink)
      }
    }
  })
  r.block(...local(x,z,a,0,-.194),w-.018,.965,a,.823)
  r.row(()=>{
    for(let i=0;i<count;i++){
      const u=(i-(count-1)*.5)*pitch,p=local(x,z,a,u,-.467)
      r.prop(chair??(blue?'chair-blue':'chair-black'),...p,a,0,1,name)
      if(blue&&!chair)m.frame(p[0],0,p[1],a,()=>{
        m.box(0,.464,.01,.449,.037,.43,0x4c9da6,UPHOLSTERY)
        m.box(0,.702,-.22,.433,.345,.102,0x459ead,PAINT)
        for(let j=0;j<4;j++)m.box(0,.602+j*.047,-.276,.29,.018,.013,0x2e686c)
      })
      if(r.rnd()<.042)r.prop('laptop',...local(x,z,a,u,.012),a,.761,.846)
    }
  },aisle)
}
