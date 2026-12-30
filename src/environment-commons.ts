import {label as words} from './things/localized-text-system/city.ts'
import {half,pi,ink,ivory,tableTop,cup} from './furniture.ts'
import {local,segments} from './geo.ts'
import {STONE,STEEL,WOOD,PLASTER,BRICK,LIGHT,TILE,PAINT,UPHOLSTERY} from './mesh.ts'
import {notices,pane} from './academic-space.ts'
import {livingWall} from './exhibits.ts'
import {envCourt} from './environment-stairs.ts'
import type {Room} from './room.ts'

const lime=0xa8b638,tau=2*Math.PI
function table(r:Room,x:number,z:number,dark=false,qty=4){
  const {m}=r
  m.post(x,.019,z,.04,.318,ink,14)
  m.post(x,.033,z,.686,.055,ink,8)
  m.post(x,.711,z,.069,dark?.481:.554,dark?0x3d3d3a:0xd6bb84,20,dark?.482:.556,dark?PAINT:WOOD)
  r.block(x,z,1.009,1.009,0,.784)
  for(let i=0;i<qty;i++){
    const a=i*tau/qty+.236
    r.prop('chair-'+(i%2||dark?'lime':'black'),...local(x,z,a,0,-.741),a)
  }
  if(r.rnd()>.38)cup(m,x+.224,.78,z-.105)
  if(r.rnd()>.55)r.prop('laptop',x-.129,z+.099,pi-.17,.782,.783)
}
export function courtyard(r:Room){
  const m=r.m,n=r.level
  if(n===2){
    r.zone('EV1 250 · Courtyard',10.866,-2.342,12.509,11.359)
    for(let j=0;j<3;j++)for(let i=0;i<4;i++)table(r,6.378+2.961*i,-6.115+3.678*j)
    r.carpet(10.744,-2.291,12.282,11.111,0xbb8f7b,0,TILE)
    r.zone('Environment 1 · Atrium',.116,-2.391,8.501,13.8)
    const brick=0x86614d
    for(const s of [-1,1]){
      const x=10.893+s*6.211
      m.box(x,r.h/2,-2.606,.222,r.h+.264,4.557,brick,BRICK)
      r.wall([x,-4.87],[x,-.333],.142)
      m.box(x,r.h-.439,-2.228,.305,1.024,11.542,brick,BRICK)
      for(const v of [-7.36,-5.192,-.131,2.937]){
        m.box(x,r.h*.5,v,.373,r.h+.164,.415,brick,BRICK)
        r.block(x,v,.386,.391,0,r.h)
      }
      for(const [z,d] of [[-6.526,-1],[1.366,1]]){
        for(const sign of [-1,1]){
          const w=z+sign*1.101
          m.box(x,1.249,w,.126,2.533,.607,0x505755,STEEL)
          r.block(x,w,.133,.639,0,2.579)
        }
        m.box(x,2.457,z,.159,.139,2.15,0x394243)
        m.box(x,2.734,z,.099,.364,2.141,0xe2dfce,PLASTER)
      }
    }
    livingWall(r,4.239,-2.583,-half,3.744,2.924)
    m.box(2.646,.268,-2.562,.583,.494,4.281,brick,BRICK)
    m.box(2.646,.505,-2.562,.611,.132,4.294,0x276167,UPHOLSTERY)
    r.block(2.646,-2.56,.591,4.293,0,.574)
    for(const s of [-1,1]){
      m.box(3.494,.253,-2.562+s*1.863,1.267,.475,.532,brick,BRICK)
      m.box(3.494,.489,-2.562+s*1.863,1.276,.146,.555,0x276167,UPHOLSTERY)
      r.block(3.478,-2.562+s*1.863,1.273,.542,0,.566)
    }
    for(let j=-1;j<=1;j++)r.seat(2.522,-2.59+1.217*j,-half,.051)
    for(const z of [-7.96,3.413])for(let i=0;i<=5;i++){
      const x=4.59+i*2.504
      m.box(x,1.921,z,.524,3.883,.348,brick,BRICK)
      m.box(x,2.779,z,.527,.343,.385,0xc7c5bc,STONE)
      if(i===5)continue
      m.box(x+1.263,1.341,z,1.981,2.715,.161,0x757d79)
      m.box(x+1.263,2.361,z,2.022,.062,.186,ivory)
      m.box(x+1.263,.24,z,2.033,.481,.185,0xcac7b7,STONE)
    }
    for(const z of [-7.948,3.424])r.wall([4.587,z],[17.127,z],.132,r.h)
    for(const z of [-15.902,10.761])r.carpet(1.91,z,3.556,1.514,0x4b4b47)
  }
  if(n===3){
    for(const [p,q,length,a] of segments(envCourt,true)){
      const x=(p[0]+q[0])/2,z=(p[1]+q[1])/2
      m.frame(x,0,z,a,()=>{
        m.box(0,-.134,0,length+.053,.268,.274,0xe4e2da,STONE)
        m.box(0,1.122,0,length+.052,.111,.188,0x99653c,WOOD)
        const count=Math.ceil(length/.155)
        for(let j=0;j<=count;j++)m.box((j/count-.5)*length,.528,0,.027,1.066,.054,0xeeeae2,STEEL)
      })
      r.wall(p,q,.052,1.184)
    }
    for(let i=0;i<=5;i++){
      const x=4.912+i*2.377
      m.box(x,r.h-.214,-2.344,.061,.252,10.988,ivory,STEEL)
      m.tube([x,r.h-.153,-7.752],[x,r.h-.772,-2.339],.053,.053,ivory,7,STEEL)
      m.tube([x,r.h-.153,3.127],[x,r.h-.772,-2.339],.053,.053,ivory,7,STEEL)
      if(i===5)continue
      m.box(x+1.192,r.h-.059,-2.33,2.318,.116,10.824,0xf7f9f3,LIGHT)
      for(const z of [-7.947,3.44])m.box(x,r.h/2,z,.411,r.h,.453,0x825d4d,BRICK)
    }
  }
}
export function esCafe(r:Room){
  const m=r.m
  // The student service window opens off corridor 155. Room 138A
  // is behind it. There are separate seats in the corner lounge.
  r.zone('ES Coffee Shop',-31.406,-9.504,4.477,4.973)
  m.frame(-31.697,0,-9.581,half,()=>{
    m.box(0,.511,0,3.425,1.034,.728,0xb28a5d,WOOD)
    m.box(0,1.044,0,3.551,.066,.819,0xd5d3ca,STONE)
    for(let j=0;j<20;j++){
      const x=(j%10)*.292-1.401,y=1.239+Math.floor(j/10)*.212
      m.box(x,y,-1.093,.241,.191,.214,[0xd69643,0x6d7549,0xbd6242,0x858f97][j%4])
    }
    for(let i=0;i<2;i++)m.box(0,1.126+i*.212,-1.09,3.243,.048,.277,0xb88151,WOOD)
    m.box(0,2.472,-1.115,3.019,.863,.073,0x1e3832)
    r.label('ES Coffee Shop',0,2.598,-1.071,2.316,.348,0,0x1e3832,ivory)
    r.label('Coffee     Tea     Snacks',0,2.269,-1.07,2.02,.166,0,0x1e3832,ivory)
  })
  r.block(-31.697,-9.581,3.425,.765,half,1.101)
  r.prop('espresso',-31.719,-10.523,half,1.094,.751)
  r.prop('display',-31.577,-8.449,half,1.084,.633)
  r.patron('stand',-32.367,-9.271,half)
  r.counter(words('environment-commons.counter.get-an-es-coffee'),-30.893,-9.744,'coffee')
  r.counter(words('environment-commons.counter.pick-up-a-snack'),-30.827,-8.508,'snack')
  r.label('ES   COFFEE SHOP',-29.712,2.418,-8.592,1.341,.242,half,0x2b2928,ivory)
  r.zone('ES student lounge',-33.255,-14.461,7.643,4.805)
  r.carpet(-33.296,-14.486,7.156,4.221,0x404238,0,TILE)
  m.box(-33.32,1.127,-16.885,7.07,2.297,.125,0xb7cb6f,PAINT)
  for(let i=0;i<2;i++){
    const x=-34.083+i*1.696
    r.prop('sofa-black',x,-15.838)
    r.block(x,-15.838,1.639,.794,0,.8)
  }
  m.frame(-33.217,0,-14.731,0,()=>tableTop(m,2.612,.517,0xcb9e71,.465))
  r.block(-33.217,-14.731,2.622,.532,0,.499)
  r.plant(-36.547,-16.276)
  for(let i=0;i<2;i++){
    const z=-15.701+i*2.445
    m.frame(-35.873,0,z,0,()=>tableTop(m,1.134,.683,0x393632,.791,true))
    r.block(-35.873,z,1.13,.684,0,.794)
    for(const s of [-1,1])r.prop('chair-black',-35.873,z+s*.577,s<0?0:pi)
  }
  notices(r,-29.702,-13.222,half,1.673,['ESS','EVents','Students'],0x396431)
  notices(r,-10.653,-7.842,pi,2.971,['Environment','Sustainability','Geography','Planning'],0x467854)
}
export function evergreen(r:Room){
  const m=r.m
  r.zone('Evergreen Café',-10.551,-38.758,13.973,9.361)
  m.horizontal(-10.804,.014,-38.786,12.862,8.656,0xd2c6ab,TILE)
  m.box(-6.757,1.468,-38.762,.173,2.916,5.288,wall,PLASTER)
  m.box(-8.211,.524,-38.746,.774,1.053,5.116,0x312d29,WOOD)
  m.box(-8.218,1.065,-38.737,.884,.079,5.156,0xf3ede3,STONE)
  r.block(-8.211,-38.746,.826,5.157,0,1.158)
  for(let j=0;j<3;j++){
    const z=-40.389+j*1.62
    m.box(-6.91,2.265,z,.146,.791,1.541,ink)
    r.label(['Evergreen Café','Coffee & tea','Plant forward'][j],-6.994,2.267,z,1.401,.656,-half,[0x3e591c,0x982451,0x305c53][j],ivory)
  }
  m.frame(-8.254,0,-36.951,-half,()=>{
    m.box(0,.831,.501,1.719,1.541,.728,0x222226,STEEL)
    for(let j=0;j<3;j++){
      m.box(0,.659+j*.278,.761,1.629,.04,.298,silver,STEEL)
      m.box(0,.673+j*.28,.898,1.618,.023,.022,0xfffee5,LIGHT)
      for(let i=0;i<6;i++)m.box((i-2.5)*.25,.723+j*.281,.801,.221,.115,.237,[0xc1a251,0x688d3e,0xd2a24f][(j+i)%3])
    }
  })
  r.prop('espresso',-8.208,-40.226,-half,1.112)
  r.prop('display',-8.196,-38.573,-half,1.112,.872)
  r.patron('stand',-7.436,-38.936,-half)
  r.counter(words('environment-commons.counter.order-evergreen-coffee'),-9.117,-39.481,'coffee')
  r.counter(words('environment-commons.counter.get-a-plant-based-lunch'),-9.421,-37.258,'bowl')
  for(let i=0;i<3;i++)for(let j=0;j<2;j++)table(r,-15.953+j*2.772,-41.938+i*2.953,true)
  r.plant(-11.118,-42.716)
  for(let i=0;i<5;i++){
    const z=-42.12+1.369*i
    m.box(-4.54,1.733,z,.32,.079,1.38,0xe4e1d3)
    for(let j=0;j<8;j++){
      const a=(i*8+j)*.82
      m.frame(-4.686,2.111+.242*Math.cos(a*.39),z+(j-3.5)*.161,half,()=>{
        m.tri([-.114,-.128,0],[.055,.157,.044],[.146,.013,0],j%2?lime:0x588344)
      })
    }
  }
}
const silver=0xa7a7a3,wall=0xe9e8dc
