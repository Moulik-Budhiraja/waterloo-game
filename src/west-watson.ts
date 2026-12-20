import {label as words} from './things/localized-text-system/city.ts'
import {CARPET,LIGHT,PANEL,PLASTER,SLATS,STEEL,STONE,TILE,WOOD} from './mesh.ts'
import type {Room} from './room.ts'
import {local} from './geo.ts'
import {flight} from './stairs.ts'
import {uAtrium,eastLanding} from './west-united-plan.ts'
import {chapel} from './west-united-hall.ts'
import {cup} from './furniture.ts'
import {pingPong} from './eng-ping.ts'
import {projection} from './theatre.ts'
import {upright} from './west-music.ts'
import {poolTable} from './west-pool.ts'
import {cream,half,iron,pi,trim} from './west-shell.ts'
import {cafeRow,commonRoom,notice,panelLights,pendant,softSeat,vend,writingBoard} from './west-furnish.ts'
import {locked,partition,staffCounter} from './west-college.ts'

const leaf=0xb7c943,red=0x914534,oat=0xdfd1bb,umber=0x5d4838

function serving(r:Room){
  const m=r.m
  r.zone('Watson’s Eatery',9.153,8.875,22.857,19.495)
  partition(r,[.078,-.912],[.078,4.948],oat)
  partition(r,[.078,4.948],[1.974,4.948],oat)
  locked(r,-.025,2.863,-half,'Kitchen')
  m.box(9.189,1.873,-.714,16.591,3.758,.122,0x946044,SLATS)
  const front=3.876
  for(const [u,title,colour] of [[4.685,'Hot table',0xa14b33],[9.35,'Deli',0x788234],[14.036,'Fresh fruit',0x8f592f]] as const){
    m.frame(u,0,front,0,()=>{
      m.box(0,.476,0,4.624,.963,1.024,0x976139,WOOD)
      m.box(0,.108,.51,4.621,.199,.031,umber)
      m.box(0,.975,.07,4.656,.141,1.236,0x6e635c,STONE)
      for(const k of [-1,1]){
        m.box(k*2.207,1.341,.42,.043,.728,.051,trim,STEEL)
        m.box(k*2.207,1.754,0,.053,.933,.051,trim,STEEL)
      }
      m.box(0,1.798,.101,4.583,.097,.858,trim,STEEL)
      m.box(0,1.738,.127,4.313,.023,.2,0xffefc2,LIGHT)
      m.box(0,2.696,.103,4.562,.753,.674,colour,WOOD)
      r.label(title,0,2.676,.452,2.758,.472,0,colour,cream)
      for(let i=0;i<5;i++){
        const x=(i-2)*.853
        m.box(x,1.066,.041,.761,.067,.667,trim,STEEL)
        m.box(x,1.103,.041,.717,.026,.623,0x4a4138)
        for(let j=0;j<3;j++)for(let k=0;k<2;k++){
          const c=u>13?[0xe9bd39,0xad432a,0x90a855][i%3]:[0xd28737,0xb35325,0xc0af7c,0x659438,0xb53522][i]
          m.post(x+(j-1)*.212,1.108,.287*k-.09,.067,.096,c,6,.057)
        }
      }
    })
    r.block(u,front,4.654,1.382,0,1.832)
    r.glass.face(u,1.433,front+.427,4.442,.615,0xb9d1d2)
    r.patron('counter',u,front-.913,0)
    r.block(u,front-.913,.478,.489,0,1.731,false)
  }
  r.counter(words('west-watson.counter.order-lunch'),4.702,4.621,'meal')
  r.counter(words('west-watson.counter.get-a-sandwich'),9.468,4.621,'snack')
  r.counter(words('west-watson.counter.take-a-fruit-bowl'),14.017,4.622,'bowl')
  m.box(9.17,.549,-.078,16.287,1.083,.907,umber,WOOD)
  m.box(9.17,1.125,-.078,16.304,.135,.972,trim,STEEL)
  r.block(9.17,-.078,16.308,.983,0,1.204)
  for(const u of [3.467,7.445,10.734,14.281]){
    m.box(u,1.662,-.213,1.978,1.051,.611,trim,STEEL)
    m.box(u,1.672,.117,1.859,.874,.077,iron,STEEL)
  }
  // Beverage counter wraps from the eatery to the lecture-hall lobby.
  staffCounter(r,19.913,12.935,-half,5.721,'Coffee & tea',0x995e38)
  r.prop('espresso',19.921,11.827,-half,1.149)
  r.counter(words('west-watson.counter.pour-a-drink'),19.169,13.16,'drink')
  for(const v of [13.917,14.055,14.196,14.341])cup(m,19.763,1.123,v)
  partition(r,[22.069,10.101],[22.069,15.681],umber,WOOD)
  for(const z of [10.447,11.78,13.114,14.442]){
    m.box(21.837,1.114,z,.265,2.183,1.28,red,SLATS)
    m.box(21.619,1.06,z,.421,.071,1.289,trim,STEEL)
  }
  r.block(21.752,12.662,.847,5.967,0,2.274)
  for(const x of [3.586,8.794,14.143])for(const z of [7.703,11.27,14.837]){
    cafeRow(r,x,z,0,4,0xc28e53,0xa66d43)
    pendant(m,x,z,r.h,2.694,.196)
  }
  panelLights(r,9.529,1.528,4,1,4.278,0)
  panelLights(r,12.684,17.744,5,1,4.322,0)
  staffCounter(r,-1.998,8.189,half,3.593,'Watson’s',0x996040)
  r.counter(words('west-watson.counter.pick-up-a-meal'),-1.029,8.278,'meal')
  panelLights(r,-3.158,11.489,3,3,3.391,4.934)
  notice(r,-6.034,7.061,1.631,0,'Watson’s')
  vend(r,-9.853,10.278,half)
  r.zone('Watson Student Centre',-4.5,11.208,12.255,17.266)
}

function sunburst(r:Room){
  const m=r.m,x=7.734,z=22.185
  m.box(x,1.723,z,4.959,3.387,.184,0xd1bc98,STONE)
  r.block(x,z,4.977,.207,0,3.401)
  // The reclaimed-wood sunburst faces the entrance to the GreenHouse.
  for(const s of [-1,1])m.frame(x,1.87,z,s>0?0:pi,()=>{
    for(let i=0;i<40;i++){
      const a=i/40*2*pi,b=a+.082
      const w=.752+.135*Math.cos(7*a)
      const c=[0x995929,0xb46e38,0xbc8f50,0x81532c,0xc09a65][i%5]
      const t=.386+w
      m.quad([Math.cos(a)*.256,Math.sin(a)*.256,.149],[Math.cos(a)*t,Math.sin(a)*t,.175],
        [Math.cos(b)*t,Math.sin(b)*t,.175],[Math.cos(b)*.256,Math.sin(b)*.256,.149],c,WOOD)
    }
  })
  for(const k of [-1,1])r.plant(x+k*2.916,z-.087)
  for(const u of [4.658,10.127])pendant(m,u,z,r.h,2.794)
}

function gameLounge(r:Room){
  r.zone('Watson’s games area',-25.919,27.326,21.012,11.17)
  r.zone('Multipurpose room',-8.745,27.408,13.591,11.167)
  const m=r.m
  m.horizontal(-18.844,.015,27.506,33.498,10.908,0x60656a,CARPET)
  partition(r,[-35.662,21.981],[-35.662,33.017],oat)
  locked(r,-35.547,25.991,half,'East Wing')
  // Three group study rooms on the courtyard side.
  for(const x of [-32.916,-27.407,-21.898]){
    partition(r,[x+2.752,21.907],[x+2.752,25.784],oat)
    r.divider(x,25.784,5.499,0,0xb6aa88,1.449,true,r.h,'Study room')
    writingBoard(r,x,22.086,2.498,0)
    cafeRow(r,x-.387,23.946,0,2,0xe0d8cc,0x6b7374,true)
    lightPanel(r,x,23.668)
  }
  poolTable(r,-30.18,29.397,0)
  pingPong(r,-22.427,29.449)
  r.divider(-15.879,27.48,11.154,half,0xbca387,.472,true,r.h,'Games')
  // The east courtyard landing meets the hillside 1.09 m above Watson’s.
  // Retain that difference across the threshold and descend inside the wing.
  const x=-13.478,w=1.847,top=23.391
  flight(r,{from:[x,25.829],to:[x,top],width:w,lower:1,y:0,rise:eastLanding,landing:0,
    steps:4,openRail:iron,brushed:true,edge:umber,level:1})
  r.decks.push((u,v)=>Math.abs(u-x)<=w*.5&&v>=21.777&&v<=top?eastLanding:undefined)
  m.box(x,eastLanding-.117,22.63,w,.234,1.534,oat,STONE)
  for(const k of [-1,1]){
    const u=x+k*w*.5
    m.box(u,1.094,22.613,.106,2.187,1.532,umber,WOOD)
    m.box(u,2.211,22.623,.162,.063,1.57,iron,STEEL)
    r.block(u,22.62,.151,1.565,0,2.282)
  }
  upright(r,-15.588,23.158,half)
  commonRoom(r,-10.549,24.738,0,0x607367)
  cafeRow(r,-8.593,29.801,0,5,0xddd1b7,0x4e5254,true)
  writingBoard(r,-8.563,32.937,3.751,pi)
  m.box(-3.892,1.711,30.589,2.739,3.419,.162,0xafbf3d)
  r.block(-3.892,30.589,2.75,.233,0,3.433)
  r.block(-3.903,30.407,3.858,.368,0,2.717)
  projection(r,-3.903,30.42,pi,2.446,1.899,1.491,'UTD 118',[-3.881,28.883])
  panelLights(r,-25.349,29.343,4,2,4.92,3.534)
  panelLights(r,-9.351,27.434,3,3,4.173,3.129)
}
function lightPanel(r:Room,x:number,z:number){panelLights(r,x,z,1,1,0,0)}

function greenHouse(r:Room){
  const m=r.m,a=-pi/6
  const q=(x:number,z:number)=>local(.047,32.436,a,x,z)
  partition(r,[.047,27.518],[.047,32.436],oat)
  r.divider(6.491,27.518,12.929,pi,0xbda888,-.132,true,r.h,'GreenHouse')
  m.box(6.494,3.047,27.367,4.919,.823,.139,0x373239)
  r.label('Green',7.088,3.108,27.283,1.288,.449,pi,0x373239,0xf7bc25)
  r.label('House',5.896,3.108,27.283,1.366,.449,pi,0x373239,0xb1ca4e)
  r.label('SOCIAL IMPACT INCUBATOR',6.481,2.817,27.283,1.807,.114,pi,0x373239,cream)
  m.slab([q(.075,.013),q(.075,27.975),q(7.543,27.975),q(7.543,25.499),q(12.285,25.499),q(12.285,.017)],.017,0x94938d,CARPET)
  r.zone('GreenHouse',...q(6.173,12.486),12.408,26.232,a)
  r.zone('GreenHouse',6.628,32.745,12.625,10.307)
  r.plant(1.098,28.545)
  vend(r,.639,30.536,half,false)
  for(const u of [2.44,3.506,4.575])softSeat(r,u,28.109,0,0x57795d)
  for(const z of [1.425,5.471,9.522,13.59,17.64,21.699]){
    for(const x of [3.307,9.21]){
      cafeRow(r,...q(x,z),a,3,0xdcd7ca,0x5b6365,true)
      const [u,v]=q(x,z)
      m.frame(u,0,v,a,()=>{
        for(const d of [-.467,.467])m.box(0,r.h-.126,d,.017,.247,.017,trim,STEEL)
        m.box(0,r.h-.269,0,.223,.075,1.347,trim,STEEL)
        m.box(0,r.h-.311,0,.153,.033,1.259,0xfff2d9,LIGHT)
      })
    }
  }
  for(const z of [2.912,10.687,19.063]){
    const p=q(6.292,z)
    m.frame(p[0],0,p[1],a,()=>{
      m.box(0,r.h*.5,0,.642,r.h,.615,0xb79062,WOOD)
      m.box(0,.104,0,.698,.212,.672,0x675344,WOOD)
      m.box(0,r.h-.072,0,.911,.144,.892,umber,WOOD)
    })
    r.block(...p,.654,.644,a,r.h)
    writingBoard(r,...q(.225,z),2.616,a+half)
    r.block(...q(.244,z),2.628,.184,a+half,2.169)
  }
  for(const x of [.122,12.236])for(const z of [2.712,6.444,10.224,14.066,17.998,21.735]){
    const p=q(x,z)
    m.box(p[0],r.h*.5,p[1],.234,r.h,1.063,0xe8e4db,PLASTER,a)
    r.block(...p,.211,1.046,a,r.h)
  }
  partition(r,q(.114,26.081),q(7.346,26.081),leaf)
  r.block(...q(3.654,25.903),4.948,.328,a,2.865)
  projection(r,...q(3.654,25.903),a+pi,3.534,1.875,1.796,'GreenHouse',q(3.613,24.811))
  partition(r,q(7.346,26.081),q(7.346,28.156),leaf)
  locked(r,...q(5.528,25.973),a+pi,'Stairs')
  r.block(...q(12.21,18.473),2.958,.273,a-half,2.179)
  notice(r,...q(12.21,18.473),2.946,a-half,'Student ventures')
}

function studyLobby(r:Room){
  r.zone('Lecture hall lobby',30.261,14.204,16.847,11.699)
  for(const u of [26.597,28.051,29.505,30.959,35.352,36.806,38.26,39.714])r.bench('workstation',u,9.87)
  panelLights(r,32.689,10.844,4,1,4.074,0)
  for(const v of [14.018,15.165,16.312])softSeat(r,23.113,v,half,red)
  partition(r,[22.874,13.127],[22.874,17.117],oat)
  notice(r,23.046,15.162,3.176,half,'United College')
  staffCounter(r,31.746,15.273,-half,3.863,'Watson’s Mug',0x874c2e)
  r.counter(words('west-watson.counter.order-coffee'),30.858,15.483,'coffee')
  r.prop('espresso',31.711,14.297,-half,1.118)
  r.zone('Watson’s Mug',31.221,15.324,4.428,4.916)
  r.m.horizontal(28.495,.015,18.067,2.928,2.129,0x505151,CARPET)
  r.m.slab(uAtrium,7.527,cream,PANEL,[],true)
  r.m.box(19.032,3.751,16.347,11.674,.232,.191,oat)
  r.m.box(24.749,3.751,14.492,.188,.232,3.796,oat)
  r.m.box(32.983,3.751,12.645,16.689,.232,.191,oat)
  for(const x of [26.416,30.718])for(const z of [14.546,17.682])pendant(r.m,x,z,7.527,6.718,.434)
}

export function watson(r:Room){
  serving(r)
  studyLobby(r)
  chapel(r)
  sunburst(r)
  gameLounge(r)
  greenHouse(r)
}
