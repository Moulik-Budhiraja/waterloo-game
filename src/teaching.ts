import {layoutLabel} from './things/campus-building-registry/presentation.ts'
// Measured classroom footprints, with movable and fixed fit-outs.
import {insideDistance} from './layout.ts'
import {pods} from './flexible.ts'
import {board} from './classroom.ts'
import type {TeachingSpace} from './data.ts'
import {pi,half,ink,ivory,oak,silver} from './furniture.ts'
import {local,clamp,type Pt,type Ring} from './geo.ts'
import {CARPET,STEEL,WOOD,PAINT,LIGHT,SLATS,PLASTER} from './mesh.ts'
import {raked,type Aisle} from './raked.ts'
import {projection} from './theatre.ts'
import type {Room} from './room.ts'

type Style={top?:number,walls?:number,chair?:string,green?:boolean,carpet?:number,accent?:number,
  lecternOffset?:number,extraRear?:number}
export function lectern(r:Room,x:number,z:number,a:number,w:number,tall:number,code:string,style:Style={},lecturer=true){
  const m=r.m,p=(u:number,v:number)=>local(x,z,a,u,v)
  const size=Math.min(w*.65,Math.max(1.93,(tall-1.172)*1.921)),h=size*.514
  const y=Math.min(tall-h/2-.264,1.537+h*.5)
  board(r,...p(0,-.11),a,w-.152,style.green??true,1.542)
  const equip=Math.min(1.247,w*.188),X=-w*.319+(style.lecternOffset??0),Z=w>7.13?1.416:1.119
  projection(r,x,z,a,size,y,h,'',p(X-equip*.28,Z-.451))
  r.screens[r.screens.length-1].owner=code
  const [at,depth]=p(X,Z)
  m.frame(at,0,depth,a,()=>{
    m.box(0,.494,0,equip,.972,.544,0x424344,PAINT)
    m.box(0,.999,0,equip+.072,.052,.606,style.top||oak,WOOD)
    m.box(0,.561,.279,equip-.08,.741,.044,style.accent||0x61605a,SLATS)
    m.box(0,.112,0,equip+.012,.141,.566,ink,PAINT)
    if(equip>.96){
      m.post(-.36,1.025,.035,.262,.019,ink)
      m.tube([-.36,1.287,.035],[-.296,1.482,-.173],.014,.014,ink,7)
      m.tube([-.296,1.482,-.173],[-.266,1.499,-.212],.024,.027,ink,7)
    }
  })
  r.block(at,depth,equip+.062,.621,a,1.086)
  r.prop('display',...p(X-.043,Z+.012),a+pi,1.024,.773)
  if(lecturer)r.patron('stand',...p(X+equip*.49,Z-.61),a)
  const [u,v]=p(.174,w>.75?Math.min(4.35,w*.53):3.242)
  m.frame(u,tall,v,a,()=>{
    m.box(0,-.118,0,.086,.245,.086,0x595959,STEEL)
    m.box(0,-.326,0,.521,.177,.391,0xece8df,PAINT)
    m.post(-.132,-.266,-.171,.058,.062,ink)
    m.box(-.132,-.322,-.201,.116,.107,.028,0xf7f5d9,LIGHT)
  })
}
function banks(width:number,qty:number,maximum:number){
  // An aisle has to line up through the fullest row as well as the
  // narrower ones. Neither half of a split table can crowd its chairs.
  const groups=maximum>6&&width-.99>=Math.ceil(maximum/2)*2*.543?2:1
  const net=width-(groups-1)*.99
  return Array.from({length:groups},(_,i)=>{
    const n=Math.floor((qty+i)/groups)
    return {u:(i-(groups-1)*.5)*(net/groups+.99),n,w:Math.min(n*.729,net/groups)}
  })
}
export function teach(r:Room,space:TeachingSpace,style:Style={}){
  const {id,capacity:count,layout,box:[x0,z0,x1,z1],doors}=space
  const a=space.a*half
  const x=(x0+x1)/2,z=(z0+z1)/2,w=(space.a%2?z1-z0:x1-x0)-.135,d=(space.a%2?x1-x0:z1-z0)-.12
  const p=(u:number,v:number)=>local(x,z,a,u,v)
  const ref=r.l.b.ref==='PSE'?'E7':r.l.b.ref
  const name=ref+' '+id
  r.zone(name,x,z,w+.19,d+.18,a)
  r.carpet(x,z,w,d,style.carpet??0x757378,a)
  if(layout==='FLEX'){
    pods(r,x,z,a,w,d,count,name)
    lectern(r,...p(0,-d*.5+.222),a,w-.412,r.h,name,{...style,green:false,top:0xbcbea9},false)
    return
  }
  const M=r.m
  const sw=style.top??0xddc098
  const platform=space.rise??0
  const loose=layout==='STC'||layout==='SEM'||layout==='LTA'
  const screenWidth=w-.309,front=-d/2
  const touches=(side:number)=>doors.some(([x,z,yaw])=>Math.cos(half*(space.a+side-yaw))>.98)
  const nearSide=touches(1)||touches(-1)
  const rear=(touches(0)?1.161:nearSide?.954:.556)+(style.extraRear??0)
  const margin=Math.min(1.238,Math.max(.87,w*.102))
  const usable=w-2*margin
  const target=Math.max(1,Math.floor(usable/(loose?.625:.589)))
  const preferred=Math.ceil(count/target)
  // A board-only seminar has no projecting lectern. Keep the additional
  // row it makes room for, rather than overlapping neighbouring chairs.
  const compact=loose&&!platform&&count<28
  const head=compact?1.123:loose?1.754:2.298
  const rows=space.rows??Math.max(2,Math.min(preferred,Math.floor((d-rear-(compact?head:1.681))/(loose?.914:.89))))
  const last=d/2-rear
  const row=Math.min(loose?1.159:1.145,(d-rear-head)/rows)
  const start=last-row*rows
  if(platform){
    const contours:Ring[]=Array.from({length:rows+1},(_,j)=>{
      const v=start+j*row
      return [p(-usable/2,v),p(usable/2,v)]
    })
    const aisles:Aisle[]=[]
    for(const s of [-1,1]){
      const u=s*(w-margin)/2
      aisles.push({from:p(u,start),to:p(u,last),width:margin,steps:Math.max(rows,Math.ceil(platform/.173)),open:true})
    }
    raked(r,{lower:r.level,upper:r.level,base:r.y+.016,rise:platform,capacity:count,name,aisles,
      banks:[{contours,table:layout.startsWith('FT')&&layout!=='FTA',chair:layout==='FTA'?'al-tablet':'swivel',
        trim:sw,scale:clamp(usable*rows/(count*.624),.862,1),floor:style.carpet??0x6c6966,floorKind:CARPET}]})
    const [X,Z]=p(0,last+rear*.5)
    M.box(X,platform*.5+.008,Z,w,platform+.016,rear+.014,style.carpet??0x757378,CARPET,a)
    r.decks.push((u,v)=>{
      const [i,j]=local(0,0,-a,u-x,v-z)
      if(Math.abs(i)<w/2+.105&&j>last-.021&&j<=d/2+.119)return platform+.016
    })
  }else{
    const gap=layout==='SEM'?.601:.489
    for(let j=0;j<rows;j++){
      const v=start+row*(j+.243),qty=Math.round((j+1)*count/rows)-Math.round(j*count/rows)
      for(const bay of banks(usable,qty,Math.ceil(count/rows))){
        if(!bay.n)continue
        const {u,w:span}=bay
        const [U,V]=p(u,v)
        M.frame(U,0,V,a,()=>{
          M.box(0,.736,0,span,.049,gap,sw,WOOD)
          M.box(0,.703,0,span-.019,.025,gap-.011,0x413630,PAINT)
          const legs=Math.ceil(span/2.465)
          for(let i=0;i<=legs;i++){
            const off=(i/legs-.5)*(span-.217)
            M.box(off,.351,0,.062,.7,.118,0x47474a,STEEL)
            M.box(off,.031,0,.066,.049,gap-.037,silver,STEEL)
          }
        })
        r.block(...p(u,v+.192),span,gap+.414,a,.966)
        r.row(()=>{
          for(let k=0;k<bay.n;k++){
            const off=u+((k+.5)/bay.n-.5)*span
            const at=p(off,v+Math.min(row*.474,.524))
            r.prop(style.chair||'chair-black',...at,a+pi,0,1,name)
            if(style.chair==='chair-grey')r.seat(...at,a+pi)
            if((j*3+k*7)%17===3)r.prop('laptop',...p(off,v),a+pi,.763)
          }
        },u?p(0,v):undefined)
      }
    }
  }
  if(count>=28)lectern(r,...p(0,front+.21),a,screenWidth,r.h,name,style,row>.874&&count>69)
  else board(r,...p(0,front+.111),a,w*.87,false)
  const band=style.accent||0x525c60
  for(const s of [-1,1]){
    const [x,z]=p((w/2-.012)*s,0)
    M.box(x,r.h-.116,z,.061,.218,d,band,PLASTER,a)
    if(count>72&&r.h>3.49)M.box(x,r.h-.45,z,.056,.314,d*.788,style.walls??0xe3dacc,SLATS,a)
  }
  // Identify each classroom from the passage, on the corridor side of
  // the jamb. Leave neighbouring paired leaves as a single sign.
  const tags:Pt[]=[]
  for(const [u,v,q] of doors){
    if(insideDistance(u,v,r.outer)<.584)continue
    if(tags.some(([X,Z])=>Math.hypot(X-u,Z-v)<1.382))continue
    const yaw=q*half
    const plate=layoutLabel(r.l.b.ref,String(id))?.text??name
    r.label(plate,...place(u,v,yaw,.141),.963,.247,yaw,style.accent??0x343b3f,ivory)
    tags.push([u,v])
  }
}
function place(u:number,v:number,a:number,d:number):[number,number,number]{
  const [x,z]=local(u,v,a,0,d)
  return [x,2.534,z]
}
export function classes(r:Room,style:Style={}){
  const spaces=r.plan.data.assembly?.[r.l.b.ref+'-'+r.level]?.[4]
  for(const room of spaces||[])teach(r,room,style)
}
