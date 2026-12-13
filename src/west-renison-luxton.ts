import {LIGHT,TILE,WOOD} from './mesh.ts'
import {half,pi,iron,cream} from './west-shell.ts'
import {locked,partition,residenceDoors} from './west-college.ts'
import {commonRoom,notice,panelLights,pendant,softSeat,vend} from './west-furnish.ts'
import {renClass} from './west-renison-academic.ts'
import {dryer,washers} from './west-laundry.ts'
import {poolTable} from './west-pool.ts'
import {foosball} from './west-foosball.ts'
import {pingPong} from './eng-ping.ts'
import {lockers,table} from './park-club-kit.ts'
import {hanging,kitchenette} from './west-grebel-lobby.ts'
import type {Room} from './room.ts'

const paint=0xe4dcce,sage=0x497965,burgundy=0x80473d,walnut=0x765239
const start=-37.847,middle=-29.348,end=-20.849,front=-5.476,rear=3.627
function equipment(r:Room){
  const {m}=r,x=-29.348
  r.zone('Moose Room',x,-.701,16.971,9.237)
  r.divider(x,rear,end-start,0,paint,5.712,true,r.h,'MOOSE ROOM')
  r.carpet(x,-.93,16.688,8.894,0x847d74)
  m.horizontal(-33.184,.019,-.933,8.516,8.784,0xa08f7e,TILE)
  poolTable(r,-34.77,-1.017,half)
  foosball(r,-31.233,1.336,0)
  pingPong(r,-27.267,-1.921)
  // The residence games room looks onto the courtyard. The moose
  // plaque hangs over shelves of board games beside the lounge area.
  m.frame(-21.006,0,-1.926,-half,()=>{
    m.box(0,1.04,0,4.028,2.099,.36,walnut,WOOD)
    for(let j=0;j<4;j++){
      const y=.273+j*.431
      m.box(0,y-.122,.196,4.081,.041,.417,0xb18154,WOOD)
      for(let i=0;i<9;i++){
        const u=(i-4)*.423
        m.box(u,y,.248,.361,.197,.281,[0x617347,0xc16e3c,0x36435b,0xbf4056,0xcca248][(i+j)%5])
        m.face(u,y,.397,.203,.061,cream)
      }
    }
    m.box(0,2.512,0,2.313,.531,.091,sage)
    r.label('MOOSE ROOM',0,2.553,.058,2.01,.298,0,sage)
  })
  r.block(-21.149,-1.923,.672,4.018,0,2.149)
  softSeat(r,-21.651,1.384,-half,0x535557)
  softSeat(r,-21.682,2.517,-half,0x655a4f)
  r.plant(-21.717,-4.61,true,1.068)
  r.prop('sofa-grey',-27.973,2.892,pi)
  r.block(-27.973,2.892,1.677,.936,0,.942,false)
  m.box(-27.962,.421,1.379,1.488,.087,.623,walnut,WOOD)
  for(const k of [-1,1])m.box(-27.962+.603*k,.193,1.379,.073,.402,.591,iron)
  r.block(-27.962,1.379,1.483,.631,0,.448,false)
  m.box(-27.78,.487,1.462,.422,.051,.321,0x466a5a)
  r.prop('sofa-blue',-31.387,-4.793,0)
  r.block(-31.387,-4.793,1.714,.891,0,.937,false)
  notice(r,-37.724,1.986,2.121,half,'Residence events')
  for(const z of [-1.898,-.188])pendant(m,-34.779,z,r.h,2.064,.318)
  panelLights(r,-28.483,-1.821,4,3,3.689,2.696)
}
function luxtonEnd(r:Room){
  const {m}=r,n=r.level
  partition(r,[-48.577,2.758],[-48.577,8.253],paint)
  partition(r,[-48.863,-2.937],[start,-2.937],paint)
  for(const x of [-41.42,-39.114])locked(r,x,-2.827,0,n===1?x< -40?'1801':'1802':n===0?'0202':'Washroom')
  partition(r,[start,front],[start,rear],paint)
  partition(r,[end,front],[end,rear],paint)
  partition(r,[-48.577,2.758],[-43.638,2.758],paint)
  partition(r,[-43.638,2.758],[-43.638,8.253],paint)
  locked(r,-46.946,2.64,pi,n===1?'1816':'Washroom')
  locked(r,-45.086,2.64,pi,n===1?'1817':'Washroom')
  if(n<2){
    for(const k of [-1,1]){
      const name=n===0?k===-1?'REN 0313':'REN 0318':'Luxton classroom'
      renClass(r,name,middle+k*4.249,front,0,8.498,rear-front,4,3,k)
    }
    partition(r,[middle,front],[middle,rear],paint)
  }else{
    equipment(r)
    locked(r,-54.491,1.053,half,'Residence')
  }
  r.zone('Luxton Building',-29.811,5.791,24.36,4.796)
  r.zone('Luxton lobby',-40.137,.474,5.638,5.671)
  m.horizontal(-28.856,.008,5.268,20.581,2.918,0xa9a397,TILE)
  for(const k of [-1,1])m.horizontal(-28.853,.013,5.286+1.248*k,20.578,.126,0x746653,TILE)
  if(n===1)vend(r,-42.936,6.687,half)
  else lockers(r,-42.978,6.371,half,6,0x62775f)
  for(let i=0;i<3;i++){
    const x=-32.006+i*4.478
    for(const k of [-1,1])softSeat(r,x+.564*k,7.598,pi,n===1?sage:0x63524b,1.046)
    m.box(x,1.517,8.119,1.913,.916,.106,whiteboard)
    hanging(r,[x,8.04],pi,1.658,.788,i%2?0x407271:0x985535)
  }
  m.box(-18.853,2.491,4.911,2.607,.383,.123,sage)
  for(const x of [-19.94,-17.728])m.post(x,2.652,4.911,r.h-2.637,.012,iron,6)
  r.label('LUXTON',-18.81,2.503,4.823,2.158,.26,pi,sage)
  panelLights(r,-29.41,5.699,7,1,3.312,0)
  panelLights(r,-41.322,1.851,2,2,2.714,3.38)
  panelLights(r,-49.018,1.228,3,1,3.417,0)
  panelLights(r,-18.989,.371,1,3,0,3.28)
}
const whiteboard=0xd3b78a
function residence(r:Room){
  const n=r.level,m=r.m
  for(const k of [-1,1])residenceDoors(r,-61.222+1.489*k,-15.793,31.049,-half*k,9)
  r.carpet(-61.222,-15.78,2.723,30.748,0x836e5f)
  for(const x of [-62.712,-59.733])partition(r,[x,-.268],[x,-.172],paint)
  partition(r,[-67.81,-.285],[-62.712,-.285],paint)
  partition(r,[-59.733,-.285],[-54.598,-.285],paint)
  locked(r,-64.131,-.175,0,'Washroom')
  locked(r,-57.888,-.175,0,'Residence')
  r.zone('West residence',-61.211,-14.526,3.106,33.341)
  r.prop('sofa-grey',-65.421,2.054,pi)
  r.block(-65.421,2.054,1.676,.921,0,.946,false)
  notice(r,-65.503,2.631,2.624,pi,'Residence')
  r.plant(-67.033,1.974)
  panelLights(r,-61.202,-14.728,1,9,0,3.498)
  panelLights(r,-59.711,1.156,5,1,3.331,0)
  r.divider(-54.649,2.758,11.952,pi,paint,-2.671,true,r.h,n===0?'Laundry':'Common room')
  if(!n){
    r.zone('Residence laundry',-54.605,6.89,11.852,7.862)
    for(let k=0;k<8;k++)dryer(r,-59.541+1.211*k,10.334,pi,k===2)
    washers(r,-56.911,6.798,5)
    m.box(-51.685,.878,6.42,2.536,.116,1.288,0xbb8052,WOOD)
    for(const x of [-52.58,-50.911])m.box(x,.427,6.428,.085,.849,1.041,0x906942,WOOD)
    r.block(-51.685,6.42,2.552,1.303,0,.944,false)
    notice(r,-60.592,6.152,2.647,half,'Laundry')
  }else{
    r.zone('West common room',-54.648,6.938,11.856,7.994)
    commonRoom(r,-56.859,6.742,0,burgundy)
    table(r,-51.53,7.968,0,4,'wood')
    kitchenette(r,-59.998,6.831,half,5.619)
    for(const x of [-56.792,-55.66,-54.493])softSeat(r,x,10.269,pi,sage)
    m.box(-55.839,1.824,10.731,2.586,1.238,.098,iron)
    m.face(-55.839,1.826,10.665,2.498,1.154,0x233442,0,pi)
    m.face(-55.839,1.836,10.662,1.353,.121,0x6d888a,LIGHT,pi)
    r.plant(-49.434,10.296)
    notice(r,-48.714,5.738,3.164,-half,'Floor lounge')
  }
  panelLights(r,-54.711,6.652,4,2,2.861,3.619)
}
export function luxton(r:Room){
  if(r.level===3)return
  luxtonEnd(r)
  if(r.level<2)residence(r)
}
