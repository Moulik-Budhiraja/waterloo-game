import {LIGHT,STEEL,TILE,WOOD} from './mesh.ts'
import {U,V} from './city-gallery-plan.ts'
import {bench} from './city-gallery-art.ts'
import type {Room} from './room.ts'

const oak=0x99704d,teal=0x34565a,black=0x30302f,metal=0xadafac,ivory=0xe7e2d4,pi=Math.PI

function washrooms(r:Room){
  const m=r.m,z=V(1073),back=V(1049)
  r.carpet(U(1418),V(1118),11.956,3.922,0xcecabd,0,TILE)
  for(const [a,b] of [[1199,1350],[1491,1636]]){
    const x=U((a+b)*.5),w=U(b)-U(a)
    r.block(x,z,w,1.412,0,2.217)
    m.box(x,1.122,z+.631,w,2.031,.059,0xbfc9c3)
    m.box(x,2.122,z+.63,w+.039,.068,.091,metal,STEEL)
    for(const k of [-1,0,1]){
      const u=x+k*w/3
      m.box(u,1.096,z+.663,w/3-.129,1.893,.052,0x83968e)
      m.box(u-.436,1.113,z+.701,.102,.204,.052,metal,STEEL)
      m.box(u-.434,1.141,z+.73,.048,.019,.019,teal)
      m.box(u,1.112,back,.614,.652,.235,ivory)
      m.post(u,.047,back+.268,.317,.193,ivory,15,.218)
      m.box(u,.409,back+.27,.425,.11,.539,ivory)
      for(const side of [-1,1])m.post(u+side*(w/6-.062),.013,z+.607,.33,.032,metal,7,.032,STEEL)
    }
    const sill=V(1176)
    m.box(x,.43,sill,w,.835,.588,oak,WOOD)
    m.box(x,.848,sill,w+.038,.081,.659,0xbfbcb2)
    m.box(x,1.652,sill+.31,w-.162,1.105,.065,metal,STEEL)
    m.box(x,1.652,sill+.27,w-.223,1.049,.057,0x6e878e,STEEL)
    m.box(x,2.261,sill+.175,w-.207,.057,.211,0xfff1d4,LIGHT)
    for(const k of [-1,1]){
      const u=x+k*w*.224
      m.post(u,.867,sill,.047,.222,ivory,18,.259)
      m.post(u,.913,sill,.01,.19,0x939b94,18,.198)
      m.post(u,.913,sill+.23,.162,.025,metal,6,.025,STEEL)
      m.box(u,1.077,sill+.137,.047,.049,.204,metal,STEEL)
    }
    r.block(x,sill,w,.675,0,1.133)
  }
  m.box(U(1421),1.791,V(1186),2.188,2.943,.064,ivory,TILE)
  r.label('WASHROOMS',U(1421),1.643,V(1184),1.559,.231,pi,teal,ivory)
}

export function galleryService(r:Room){
  const m=r.m,u=U(1558),z=V(1030)
  // Pickup bags, names on cards and the wall of individual cubbies.
  m.box(u,.493,z,3.873,.97,.578,oak,WOOD)
  m.box(u,.994,z,3.927,.075,.647,0xc4986e,WOOD)
  r.block(u,z,3.985,.692,0,1.421)
  for(let i=0;i<8;i++){
    const x=u+(i-3.5)*.433,h=.215+.081*(i%3)
    m.box(x,1.034+h/2,z,.354,h,.304,i%3===1?0xdacdb4:0xb79060)
    m.box(x,1.044+h,z,.374,.049,.331,0xc79c63)
    m.box(x,1.047+h*.615,z-.158,.112,.059,.01,ivory)
    m.box(x,1.055+h*.615,z-.168,.081,.009,.01,black)
    m.box(x,1.067+h,z,.047,.011,.336,0xbaab91)
  }
  r.label('WORKSHOP PICKUP',u,.726,z-.296,2.109,.242,pi,oak,ivory)
  const shelf=V(918),cx=U(1421)
  m.box(cx,1.198,shelf,3.214,2.396,.41,0x5c3b2a,WOOD)
  for(let j=0;j<6;j++)m.box(cx,j*.46+.054,shelf+.201,3.362,.044,.434,oak,WOOD)
  for(let i=0;i<8;i++)m.box(cx+(i-3.5)*.473,1.213,shelf+.206,.041,2.273,.431,oak,WOOD)
  r.block(cx,shelf+.106,3.421,.617,0,2.421)
  bench(r,U(1374),V(987),pi/2)
  m.box(U(1370),1.899,V(986),.107,.174,2.874,oak,WOOD)
  for(let i=0;i<7;i++){
    const v=V(986)+(i-3)*.413
    m.box(U(1372),1.874,v,.159,.034,.034,metal,STEEL)
    m.post(U(1375),1.861,v,.09,.021,metal,7,.019,STEEL)
  }
  washrooms(r)
}
