import {BRICK,CARPET,LIGHT,PANEL,SLATS,STEEL,WOOD,type V} from './mesh.ts'
import type {Room} from './room.ts'
import {cream,iron,pi,half,trim,wood} from './west-shell.ts'
import {light,lockers} from './park-club-kit.ts'
import {aqua,lime,umber,cafeRow,commonRoom,panelLights,softSeat,writingBoard,notice} from './west-furnish.ts'

// A sloped roof light over the timber stair lets daylight down to the
// community desk without opening the main lobby to the weather.
export function roofLight(r:Room){
  const m=r.m,g=r.glass,x0=-4.837,x1=6.157,z=-10.298,d=1.664
  const profile=(u:number)=>1.203+(u-x0)/(x1-x0)*1.672
  const p=(x:number,s:number):V=>[x,profile(x),z+s*d]
  for(let j=0;j<9;j++){
    const u=x0+(x1-x0)*j/9,v=x0+(x1-x0)*(j+1)/9
    m.tube(p(u,-1),p(u,1),.041,.041,iron,5,STEEL)
    g.quad(p(u,1),p(v,1),p(v,-1),p(u,-1),0xacbdc4,0)
    if(j%2===0)m.tube([u,profile(u)-.047,z-.565],[u,profile(u)-.047,z+.565],.022,.022,0xfff0cd,6,LIGHT)
  }
  for(const s of [-1,1]){
    const v=z+s*d
    m.tube(p(x0,s),p(x1,s),.068,.068,iron,5,STEEL)
    m.box((x0+x1)/2,.194,v,x1-x0,.39,.159,0x905a42,BRICK)
    g.quad([x0,.391,v],[x1,.391,v],p(x1,s),p(x0,s),0xb2c3c7,0)
    for(let j=0;j<10;j++){
      const x=x0+(x1-x0)*j/9
      m.box(x,profile(x)*.5,v,.069,profile(x),.064,iron,STEEL)
    }
    r.wall([x0,v],[x1,v],.072,2.85)
  }
  m.box(x0,.426,z,.146,.854,3.398,0x9f7359,BRICK)
  m.box(x1,2.845,z,.178,.11,3.419,iron,STEEL)
}
function greatHall(r:Room){
  const m=r.m
  r.zone('Great Hall',19.119,13.314,14.646,34.367)
  m.horizontal(19.154,.019,13.142,14.294,33.533,0xca8a50,WOOD)
  m.box(19.15,4.687,13.151,14.392,.128,33.745,0x865539,SLATS)
  for(let j=0;j<9;j++){
    const z=-2.88+j*3.994
    m.box(19.139,4.399,z,14.347,.425,.233,iron,STEEL)
    m.box(19.139,4.179,z,14.384,.051,.387,iron,STEEL)
    for(let i=0;i<3;i++)light(m,14.769+i*4.396,4.083,z,3.611,.14)
  }
  for(const u of [12.203,26.111])for(const z of [1.112,13.093,25.075]){
    r.column(u,z,0x746657,.384)
  }
  r.divider(19.158,3.226,14.553,0,0xa45b34,-4.34,true,4.644)
  r.divider(19.158,27.321,14.553,pi,0x9c512e,3.156,true,4.644)
  for(const [z,a] of [[3.226,0],[27.321,pi]]){
    const x=z===3.226?20.676:21.6
    m.frame(x,0,z,a,()=>{
      m.box(0,1.967,.11,8.048,3.921,.131,0xca7c3f,WOOD)
      m.box(0,4.27,.127,8.048,.696,.18,iron,SLATS)
      for(let j=-3;j<=3;j++)m.box(j*1.079,1.938,.178,.014,3.85,.016,0x7c4829)
      m.box(0,.114,.185,8.021,.212,.076,umber)
      r.label('Great Hall',0,3.103,.194,2.204,.358,0,0xb76d3a,cream)
    })
    r.block(x,z,8.081,.344,0,4.624)
    writingBoard(r,x,z+(a===0?.258:-.258),3.836,a)
  }
  for(let j=0;j<4;j++)for(const x of [15.948,22.473]){
    const z=12.693+j*3.68
    cafeRow(r,x,z,0,4,j%2===0?aqua:0x524949,j%2===0?0xd78b27:0x2d676d,true)
  }
  commonRoom(r,18.948,-.713,pi,0x478e9b)
  for(const k of [1,2,3,4])softSeat(r,25.546,4.076+k*1.166,-half,k%2===1?0xdf8e33:0x34686b)
  notice(r,11.999,7.031,1.551,half,'Village 1')
  for(const k of [1,2,3,4,5]){
    const x=17.58+k*1.434
    r.prop('workstation',x,29.419,pi)
    r.block(x,29.419,1.327,.763,0,1.241)
  }
  r.plant(12.765,26.073)
  r.plant(25.642,26.268)
  r.plant(25.601,-2.916)
}
function upperLounge(r:Room){
  const m=r.m,c=0xb4a690
  r.zone('Study lounge',13.334,-23.398,34.712,14.101)
  r.zone('Village 1 second floor',15.894,-8.713,15.74,15.749)
  r.divider(19.345,-23.237,13.929,half,c,-3.801,true,3.674,'205')
  m.horizontal(24.974,.019,-23.274,10.825,13.528,0x62787a,CARPET)
  for(const z of [-26.777,-20.566])cafeRow(r,24.719,z,0,7,0xd1b583,0x5c7471,true)
  writingBoard(r,30.471,-23.419,3.796,-half)
  commonRoom(r,5.29,-25.638,0,0x747e53)
  commonRoom(r,12.531,-25.638,0,aqua)
  for(const x of [5.777,12.286])cafeRow(r,x,-18.606,0,4,0xc89258,0x546276,true)
  for(const x of [4.96,11.132,17.427])r.column(x,-22.143,umber,.38)
  panelLights(r,13.306,-23.316,7,3,4.842,4.571,3.604)
  panelLights(r,15.786,-10.034,4,3,3.564,3.992,3.604)
  r.divider(17.859,-8.236,8.831,half,c,.087,true,3.69)
  r.divider(20.912,-12.649,6.075,pi,c,0,true,3.69)
  cafeRow(r,20.872,-6.274,0,4,0xbc9853,0x635b63,true)
  writingBoard(r,23.794,-10.114,3.517,-half)
  for(let i=0;i<4;i++){
    const x=13.067+i*1.294
    r.prop('workstation',x,-4.841,pi)
    r.block(x,-4.841,1.281,.804,0,1.284)
  }
  lockers(r,8.669,-8.596,half,8,0xbc7845)
  notice(r,8.321,-14.239,2.463,half,'Village 1')
  r.plant(-2.918,-17.273)
  r.plant(7.149,-17.153)
  r.plant(18.101,-29.369)
}
export function villageUpper(r:Room){
  roofLight(r);greatHall(r);upperLounge(r)
}
