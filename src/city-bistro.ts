import {tableGroup} from './things/restaurant-seating/groups.ts'
import {BOARD,STEEL,UPHOLSTERY,WOOD,type Batch} from './mesh.ts'
import {ivory,pi,silver} from './furniture.ts'
import {local} from './geo.ts'
import {teaCup} from './tea.ts'
import type {Room} from './room.ts'

// Frame, cushion, tabletop and pedestal colours from the individual
// dining rooms. Chair and tabletop positions also place the diners.
const palette={
  jollof:[0x563629,0xf3e4c5,0xcc6d27,0x292828],
  cafe:[0xe1c193,0x2e573f,0xd2a26d,0x393331],
  king:[0x39342e,0xc99768,0xd5ac7c,0x292928],
  shawarma:[0xd9c8a4,0xb32838,0xe8e6df,0x272626],
  tea:[0xc8b697,0xede2ce,0xebdfc6,0xb5b5ac],
  fruitie:[0x4a3525,0xa6b744,0x804925,0x393331],
  noodle:[0x282828,0x4c3325,0xd5af7c,0x242321],
  dumpling:[0x4d2c1e,0x8e603c,0x75462d,0x292421],
  ramen:[0x563b24,0x302826,0xb98a59,0x2a2722],
  sushi:[0x292627,0xa93638,0x6c3826,0x252527]
}
type Style=keyof typeof palette
function chair(m:Batch,style:Style){
  const [wood,cushion]=palette[style],wide=style==='sushi'||style==='fruitie'
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      m.tube([s*.218,.016,t*.221],[s*.178,.426,t*.176],.017,.023,wood,6,WOOD)
    }
    m.box(0,.408,s*.169,.427,.06,.036,wood,WOOD)
    m.box(s*.187,.617,-.189,.031,.428,.04,wood,WOOD)
  }
  m.box(0,.456,0,.445,.062,.429,cushion,UPHOLSTERY)
  m.box(0,wide?.731:.782,-.198,.411,wide?.328:.213,.051,wide?cushion:wood,wide?UPHOLSTERY:WOOD)
  for(const s of [-1,1])m.box(.214*s,.765,-.178,.037,.173,.046,wood,WOOD,s*.28)
  if(style==='shawarma')m.box(0,.795,-.165,.393,.115,.024,ivory)
}

export function cafeTable(r:Room,x:number,z:number,a:number,style:Style,seats=2,occupied=0,bench=0){
  const finishGroup=tableGroup(r,'cafeTable',x,z,a,seats===2?.753:1.389,.774,.7615)
  const {m}=r,[,,top,post]=palette[style]
  const w=seats===2?.753:1.389,tea=style==='tea'||style==='cafe'
  m.frame(x,0,z,a,()=>{
    for(const s of seats===4?[-1,1]:[0]){
      m.box(s*.371,.026,0,.492,.047,.491,post,STEEL)
      m.post(s*.371,.048,0,.664,.051,post,9)
    }
    m.box(0,.728,0,w,.067,.774,top,BOARD)
    for(let i=0;i<seats/2;i++)for(const s of [-1,1]){
      const u=w*((i+.5)/(seats/2)-.5),v=s*.592,yaw=s>0?pi:0
      const guest=(occupied&(1<<(i*2+(s>0?1:0))))!==0
      if(bench!==s)m.frame(u,0,v,yaw,()=>chair(m,style))
      const p=local(x,z,a,u,v)
      if(guest)r.patron('dining',...p,a+yaw)
      else r.seat(...p,a+yaw)
      if(guest&&tea)teaCup(m,u,.766,s*.239,style==='tea'?0xb99754:0xcc9472,true)
      if(style==='sushi'||style==='fruitie'||style==='ramen'||style==='noodle'||style==='dumpling'){
        m.box(u,.772,s*.171,.291,.022,.192,ivory)
        for(const k of [-1,1])m.box(u,.797,s*.295+k*.009,.227,.009,.009,0x523625)
        if(guest&&(style==='sushi'||style==='fruitie'))for(const k of [-1,1]){
          m.box(u+k*.064,.801,s*.172,.066,.041,.127,0xfff1da)
          m.box(u+k*.064,.833,s*.172,.078,.024,.141,k>0?0xff885c:0x9a3630)
        }
      }
    }
    const b=style==='cafe'?w*.213:0
    m.box(b,.819,0,.163,.108,.096,style==='cafe'?0x765038:0xb5b2ac,BOARD)
    m.box(b,.879,0,.124,.058,.036,ivory)
    if(style==='cafe'){
      m.post(b+.139,.766,.008,.139,.046,0x4f4239,8)
      for(let j=-1;j<=1;j++)m.box(b+.139+.016*j,.908,.01,.012,.216,.013,silver)
    }
  })
  r.block(x,z,w+.048,1.557,a,.856,false)
  finishGroup()
}
