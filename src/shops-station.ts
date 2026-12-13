import {Batch,GLASS,LIGHT,PAINT,PLASTER,SLATS,STEEL,STONE,type V} from './mesh.ts'
import {local} from './geo.ts'
import type {Edge,Layout} from './layout.ts'
import type {Physics} from './physics.ts'
import type {Signs} from './graphics.ts'
import {streetGlass} from './shops-arcade.ts'
import type {Tenant} from './shops-plan.ts'

const yellow=0xffd407,red=0xd72a1b,dark=0x343234,white=0xfaf9ed,black=0x16191b
export function gasPump(m:Batch,x:number,z:number,body=yellow,secondary=red){
  m.box(x,1.006,z,.586,1.763,1.092,0xcdccbe,STEEL)
  m.box(x,1.943,z,.686,.331,1.154,secondary)
  m.box(x,2.148,z,.691,.071,1.168,body)
  for(const s of [-1,1]){
    m.box(x+s*.294,1.476,z,.026,.521,.915,dark)
    m.box(x+s*.311,1.528,z,.016,.247,.314,0x7f989a,GLASS)
    m.box(x+s*.296,.564,z,.019,.774,1.088,body)
    m.box(x+s*.308,.911,z,.017,.141,1.085,secondary)
  }
}
// The roof is offset to the north, aligned to the pump islands. Coordinates
// are measured from the glass of the shop looking across the forecourt.
export function stationProps(l:Layout,e:Edge,t:Tenant,phys?:Physics,m?:Batch){
  function solid(x:number,z:number,w:number,d:number,h:number){
    phys?.outdoor.box(...local(e.x,e.z,e.yaw,x,z),w,d,e.yaw,l.b.base-.153,h+.152,true)
  }
  const x0=-1.775,z0=11.46
  if(m){
    const w=11.127,d=12.519
    m.box(x0,4.166,z0,w,.438,d,white,PLASTER)
    m.box(x0,4.457,z0,w+.075,.235,d+.075,yellow)
    m.box(x0,4.147,z0,w+.065,.167,d+.065,red)
    m.box(x0,4.314,z0,w+.047,.067,d+.047,white,LIGHT)
    for(const s of [-1,0,1])for(const v of [-1,0,1]){
      m.box(x0+s*3.586,3.946,z0+v*4.227,.514,.044,.427,white,LIGHT)
    }
  }
  for(const u of [-3.462,3.462]){
    const x=x0+u
    solid(x,z0,1.17,9.353,.16)
    for(const j of [-1,0,1])solid(x,z0+j*3.387,.741,1.175,j===0?4.063:2.307)
    if(!m)continue
    m.box(x,.022,z0,1.204,.224,9.33,0xcac0ab,STONE)
    m.box(x,2.042,z0,.652,3.928,.671,white,PLASTER)
    m.box(x,.438,z0,.721,.789,.732,dark,STEEL)
    for(const j of [-1,1]){
      const z=z0+j*3.387
      gasPump(m,x,z)
      m.post(x,.078,z0+j*4.351,.825,.117,yellow,8,.118,STEEL)
    }
  }
  const posts=[-7.269,-4.391,1.6,4.12,7.412]
  for(const u of posts){
    solid(u,1.378,.248,.243,.845)
    if(m)m.post(u,-.09,1.378,.982,.112,yellow,10,.112,STEEL)
  }
  solid(6.442,.466,2.597,.743,1.854)
  if(m){
    m.box(6.442,.914,.468,2.598,1.839,.757,white,SLATS)
    m.box(6.442,1.731,.864,2.521,.217,.035,red)
    m.box(6.442,.847,.851,2.345,1.417,.048,0x7f8782,SLATS)
  }
}
export function stationFront(m:Batch,windows:Batch,l:Layout,e:Edge,t:Tenant,signs:Signs){
  const w=e.length,h=l.b.h
  streetGlass(m,windows,e,t,0x393736,2.228,4.033)
  m.box(0,h-1.026,.112,w,2.111,.338,0xb9b3a6,PLASTER)
  m.box(0,2.989,.806,w,.176,1.72,white)
  m.box(0,3.481,1.452,w,.816,.356,white)
  m.box(0,3.893,1.467,w,.153,.416,yellow)
  m.box(0,3.068,1.476,w,.137,.428,red)
  m.box(0,-.154,.852,w,.329,1.782,0xbab7a9,STONE)
  signs.sign(m,t.sign,-5.033,3.498,1.639,2.154,.727,0,white,red,'shop')
  signs.sign(m,'Select',.377,3.539,1.641,2.111,.761,0,white,red,'shop')
  for(const s of [-1,1])m.frame(-1.775,0,11.46+s*6.331,s<0?Math.PI:0,()=>{
    m.box(-4.162,4.203,0,.936,.856,.142,white)
    signs.sign(m,'Shell crest',-4.162,4.203,.084,.921,.837,0,white,red,'shop')
  })
  stationProps(l,e,t,undefined,m)
}
