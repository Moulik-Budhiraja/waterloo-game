import type {Room} from './room.ts'
import {half,pi,ink,ivory,silver} from './furniture.ts'
import {LIGHT,STEEL,PLASTER,WOOD,TILE,type Batch,type V} from './mesh.ts'

const yellow=0xffcc1a,navy=0x273442,white=0xf5f4ee,rail=0x929b9d
const mid=39.116,axis=-1.531,length=25*.9144,pitch=2.09
const a=mid-length/2,b=mid+length/2
function ladder(m:Batch,x:number,z:number,angle:number) {
  m.frame(x,0,z,angle,()=>{
    for(const s of [-1,1]){
      const u=s*.288
      m.post(u,0,.562,.696,.028,rail,8)
      m.post(u,.067,-.126,.629,.028,rail,8)
      m.post(u,.041,.562,.04,.079,silver,9)
      for(let i=0;i<9;i++){
        const p=(f:number):V=>[u,.695+.344*Math.sin(f*pi/9),.218+.344*Math.cos(f*pi/9)]
        m.tube(p(i),p(i+1),.028,.028,silver,8,STEEL,false)
      }
    }
    m.box(0,.121,-.132,.584,.057,.137,navy)
  })
}
function pennants(m:Batch,x:number){
  for(const s of [-1,1]){
    m.post(x,0,axis+6.857*s,2.518,.047,rail,8)
    m.post(x,.016,axis+6.857*s,.118,.124,navy,9)
  }
  const p=(f:number):V=>[x,2.482-.118*Math.sin(pi*f),axis+13.713*(f-.5)]
  const count=42
  for(let i=0;i<count;i++){
    const A=p(i/count),B=p((i+1)/count),C=p((i+.5)/count)
    C[0]+=.051*Math.sin(i*13.73);C[1]-=.407
    const c=i%2?ivory:yellow
    m.tri(A,B,C,c);m.tri(B,A,C,c)
    m.tube(A,B,.007,.007,rail,4,0,false)
  }
}
function tank(r:Room,x:number,z:number,w:number,d:number,kind:number) {
  const m=r.m
  m.horizontal(x,.063,z,w,d,kind===59?0x8dc5d3:0x569bb9,kind)
  r.block(x,z,w,d,0,.382,false)
  for(const s of [-1,1]){
    m.box(x,.068,z+s*(d/2+.052),w+.229,.071,.138,white,TILE)
    m.box(x+(w/2+.052)*s,.067,z,.143,.069,d,white,TILE)
    m.horizontal(x,.049,z+s*(d/2+.181),w,.107,0xb1b9ba,13,0)
    m.horizontal(x+(w/2+.182)*s,.05,z,d,.108,0xb1b9ba,13,half)
  }
}
export function natatorium(r:Room){
  const {m,level}=r
  const ground=level===1
  if(level===3)return
  if(ground)r.zone('PAC swimming pool',39.11,-4.081,34.221,27.903)
  else r.zone('Pool gallery',39.378,8.642,34.141,4.793)
  // The pool is approached along the North-East hall. The walk around
  // the rail is open to spectators, with a view to the deck below.
  r.divider(23.785,-4.535,25.738,half,0xdcdad3,ground?-8.412:NaN,false,r.h,'POOL')
  if(level<3){
    m.box(54.693,r.h*.5,-4.57,.211,r.h+.36,23.657,0xdddcd8,PLASTER)
    r.block(54.699,-4.57,.251,23.657,0,r.h)
    m.box(54.571,1.597,-4.57,.078,3.193,23.602,white,TILE)
    if(!ground)m.box(39.286,r.h*.5,-16.068,31.377,r.h+.355,.123,0xd8dad7,PLASTER)
  }
  if(ground){
    m.box(39.323,2.45,10.677,32.374,4.896,.251,0xe4e4dd,TILE)
    r.block(39.33,10.671,32.388,.268,0,4.947)
    r.label('POOL',23.664,2.934,3.879,1.419,.446,-half,0x235279,ivory)
    r.carpet(39.867,-4.511,33.662,27.174,0xe2e1db,0,TILE,.023)
    tank(r,mid,axis,length,6*pitch,59)
    tank(r,44.998,-12.333,11.777,6.87,61)
    for(let j=0;j<6;j++){
      const z=axis+(j-2.5)*pitch
      m.frame(a-.394,0,z,-half,()=>{
        m.box(0,.585,0,.589,.078,.633,ivory)
        m.box(0,.643,0,.581,.043,.611,0x3b6283)
        for(const s of [-1,1]){
          m.tube([s*.219,.054,-.302],[s*.219,.561,.232],.032,.032,silver,8)
          m.tube([s*.219,.038,.348],[s*.219,.571,.229],.032,.032,silver,8)
          m.tube([s*.233,.593,.365],[s*.233,.884,.569],.018,.018,rail,7)
          m.tube([s*.233,.884,.569],[s*.233,.674,.669],.018,.018,rail,7)
          m.box(s*.224,.336,.173,.043,.383,.398,ivory)
          r.label(''+(j+1),s*.251,.348,.176,.311,.262,s*half,ivory,navy)
        }
        m.box(0,.058,.332,.493,.067,.117,rail)
      })
      r.block(a-.426,z,1.067,.697,0,.765,false)
      m.box(b+.321,.471,z,.179,.811,.855,0x343739)
      m.box(b+.218,.472,z,.049,.609,.672,white)
      m.box(b+.052,.05,z,.325,.073,.589,navy)
    }
    for(let j=0;j<=6;j++){
      const z=axis+(j-3)*pitch
      const count=87
      for(let i=0;i<count;i++){
        const x=a+length*(i+.5)/count
        const c=i<11||i>count-12?yellow:j===0||j===6?0x3c8baa:((i+j*2)%9<4?(j%2?navy:0x286083):white)
        m.tube([x-.128,.113,z],[x+.128,.113,z],.052,.052,c,7,0,false)
      }
    }
    for(const x of [a+4.57,b-4.57])pennants(m,x)
    for(const x of [a+.841,b-1.018]){
      ladder(m,x,axis+6.282,0)
      r.block(x,axis+6.589,.644,.737,0,1.029,false)
    }
    ladder(m,40.142,-15.776,pi)
    for(const z of [-10.736,-13.932]){
      m.frame(38.517,0,z,half,()=>{
        m.box(0,1.016,.299,.577,.113,3.974,0xbacac3)
        for(const s of [-1,1]){
          m.box(s*.214,.493,-1.211,.071,.969,.138,rail,STEEL)
          m.box(s*.214,.501,-.053,.071,.994,.124,rail,STEEL)
          m.box(s*.337,1.457,-.817,.052,.946,.051,silver,STEEL)
          m.box(s*.337,1.892,-1.227,.049,.054,1.004,silver,STEEL)
        }
        for(let j=0;j<4;j++)m.box(0,.211+j*.209,-2.68+j*.257,.584,.065,.292,0x313c41)
      })
      r.block(37.186,z,3.043,.818,0,1.993)
    }
    for(let j=0;j<3;j++){
      const x=27.728+3.3*j
      for(const s of [-1,1])m.box(x+1.326*s,.237,-15.462,.171,.436,.539,rail)
      m.box(x,.469,-15.453,3.236,.099,.541,0x8b6950,WOOD)
      r.block(x,-15.448,3.288,.613,0,.512,false)
    }
    for(const z of [-5.802,2.247]){
      const x=a-1.329
      m.box(x,.061,z,.301,.067,.303,0xe46326)
      m.post(x,.087,z,.398,.129,0xfb5e13,13,.024)
      m.post(x,.314,z,.061,.073,ivory,13,.057)
    }
    m.box(39.312,4.029,-16.013,31.268,8.058,.187,0xd9d7cf,PLASTER)
    m.box(39.314,1.573,-15.871,31.168,3.128,.164,0xebedeb,TILE)
    r.block(39.318,-15.982,31.352,.217,0,7.3)
    r.label('Warriors crest',44.911,5.144,-15.872,3.934,3.673,0,ivory,ink,'art')
    r.label('Warrior Nation',44.91,7.227,-15.873,5.191,.535,0,ink,yellow)
    r.label('CW  |  SWIMMING',34.35,4.894,-15.89,3.294,1.058,0,ink,ivory)
    for(let i=0;i<2;i++){
      const z=-7.138+i*7.885
      m.box(23.996,3.957,z,.279,3.768,6.143,0x333538)
      r.label('PAC swim records',24.155,3.964,z,5.804,3.592,half,ink,ivory,'art')
    }
    // Deep blue transverse beams with inset circular lights.
    m.box(39.296,8.669,-2.794,31.073,.257,26.924,0xe1e0d8,PLASTER)
    for(let j=-4;j<=4;j++){
      const x=39.231+j*3.645
      m.box(x,8.377,-2.794,.223,.493,26.907,navy)
      m.box(x,8.089,-2.794,.484,.086,26.914,navy)
      for(let k=0;k<7&&j<4;k++)m.post(x+1.813,8.456,-14.634+3.34*k,.097,.286,0xfff6e8,14,.286,LIGHT)
    }
  }else if(level===2){
    for(let j=0;j<2;j++){
      const z=8.773+j*.785
      m.box(mid,.206+j*.133,z,22.331,.389+j*.273,.771,0x35363a)
      for(let k=0;k<4;k++)m.box(mid,.431+j*.262,z+(k-1.5)*.139,22.391,.094,.122,0x8c6241,WOOD)
      r.block(mid,z,22.36,.791,0,.762,false)
    }
  }
}
