import {half,ink,ivory,oak,pi,silver} from './furniture.ts'
import {gymEquipment,type equipment} from './fitness.ts'
import {desks} from './health-furniture.ts'
import {hallmanYaw} from './health-plan.ts'
import {BRICK,LIGHT,PAINT,PLASTER,SOIL,STEEL,STONE,UPHOLSTERY,WOOD} from './mesh.ts'
import {swingDoors} from './room-door.ts'
import type {Room} from './room.ts'

type Furnish=ReturnType<typeof desks>
const paper=0xe3dfd4,ash=0x6c6a63,vivid=0x146e6d
const equipmentAt=(r:Room,q:Furnish)=>(key:keyof typeof equipment,x:number,z:number,a=0)=>
  gymEquipment(r,key,...q.point(x,z),hallmanYaw+a)

// The two seminar rooms occupy the same bay. On the second floor the
// south window extends further, making space for one more table per side.
function seminars(r:Room,q:Furnish){
  const upper=r.level===2
  const id=upper?'2703':'1703',z=upper?13.339:13.394
  q.zone('LHN '+id+' · Seminar room',72.4,z,5.824,upper?10.602:8.314)
  q.carpet(72.415,z,5.729,upper?10.343:8.123,0x797467)
  q.tag(id,upper?75.661:71.164,upper?12.236:9.068,upper?half:pi)
  q.whiteboard(72.787,upper?8.163:9.315,0,4.568)
  q.projector(72.768,upper?8.399:9.493,0,2.054,4.325)
  q.whiteboard(69.567,11.778,half,1.703,true,1.791)
  const count=upper?4:3,pitch=.561
  const back=upper?17.427:16.538
  for(const s of [-1,1]){
    const x=72.377+s*1.851
    for(let j=0;j<count;j++)q.row(x,back-1.139-j*pitch*3,-s*half,3,pitch,1,ash,'black')
    q.row(72.377+s*.844,back,pi,3,pitch,1,ash,'black')
  }
  q.table(74.496,upper?8.888:10.029,1.141,.665)
  q.prop('laptop',74.491,upper?8.913:10.138,pi,.761)
  if(!upper){
    q.zone('LHN 1701',78.563,17.977,5.438,4.242)
    q.pane(81.19,17.757,half,3.966)
    q.meeting(78.279,18.108,0,10,2.916,1.004,oak,'grey')
    q.whiteboard(75.781,18.16,half,3.051)
    q.tag('1701',81.286,16.829,half)
    q.cabinets(77.433,20.253,2.612,pi,.631)
    q.prop('pot',77.561,20.205,pi,.694)
    q.inGrid(80.544,15.753,0,()=>{
      r.m.box(0,2.782,0,1.37,1.023,.121,paper,PLASTER)
      r.m.box(0,2.284,0,1.467,.078,.143,silver,STEEL)
    })
    q.workstation(77.589,13.102,0)
  }else{
    q.zone('LHN 2701 · Lounge',78.41,18.879,5.196,3.12)
    q.sofa(77.484,20.074,pi,'grey')
    q.sofa(79.949,18.469,-half,'grey',false)
    q.sofa(76.224,18.241,half,'grey',false)
    q.prop('coffee',77.977,18.639,0)
    q.block(77.977,18.639,1.251,.652,0,.439)
    q.prop('green',79.267,19.437,.03)
  }
}

function north(r:Room,q:Furnish){
  const n=r.level
  if(n<3)seminars(r,q)
  else{
    q.zone('LHN 3725',45.108,5.451,3.108,3.521)
    q.meeting(45.047,5.347,0,6,1.745,.907,oak,'grey',true)
    q.tag('3725',44.225,7.31,0)
    q.pane(46.846,5.479,half,3.541)
    for(const [id,x,z,w] of [[3723,49.644,11.117,8.464],[3703,69.539,10.946,11.573]]){
      q.zone('LHN '+id+' · Open office',x,z,w,4.155)
      for(let j=-2;j<=2;j++){
        if(id===3703&&!j)continue
        q.workstation(x+1.351*j,z,0)
        q.workstation(x+1.351*j,z-.917,pi)
      }
    }
    q.meeting(72.584,15.433,half,6,1.88,1.278,ivory,'black',true)
    q.workstation(70.29,16.909,pi)
    q.workstation(74.467,16.913,pi)
    // 3701 is now the Indigenous Gathering Space. Access is arranged
    // with the Faculty of Health. Model the signed entry and sidelights.
    q.zone('LHN 3701 · Indigenous Gathering Space',78.425,16.432,5.816,7.269)
    q.pane(80.277,12.795,0,1.977,true)
    q.pane(81.276,13.671,half,1.831,true)
    q.pane(81.269,18.531,half,.541,true)
    q.pane(81.269,19.938,half,.364,true)
    q.pane(80.467,20.143,0,1.577,true)
    q.inGrid(81.267,19.246,half,()=>{
      r.m.box(0,r.h*.5,0,.966,r.h,.141,paper,PLASTER)
      r.m.box(0,1.104,.059,.936,2.203,.079,ash,STEEL)
      r.m.box(0,1.089,.102,.887,2.132,.029,oak,WOOD)
      r.m.box(.319,.988,.162,.131,.031,.105,silver,STEEL)
      r.label('LHN 3701',0,1.589,.125,.657,.131,0,ash,ivory)
      r.label('Indigenous Gathering Space',0,1.422,.125,.796,.113,0,ash,ivory)
    })
    q.block(81.267,19.246,.966,.164,half,r.h)
  }
  const top=n===2?3.801:4.007
  for(const x of [47.415,49.896,52.872,55.888,58.929,61.861,64.883,67.877,70.836,73.856])
    q.workstation(x,n===2&&x>69?4.022:top,0)
  for(const x of [46.863,49.844,52.922,55.844,58.923,61.812,64.938,67.843]){
    const bottom=x<51?16.788:n===2||x<58||n===1&&x<63?17.951:16.856
    q.workstation(x,bottom,pi)
  }
  if(n===1){
    q.workstation(45.747,3.981,0)
    for(const x of [46.909,49.875,54.597,57.455,60.129,64.982,67.776])q.workstation(x,11.899,pi)
  }else if(n===2){
    q.workstation(44.547,4.119,0)
    for(const x of [46.942,49.815,59.906,62.704,64.998])q.workstation(x,11.707,pi)
    q.table(55.264,9.487,1.558,.848)
    q.chair(56.396,9.498,-half)
    q.chair(54.164,9.498,half)
    q.workstation(56.375,12.487,pi)
  }else{
    for(const x of [56.218,58.779,61.416])q.workstation(x,11.92,pi)
  }
  q.tag('WASHROOMS',80.623,10.378,0,1.213)
  q.tag('LHN',75.818,15.115,half,.621)
  q.tag('BMH',86.223,14.593,0,.632)
}

// The lower outline of 1646 is the top of the screen wall. The open
// court on its far side is reached from the west end of 1656.
function studyCourt(r:Room,q:Furnish){
  const {m}=r
  q.zone('BMH 1646 · Study court',37.464,67.132,5.826,10.026)
  const frame=0x514944
  q.inGrid(0,0,0,()=>{
    m.horizontal(37.594,.014,64.061,6.113,3.711,0xc3bfb0,STONE)
    m.horizontal(37.067,.014,68.967,5.064,6.116,0xc3bfb0,STONE)
    for(let x=34.615;x<39.531;x+=.785)m.box(x,.017,67.169,.01,.008,9.814,0x908b80)
    for(let z=62.266;z<72;z+=.811)m.box(37.082,.018,z,5.013,.008,.01,0x908b80)
    m.box(40.662,2.943,63.995,.152,1.531,3.497,0x8d4f3f,BRICK)
    for(const z of [62.571,65.444])m.box(40.66,1.085,z,.152,2.191,.866,0x995442,BRICK)
    m.box(39.532,2.858,69.166,.146,1.694,6.129,0x864e3c,BRICK)
    m.box(39.535,.347,69.166,.161,.693,6.129,0x915444,BRICK)
    m.box(39.525,2.077,69.166,.141,.081,6.129,frame,STEEL)
    for(let j=0;j<=5;j++)m.box(39.532,1.371,66.161+j*1.19,.128,1.412,.067,frame,STEEL)
    for(const h of [.56,2.35])m.box(39.529,h,69.171,.263,.067,6.073,0x9b9788,STONE)
    m.box(39.021,2.893,62.141,2.749,1.681,.177,0x8b4d3e,BRICK)
    m.box(39.021,.462,62.141,2.749,.921,.18,0x8b4d3e,BRICK)
    for(const x of [37.811,39.033,40.271])m.box(x,1.471,62.137,.071,1.209,.157,frame,STEEL)
    m.box(37.566,.199,71.694,2.856,.417,.854,0x928a7f,STONE)
    m.box(37.566,.414,71.694,2.709,.026,.728,0x543f2c,SOIL)
    for(let i=0;i<9;i++)for(let j=0;j<3;j++){
      const x=36.41+i*.294,z=71.538+.144*j,height=.31+.37*Math.sin(i*9.31+j)**2
      m.tube([x,.424,z],[x+(j-1)*.15,.396+height,z+.13*Math.cos(i)],.091,.168,j===0?0x76884c:0x476541,6,SOIL)
    }
  })
  const [x,z]=q.point(39.532,69.166),[u,v]=q.point(39.021,62.141)
  r.glass.face(x,1.369,z,6.103,1.35,0xa8c1c5,0,hallmanYaw+half)
  r.glass.face(u,1.479,v,2.71,1.143,0xa8c1c5,0,hallmanYaw)
  swingDoors(r,...q.point(40.664,64.019),hallmanYaw-half,1.846,{name:'Study court',height:2.145,swing:1})
  for(const z of [62.593,65.446])q.block(40.663,z,.157,.887,0,3.535)
  q.block(39.532,69.154,.162,6.068,0,3.547)
  q.block(39.022,62.141,2.757,.17,0,3.547)
  q.block(37.566,71.694,2.859,.868,0,.889)
  q.circle(36.814,68.812,4,.707,.476)
}

function southLounge(r:Room,q:Furnish){
  const m=r.m
  q.zone('LHS 1633',41.175,58.826,7.146,6.157)
  q.zone('LHS 1656 · Lounge',42.924,67.327,5.141,9.224)
  q.carpet(41.175,58.917,7.034,6.013,0x827971)
  q.tag('1633',41.471,62.441,0)
  q.tag('1656',45.068,65.014,half)
  // Eight oak leaves make up the long conference table in 1633.
  q.inGrid(41.177,55.874,0,()=>{
    m.box(0,r.h*.5,0,6.755,r.h,.099,0x9c6752,BRICK)
    m.box(0,.062,.064,6.834,.124,.056,0x775040,WOOD)
    for(const x of [-1.756,1.756]){
      m.box(x,r.h-.071,2.877,2.827,.142,.241,silver,STEEL)
      m.box(x,r.h-.158,2.877,2.78,.036,.187,0xffffe6,LIGHT)
    }
  })
  q.whiteboard(44.664,58.82,-half,4.496)
  q.projector(44.492,58.945,-half,2.183,3.976,[44.133,61.39])
  const x=41.057,z=58.914
  for(let j=0;j<4;j++)for(const s of [-1,1])q.table(x+(j-1.5)*1.17,z+s*.357,1.157,.708,0,oak,false)
  q.block(x,z,4.669,1.428,0,.774)
  for(const s of [-1,1]){
    r.row(()=>{
      for(let j=-4;j<=4;j++)q.chair(x+j*.523,z+s*.996,s>0?pi:0,'cream')
    })
    q.chair(x+s*2.601,z,-s*half,'cream')
  }
  // The lounge is on the west side of the auditorium approach.
  q.sofa(43.888,64.862,-half,'blue')
  q.prop('coffee',43.041,65.211,half)
  q.block(43.041,65.211,1.271,.647,half,.452)
  q.sofa(41.842,71.481,pi,'grey')
  q.sofa(43.773,71.472,pi,'blue')
  q.sofa(40.619,69.797,half,'grey',false)
  q.sofa(44.336,69.801,-half,'blue',false)
  q.table(42.526,69.754,1.583,.787)
  q.prop('green',43.931,66.289,0)
  q.whiteboard(42.183,71.986,pi,1.741,true)
  studyCourt(r,q)
  q.circle(36.843,65.327,4,.603,.322)
  for(const x of [35.912,38.738,41.475])q.workstation(x,73.457,0)
  q.meeting(38.031,78.937,0,8,3.009,1.112)
  q.workstation(35.628,80.329,half)
  q.workstation(43.506,78.901,-half)
  q.workstation(43.668,81.915,-half)
  q.tag('1621',50.249,68.232,pi)
}

// Layout of the cycle ergometer experiment in the published BMH 1405
// diagram. The double doors at the top of the figure lead east to 1404.
function biomechanics(r:Room,q:Furnish){
  const m=r.m,place=equipmentAt(r,q)
  q.zone('BMH 1405 · Biomechanics',53.286,60.583,11.754,9.492)
  q.tag('1405',55.795,55.453,pi)
  q.workstation(51.716,57.186,half)
  q.whiteboard(53.661,55.749,0,3.392)
  place('treadmill',47.942,60.266)
  place('cycle',52.354,61.549,.077)
  for(const x of [53.416,54.203])for(const z of [61.421,62.217]){
    q.inGrid(x,z,0,()=>{
      m.horizontal(0,.012,0,.764,.768,0x444843,STEEL)
      m.horizontal(0,.016,0,.738,.742,0x9d5952,UPHOLSTERY)
    })
  }
  for(const [x,z] of [[57.953,60.198],[57.121,64.077],[56.024,58.141],[52.851,57.551],[51.474,64.326],[49.906,58.779]]){
    q.inGrid(x,z,Math.atan2(53.713-x,61.82-z),()=>{
      for(let j=-1;j<=1;j++){
        const a=j*2*pi/3
        m.tube([.317*Math.cos(a),.01,.317*Math.sin(a)],[0,1.1,0],.018,.013,silver,5,STEEL)
      }
      m.post(0,1.116,0,.271,.027,ink,6,.026,STEEL)
      m.box(0,1.364,0,.178,.126,.229,0x53616e,PAINT)
      m.tube([0,1.362,.111],[0,1.362,.167],.044,.047,ink,8)
      m.tube([0,1.362,.157],[0,1.362,.172],.031,.031,0x304052,9)
    })
    q.block(x,z,.473,.441,0,1.476)
  }
  q.zone('BMH 1404',64.327,60.391,9.689,9.367)
  q.zone('BMH 1403',74.691,60.41,10.011,9.357)
  for(const x of [61.512,71.223]){
    q.workstation(x,56.499,0)
    q.workstation(x+1.396,56.479,0)
    q.cabinets(x+5.435,56.021,3.662,0)
    q.inGrid(x+2.874,59.955,0,()=>{
      m.horizontal(0,.009,0,7.316,1.293,0x4e636b,UPHOLSTERY)
      for(let i=-6;i<=6;i++)m.horizontal(i*.513,.014,-.541,.033,.159,ivory,PAINT)
      for(const s of [-1,1])m.horizontal(0,.018,.591*s,7.248,.032,0xe6c759,PAINT)
    })
    q.table(x+1.911,64.147,3.287,.884)
    q.chair(x+1.199,63.382,0)
    q.chair(x+2.772,63.382,0)
  }
  // The first office is behind the closed service door next to 1625.
  q.prop('workstation',65.352,70.357,pi)
  q.block(65.352,70.14,1.331,1.228,pi,1.192)
  for(let j=1;j<7;j++)q.workstation(65.352+j*3.115,70.357,pi)
  q.tag('WASHROOMS',60.066,67.502,pi,1.192)
}

function teaching(r:Room,q:Furnish){
  for(const [x,z,w,d] of [[49.567,60.478,4.943,9.566],[55.657,62.725,6.268,4.873],
    [65.771,62.072,13.264,6.846],[78.957,60.527,8.463,9.573]]){
    q.carpet(x,z,w-.034,d-.043,0x9c9c95)
    if(x===55.657){
      q.zone('LHS 2409',x,z,w,d)
      q.workstation(53.069,61.396,half)
      q.workstation(53.069,63.348,half)
      q.cabinets(54.013,65.021,2.797,pi)
      q.meeting(56.52,63.169,0,6,1.992,1.084,ivory,'black',true)
      continue
    }
    q.workstation(x-w/2+1.074,z+d/2-.837,pi)
    q.workstation(x-w/2+2.465,z+d/2-.837,pi)
    if(x>78)q.cabinets(81.526,56.378,2.611,0)
    else q.cabinets(x+w/2-.427,z,2.611,-half)
  }
  q.zone('BMH 2407',65.791,61.937,13.146,6.88)
  q.whiteboard(61.548,58.384,0,3.515)
  q.meeting(49.589,59.479,half,8,2.792)
  for(const x of [61.991,66.194,69.919,77.578,81.415]){
    q.table(x,61.251,2.729,.932,half)
    for(const s of [-1,1])for(const v of [-.881,.014,.902])q.chair(x+.781*s,61.248+v,-s*half)
  }
  q.workstation(54.073,59.214,pi)
  q.workstation(56.284,59.214,pi)
  q.cabinets(61.763,57.713,3.622,pi)
  q.cabinets(70.791,57.742,2.901,pi)
  q.whiteboard(79.824,55.762,0,3.328)
}

export function hallmanNorth(r:Room){
  const q=desks(r,hallmanYaw)
  north(r,q)
  if(r.level===1){
    southLounge(r,q)
    biomechanics(r,q)
  }else if(r.level===2)teaching(r,q)
}

export function hallmanSouth(r:Room){
  const q=desks(r,hallmanYaw),place=equipmentAt(r,q)
  q.zone('LHS 1601',20.675,62.146,5.877,5.682)
  q.zone('LHS 1602 · Manulife Wellness Centre',5.204,64.554,19.544,13.31)
  q.zone('LHS 1603',-10.15,64.389,10.996,13.56)
  q.zone('LHS 1606 · UW Fitness',20.077,69.913,9.294,9.247)
  q.zone('LHS 1651',26.132,76.374,1.956,22.874)
  q.tag('UW FITNESS',25.219,72.121,half,1.379,vivid)
  q.tag('1602',15.342,68.71,half)
  q.tag('Manulife Wellness Centre',15.321,67.112,half,2.441,vivid,2.398)
  q.tag('WASHROOMS',23.682,63.312,0,1.218)
  q.pane(-4.372,63.779,half,12.074)
  q.pane(15.192,67.071,half,4.034)
  q.carpet(20.123,69.899,9.258,9.212,0x53696e)
  for(const x of [16.607,18.225,19.843])place('treadmill',x,66.818)
  for(const x of [21.676,22.843,24.054])place('cycle',x,66.438)
  q.whiteboard(18.955,65.351,0,1.845,true,2.295)
  place('handWeights',17.622,73.977,pi)
  place('flatBench',17.488,72.377,half)
  place('cable',24.011,72.915,pi)
  place('cable',22.528,72.911,pi)
  q.cabinets(17.785,77.196,3.178,half)
  q.table(21.592,76.063,3.664,.936)
  q.chair(20.999,76.869,pi)
  q.chair(22.135,76.863,pi)
  q.workstation(23.988,75.728,0)
  q.whiteboard(21.594,74.896,0,1.963)
  q.carpet(20.16,84.165,9.232,9.138,0x52615f)
  for(const x of [16.551,18.42,20.347,22.365]){
    place('cycle',x,87.501,pi)
    q.inGrid(x,82.561,0,()=>r.m.horizontal(0,.022,0,1.043,2.749,x<20?0x618a9b:0x799a73,UPHOLSTERY))
  }
  q.cabinets(24.077,81.765,2.859,-half)
  for(const z of [70.991,74.592,78.648,82.387,87.714,90.713,94.698])q.workstation(30.171,z,-half)
  q.cabinets(21.076,64.643,2.912,pi)
  q.prop('bin',24.327,64.687,0)
  // The two large training bays share a full-width line of south glazing.
  q.carpet(5.316,64.526,18.978,12.918,0x4e5354)
  q.inGrid(5.365,64.543,0,()=>{
    for(const s of [-1,1])r.m.horizontal(0,.017,2.481*s,17.974,.063,0xdcccb2,PAINT)
    r.m.horizontal(0,.017,0,17.974,.074,0xb0a27f,PAINT)
    for(let i=-7;i<=7;i++)r.m.horizontal(1.12*i,.019,0,.078,.526,0xe1dcc3,PAINT)
  })
  for(let j=0;j<5;j++){
    const x=-2.887+j*1.536
    place('treadmill',x,59.478)
    place('cycle',x,69.914,pi)
  }
  for(const x of [5.483,8.681,11.834]){
    place('weightRack',x,59.484)
    place('flatBench',x,60.672)
  }
  for(const x of [6.152,9.261,12.371])place('handWeights',x,70.447,pi)
  for(const x of [7.718,10.852])place('flatBench',x,68.662,half)
  for(const x of [-14.078,-11.865,-9.629,-7.44])for(const z of [60.133,64.419,68.662]){
    q.inGrid(x,z,0,()=>r.m.horizontal(0,.012,0,1.097,2.52,0x637e8c,UPHOLSTERY))
  }
  q.cabinets(-5.21,62.802,4.506,-half)
  q.whiteboard(-5.017,66.061,-half,2.741,true)
}
