import {half,ink,ivory,pi,silver} from './furniture.ts'
import {glassWall} from './health-atrium.ts'
import {desks} from './health-furniture.ts'
import {foyer} from './health-plan.ts'
import {frame,gallery,snow} from './health-structure.ts'
import {stripLight} from './measured.ts'
import {LIGHT,PAINT,PLASTER,SLATS,STEEL,STONE,TILE} from './mesh.ts'
import type {Room} from './room.ts'

const sage=0x94b545,blue=0x515e67,gray=0x565c62,milk=0xecebe7
function seminar(r:Room){
  const m=r.m,q=desks(r,0,foyer)
  q.zone('EXP 1686 · Graduate seminar',10.251,3.54,13.601,6.875)
  q.tag('1686',5.873,7.475,0)
  q.carpet(10.199,3.665,13.337,6.876,0x868482)
  m.box(10.265,2.395,7.226,9.717,3.542,.045,blue,PAINT)
  q.whiteboard(10.246,7.188,pi,1.869,true,2.367)
  q.whiteboard(16.979,3.218,-half,4.835)
  q.whiteboard(3.534,3.312,half,1.929,true,2.329)
  for(let j=0;j<5;j++)q.row(6.359+j*1.822,3.191,half,10,.542,3,ivory,'cream',6.669)
  q.table(15.161,5.378,.743,1.293)
  q.prop('laptop',15.152,5.457,half,.765)
  // Adjacent glazed room with loose study tables.
  q.zone('EXP 1682',24.845,3.651,14.234,6.82)
  q.tag('1682',18.937,6.562,0)
  for(const x of [20.234,23.34,26.446,29.553])for(const z of [1.928,4.956])q.circle(x,z,4,.594,.631)
  q.whiteboard(17.384,3.176,half,3.977)
  q.cabinets(25.041,.48,7.147,0,.684)
  q.prop('green',31.564,.951,.095)
  q.block(31.564,.951,.461,.461,0,.856)
  q.zone('EXP 1907',13.012,35.894,10.061,5.997)
  q.workstation(9.364,38.212,pi)
  q.workstation(16.492,38.211,pi)
  q.table(12.812,35.677,4.055,1.529)
  for(let i=0;i<5;i++)for(const s of [-1,1])q.chair(11.343+i*.752,35.667+s*1.081,s>0?pi:0,'black')
  q.cabinets(8.528,35.648,3.169,half)
  // The backs of the upper tier conceal the services over the washrooms.
  m.box(24.982,3.759,20.015,.154,1.704,16.903,milk,PLASTER)
  q.fountain(25.3225,27.118,half)
  q.tag('WASHROOMS',25.214,23.808,half,1.102)
  q.tag('WASHROOMS',25.214,16.02,half,1.102)
}

function boardroom(r:Room){
  const m=r.m,q=desks(r,0,gallery)
  q.zone('EXP 2677 · Meeting room',25.582,41.488,9.033,4.862)
  // The south wall has a long uninterrupted lime finish. The east door
  // opens onto the lower gallery at the Matthews level.
  frame(r,gallery,0,()=>{
    r.divider(25.541,39.049,9.201,0,snow)
    r.divider(25.541,43.933,9.201,0,sage)
    r.divider(30.151,42.031,3.796,half,snow)
    r.m.box(30.151,(r.h+2.248)/2,39.62,.157,r.h-2.248,1.033,snow,PLASTER)
    r.m.box(30.151,2.243,39.62,.177,.052,1.083,silver)
    for(const z of [39.13,40.139])r.m.box(30.151,1.128,z,.161,2.255,.063,silver)
  })
  q.tag('2677',30.241,40.502,half)
  q.carpet(25.55,41.494,9.134,4.712,0xb5b19f)
  q.meeting(25.504,41.538,0,18,5.853,1.23,milk,'cream')
  q.whiteboard(30.047,41.988,-half,1.821,true)
  q.whiteboard(25.417,39.172,0,3.851)
  m.box(30.011,gallery+.576,41.989,.073,1.152,.107,ink)
  m.box(30.017,gallery+.073,41.983,.411,.047,1.117,ink)
  for(const z of [40.322,42.651])stripLight(r,25.508,z,7.198,0,r.h-.083)
}

function offices(r:Room){
  const q=desks(r)
  for(const [id,x,w,door] of [[2698,6.422,6.27,8.451],[2696,11.96,4.478,10.47],[2694,20.873,4.437,22.406],[2692,27.899,8.681,24.114]]){
    q.zone('EXP '+id,x,3.526,w,6.866)
    q.tag(String(id),door+.818,7.585,0)
    q.carpet(x,3.696,w-.207,6.998,0x969593)
    q.workstation(x-.797,1.361,0)
    q.workstation(x+.795,1.361,0)
    q.meeting(x,4.357,0,id===2692?8:4,id===2692?2.719:1.488,.857,ivory,'grey')
  }
  for(let j=0;j<5;j++){
    const x=4.624+j*3.032
    q.zone('EXP '+[2384,2383,2682,2681,2679][j],x,35.548,2.876,6.194)
    q.workstation(x,37.971,pi)
    q.cabinets(x-.903,35.097,2.016,half)
    q.chair(x+.682,35.633,pi,'grey')
  }
  q.fountain(28.5225,27.499,half)
  q.tag('WASHROOMS',28.516,23.462,half,1.061)
  q.tag('WASHROOMS',28.516,16.068,half,1.061)
}

function teaching(r:Room){
  const {m}=r,q=desks(r)
  for(const [id,x,w] of [[3686,7.659,8.37],[3688,16.419,8.52],[3689,26.536,11.436]]){
    const left=x-w/2
    q.zone('EXP '+id,x,6.133,w,12.027)
    q.cabinets(left+2.183,12.41,3.966,pi)
    m.box(left+2.352,1.653,12.502,4.819,3.282,.126,sage,PAINT)
    r.block(left+2.352,12.502,4.819,.126,0,3.294)
    q.whiteboard(left+.206,7.227,half,4.236)
    for(const z of [2.549,5.694,8.843]){
      q.table(x-.347,z,4.229,1.284)
      for(const s of [-1,1])r.row(()=>{
        for(let j=0;j<4;j++)q.chair(x-1.814+j*.964,z+s*.96,s>0?pi:0,'black')
      })
    }
  }
  q.zone('EXP 3683',5.515,30.359,10.615,16.105)
  q.zone('EXP 3687',12.035,18.719,12.314,6.782)
  q.meeting(11.911,18.869,0,14,4.616,1.423)
  q.cabinets(8.727,15.653,4.919,0)
  q.cabinets(18.129,18.732,4.011,-half)
  q.workstation(7.739,20.995,pi)
  q.workstation(16.977,21.178,pi)
  for(const x of [2.646,5.425,8.313])for(const z of [25.072,30.322,35.473]){
    m.box(x,.739,z,1.236,.117,3.127,0x9ba5a1,PAINT)
    m.box(x,.448,z,.712,.559,1.929,snow,PLASTER)
    m.box(x,.174,z,1.122,.174,2.786,silver,STEEL)
    q.block(x,z,1.236,3.127,0,.804)
  }
  for(const x of [13.012,17.921])q.cabinets(x,25.392,5.921,x<15?half:-half)
  q.cabinets(15.45,22.649,4.113,0)
  q.cabinets(13.293,35.885,4.192,half)
  q.workstation(16.623,37.859,pi)
  q.workstation(1.961,20.982,pi)
  q.fountain(28.6125,28.348,half)
  q.tag('WASHROOMS',28.732,22.684,half,1.061)
  q.zone('EXP 3821 · Study space',30.611,21.344,3.957,14.583)
  // Two long counters of the third-floor window seats on the east wall.
  for(const [first,count] of [[.878,12],[17.273,11]]){
    const z=first+(count-1)*.977/2
    q.table(32.025,z,.774,count*.977)
    for(let j=0;j<count;j++){
      q.chair(31.286,first+j*.977,half,'grey')
      if(j%5===2)q.prop('laptop',31.996,first+j*.977,-half,.76)
    }
  }
}

function labs(r:Room){
  const q=desks(r),{m}=r
  q.zone('EXP 4686',15.237,5.49,16.637,10.735)
  for(const x of [6.93,23.905]){
    q.pane(x,1.363,half,2.093)
    q.pane(x,6.37,half,1.893)
  }
  // Five freestanding double benches and the shared perimeter millwork.
  m.box(15.229,1.87,10.803,12.94,3.741,.103,0xd5c522,PAINT)
  q.cabinets(15.239,10.272,12.811,pi)
  for(let i=0;i<5;i++){
    const x=9.248+3.046*i,z=5.231
    q.cabinets(x-.38,z,6.016,-half)
    q.cabinets(x+.38,z,6.016,half)
    m.box(x,.955,z,1.576,.077,6.119,0xc5c3b9,STONE)
    for(const v of [2.321,4.332,6.342,8.362]){
      m.box(x,1.32,v,.044,.729,.05,silver,STEEL)
      for(const s of [-1,1])m.box(x+.238*s,.541,v,.338,.621,.206,snow,PLASTER)
    }
    for(const y of [1.426,1.677])m.box(x,y,z,.496,.034,6.081,0xbab9b0,STEEL)
    m.box(x,1.022,7.296,.947,.064,.68,silver,STEEL)
    m.box(x,1.061,7.295,.842,.016,.567,gray)
    m.post(x+.471,1.046,7.22,.264,.023,silver,6,.024,STEEL)
    m.box(x+.361,1.298,7.216,.246,.027,.034,silver,STEEL)
  }
  // The large service room is behind the double doors beside 4905.
  q.zone('EXP 4911',10.831,25.258,20.337,24.118)
  for(const x of [3.904,9.267,14.889])for(const z of [18.148,28.134]){
    m.box(x,1.413,z,3.051,2.824,6.113,0x979d9f,SLATS)
    m.box(x,2.891,z,3.182,.148,6.217,silver,STEEL)
    m.box(x,.116,z,3.136,.233,6.241,gray,STEEL)
    m.tube([x,2.899,z-1.483],[x,4.281,z-1.483],.548,.521,silver,9,STEEL)
    q.block(x,z,3.19,6.231,0,3.076)
  }
  for(const z of [15.265,18.294,20.77,26.427,29.453]){
    q.table(31.761,z,1.391,.716)
    for(const s of [-1,1])q.chair(31.761,z+.583*s,s>0?pi:0,'grey')
  }
  q.table(29.395,5.19,3.415,1.627)
  q.workstation(25.587,5.13,half)
  q.cabinets(28.672,.494,5.629,0)
}

export function expansionRooms(r:Room){
  if(r.level===1)seminar(r)
  else if(r.level===2){boardroom(r);offices(r)}
  else if(r.level===3)teaching(r)
  else labs(r)
}
