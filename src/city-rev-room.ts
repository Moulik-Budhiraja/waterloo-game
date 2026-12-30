import {fixed as boardText} from './things/localized-text-system/screen.ts'
import {bounds,inRing,segments,type Ring} from './geo.ts'
import {PANEL,STEEL,BRICK,LIGHT,STONE,PLASTER,WOOD,TILE,CARPET,GLASS} from './mesh.ts'
import {flight,guard} from './stairs.ts'
import {gymEquipment} from './fitness.ts'
import {revLanternCut,revRise,revUpper,revRoof} from './city-rev-plan.ts'
import {revelation,revDining,revGames} from './city-rev-dining.ts'
import {copier} from './office-print.ts'
import {dryer,washers} from './west-laundry.ts'
import {cafeRow,cafeChair,commonRoom,softSeat,panelLights,pendant,notice,writingBoard} from './west-furnish.ts'
import {cream,brick,iron,trim,pi,half,wood} from './west-shell.ts'
import type {Room} from './room.ts'

// Room groups and finishes follow the public 360° tour. The laser resolves
// the hall, single-storey service wings and reception lantern. Interior
// partitions and furniture positions between the filmed views are inferred.
const ceiling=revRise-.176,teal=0x446973,red=0xa74338,umber=0x633e34
const stair:Ring=[[10.625,13.782],[18.575,13.782],[18.575,11.55],[10.625,11.55]]
const stairZ=12.666
const voids:Ring[]=[stair,revLanternCut]

function partition(r:Room,x:number,z:number,w:number,a:number,c:number,h=r.h){
  r.m.box(x,h*.5,z,w,h,.189,c,c===brick?BRICK:PLASTER,a)
  r.block(x,z,w,.189,a,h)
}

function services(r:Room){
  const m=r.m
  // Keep the loading dock and food service preparation wing closed.
  r.block(-13.72,-20.288,23.25,16.645,0,r.h)
  r.block(-16.008,-4.234,5.462,16.266,0,r.h)
  partition(r,-13.224,-4.027,16.216,half,0xe4d3b4)
  partition(r,-7.62,-12.007,11.225,0,0xe4d3b4)
  partition(r,-1.994,-20.367,16.616,half,teal)
  partition(r,2.989,-12.063,9.956,0,0xdec691)
  partition(r,8.476,-5.918,12.282,half,0xd7c295)
  r.zone('Central laundry',4.727,-20.257,13.177,15.858)
  m.horizontal(4.733,.012,-20.25,13.139,15.949,0xccc3a3,TILE)
  m.box(4.699,1.729,-28.389,13.061,3.467,.189,0xd8bf84,PLASTER)
  for(let i=0;i<12;i++)dryer(r,-.464+i*.931,-27.717,0,i===2||i===9)
  for(const z of [-22.984,-18.897,-14.835])washers(r,3.254,z,8)
  for(const x of [-1.858,11.243])for(const z of [-24.781,-16.157]){
    m.box(x,1.676,z,.326,3.339,2.022,teal)
    r.block(x,z,.355,2.021,0,3.329)
  }
  m.box(10.243,.418,-19.389,.822,.816,7.379,0x9e8e67,WOOD)
  m.box(10.243,.853,-19.389,1.033,.083,7.431,cream)
  r.block(10.243,-19.389,1.042,7.423,0,.927,false)
  r.label('LAUNDRY',6.392,2.468,-11.953,2.315,.389,0,teal,cream)
  notice(r,10.488,-12.698,1.524,pi,'CAMPUS HOUSING')
  panelLights(r,4.669,-20.255,3,4,4.296,3.68)
  r.zone('North entrance',13.206,-5.814,9.428,12.378)
  r.carpet(16.241,-6.477,2.73,3.278,0x544d47,-.08)
  r.plant(16.782,-10.962)
  for(const z of [-3.246,-2.209,-1.16])softSeat(r,17.063,z,-half,teal)
  notice(r,9.24,-6.63,3.72,half,'CAMPUS HOUSING')
  panelLights(r,13.356,-6.36,2,3,4.711,3.965)
}

function reception(r:Room){
  const m=r.m
  r.zone('REV front desk',13.201,22.464,9.595,9.283)
  const c=0xb07a59
  // The desk's shallow bend and hanging slats face the main entrance.
  const sections=[[17.232,18.161],[16.659,20.133],[16.477,22.144],[16.681,24.137],[17.263,26.622]] as Ring
  for(const [a,b,w,yaw] of segments(sections)){
    const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2
    m.frame(x,0,z,yaw,()=>{
      m.box(0,.523,0,w+.174,.978,.91,c,WOOD)
      m.box(0,.085,0,w+.119,.148,1.013,umber)
      m.box(0,1.052,0,w+.157,.118,1.124,0x8c7665,STONE)
      m.box(0,.8,.472,w+.155,.071,.074,umber,WOOD)
      m.box(0,.615,.509,.073,.692,.083,iron)
    })
    r.block(x,z,w+.104,1.121,yaw,1.123)
  }
  for(const z of [20.714,22.524]){
    r.prop('display',16.757,z,half,1.112)
    r.patron('counter',17.713,z,-half)
  }
  // The east wall steps inward behind the second terminal.
  m.box(19.04,1.689,20.636,.192,3.377,5.091,cream,PANEL)
  r.block(18.812,20.636,.669,5.108,0,3.372)
  partition(r,17.968,18.118,2.311,0,brick)
  partition(r,19.477,23.203,1.53,0,brick)
  partition(r,19.701,22.837,8.244,half,brick)
  for(let j=0;j<12;j++){
    const z=18.464+j*.733
    const span=z>23.1?1.998:3.172
    m.box(15.762+span*.5,3.112,z,span,.239,.122,wood,WOOD)
    if(j%2===1)m.box(16.843,3.023,z+.286,1.678,.065,.094,0xffefce,LIGHT)
  }
  m.box(16.116,3.008,22.538,.048,.11,8.587,iron,STEEL)
  r.label('FRONT DESK',18.927,1.991,20.638,2.097,.317,-half,cream,iron)
  for(const x of [8.778,17.84])for(const z of [18.093,26.817]){
    m.box(x,2.943,z,.601,5.882,.594,brick,BRICK)
    r.block(x,z,.594,.594,0,5.881)
  }
  for(const [x,z,w,a] of [[13.386,27.041,9.141,0],[13.386,17.887,9.141,0],[8.823,22.428,8.888,half],[17.789,22.428,8.888,half]]){
    m.box(x,3.103,z,w,.346,.318,a?teal:red,STEEL,a)
    m.box(x,5.148,z,w,3.982,.187,brick,BRICK,a)
    if(a&&x>17)for(let k=0;k<7;k++){
      m.box(x-.139,5.668,z+(k-3)*1.14,.071,1.314,1.061,iron,STEEL)
      m.box(x-.186,5.668,z+(k-3)*1.14,.028,1.21,.949,0xbabbb8,GLASS)
    }
  }
  r.label('RESIDENCE LIFE',8.926,4.849,24.248,2.163,1.269,half,iron,cream)
  m.face(8.927,4.597,21.189,.684,.684,cream,0,half)
  m.box(8.958,4.64,21.19,.037,.23,.021,iron)
  m.box(8.958,4.545,21.19,.037,.027,.281,iron)
  m.slab(revRoof.lantern.p,7.117,0xe5ddcf,PANEL,[],true)
  for(const z of [19.46,22.421,25.553])pendant(m,13.142,z,7.111,5.331,.407)
  // Glazed vestibule shared by the gallery and the entrance forecourt.
  r.carpet(18.454,32.148,2.763,4.541,0x494848,.759)
  m.box(15.873,2.97,28.836,4.285,.296,1.132,0xb0ab8e)
  for(const x of [14.42,17.434])m.post(x,2.79,28.713,.076,.13,0xffe4bd,11,.134,LIGHT)
  m.slab([[8.046,34],[10.403,35.812],[11.343,37.618],[14.646,37.618],[16.55,35.466],[14.712,34]],2.581,cream,PANEL,[],true)
  r.label('RON EYDT VILLAGE',8.889,2.312,30.149,2.563,.382,half,red,cream)
  notice(r,17.627,27.95,1.82,-half,'COMMUNITY CENTRE')
  for(const k of [10.356,12.298,15.678,19.924])pendant(m,k,32.817,r.h,2.691,.159)
  copier(r,12.324,27.416,boardText('city.counter.print-a-rev-map'))
  m.box(12.332,1.274,26.983,2.751,2.552,.145,0xd4bb93,WOOD)
  r.block(12.332,26.983,2.751,.164,0,2.558)
  r.plant(10.255,27.371)
}

function study(r:Room){
  const m=r.m
  r.zone('Study lounge',25.032,18.034,10.946,9.332)
  r.carpet(25.018,18.086,9.694,8.954,0x747065,0,CARPET)
  m.box(25.052,1.712,14.119,10.434,3.388,.174,0xb4b96b,PLASTER)
  r.block(25.052,14.119,10.434,.174,0,3.388)
  for(const x of [22.295,27.74])writingBoard(r,x,14.236,3.821,0)
  for(const x of [23.245,27.751]){
    cafeRow(r,x,16.218,0,3,0xe2ddd1,0x75736b,true)
    cafeRow(r,x,20.862,0,3,0xe2ddd1,0x75736b,true)
    for(const z of [16.188,20.887])pendant(m,x,z,r.h,2.356,.413)
  }
  r.plant(29.595,22.336)
  r.zone('Study area',13.226,5.632,9.392,10.791)
  for(const z of [2.653,6.597]){
    cafeRow(r,15.426,z,0,3,cream,0x656765,true)
    pendant(m,15.426,z,r.h,2.698,.33)
  }
  notice(r,17.664,9.145,2.124,-half,'STUDY')
  r.plant(16.954,10.212)
}

function gym(r:Room){
  const m=r.m
  r.zone('Fitness room',24.133,18.686,12.523,9.264)
  r.carpet(24.169,18.604,12.012,8.927,0x363336)
  partition(r,24.991,14.049,10.758,0,0xe5ad32)
  partition(r,17.994,20.402,5.803,half,0xe5ad32)
  m.face(18.114,1.641,20.278,4.283,1.876,0x868177,GLASS,half)
  m.box(18.133,1.64,20.297,.043,1.886,.062,iron)
  r.label('FITNESS',22.454,2.384,13.948,2.149,.398,pi,0xe5ad32,iron)
  for(const [i,x] of [20.148,21.592,23.037,24.482,25.927,27.372,28.818].entries()){
    gymEquipment(r,i>3?'cycle':'treadmill',x,21.507,pi)
    m.box(x,r.h-.193,18.735,.211,.351,8.907,0xe1e0d9)
    m.box(x,r.h-.39,18.675,.135,.054,2.175,cream,LIGHT)
  }
  for(const x of [21.904,25.129,28.356])gymEquipment(r,'weightRack',x,15.876)
  gymEquipment(r,'handWeights',18.746,19.706,half)
  for(const x of [22.154,25.526])gymEquipment(r,'flatBench',x,18.34,half)
  for(const z of [16.9,18.491])gymEquipment(r,'cable',29.44,z,-half)
}

function hall(r:Room){
  const m=r.m
  r.zone('REV 200 · Great Hall',-2.326,11.464,21.143,16.244)
  r.zone('Group study',2.511,25.917,12.151,13.313)
  r.carpet(2.534,25.941,12.408,13.588,0x7b786b)
  r.carpet(-5.544,22.882,3.061,6.591,0x7b786b)
  partition(r,-2.882,19.452,14.882,0,cream,5.253)
  partition(r,8.481,22.271,9.323,half,0xb7bc78,5.251)
  partition(r,8.481,31.611,4.278,half,0xb7bc78,5.251)
  m.box(8.481,3.91,28.209,.189,2.668,2.562,0xb7bc78,PLASTER)
  partition(r,8.521,6.677,6.516,half,cream,5.252)
  r.label('200   GREAT HALL',4.746,2.319,19.297,3.071,.321,pi,iron,cream)
  for(const x of [-8.125,-3.911,.411,4.551])writingBoard(r,x,3.491,3.611,0)
  // Folding tables on the wood floor can be cleared to the walls.
  for(const z of [6.233,9.906,13.582,17.204]){
    for(const x of [-6.845,-.055])cafeRow(r,x,z,0,5,0xd6cfc3,0x4a4645,true)
  }
  for(const z of [6.226,8.494,10.802,13.356,15.707])for(const x of [4.635,5.703])cafeChair(r,x,z,-half,iron,true,.14)
  for(let j=0;j<5;j++)for(let k=0;k<4;k++){
    const x=-8.643+j*3.532,z=5.945+k*3.653
    m.box(x,4.43,z,1.427,.104,.626,trim,STEEL)
    m.box(x,4.361,z,1.338,.025,.516,0xffeed7,LIGHT)
  }
  for(const z of [22.159,26.763,31.046]){
    cafeRow(r,4.352,z,0,4,0xece7da,0x655958,true)
    pendant(m,4.363,z,4.266,2.772,.413)
  }
  for(const z of [21.933,25.187])softSeat(r,-5.028,z,half,teal)
  commonRoom(r,-.934,30.473,pi,teal)
  writingBoard(r,1.494,19.558,3.896,0)
  for(const x of [-1.013,3.744,7.574]){
    m.box(x,4.42,26.633,.228,1.894,14.612,cream)
    for(const z of [22.331,26.936,31.531])pendant(m,x,z,4.472,3.331,.273)
  }
  for(const x of [10.091,14.283]){
    cafeRow(r,x,31.394,half,3,cream,teal,true)
    pendant(m,x,30.194,3.523,2.486,.36)
  }
  notice(r,17.617,27.683,1.422,-half,'COMMUNITY CENTRE')
  // The upper waiting room looks into the lobby above the two doors.
  for(const z of [29.849,33.764])softSeat(r,19.091,z,z<31?0:pi,0x9e6b54,1.953)
}

function stairs(r:Room){
  const upper=!r.ground
  flight(r,{from:[18.52,stairZ],to:[10.686,stairZ],width:2.119,y:upper?-revRise:0,rise:revRise,
    lower:1,landing:1.596,steps:11,edge:iron,brushed:true,openRail:iron,draw:!upper})
  if(upper)guard(r,18.589,0,stairZ,2.222,half,iron,.078)
  else{
    r.wall([10.591,11.58],[10.591,13.752],.095,3.54)
    r.m.box(10.594,1.741,stairZ,.122,3.478,2.137,brick,BRICK)
    r.label('GREAT HALL    2',10.521,2.158,stairZ,1.944,.296,-half,iron,cream)
  }
  r.elevator(27.937,12.488,-half,false,[1,2],'Ron Eydt Village')
  panelLights(r,22.774,12.54,3,1,2.351,1)
}

export function revInterior(r:Room){
  const m=r.m
  if(r.ground){
    r.h=ceiling
    r.headroom=(x,z)=>inRing(x,z,stair)?6.697:inRing(x,z,revRoof.lantern.p)?7.113:z>34&&x<16.425?2.538:ceiling
    m.slab(r.outer,0,0xe5d8c2,TILE)
    // The low vestibule north of the gallery has its own soffit.
    const lid=r.outer.slice(4)
    lid.push([8.046,34],[14.712,34])
    m.slab(lid,ceiling,0xe7ded2,PANEL,voids,true)
    services(r)
    revelation(r)
    revDining(r)
    revGames(r)
    reception(r)
    study(r)
  }else{
    r.outer=revUpper;r.bounds=bounds(revUpper);r.h=3.515
    r.headroom=(x,z)=>x<8.724?5.164:3.511
    m.slab(r.outer,0,0xcfa676,WOOD,voids)
    m.slab(revRoof.hall.p,5.209,cream,PANEL,[],true)
    m.slab(revRoof.office.p,3.517,cream,PANEL,[revLanternCut],true)
    for(const [a,b] of segments(revUpper,true))r.wall(a,b,.154,5.2)
    for(const [a,b] of segments(revRoof.lantern.p,true))r.wall(a,b,.138,4)
    hall(r)
    gym(r)
  }
  stairs(r)
}
