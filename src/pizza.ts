import {Batch,BOARD,BRICK,CARPET,GLASS,LIGHT,PAINT,PANEL,PLASTER,SLATS,STEEL,STONE,TILE,UPHOLSTERY,WOOD,tint,type V} from './mesh.ts'
import {cup,pi,half,ink,ivory,mahogany,oak,silver,teal} from './furniture.ts'
import {local,random,type Pt} from './geo.ts'
import {down,illustration,pans,vent,GRANITE,LINO,beverage,clamshells} from './takeout.ts'
import {service,dining,banquette,pastryCase} from './foodrow.ts'
import {shopShell,black,white,grey,graphite,brown,gridLights,pipe,upright,tapware,board} from './shoproom.ts'
import type {Room} from './room.ts'
const cheese=0xffc15a,yellow=0xf4c832,tomato=0xb6251c,red=0xbd1d23
function pizza(m:Batch,x:number,y:number,z:number,r:number,missing:number,index:number){
  const rng=random(33+index*4711),n=52,top=2*pi*(1-missing/8)
  const point=(a:number,f:number,Y:number):V=>[x+Math.sin(a)*r*f,y+Y,z+Math.cos(a)*r*f]
  m.post(x,y,z,.018,1.071*r,0xb6afa1,34,1.096*r,STEEL)
  m.post(x,y+.014,z,.005,1.054*r,0x797776,34,1.054*r,STEEL)
  for(let i=0;i<n;i++){
    const a=.313+top*i/n,t=.313+top*(i+1)/n
    const crust=tint(0xc77d3c,.69+rng()*.52)
    m.quad(point(a,1,.019),point(t,1,.019),point(t,1,.038),point(a,1,.038),crust)
    m.quad(point(a,1,.038),point(t,1,.038),point(t,.969,.055),point(a,.969,.055),crust)
    m.quad(point(a,.969,.055),point(t,.969,.055),point(t,.91,.047),point(a,.91,.047),crust)
    m.tri([x,y+.046,z],point(a,.913,.047),point(t,.913,.047),tint(cheese,.853+rng()*.17))
  }
  for(let j=0;j<259;j++){
    const a=.318+top*rng(),f=Math.sqrt(rng())*.904
    const [u,h,v]=point(a,f,.047+.002*rng())
    const c=tint([0xd48b34,0xe8a749,0xe79441,0xe8c578,0x913519,0xf3d997,0xc1430f][j%7],.799+rng()*.56)
    m.box(u,h,v,.011+rng()*.029,.004,.006+rng()*.009,c,0,rng()*7)
  }
  for(let k=0;k<3;k++){
    const count=[7,14,20][k]*(1-missing/8)
    for(let i=0;i<Math.floor(count);i++){
      const a=.311+top*(i+.37)/count
      const [u,h,v]=point(a,.228+k*.286,.054)
      if(index===1)continue
      if(index===0){
        m.post(u,h,v,.004,.03,0x882418,9,.031)
        m.post(u,h+.004,v,.002,.026,tint(0xba3317,.786+rng()*.406),9,.027)
      }else{
        m.box(u,h+.003,v,.019,.01,.056,[0x587120,0x712928,0x774935,0xd4b899][i%4],0,a)
        m.post(u,h,v,.012,.011,0x141315,6)
      }
    }
  }
  for(let i=0;i<9-missing;i++) {
    const a=.318+i*pi*.25
    const [u,h,v]=point(a,.455,.062)
    m.box(u,h,v,.002,.003,r*.968,0x713312,0,a)
  }
}
export function slices(r:Room){
  const {m}=r,back=-1.712,h=2.913
  const {front,left,right,w,z,span,door}=shopShell(r,h,back,0xdfd7c2,40,0xf1dc9f,0xededda)
  // There is only a small customer area in front of the serving hatch.
  m.box(0,1.464,2.221,w,h,.15,0xfbdf75,PLASTER)
  m.face(-.217,1.31,2.299,4.691,2.048,0x9f6950,BRICK)
  const y=5.469
  m.box(0,h-.539,y+.039,w,1.082,.342,0xf9ca26,PLASTER)
  board(r,'Campus slice menu',0,2.383,y+.237,w-.166,.99,0,yellow)
  m.box(0,1.798,y+.109,w,.081,.532,0xf8f1db,PLASTER)
  m.box(-.183,1.751,y+.261,4.28,.034,.193,0xffffdc,LIGHT)
  for(const u of [left+.301,right-.301])m.box(u,.916,y-.192,.587,1.815,.801,0xdddbcb,33)
  for(const u of [-2.536,1.952]){
    m.box(u,1.279,y+.093,.627,.977,.084,red)
    board(r,'Pizza deals',u,1.269,y+.143,.571,.906,0,red)
  }
  m.box(0,.498,y,w,.985,.774,0xad1919,PAINT)
  m.box(0,.139,y+.293,w,.256,.261,0x343834,40)
  m.box(0,.994,y,w+.052,.076,.935,red,PAINT)
  const sill=y+.493
  m.box(-.343,.798,sill,3.508,.26,.079,0x7e191a)
  r.label('CAMPUS PIZZA   747-9888',-.343,.794,sill+.049,3.421,.218,0,0xfaca2c,0xb42821)
  m.face(-.343,.434,sill,3.185,.329,0xb61a1c,PAINT)
  for(let j=0;j<3;j++)pizza(m,-1.771+j*.99,1.032,y-.053,.425,[3,1,0][j],j)
  r.glass.face(-.434,1.299,y+.358,3.851,.513,0xacc4ca)
  m.box(-.434,1.582,y,3.922,.017,.753,0x94aca5,STEEL)
  for(const u of [-2.316,1.432]){
    m.box(u,1.305,y+.351,.024,.553,.022,0x7a918c,STEEL)
    m.box(u,1.582,y,.037,.03,.757,silver,STEEL)
  }
  // Till, bottled drink, tissue shelf and the red pig-shaped tip jar.
  r.prop('register',1.314,5.409,-.063,1.036,.763)
  for(let i=0;i<9;i++)m.post(1.223,1.59+.012*i,5.426,.014,.091,white,10)
  m.post(-1.216,1.62,5.423,.098,.074,0xd32e21,12,.082,PAINT)
  m.post(-1.216,1.715,5.423,.041,.081,0xcb2b25,12,.041)
  m.tube([-1.216,1.672,5.495],[-1.216,1.672,5.523],.043,.038,red,8)
  for(let s of [-1,1]){
    m.post(-1.216+.05*s,1.72,5.424,.056,.022,red,6,.002)
    m.post(-1.216+.044*s,1.591,5.435,.047,.017,0xac2823,7)
  }
  m.post(.714,1.03,y+.227,.167,.033,0x278039,9,.037,PAINT)
  m.post(.714,1.195,y+.227,.042,.037,0x5ca04c,9,.018)
  m.post(.714,1.217,y+.227,.037,.014,0xa7d357,7)
  beverage(r,right-.471,4.338,-half,1)
  m.box(-.237,.863,2.899,2.334,1.695,1.133,0x666965,STEEL)
  m.box(-.237,2.13,2.827,2.814,.193,1.434,0x696c69,STEEL)
  m.box(-.237,2.387,2.731,1.914,.38,.715,grey,STEEL)
  for(let j=0;j<3;j++){
    const y=.565+j*.431
    m.box(-.237,y,3.503,2.217,.402,.114,0x686a68,STEEL)
    m.box(-.237,y+.067,3.569,1.931,.173,.027,0x23221f)
    m.box(-.237,y,3.617,1.847,.031,.111,silver,STEEL)
    m.post(-1.248,y-.109,3.567,.042,.025,red,7)
  }
  for(let i=0;i<23;i++)m.box(-1.211+i*.089,.246,3.477,.037,.156,.034,black)
  for(const v of [-1.935,1.463]){
    m.box(v,.472,3.106,1.063,.94,.901,0xe0dbcc,BOARD)
    m.box(v,.958,3.103,1.095,.07,.964,silver,STEEL)
    for(let i=0;i<2;i++)for(let j=0;j<(i===1?6:10);j++){
      const u=v-.25+.518*i,f=1.017+.05*j
      m.box(u,f,3.299,.505,.044,.436,yellow,BOARD)
      m.box(u,f+.022,3.301,.511,.009,.444,0xc47b21)
      m.box(u,f+.006,3.522,.167,.015,.007,red)
    }
  }
  for(let i=0;i<4;i++)for(let j=0;j<(i===1?3:6);j++){
    const u=-1.041+.554*i,f=1.765+.056*j
    m.box(u,f,3.193,.542,.053,.469,yellow,BOARD)
    m.box(u,f+.027,3.193,.55,.011,.488,0xca7c29)
  }
  for(let j=0;j<4;j++)m.box(-1.978,1.72+j*.043,5.162,.313,.037,.436,yellow,BOARD)
  down(m,-.238,4.232,h,.13,0xffebbf)
  vent(m,1.419,6.966,h)
  r.wall([left,sill],[right,sill],.032,1.529,false)
  m.face(left+.102,1.421,7.102,2.463,2.841,0xf4efe2,33,half)
  m.face(right-.11,1.421,7.102,2.462,2.844,0xf3e9d5,33,-half)
  m.box(-.676,2.615,7.073,2.195,.049,.644,0xb9b5ad)
  m.box(-.676,2.573,7.076,2.089,.051,.552,0xfff4d4,LIGHT)
  for(const u of [-1.38,.081])m.post(u,2.61,7.052,h-2.58,.012,silver,5)
  gridLights(r,0,1.635,w,6.032,3,3,0xffdf9e,1)
  r.patron('counter',-.392,4.461,.129)
  r.patron('browse',-1.908,6.89,pi+.311)
}
