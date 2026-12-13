import {presentation} from './lecture.ts'
import {local,type Pt} from './geo.ts'
import {ink,ivory,pi,half,silver} from './furniture.ts'
import {LIGHT,STEEL,PAINT,BOARD,WOOD,CARPET,PLASTER,UPHOLSTERY,tint} from './mesh.ts'
import type {Room} from './room.ts'

type Rake={
  lower:number,from:Pt,to:Pt,rise:number,rows:number,aisle:number,
  banks:number[],pitch:number,steps:number,chair?:string,skirt?:number,
  upperSeats?:boolean,tag?:string,screen?:boolean,seatScale?:number
}
// A theatre is a single volume shared by two floor drawings. In the local
// frame the screen is to the north and both stairs climb toward the rear.
// Rows and intermediate treads use the same two datums as the player.
export function theatre(r:Room,config:Rake){
  const {lower,from,to,rise,rows,aisle,banks,pitch,steps,chair='auditorium',skirt=0x57595c,seatScale=1}=config
  const upper=r.level===lower+1
  if(!upper&&r.level!==lower)return
  const {m}=r
  const a=Math.atan2(to[0]-from[0],to[1]-from[1])
  const length=Math.hypot(to[0]-from[0],to[1]-from[1]),run=length/rows,riser=rise/rows
  const total=banks.reduce((s,v)=>s+v*pitch,0)+(banks.length+1)*aisle
  const world=(x:number,z:number)=>r.world(...local(...from,a,x,z))
  const base=r.y-(upper?rise:0)
  if(config.tag)r.zone(config.tag,...local(...from,a,0,length*.5),total,length,a)
  let x=-total/2
  for(let i=0;i<=banks.length;i++){
    const centre=x+aisle*.5
    if(!config.upperSeats){
      const bottom=world(centre,0),top=world(centre,length)
      r.stairs.push({bottom,top,width:aisle,lower,y:base,rise,landing:0})
      for(const s of [-1,1]){
        const u=centre+s*aisle*.5
        const left=world(u,0),right=world(u,length)
        r.barriers.line(left,right,.048,base-.15,base+rise+1.31,false,r.l)
        r.marks.push([...left,...right,1.203])
      }
    }
    if(!upper)m.frame(...[from[0],0,from[1],a] as const,()=>{
      for(let k=0;k<rows*steps;k++){
        const z=k*run/steps,y=(k+1)*riser/steps
        m.box(centre,y-.5*riser/steps,z+run/steps/2,aisle+.008,riser/steps+.017,run/steps+.017,skirt,CARPET)
        m.box(centre,y+.003,z+.022,aisle-.048,.014,.052,0xd4d4d1,STEEL)
        for(const s of [-1,1])m.box(centre+s*(aisle*.5-.096),y-.036,z-.007,.078,.021,.017,0xffedc1,LIGHT)
      }
      const side=i===banks.length?1:-1
      const u=centre+side*(aisle*.5-.023)
      for(let j=0;j<=rows;j++){
        const y=j*riser,z=j*run
        m.box(u,y+.498,z,.036,1.027,.034,ink,STEEL)
        if(j<rows)m.tube([u,y+1.003,z],[u,y+1.003+riser,z+run],.023,.023,ink,8,STEEL)
      }
    })
    x+=aisle
    if(i===banks.length)break
    const count=banks[i],w=pitch*count,mid=x+w/2
    const block=(z:number)=>{
      const l=world(x,z),v=world(x+w,z)
      r.barriers.line(l,v,.043,base-.15,base+rise+1.121,false,r.l)
      r.marks.push([...l,...v,1.09])
    }
    block(.154);block(length-.025)
    if(!upper){
      m.frame(from[0],0,from[1],a,()=>{
        for(let j=0;j<rows;j++){
          const z=run*(j+.5),y=riser*(j+1)
          m.box(mid,y-riser/2,z,w+.015,riser+.008,run+.012,skirt,CARPET)
          m.box(mid,y-.086,z-run*.5,w,.16,.054,tint(skirt,1.65),STEEL)
          m.box(mid,y+.008,z-run*.5+.017,w,.022,.034,silver,STEEL)
          r.row(()=>{
            for(let k=0;k<count;k++){
              const [u,v]=local(...from,a,x+(k+.5)*pitch,z+.031)
              r.prop(chair,u,v,a+pi,y,seatScale)
              if(r.rnd()<.161)r.patron('seated',u,v,a+pi,y)
              else r.seat(u,v,a+pi,y)
            }
          })
        }
        m.box(mid,rise+.172,length-.045,w,.344,.092,skirt,STEEL)
        m.box(mid,rise+.389,length-.062,w,.056,.089,silver,STEEL)
      })
    }
    x+=w
  }
}

export function cinemaChair(m:Room['m']){
  m.box(0,.219,-.049,.084,.432,.22,0x303437,STEEL)
  m.box(0,.024,0,.244,.048,.411,ink,STEEL)
  m.box(0,.439,.022,.462,.102,.429,0x454852,UPHOLSTERY)
  m.box(0,.728,-.183,.482,.503,.126,0x3c3f46,UPHOLSTERY)
  m.box(0,.973,-.189,.415,.081,.128,0x42454d,UPHOLSTERY)
  for(const s of [-1,1]){
    m.box(s*.26,.383,-.054,.058,.483,.246,0x292b32)
    m.box(s*.26,.649,.003,.064,.054,.36,0x383a40,PAINT)
  }
}

export function projection(r:Room,x:number,z:number,a:number,w:number,y:number,h:number,name:string,control?:Pt,base=0){
  presentation(r,x,z,a,w,y,h,control,base)
  const m=r.m
  // The camera rises slightly as it approaches a wall. Keep that extra
  // headroom clear of the screen and low speakers without blocking feet.
  const sight=(u:number,span:number,height:number,depth:number)=>{
    r.sight.box(...r.world(...local(x,z,a,u,0)),span,depth,r.yaw+a,r.y+y-height/2-.228,height+.228,true,r.l)
  }
  sight(0,w+.289,h+.495,.266)
  m.frame(x,y,z,a,()=>{
    m.box(0,0,0,w+.189,h+.319,.121,0x292d33)
    m.box(0,0,.061,w,h,.018,0xd2d3cb)
    m.face(0,0,.074,w-.03,h-.03,0xe0e8e6,LIGHT)
    m.box(0,h*.5+.18,0,w+.289,.135,.266,ivory)
    m.box(0,-h*.5-.042,.014,w+.072,.081,.18,silver,STEEL)
    if(name)r.label(name,0,h*.056,.079,w*.754,h*.344,0,0xe4ece9,0x232c36)
    for(const side of [-1,1]){
      sight(side*(w*.5+.48),.351,.724,.318)
      m.box(side*(w*.5+.48),0,0,.351,.724,.282,0x27282a)
      for(const v of [.16,-.146])m.box(side*(w*.5+.48),v,.147,.26,.238,.02,0x1f2125,UPHOLSTERY)
    }
  })
}
