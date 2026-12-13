import {BRICK,LIGHT,PLASTER,STEEL,UPHOLSTERY,WOOD} from './mesh.ts'
import {half,pi,iron} from './west-shell.ts'
import {locked,partition,staffCounter} from './west-college.ts'
import {panelLights,writingBoard,notice,softSeat} from './west-furnish.ts'
import {hanging,oval} from './west-grebel-lobby.ts'
import {upright} from './west-music.ts'
import {pingPong} from './eng-ping.ts'
import {foosball} from './west-foosball.ts'
import {poolTable} from './west-pool.ts'
import {gymEquipment} from './fitness.ts'
import {dryer,washers} from './west-laundry.ts'
import {lockers} from './park-club-kit.ts'
import type {Room} from './room.ts'

const ivory=0xeae6db,navy=0x2e404d,maple=0xb2855f
function mail(r:Room,x:number,z:number){
  const {m}=r
  m.frame(x,0,z,0,()=>{
    for(const k of [-1,1]){
      const u=k*1.282
      m.box(u,1.344,-.064,2.389,1.564,.241,0x573722,WOOD)
      for(let i=0;i<9;i++)m.box(u+(i-4)*.294,1.338,.119,.024,1.584,.291,maple,WOOD)
      for(let j=0;j<9;j++){
        m.box(u,.572+j*.191,.119,2.384,.018,.287,maple,WOOD)
        if(j!==8)for(let i=0;i<8;i++){
          const delta=(i-3.5)*.294
          m.face(u+delta,.572+j*.191,.264,.127,.015,0xe2d7aa)
          if(r.rnd()<.21)m.box(u+delta,.594+j*.191,.143,.217,.023,.266,ivory)
        }
      }
    }
  })
  r.block(x,z,4.972,.523,0,2.133)
  r.label('MAIL',x,2.412,z+.137,1.053,.228)
}

function games(r:Room){
  const {m}=r
  // September 2026 floor tour. The ping pong and pool tables run
  // lengthwise, with the mail slots facing the reading end.
  r.zone('Games Lounge',-49.062,4.393,24.452,6.236)
  r.carpet(-46.377,4.412,29.946,6.217,0xaea99f)
  partition(r,[-61.361,1.197],[-61.361,3.401],ivory,BRICK)
  partition(r,[-61.361,5.272],[-61.361,7.631],ivory,BRICK)
  partition(r,[-61.361,1.197],[-55.116,1.197],ivory,BRICK)
  r.divider(-54.126,1.197,1.976,pi,ivory,.016,false,r.h,'Games Lounge')
  partition(r,[-53.138,1.197],[-47.077,1.197],ivory,BRICK)
  partition(r,[-47.077,1.197],[-43.496,1.197],ivory,BRICK)
  partition(r,[-41.474,1.197],[-34.967,1.197],ivory,BRICK)
  partition(r,[-31.323,1.197],[-31.323,7.636])
  foosball(r,-59.279,4.379)
  poolTable(r,-55.826,4.379,half)
  poolTable(r,-51.392,4.379,-half,true)
  pingPong(r,-45.976,4.267)
  m.box(-45.29,.327,1.667,3.172,.303,.697,0xb88645,WOOD)
  m.box(-45.29,.431,1.656,3.18,.098,.701,navy,UPHOLSTERY)
  m.box(-45.29,.654,1.389,3.18,.514,.149,navy,UPHOLSTERY)
  r.block(-45.29,1.647,3.185,.714,0,.93,false)
  for(let i=0;i<4;i++)r.seat(-46.447+.765*i,1.742)
  m.box(-47.454,1.026,7.039,5.377,.083,.813,maple,WOOD)
  for(let i=0;i<4;i++)m.box(-50.031+i*1.713,.516,7.039,.073,1.023,.756,maple,WOOD)
  r.block(-47.454,7.039,5.388,.818,0,1.071,false)
  for(let i=0;i<6;i++){
    const x=-49.696+.886*i
    r.prop('stool',x,6.307)
    r.block(x,6.307,.423,.422,0,.776,false)
    r.seat(x,6.307,0,.302)
  }
  for(const x of [-43.874,-40.433,-39.391,-38.332,-37.277])softSeat(r,x,6.882,pi,0xaf9782)
  r.prop('coffee',-39.726,5.317)
  r.block(-39.726,5.317,1.274,.678,0,.427,false)
  mail(r,-38.628,1.468)
  r.shelf(-35.457,1.764,1,0,'lowStack')
  hanging(r,[-45.12,1.346],0,1.724,1.148,0x414d59)
  hanging(r,[-31.501,4.159],-half,1.571,1.326,0x1d6472)
  for(let i=0;i<14;i++)for(const s of [-1,1])
    m.post(-59.867+2.085*i,r.h-.047,4.437+s*2.111,.056,.096,0xffefcc,10,.109,LIGHT)
  for(let i=0;i<10;i++)m.box(-58.816+2.421*i,r.h-.031,4.369,.511,.069,.469,0xafa99e,STEEL)
  panelLights(r,-34.573,4.293,2,2,2.643,3.065)
  m.box(-49.529,r.h*.5,7.506,35.944,r.h,.057,ivory,PLASTER)
  m.box(-49.529,.087,7.458,35.944,.174,.051,0xb7b1a2)
  // Narrow light wells sit high in the wall under the hillside.
  for(const x of [-43.247,-38.896]){
    m.box(x,2.723,7.414,2.314,.613,.251,ivory,PLASTER)
    m.box(x,2.764,7.283,1.947,.47,.036,0x857e6e,STEEL)
    m.face(x,2.779,7.258,1.87,.398,0xb2c8d7,LIGHT,pi)
    m.box(x,2.779,7.242,.036,.398,.038,0x6a675f,STEEL)
  }
}

function gym(r:Room){
  r.carpet(-64.516,4.411,5.957,6.119,0x454042,0,UPHOLSTERY)
  partition(r,[-67.716,1.197],[-61.361,1.197],ivory,BRICK)
  r.zone('Workout Room',-64.539,4.447,6.098,6.124)
  gymEquipment(r,'weightRack',-66.116,2.631,0)
  gymEquipment(r,'flatBench',-65.991,4.362,0)
  gymEquipment(r,'handWeights',-65.884,7.105,pi)
  gymEquipment(r,'treadmill',-63.742,6.246,pi)
  gymEquipment(r,'cycle',-62.236,6.598,pi)
  gymEquipment(r,'cable',-62.196,2.094)
  panelLights(r,-64.561,4.416,2,2,2.928,3.396)
}

function practice(r:Room){
  r.m.box(-55.879,r.h/2,-6.586,23.416,r.h,.044,ivory,PLASTER)
  const edges=[-67.716,-63.984,-60.454,-56.546]
  for(let j=0;j<3;j++){
    const x=(edges[j]+edges[j+1])*.5
    r.divider(x,-.936,edges[j+1]-edges[j],0,ivory,.173,false,r.h,'Practice')
    partition(r,[edges[j+1],-.936],[edges[j+1],-6.724],ivory,BRICK)
    upright(r,x,-6.216,0)
    r.zone('Music practice',x,-3.617,3.382,5.207)
    panelLights(r,x,-3.727,1,2,0,2.566)
  }
}

function laundry(r:Room){
  r.divider(-52.917,-.936,7.262,0,ivory,2.223,true,r.h,'Laundry')
  partition(r,[-49.286,-.936],[-49.286,-6.724],ivory,BRICK)
  const m=r.m
  m.box(-49.756,.463,-4.938,.756,.852,1.376,ivory,STEEL)
  m.box(-49.756,.916,-4.938,.796,.072,1.426,0xb1b8b4,STEEL)
  m.box(-49.756,.955,-4.938,.562,.022,1.115,0x5e6365,STEEL)
  m.tube([-49.467,.939,-4.937],[-49.467,1.227,-4.937],.022,.022,iron)
  m.tube([-49.467,1.227,-4.937],[-49.728,1.213,-4.937],.023,.023,iron)
  r.block(-49.756,-4.938,.795,1.422,0,1.203)
  r.zone('Laundry',-52.917,-3.724,7.104,5.486)
  for(let j=0;j<5;j++)dryer(r,-55.71+j*.857,-6.058,0,j===2)
  washers(r,-53.774,-3.275,4)
  writingBoard(r,-50.349,-6.571,1.554,0)
  panelLights(r,-52.969,-3.611,3,2,2.082,2.675)
}

function study(r:Room){
  const {m}=r
  partition(r,[-43.943,-.936],[-43.943,-6.724],ivory,BRICK)
  r.divider(-46.609,-.936,5.346,0,ivory,1.388,true,r.h,'Group study')
  r.zone('Group study',-46.609,-3.822,5.129,5.614)
  r.carpet(-46.609,-3.822,5.129,5.614,0x857064)
  oval(r,-46.626,-3.797,2.824,1.212,8)
  writingBoard(r,-46.552,-6.536,3.336,0)
  notice(r,-48.192,-.801,1.591,0,'Study bookings')
  panelLights(r,-46.656,-3.776,2,2,2.437,2.844)
  r.divider(-40.956,-.936,5.973,0,ivory,-.074,false,r.h,'Silent study')
  partition(r,[-37.977,-.936],[-37.977,-4.549],ivory,BRICK)
  partition(r,[-37.977,-4.549],[-43.943,-4.549],ivory,BRICK)
  r.zone('The Morgue',-40.961,-2.767,5.735,3.413)
  r.carpet(-40.961,-2.767,5.735,3.413,0x626b74)
  for(const k of [-1,1])for(let j=0;j<3;j++)r.bench('carrel',-40.962+2.217*k,-3.847+1.09*j,-half*k)
  panelLights(r,-40.961,-2.731,2,1,2.723,0)
  lockers(r,-48.375,.753,pi,5,0x567383)
  lockers(r,-51.101,.753,pi,7,0x567383)
  m.box(-45.743,.667,.94,2.412,1.335,.243,maple,WOOD)
  r.block(-45.743,.94,2.412,.244,0,1.341)
}

function welcome(r:Room){
  // The students' office opens on the west side of the terrace doors.
  partition(r,[-34.939,-9.287],[-34.939,-2.181],ivory,BRICK)
  partition(r,[-34.939,-2.181],[-31.394,-2.181],ivory,BRICK)
  partition(r,[-31.394,-2.181],[-31.394,-4.266],ivory,BRICK)
  partition(r,[-31.394,-7.826],[-31.394,-9.287],ivory,BRICK)
  partition(r,[-31.394,-9.287],[-34.939,-9.287],ivory,BRICK)
  staffCounter(r,-31.849,-6.04,half,3.344,'Student Services')
  r.zone('Student Services',-29.218,-6.157,3.809,8.547)
  panelLights(r,-28.657,-6.087,1,3,0,3.113)
  r.label('EXIT',-28.248,2.771,-11.491,.99,.267,0,0x226942)
  notice(r,-31.164,3.336,2.419,half,'Student life')
  panelLights(r,-38.969,-.044,6,1,2.913,0)
  panelLights(r,-57.001,-.044,6,1,3.167,0)
}

export function grebelGames(r:Room){
  games(r);gym(r);practice(r);laundry(r);study(r);welcome(r)
}
