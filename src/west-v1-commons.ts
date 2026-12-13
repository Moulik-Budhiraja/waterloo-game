import {local} from './geo.ts'
import {BRICK,CARPET,LIGHT,PANEL,SLATS,STEEL,STONE,UPHOLSTERY,WOOD} from './mesh.ts'
import type {Room} from './room.ts'
import {light,lockers} from './park-club-kit.ts'
import {aqua,lime,umber,commonRoom,notice,panelLights,pendant,serviceDesk,vend,writingBoard,cafeRow} from './west-furnish.ts'
import {brick,cream,pi,half,iron,gold,trim,wood} from './west-shell.ts'
import {poolTable} from './west-pool.ts'
import {upright} from './west-music.ts'

function esports(r:Room,x:number,z:number){
  const m=r.m
  r.zone('Esports',x,z+1.858,6.399,5.506)
  const width=4.982
  m.box(x,.712,z,width,.121,1.432,0xc99158,WOOD)
  m.box(x,.748,z,width+.027,.025,1.459,0xd1aa71,WOOD)
  m.box(x,.379,z,width-.19,.725,.091,umber)
  r.block(x,z,width,1.477,0,.852,false)
  for(const k of [-1,1]){
    for(const j of [-1,0,1]){
      const u=x+j*1.632,v=z+k*.237,a=k>0?0:pi
      r.prop('display',u,v,a,.773,1.047)
      m.box(u+.58*k,.39,v,.224,.722,.521,iron,STEEL)
      m.box(u+.58*k,.401,v+k*.261,.163,.614,.018,0x565a5d,SLATS)
      for(let t=0;t<3;t++)m.face(u+.58*k,.414+t*.064,v+k*.272,.096,.009,a===0?0x547aba:0x55c9d1,LIGHT,a)
      const sz=z+k*1.057
      r.prop('swivel',u,sz,a+pi)
      m.box(u,.922,sz+k*.238,.431,.627,.067,0x1f242d,UPHOLSTERY)
      for(const s of [-1,1])m.box(u+s*.204,.943,sz+k*.217,.063,.534,.132,0x334c97,UPHOLSTERY)
      m.box(u,1.187,sz+k*.235,.294,.143,.121,0x364d91,UPHOLSTERY)
      r.block(u,sz,.532,.557,a,1.261)
      if(k===1&&j===1||k===-1&&j===0)r.patron('study',u,sz,a+pi)
      else r.seat(u,sz,a+pi)
    }
  }
}
function pingPong(r:Room,x:number,z:number){
  const m=r.m
  m.box(x,.726,z,2.741,.067,1.525,0x24587f)
  m.horizontal(x,.765,z,2.742,.016,cream)
  for(const k of [-1,1]){
    m.horizontal(x,.765,z+k*.747,2.741,.021,cream)
    m.horizontal(x+k*1.36,.765,z,.019,1.521,cream)
    m.box(x,.636,z+k*.651,2.422,.078,.044,iron,STEEL)
    for(const j of [-1,1])m.box(x+j*1.139,.344,z+k*.649,.046,.688,.046,iron,STEEL)
    m.box(x,.827,z+k*.802,.044,.229,.057,iron)
  }
  m.box(x,.837,z,.018,.151,1.576,0x323c47,SLATS)
  m.box(x,.913,z,.022,.016,1.595,cream)
  for(const k of [-1,1]){
    m.post(x+k*.931,.767,z+k*.293,.025,.087,k===1?0xbf493c:0x272628,13)
    m.box(x+k*1.056,.779,z+k*.293,.146,.021,.046,wood,WOOD)
  }
  r.block(x,z,2.755,1.604,0,.824,false)
}

export function gamesLounge(r:Room){
  const {m}=r
  const h=3.342
  esports(r,-34.466,-1.43)
  r.zone('Games lounge',-24.975,.961,29.805,10.916)
  poolTable(r,-21.228,-1.665,half)
  poolTable(r,-27.651,-1.665,half,true)
  pingPong(r,-34.151,5.849)
  commonRoom(r,-26.123,5.877,pi)
  commonRoom(r,-19.789,5.936,pi)
  r.column(-16.694,-.91,umber,.527)
  r.column(-16.694,6.477,umber,.527)
  r.column(-30.737,7.214,umber,.511)
  r.column(-30.737,-.921,umber,.511)
  r.column(-23.817,7.214,umber,.511)
  r.column(-23.817,-3.827,umber,.511)
  m.box(-26.058,h+.136,2.108,27.932,.229,13.8,cream,PANEL)
  for(let j=0;j<7;j++)m.box(-26.421+j*3.714-11.13,h-.092,1.93,.096,.192,13.687,umber,WOOD)
  panelLights(r,-26.831,2.09,7,4,3.714,3.212,h-.116)
  m.box(-15.663,h-.247,-1.154,6.663,.365,6.781,0x94b244)
  for(let j=0;j<3;j++)for(let i=0;i<3;i++)m.post(-17.543+j*1.926,h-.45,-3.31+i*2.171,.034,.126,0xfff6dd,8,.102,LIGHT)
  for(const x of [-27.651,-21.228,-34.49]){
    const z=-1.665
    for(const k of [-1,1])m.post(x+k*.904,2.594,z,.773,.011,iron,6)
    m.box(x,2.589,z,3.465,.21,1.179,0x585b57,STEEL)
    m.box(x,2.497,z,3.428,.046,1.136,0x3b3d39)
    for(let i=-2;i<=2;i++)m.post(x+i*.688,2.444,z,.036,.114,0xfff4d7,10,.098,LIGHT)
  }
  for(const x of [-33.49,-26.03,-19.78]){
    m.post(x,2.819,5.816,.451,.019,iron,6)
    m.post(x,2.619,5.816,.212,1.281,0xc08a57,20,1.281,WOOD)
    m.post(x,2.588,5.816,.058,1.255,0xfff3cf,20,1.254,LIGHT)
  }
  r.divider(-26.151,9.962,28.145,0,0xa18469)
  m.box(-19.889,1.858,9.768,2.127,1.244,.148,iron)
  m.face(-19.889,1.858,9.684,2,1.131,0x274646,0,pi)
  r.label('Waterloo Warriors',-19.889,1.858,9.677,1.746,.437,pi,0x274646,gold)
}

function musicRoom(r:Room,x:number,z:number){
  const m=r.m,w=5.117,d=4.871,h=2.965
  const front=z+d*.5
  r.zone('Music room',x,z,w,d)
  r.divider(x,front,w,0,0xa7927f,-1.173,false,r.h,'Music room')
  r.divider(x,z-d*.5,w,0,0x957a60)
  for(const k of [-1,1])r.divider(x+k*w*.5,z,d,half,0xaa8e71)
  m.horizontal(x,.018,z,w,d,0xa09c92,CARPET)
  m.box(x,h+.089,z,w,.172,d,cream,PANEL)
  for(const [u,v,a,length] of [[x,z-d*.5,0,w],[x-w*.5,z,half,d],[x+w*.5,z,-half,d]]){
    m.frame(u,0,v,a,()=>{
      m.box(0,1.789,.081,length-.119,2.146,.057,0x966956,BRICK)
      m.box(0,.373,.095,length-.231,.746,.106,0xdddad3,PANEL)
      m.box(0,.733,.124,length-.166,.065,.143,0xc2a066,WOOD)
      const n=Math.round(length/1.379)
      for(let j=0;j<n;j++)m.box(((j+.5)/n-.5)*(length-.212),1.916,.129,(length-.212)/n-.012,1.041,.078,0x6a3d70,UPHOLSTERY)
    })
  }
  m.box(x+w*.5-.225,.348,z, .183,.576,1.772,0xe9e7e1)
  r.block(x+w*.5-.225,z,.17,1.773,0,.659)
  r.prop('chair-black',x-w*.5+.527,z+1.092,half+.121)
  r.block(x-w*.5+.527,z+1.092,.517,.47,half,.906)
  upright(r,x+.126,z-d*.5+.435,0)
  panelLights(r,x,z,2,1,1.81,0,h-.096)
}

export function villageWelcome(r:Room){
  const m=r.m
  const c=0xc6b89d
  serviceDesk(r,-8.022,-4.055,0,5.884,'Village 1 Front Desk')
  r.zone('Front desk',-8.034,-2.511,8.142,6.413)
  r.plant(-11.396,-4.015)
  notice(r,-11.766,-15.032,3.948,half,'Village 1')
  vend(r,-11.167,-25.16,half)
  r.column(-3.948,-3.711,umber,.571)
  r.column(2.923,-3.711,umber,.571)
  r.column(10.398,-3.711,umber,.571)
  r.column(10.398,-14.919,umber,.571)
  r.column(25.19,-3.711,umber,.571)
  serviceDesk(r,18.455,-9.249,pi,5.712,'Campus Housing')
  r.divider(19.002,-4.911,17.083,0,c,-4.851,true)
  r.divider(27.544,-8.155,6.488,half,c)
  r.divider(32.923,-11.399,10.757,0,c,-2.153,true,r.h,'127')
  for(const x of [13.977,17.36,20.811,24.076]){
    r.prop('workstation',x,-5.689,pi)
    r.block(x,-5.689,1.341,.797,0,1.223)
  }
  r.zone('Campus Housing',13.764,-7.513,17.164,5.442)
  r.zone('Village 1 east entrance',32.838,-14.229,11.933,4.743)
  r.divider(27.544,-22.19,19.153,half,c,-3.842,true,r.h,'123')
  r.divider(14.128,-17.795,26.832,0,c,-1.23,true,r.h,'Study lounge')
  musicRoom(r,21.742,-24.787)
  r.divider(12.871,-27.092,9.316,half,c,-1.449,true)
  writingBoard(r,16.112,-31.681,3.994,0)
  cafeRow(r,16.081,-28.317,0,4,0xd9c6a1,0x475957,true)
  cafeRow(r,16.081,-24.462,0,4,0xd9c6a1,0x475957,true)
  commonRoom(r,8.102,-21.384,0,0x62818c)
  commonRoom(r,3.055,-21.389,0,0x467673)
  lockers(r,6.472,-31.371,0,24,0x71928a)
  r.zone('Study lounge',8.38,-24.73,15.172,13.931)
  r.zone('Village 1 community centre',0,0,81.8,64.6)
  for(const x of [31.363,36.548])commonRoom(r,x,-7.461,pi,0x368998)
  r.plant(28.887,-10.527)
  r.plant(37.996,-10.478)
  r.plant(28.817,-2.381)
  vend(r,38.295,-19.394,-half)
  vend(r,-.14,24.339,pi,false)
  panelLights(r,8.198,-25.217,7,4,5.372,3.506)
  panelLights(r,20.092,-10.163,8,4,4.793,3.77)
  panelLights(r,-7.412,-13.971,2,5,4.18,4.39)
  for(const x of [29.184,37.43])for(const z of [-15.859,-12.245])pendant(m,x,z,r.h,2.881)
  for(const [x,z,w,d] of [[-7.921,-30.348,2.749,2.596],[37.281,-14.022,2.961,3.1],[-38.293,.752,3.071,2.654],[-1.869,23.547,2.551,2.628]]){
    m.horizontal(x,.025,z,w,d,0x504944,CARPET)
  }
}
