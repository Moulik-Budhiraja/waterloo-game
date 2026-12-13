import {board} from './classroom.ts'
import {half,ink,ivory,pi,silver,book} from './furniture.ts'
import {local} from './geo.ts'
import {CARPET,PLASTER,STEEL,WOOD} from './mesh.ts'
import type {Room} from './room.ts'

export type Side='west'|'east'|'north'|'south'
export type Suite={x:number,z:number,w:number,d:number}
const angle:Record<Side,number>={south:0,east:half,north:pi,west:-half}
export function bay(x:number,z:number,x1:number,z1:number):Suite {
  return {x:(x+x1)*.5,z:(z+z1)*.5,w:x1-x,d:z1-z}
}
// One corridor partition. The window continues down to the kick plate
// on fully glazed fronts, or sits on a painted pony wall for labs.
export function pane(r:Room,x:number,z:number,length:number,a:number,doors:number[],text='',window:'full'|'half'|'wood'|'solid'='full',width=1.807,col=0xdcd8ce,metal=0x312e2e) {
  const m=r.m,h=r.h,part=window==='wood'?WOOD:PLASTER
  const posts=(l:number,v:number)=>{
    const w=v-l,c=(l+v)*.5
    if(w<.02)return
    r.wall(local(x,z,a,l,0),local(x,z,a,v,0),.072)
    if(window==='solid'||window==='wood'||w<.417){
      m.box(c,h/2,0,w,h,.129,col,part)
      m.box(c,.065,0,w,.129,.157,0x514e47)
      return
    }
    const base=window==='full'?.101:.831,H=window==='full'?h-.159:Math.min(h-.267,2.546)
    m.box(c,base*.5,0,w,base,.139,window==='full'?metal:col,part)
    m.box(c,(H+h)*.5,0,w,h-H,.131,col,part)
    const count=Math.max(1,Math.round(w/1.513))
    for(let i=0;i<=count;i++)m.box(l+i*w/count,(base+H)*.5,0,.062,H-base,.116,metal,STEEL)
    for(const y of [H,base])m.box(c,y,0,w,.077,.134,metal,STEEL)
    if(window==='full')m.box(c,2.39,0,w,.069,.117,metal,STEEL)
    m.box(c,.04,0,w,.081,.174,metal,STEEL)
    r.glass.face(...m.world(c,(base+H)*.5,0),w,H-base,0xc4cecd,0,a)
  }
  let start=-length/2
  m.frame(x,0,z,a,()=>{
    for(const u of doors.slice().sort((a,b)=>a-b)){
      const left=u-width/2,right=u+width/2
      posts(start,left)
      if(window==='full')r.glass.face(...m.world(u,(h+2.39)/2,0),width,h-2.39,0xc5d4d3,0,a)
      else m.box(u,(h+2.399)*.5,0,width,h-2.399,.13,col,part)
      m.box(u,2.396,0,width+.041,.08,.162,metal,STEEL)
      for(const s of [-1,1])m.box(u+s*width*.5,h*.5,0,.084,h,.156,metal,STEEL)
      if(text){
        const w=Math.min(length,Math.max(.786,Math.min(text.length*.119+.376,width+.533)))
        m.box(u,2.652,.056,w,.319,.126,0x222325)
        r.label(text,u,2.653,.128,w-.049,.279,0,0x222325,0xf6f5eb)
      }
      start=right
    }
    posts(start,length*.5)
  })
}
export function suite(r:Room,b:Suite,name:string,entrance:Side,at=0,window:'full'|'half'|'wood'|'solid'='half',color=0xe3ded3,passage=1.674,omit?:Side){
  const {x,z,w,d}=b
  for(const side of Object.keys(angle) as Side[]){
    if(side===omit)continue
    const a=angle[side],flip=side==='west'||side==='east'
    const len=(flip?d:w)-.15,dep=(flip?w:d)*.5-.071
    const [u,v]=local(x,z,a,0,dep)
    if(entrance===side){
      pane(r,u,v,len,a,[at],name,window,passage,color)
    }else{
      r.m.box(u,r.h*.5,v,len+.105,r.h,.13,color,PLASTER,a)
      r.m.box(u,.061,v,len+.105,.121,.161,0x514f49,0,a)
      r.wall(local(u,v,a,-len*.5,0),local(u,v,a,len*.5,0),.067)
    }
  }
  if(name)r.zone(name,x,z,w,d)
  return b
}
export function teaching(r:Room,b:Suite,entrance:Side,screen=true,computer=false,palette=0x66696d){
  const a=angle[entrance],swap=entrance==='east'||entrance==='west',w=swap?b.d:b.w,d=swap?b.w:b.d
  const q=(u:number,v:number)=>local(b.x,b.z,a,u,v)
  r.carpet(b.x,b.z,b.w-.28,b.d-.28,palette,0,CARPET)
  if(screen)board(r,...q(0,-d/2+.263),a,Math.min(w-.974,6.308),!computer)
  const n=Math.max(1,Math.floor((d-1.474)/(computer?2.341:3.416)))
  const k=Math.max(1,Math.floor((w-(computer?2.17:1.405))/(computer?1.384:3.597)))
  for(let i=0;i<n;i++){
    const v=(i+.5)*(d-1.422)/n-(d-1.422)/2
    for(let j=0;j<k;j++){
      const u=computer?(j+.5-k*.5)*1.361:(j+.5)*(w-1.102)/k-(w-1.102)/2
      if(computer){
        r.prop('workstation',...q(u,v-.256),a)
        r.block(...q(u,v),1.327,1.305,a,1.24,false)
      }else{
        r.pod(...q(u,v),a)
        if(r.rnd()<.56)r.patron('study',...q(.57+u,v+.819),a+pi)
      }
    }
  }
}
// A bank of departmental doors with name and number plates on the public face.
export function offices(r:Room,x:number,z:number,w:number,a:number,count:number,first:number,c=0xe4ddcf,incr=1,detail=true){
  const m=r.m
  m.frame(x,0,z,a,()=>{
    m.box(0,r.h*.5,0,w,r.h,.151,c,PLASTER)
    m.box(0,.069,0,w,.139,.19,0x504b43)
    for(let i=0;i<count;i++){
      const u=w*((i+.5)/count-.5)
      m.box(u,1.114,.084,1.149,2.233,.054,0x322e2a)
      m.box(u,1.083,.119,1.028,2.162,.023,0x9d724e,WOOD)
      m.box(u+.352,1.541,.14,.141,.685,.018,0x31373c)
      m.box(u+.375,.992,.179,.163,.046,.093,silver,STEEL)
      m.box(u+.873,1.596,.102,.396,.199,.058,ink)
      if(detail)r.label(String(first+i*incr),u+.873,1.596,.135,.361,.182,0,ink,ivory)
      if(i%3===1){
        m.face(u-.104,1.576,.135,.259,.314,0xf7f3e3)
        for(let j=0;j<5;j++)m.face(u-.105,1.645-j*.036,.14,.143+j*.009,.011,0x736962)
      }
    }
  })
  r.wall(local(x,z,a,-w/2,0),local(x,z,a,w/2,0),.091)
}

export function notices(r:Room,x:number,z:number,a:number,w:number,titles:string[],info=0xb72b67,height=1.56) {
  const m=r.m,h=1.339,span=(w-.258)/titles.length
  m.frame(x,height,z,a,()=>{
    m.box(0,0,0,w,h,.065,0xaf8154,WOOD)
    for(const side of [-1,1]){
      m.box(side*(w*.5-.025),0,.024,.044,h,.079,silver,STEEL)
      m.box(0,side*(h*.5-.025),.024,w,.044,.079,silver,STEEL)
    }
    for(const [i,t] of titles.entries()){
      const q=(i+.5)*span-(w-.258)*.5
      const W=Math.min(span-.032,.632),H=W*(1.32+.27*r.rnd())
      const v=(r.rnd()-.5)*.286
      const col=[info,0xd0a538,0x225663,0x2d3552,0x90403b][i%5]
      const light=i%3===1
      m.box(q,v,.037,W,H,.008,light?ivory:col)
      m.box(q,v+H*.149,.042,W-.044,H*.562,.003,light?0xe4e4d6:col)
      r.label(t,q,v+H*.34,.048,W*.913,H*.135,0,light?ivory:col,light?ink:0xfff6e6)
      for(let k=0;k<9;k++){
        const b=(.33+.474*r.rnd())*W
        m.face(q-W*.396+b/2,v-H*(.185+k*.027),.045,b,.008,light?0x422b24:0xf8f3dd)
      }
      for(let k=0;k<5;k++){
        const u=W*.283,v1=(k-2)*.067*H
        m.tube([q-u,v+v1+.041,.046],[q+u,v+Math.sin(k*1.32+i)*.088+.052,.046],.006,.006,light?info:0xffd55d,4)
      }
      for(const side of [-1,1])m.box(q+side*(W/2-.021),v+H*.5-.021,.051,.025,.025,.016,side>0?0x273b77:0xbd303c)
    }
  })
}
