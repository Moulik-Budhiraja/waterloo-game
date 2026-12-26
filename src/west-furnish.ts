import {tableGroup} from './things/restaurant-seating/groups.ts'
import {fixed as boardText} from './things/localized-text-system/screen.ts'
import {local} from './geo.ts'
import {Batch,LIGHT,STEEL,WOOD,UPHOLSTERY,SLATS,PANEL,STONE,tint} from './mesh.ts'
import {cup,book} from './furniture.ts'
import type {Room} from './room.ts'
import {cream,pi,half,iron,gold,trim,wood} from './west-shell.ts'
import {light} from './park-club-kit.ts'

export const aqua=0x359fb0,lime=0xabcf49,umber=0x513d36
export function pendant(m:Batch,x:number,z:number,ceiling:number,y:number,r=.207){
  m.post(x,y,z,ceiling-y,.011,iron,6)
  m.post(x,y-.038,z,.091,r,0xdbdbca,12,r*.824,STEEL)
  m.post(x,y-.065,z,.041,r*.907,0xfff0ce,12,r*.899,LIGHT)
  m.post(x,y+.043,z,.121,r*.653,0xbdb9ac,10,r*.276,STEEL)
}
export function panelLights(r:Room,x:number,z:number,n:number,k:number,dx:number,dz:number,h=r.h-.12){
  for(let i=0;i<n;i++)for(let j=0;j<k;j++){
    light(r.m,x+(i-(n-1)*.5)*dx,h,z+(j-(k-1)*.5)*dz,1.317,.572)
  }
}
export function panelFrame(r:Room,x:number,z:number,w:number,a:number,base:number,h:number,c=umber){
  const {m}=r
  m.frame(x,0,z,a,()=>{
    m.box(0,base+h*.5,0,w,h,.123,c,WOOD)
    for(const y of [base,base+h])m.box(0,y,.051,w+.047,.064,.062,c,WOOD)
    for(const k of [-1,1])m.box(k*w*.5,base+h*.5,.052,.046,h,.052,c,WOOD)
  })
}
export function notice(r:Room,x:number,z:number,w:number,a:number,name:string){
  const {m}=r
  panelFrame(r,x,z,w,a,.874,1.277)
  m.frame(x,0,z,a,()=>{
    m.face(0,1.516,.065,w-.062,1.193,0xbd955c)
    r.label(name,0,2.076,.085,w-.151,.162,0,umber,cream)
    for(let i=0;i<Math.floor(w/.274);i++){
      const u=(i-(Math.floor(w/.274)-1)*.5)*.268
      for(let j=0;j<2;j++){
        const y=1.664-j*.377+r.rnd()*.106
        m.face(u,y,.076,.218,.293,[0xf6f2d4,0xd0db69,0xaacbe1,0xf4bb7e,0xe9e0c9][(i+j*2)%5])
        m.face(u,y+.098,.077,.177,.049,0x704637)
        for(let k=0;k<4;k++)m.face(u,y+.033-.031*k,.077,.139+.039*r.rnd(),.007,0x686053)
      }
    }
  })
}
export function vend(r:Room,x:number,z:number,a:number,both=true){
  for(const s of both?[-1,1]:[1]){
    const [u,v]=local(x,z,a,both?s*.598:0,0)
    r.prop(s>0?'drinks':'vend',u,v,a)
    for(const side of r.block(u,v,1.128,.855,a,1.938))side.casing=true
    r.counter(s>0?boardText('city.counter.buy-a-drink'):boardText('city.counter.buy-a-snack'),...local(u,v,a,0,.588),s>0?'drink':'snack')
  }
}

export function softSeat(r:Room,x:number,z:number,a:number,c=aqua,w=.881){
  const {m}=r
  m.frame(x,0,z,a,()=>{
    m.box(0,.274,0,w,.264,.817,tint(c,.792),UPHOLSTERY)
    m.box(0,.401,.063,w-.106,.103,.658,c,UPHOLSTERY)
    m.box(0,.583,-.335,w,.702,.197,c,UPHOLSTERY)
    for(const k of [-1,1]){
      m.box(k*(w*.5-.066),.476,.04,.141,.391,.743,c,UPHOLSTERY)
      const u=k*(w*.5-.089)
      for(const z of [-.307,.307])m.box(u,.109,z,.031,.191,.031,trim,STEEL)
      m.box(u,.024,0,.034,.031,.636,trim,STEEL)
    }
  })
  r.block(x,z,w,.848,a,.911,false)
  if(r.rnd()<.246)r.patron('seated',...local(x,z,a,0,.087),a)
  else r.seat(...local(x,z,a,0,.087),a)
}

export function commonRoom(r:Room,x:number,z:number,a=0,c=aqua,coffee=true){
  const {m}=r
  if(coffee){
    m.post(x,.393,z,.058,.684,0xca995b,18,.684,WOOD)
    for(let j=0;j<3;j++){
      const [u,v]=local(x,z,a+j*pi*2/3,.534,0)
      m.box(u,.198,v,.068,.397,.068,iron,STEEL)
    }
    r.block(x,z,1.137,1.131,a,.48,false)
    if(r.rnd()<.653)book(m,x-.173,.426,z+.133,a+.442,0xa76546)
    else r.prop('laptop',x,z,a,.427)
    if(r.rnd()<.653)cup(m,x+.357,.427,z+.111)
  }
  for(const s of [-1,1]){
    softSeat(r,...local(x,z,a,s*1.478,.251),a-s*half-.181*s,c)
    softSeat(r,...local(x,z,a,s*.572,-1.33),a-s*.179,c)
  }
}

export function cafeChair(r:Room,x:number,z:number,a:number,c:number,study=false,rate=.192){
  const {m}=r
  m.frame(x,0,z,a,()=>{
    m.box(0,.459,0,.463,.038,.441,c)
    m.box(0,.662,-.209,.459,.391,.042,c)
    for(const k of [-1,1]){
      m.box(k*.212,.454,0,.024,.046,.441,trim,STEEL)
      for(const j of [-1,1])m.box(k*.211,.226,j*.197,.024,.45,.024,trim,STEEL)
    }
    m.box(0,.867,-.212,.459,.029,.042,0xbc9668,WOOD)
  })
  r.block(x,z,.457,.444,a,.884,false)
  if(r.rnd()<rate)r.patron(study?'study':'dining',x,z,a)
  else r.seat(x,z,a)
}
export function cafeRow(r:Room,x:number,z:number,a:number,chairs:number,c:number,seat:number,study=false){
  const finishHall=study?undefined:tableGroup(r,'hall',x,z,a,chairs*.849,.872,.7675)
  const {m}=r,w=chairs*.849
  m.frame(x,0,z,a,()=>{
    const n=Math.ceil(chairs/2)
    for(let i=0;i<n;i++){
      const u=w*((i+.5)/n-.5)
      m.box(u,.717,0,w/n-.005,.064,.864,0xb58659,WOOD)
      m.box(u,.752,0,w/n-.006,.031,.872,c)
      for(const k of [-1,1])for(const j of [-1,1])m.box(u+k*(w/n*.5-.087),.346,.348*j,.039,.691,.04,iron,STEEL)
    }
  })
  r.block(x,z,w,.871,a,.771,false)
  for(let i=0;i<chairs;i++){
    const u=(i-(chairs-1)*.5)*.849
    for(const k of [-1,1]){
      const turn=a+(k>0?pi:0)
      cafeChair(r,...local(x,z,a,u,k*.679),turn,seat,study)
      const [px,pz]=local(x,z,a,u,k*.219)
      if(study&&r.rnd()<.197)r.prop('laptop',px,pz,turn+pi,.774)
      else if(r.rnd()<.134)cup(m,px,.775,pz)
      else if(!study&&r.rnd()<.094){
        m.post(px,.771,pz,.019,.138,cream,12,.15)
        m.post(px,.79,pz,.021,.102,0xb56b36,10,.081)
      }
    }
  }
  finishHall?.()
}
export function writingBoard(r:Room,x:number,z:number,w:number,a:number){
  const m=r.m
  m.frame(x,0,z,a,()=>{
    m.box(0,1.486,0,w,1.355,.049,trim,STEEL)
    m.box(0,1.49,.032,w-.053,1.286,.03,0xf3f1e6)
    m.box(0,.817,.081,w,.046,.207,trim,STEEL)
    for(let j=0;j<3;j++)m.box(.161*j,.857,.128,.106,.023,.031,[0x242729,0xac3324,0x246faa][j])
  })
}

export function serviceDesk(r:Room,x:number,z:number,a:number,width:number,title:string){
  const m=r.m,w=width
  m.frame(x,0,z,a,()=>{
    m.box(0,.494,0,w,.978,.802,wood,WOOD)
    m.box(0,1.042,0,w+.128,.121,.951,0x645649,STONE)
    m.box(0,.072,.41,w,.144,.043,iron)
    m.box(0,.843,.425,w,.072,.065,gold)
    r.label(title,0,.524,.419,Math.min(2.319,w*.682),.371,0,wood,cream)
    m.box(0,3.169,-.321,w+1.02,.39,2.44,0xa57046,WOOD)
    m.box(0,2.979,-.321,w+.918,.069,2.324,cream,PANEL)
    for(const k of [-1,1]){
      for(const j of [-1,1])m.post(k*w*.404,3.34,-.321+j*.864,r.h-3.34,.027,iron,7,.027,STEEL)
      m.post(k*w*.292,2.928,.207,.039,.116,0xfff1cb,8,.108,LIGHT)
      m.box(k*w*.492,1.511,-1.46,.129,2.961,.134,umber,WOOD)
    }
    m.box(0,1.248,-1.914,w,2.477,.421,0xb98054,WOOD)
    m.box(0,1.415,-1.694,w-.114,1.724,.045,0x56382c)
    for(let i=0;i<=5;i++)m.box(0,.559+i*.345,-1.563,w,.031,.313,0xc59862,WOOD)
    const n=Math.floor(w/.361)
    for(let j=0;j<=n;j++){
      const u=w*(j/n-.5)
      m.box(u,1.416,-1.548,.027,1.739,.332,0xc59862,WOOD)
      if(j<n)for(let i=0;i<5;i++)if(r.rnd()<.51)m.box(u+.164,.61+i*.345,-1.565,.258,.082,.216,cream)
    }
  })
  r.block(x,z,w+.155,.971,a,1.103,false)
  r.block(...local(x,z,a,0,-1.732),w+.13,.717,a,2.639)
  for(const k of [-1,1])r.prop('display',...local(x,z,a,w*k*.297,0),a+pi,1.108)
  r.patron('counter',...local(x,z,a,-w*.172,-.932),a)
}
