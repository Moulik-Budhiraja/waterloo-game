import {half,ink,ivory,oak,pi,silver} from './furniture.ts'
import {local} from './geo.ts'
import {desks} from './health-furniture.ts'
import {officeYaw} from './health-plan.ts'
import {copier} from './office-print.ts'
import {CARPET,LIGHT,PAINT,PLASTER,STEEL,STONE,WOOD} from './mesh.ts'
import type {Room} from './room.ts'

const grey=0x696862,black=0x383936,honey=0xaa7041,lemon=0xe5bf34
type Furnish=ReturnType<typeof desks>

export function matthews(r:Room){
  const q=desks(r,officeYaw)
  if(r.level===1){
    classrooms(r,q)
    study(r,q)
    association(r,q)
    foyer(r,q)
    meeting1048(r,q)
  }else if(r.level===2)boardrooms(r,q)
  else ashton(r,q)
  offices(r,q)
}

// Chair centres on BMH-01 determine row spacing and the split between
// front and rear banks. The current room bookings specify fewer loose
// chairs than the older symbols, including an open station in 1016.
function classrooms(r:Room,q:Furnish){
  q.zone('BMH 1005',94.491,-29.353,9.511,8.282)
  q.tag('1005',99.502,-32.184,half)
  q.carpet(94.456,-29.401,9.216,8.088,0x6e6b66)
  q.whiteboard(89.873,-29.445,half,6.242)
  for(const [k,x] of [92.023,93.247,94.463,95.684,96.905,98.121].entries())
    q.row(x-.542,k<4?-28.992:-29.615,-half,k<4?9:7,.611,3,grey,'black',-32.442)
  q.table(90.681,-26.241,1.162,.613,-half)
  q.prop('laptop',90.669,-26.232,half,.767)
  q.zone('BMH 1016',94.467,-39.154,9.38,11.135)
  q.tag('1016',99.514,-35.491,half)
  q.tag('1016',99.514,-42.065,half)
  q.carpet(94.454,-38.795,9.222,8.612,0x6a6967)
  q.whiteboard(89.878,-39.101,half,8.416)
  q.projector(90.105,-39.211,half,2.946,4.175)
  q.table(91.319,-42.439,1.875,.814,-half,grey)
  q.prop('laptop',91.21,-42.237,half,.762)
  for(const x of [92.955,93.989,95.014])q.row(x-.542,-38.926,-half,10,.604,3,grey,'black')
  for(const x of [96.286,97.32,98.347])for(const z of [-40.839,-36.681])
    q.row(x-.542,z,-half,5,.594,2,grey,'black',z< -38.76?-42.817:-34.823)
  q.table(92.082,-35.047,.991,.577,-half,grey)
  for(const z of [-29.363,-39.111])q.inGrid(94.383,z,0,()=>{
    const m=r.m
    for(const s of [-1,1])for(const x of [-2.49,0,2.49]){
      m.box(x,r.h-.082,s*2.124,2.228,.146,.353,0xb1b2aa,STEEL)
      m.box(x,r.h-.159,s*2.124,2.123,.019,.277,0xfffbef,LIGHT)
    }
    if(z> -34){
      m.box(-.51,r.h-.149,0,.036,.291,.042,silver)
      m.box(-.51,r.h-.33,0,.363,.157,.387,ink)
      m.tube([-.65,r.h-.326,.085],[-.748,r.h-.326,.085],.048,.048,0xe2e8e6,8,LIGHT)
    }
  })
}

function study(r:Room,q:Furnish){
  // BMH 1019 through 1023 look across 1501 through a partially
  // frosted wall. Door clearances come from the swing symbols.
  for(const [z,d] of [[-31.041,2.89],[-34.968,2.614],[-39.931,2.624]])
    q.pane(84.061,z,half,d,true)
  for(const [x,z,w] of [[85.794,-29.558,1.584],[88.595,-29.56,1.862],[86.307,-42.294,2.219]])
    q.pane(x,z,0,w,true)
  for(const [id,x] of [[1019,85.367],[1020,87.841]]){
    q.zone('BMH '+id,x,-31.039,2.365,2.871)
    q.meeting(x,-31.167,half,4,1.197,.711,ivory,'cream',true)
    q.tag(String(id),x+.316,-29.487,0)
  }
  q.zone('BMH 1021',86.499,-34.498,4.966,3.817)
  q.meeting(86.653,-34.711,0,12,2.981,1.071,ivory,'black')
  q.tag('1021',83.977,-34.086,-half)
  q.whiteboard(88.922,-34.521,-half,1.647,true)
  q.zone('BMH 1023',85.722,-40.461,3.28,3.624)
  q.meeting(85.733,-40.269,half,6,1.728,.947,ivory,'cream',true)
  q.whiteboard(87.267,-40.416,-half,2.143)
  q.tag('1023',83.969,-40.389,-half)
  q.zone('BMH 1037',114.968,-47.042,2.406,2.609)
  q.tag('1037',115.653,-48.524,pi)
  q.carpet(115.036,-47.012,2.311,2.536,grey)
  q.inGrid(115.051,-45.85,pi,()=>r.m.box(0,1.466,0,2.296,2.928,.045,lemon,PAINT))
  q.workstation(115.479,-46.303,pi)
  q.cabinets(114.155,-46.569,1.32,half,.728)
}

function association(r:Room,q:Furnish){
  const m=r.m
  q.zone('BMH 1035 · AHSUM lounge',108.925,-42.101,9.293,11.331)
  q.zone('BMH 1035A · AHSUM',115.648,-43.474,3.727,4.187)
  q.zone('BMH 1035B · Study room',115.648,-38.907,3.727,4.826)
  for(const z of [-43.843,-38.827])q.pane(104.169,z,half,3.189)
  for(const [z,w] of [[-46.066,.554],[-43.623,2.306],[-39.16,2.107],[-36.734,.53]])
    q.pane(113.675,z,half,w,true)
  q.inGrid(104.171,-41.331,-half,()=>{
    m.box(0,r.h*.5+1.149,0,1.881,r.h-2.289,.13,black,STEEL)
    m.box(0,2.496,.097,2.716,.421,.068,0x216862,PAINT)
    r.label('AHSUM  ·  1035',0,2.509,.137,2.471,.288,0,0x216862,ivory)
    for(const x of [-.924,.924])m.box(x,1.153,0,.063,2.304,.144,silver,STEEL)
  })
  q.workstation(116.816,-44.69,-half)
  q.cabinets(117.061,-42.67,1.976,-half)
  q.chair(115.29,-44.594,half)
  q.meeting(115.82,-38.862,half,6,1.928,1.089,oak,'black')
  q.whiteboard(117.485,-38.96,-half,1.41,true)
  q.tag('1035B',113.538,-39.974,-half)
  q.circle(108.192,-44.29,4,.692,.77)
  q.circle(111.652,-44.319,4,.676,.766)
  for(const v of [108.105,111.396]){
    q.sofa(v,-37.097,pi,v<110?'blue':'grey')
    q.sofa(v-1.092,-38.716,half,'grey',false)
    q.sofa(v+1.147,-38.716,-half,'grey',false)
    q.prop('coffee',v,-38.436,half)
    q.block(v,-38.436,1.25,.651,half,.445)
  }
  q.sofa(104.817,-38.82,half,'blue')
  q.sofa(104.822,-44.163,half,'blue')
  // Kitchenette, beverage station and the student association snack shop.
  q.cabinets(109.357,-47.986,3.881,0)
  q.block(106.963,-47.887,.819,.811,0,1.888)
  q.inGrid(106.963,-47.887,0,()=>{
    m.box(0,.941,0,.814,1.87,.766,silver,STEEL)
    m.box(0,1.324,.396,.806,.027,.039,black)
    for(const h of [1.029,1.534])m.box(-.294,h,.438,.051,.358,.066,black,STEEL)
    m.box(1.297,1.116,.059,.588,.346,.423,0x353836,STEEL)
    m.box(1.228,1.115,.276,.403,.233,.021,0x192529)
    m.face(1.527,1.196,.277,.091,.033,0x6db882,LIGHT)
    m.post(2.108,.941,.122,.224,.107,silver,10,.093,STEEL)
    m.box(2.227,1.093,.123,.063,.163,.056,ink)
    m.box(3.383,.936,.035,.686,.017,.419,silver,STEEL)
    m.box(3.383,.946,.035,.594,.017,.342,grey)
    m.tube([3.39,.94,-.144],[3.39,1.198,-.144],.016,.016,silver,8)
    m.tube([3.39,1.198,-.144],[3.39,1.178,.027],.016,.015,silver,8)
  })
  q.prop('market',116.701,-41.836,pi)
  q.block(116.701,-41.836,1.211,.593,pi,2.14)
  q.tag('AHSUM',113.552,-42.91,-half)
  r.counter('AHSUM snack shop',...q.point(114.32,-41.993),'snack')
}

function foyer(r:Room,q:Furnish){
  const m=r.m
  q.zone('BMH 1502 · Foyer',94.043,-47.428,13.561,4.66)
  q.zone('BMH 1502 · Foyer',101.7,-39.164,4.59,13.925)
  q.pane(84.274,-45.783,half,1.226)
  q.pane(84.274,-49.393,half,.512)
  q.pane(84.274,-46.756,half,.716)
  q.pane(99.832,-29.934,0,.751)
  q.pane(102.99,-29.934,0,2.144)
  for(const x of [91.127,94.623,98.068])q.circle(x,-46.356,3,.517,.053)
  q.inGrid(94.461,-45.21,pi,()=>{
    m.box(0,1.431,0,7.163,2.871,.124,0x9d693e,WOOD)
    for(let j=-3;j<=3;j++)m.box(j*1.01,1.392,.071,.987,2.547,.024,j%2?honey:0xae774b,WOOD)
    r.label('FACULTY  OF  HEALTH',0,2.208,.088,4.281,.427,0,honey,ivory)
    m.box(0,3.537,.145,10.217,.347,.524,black,STEEL)
    for(const x of [-3.333,0,3.333])m.box(x,3.353,.176,2.663,.014,.106,0xfff4da,LIGHT)
  })
  for(const [x,z,w,d] of [[101.009,-39.42,2.143,18.96],[94.316,-48.547,11.384,1.341]]){
    q.inGrid(x,z,0,()=>{
      m.horizontal(0,.009,0,w,d,0xd8cebf,STONE)
      for(const s of [-1,1]){
        if(w>d)m.horizontal(0,.016,d*s/2,w,.069,0x8f877f,STONE)
        else m.horizontal(w*s/2,.017,0,.069,d,0x8f877f,STONE)
      }
    })
  }
  q.carpet(100.836,-28.18,2.831,3.192,0x595950)
  for(const [k,z] of [-30.642,-31.785].entries()){
    const type=k?'drinks':'vend'
    q.prop(type,103.548,z,-half)
    q.block(103.548,z,1.095,.827,-half,1.946)
    r.counter(k?'Get a drink':'Vending machine',...q.point(103.101,z),k?'drink':'snack')
  }
  q.fountain(110.497,-48.623,pi)
  q.tag('WASHROOMS',109.311,-49.842,0,1.182)
  q.tag('EXIT',100.473,-29.996,pi,.584,0x23724d,2.515)
  q.tag('EXP  •  LHI',85.128,-44.682,0,1.266)
}

// Soft charcoal perimeter, daylight on the long side and the narrow
// yellow board on the opposite wall are distinctive to BMH 1048.
function meeting1048(r:Room,q:Furnish){
  q.zone('BMH 1048',119.9,-32.235,7.016,3.616)
  q.zone('BMH 1048',121.833,-34.967,3.631,1.824)
  q.tag('1048',119.89,-34.891,-half)
  q.pane(119.915,-34.543,half,.789)
  q.carpet(119.916,-32.279,7.03,3.339,0x7b715c)
  q.carpet(121.801,-34.931,3.58,1.98,0x7b715c)
  // The yellow glass stops short of the dogleg entrance. The remainder
  // of the north side is the approach from corridor 1502, inside 1048.
  q.block(118.161,-34.068,3.616,.134,0,r.h)
  q.inGrid(119.934,-32.263,0,()=>{
    const m=r.m
    m.box(-3.368,1.547,0,.109,3.094,3.364,black,PAINT)
    m.box(-1.775,1.55,-1.805,3.621,3.128,.103,black,PAINT)
    for(let j=0;j<5;j++)for(let k=0;k<2;k++)
      m.box(-3.132+j*.688,.767+k*1.467,-1.737,.684,1.463,.052,0xf4d454,PAINT)
    for(let i=0;i<5;i++){
      const u=-2.804+i*1.407,h=i===1?.843:2.024
      m.box(u,3.006-h*.5,1.598,1.399,h,.039,0xe9e6d9,PLASTER)
      m.box(u,3-h,1.601,1.401,.024,.046,silver,STEEL)
    }
    m.box(0,r.h-.122,.774,6.717,.249,.717,honey,WOOD)
    m.box(0,r.h-.263,.627,6.64,.034,.071,0xfffbea,LIGHT)
    for(let i=-13;i<=13;i++)m.horizontal(.241*i,.015,0,.081,3.257,i%4?0x988c75:0xb5a07e,CARPET)
  })
  q.whiteboard(116.721,-32.325,half,1.477,true)
  q.meeting(119.938,-32.287,0,12,4.262,1.079,grey,'black',false,122.884)
}

// Health IT lists four public computers, four laptop docking points and
// W Print in BMH 1034. Keep the aisle between the two columns unobstructed.
function computers(r:Room,q:Furnish){
  q.zone('BMH 1034 · Computing Lab',118.497,-53.151,8.176,4.631)
  q.pane(117.527,-50.747,0,4.659,true)
  q.tag('1034',115.048,-50.817,-half)
  q.carpet(118.489,-53.145,8.049,4.491,0x727878)
  for(const x of [115.538,117.268,118.736,120.767])q.workstation(x,-54.719,0)
  for(const x of [115.542,116.961,118.382,121.438]){
    const z=x>120?-51.803:-51.207
    q.table(x,z,1.351,.742)
    q.chair(x,z-.638,0,'grey')
    q.inGrid(x,z,pi,()=>{
      const {m}=r
      m.box(0,.778,0,.266,.041,.117,ink)
      m.box(0,.84,-.09,.084,.148,.086,silver,STEEL)
      m.box(0,1.064,-.101,.579,.362,.056,ink,PAINT)
      m.face(0,1.067,-.072,.553,.332,0x28353d,0)
      m.box(.087,.782,.206,.365,.031,.134,black)
      m.box(-.081,.786,.061,.018,.012,.071,0x86d7d1,LIGHT)
    })
  }
  copier(r,...q.point(121.888,-54.671),'Print a Matthews Hall map',officeYaw)
}

function boardrooms(r:Room,q:Furnish){
  q.zone('BMH 2116',94.526,-42.51,9.606,4.863)
  q.carpet(94.536,-42.519,9.402,4.659,0xa19888)
  q.meeting(94.582,-42.515,0,20,6.626,1.683,ivory,'black')
  q.whiteboard(89.826,-41.68,half,1.929,true)
  q.pane(99.437,-42.567,half,4.782)
  q.tag('2116',89.123,-42.686,-half)
  q.zone('BMH 2216',98.254,-52.111,6.061,4.164)
  q.carpet(98.247,-52.118,5.968,4.011,0x91877b)
  q.meeting(98.238,-52.126,0,10,3.427,1.169,ivory,'black')
  q.whiteboard(101.42,-52.184,-half,1.881,true)
  q.pane(97.711,-49.798,0,3.789,true)
  q.tag('2216',99.466,-49.672,0)
  for(const [id,x] of [[2219,90.718],[2217,93.916]]){
    q.zone('BMH '+id,x,-52.109,3.012,4.218)
    q.tag(String(id),x,-49.665,0)
    q.meeting(x,-52.346,half,4,1.346,.844,ivory,'black',true)
    q.whiteboard(x,-54.055,0,2.211)
  }
  q.zone('BMH 2402 · Kinesiology',89.562,-21.83,13.785,6.489)
  q.whiteboard(82.575,-21.819,half,4.561)
  for(const x of [85.06,88.842,92.493]){
    q.table(x,-21.883,3.124,1.386,-half)
    for(const s of [-1,1])for(let k=0;k<4;k++)q.chair(x+s*1.011,-22.971+.729*k,-half*s)
  }
  q.zone('BMH 2420 · Wet lab',77.591,-14.447,4.923,5.317)
  q.table(77.645,-14.263,2.891,1.264,half)
  for(const s of [-1,1])for(let j=-2;j<=2;j++){
    const x=77.645+s*.972,z=-14.263+j*.558
    q.prop('stool',x,z,-s*half)
    q.block(x,z,.415,.416,0,.773)
    r.seat(...q.point(x,z),officeYaw-s*half,.245)
  }
  q.cabinets(77.426,-16.854,3.419,0)
  q.fountain(108.621,-49.538,0)
  q.tag('WASHROOMS',108.555,-49.526,0,1.066,black,2.091)
}

function ashton(r:Room,q:Furnish){
  const m=r.m
  const x=98.277,z=-60.016
  q.zone('BMH 3119 · Norm Ashton',x,z,6.831,7.842)
  q.carpet(x,z,6.935,7.685,0x665a52)
  q.inGrid(x,z,0,()=>{
    for(const s of [-1,1])m.box(3.411*s,1.601,0,.076,3.204,7.361,0x8d5537,WOOD)
    m.post(0,.063,0,.633,.61,black,19,.612,WOOD)
    m.post(0,.682,0,.092,1.92,0x9e5e31,36,1.92,WOOD)
    m.post(0,.773,0,.021,.617,0x564133,28,.617,WOOD)
    for(let i=0;i<8;i++){
      const a=i*pi/4
      m.tube([Math.cos(a)*.626,.778,Math.sin(a)*.626],[Math.cos(a)*1.916,.778,Math.sin(a)*1.916],.006,.006,0x885737,4,0,false)
      m.post(2.43*Math.cos(a),r.h-.138,2.43*Math.sin(a),.085,.082,0xffedd2,9,.082,LIGHT)
    }
  })
  for(const s of [-1,1]){
    r.row(()=>{
      for(const i of [4,0,1,2,3,5,6,7]){
        const a=pi*(i+(s<0?8:0))/8
        q.chair(...local(x,z,a,0,-2.247),a)
        q.block(...local(x,z,a,0,-1.272),1.052,1.21,a,.782)
      }
    },q.point(x,z+3))
    r.row(()=>{
      for(let i=0;i<4;i++)q.chair(x+s*3.014,z-1.317+i*.835,-s*half)
    },q.point(x+s*3.014,z+2.053))
  }
  q.whiteboard(x,-63.153,0,4.209)
  q.projector(x,-63.029,0,2.491,3.599,[96.641,-62.812])
  q.table(96.641,-62.812,.72,.569,0,oak)
  q.prop('laptop',96.641,-62.812,pi,.757)
  q.tag('3119',99.259,-64.131,pi)
  q.zone('BMH 3104 · Dean’s Office',95.644,-53.651,8.964,3.616)
  q.inGrid(95.543,-54.172,0,()=>{
    m.box(0,.421,0,2.637,.842,.761,honey,WOOD)
    m.box(0,.851,0,2.701,.052,.798,ivory,STONE)
    m.box(0,.955,.332,2.63,.207,.129,black,PAINT)
    m.box(0,1.068,.332,2.694,.05,.217,oak,WOOD)
    m.box(0,1.727,-1.517,2.476,.477,.052,black,PAINT)
    r.label('Dean’s Office   ·   3104',0,1.733,-1.48,2.384,.331,0,black,ivory)
  })
  q.block(95.543,-54.172,2.697,.816,0,1.086)
  q.prop('display',95.527,-54.287,pi,.878)
  q.chair(95.471,-54.895,0)
  q.zone('BMH 3023 · Prayer room',115.71,-51.629,6.359,3.537)
  q.tag('3023',115.792,-49.638,0)
  q.carpet(115.606,-51.687,6.295,3.523,0x737369)
  for(let i=0;i<4;i++){
    q.inGrid(113.183+i*1.197,-52.1,-.241,()=>{
      m.horizontal(0,.016,0,.903,1.64,0x2e625f,CARPET)
      for(const s of [-1,1]){
        m.horizontal(.38*s,.023,0,.045,1.535,0xc7af75,CARPET)
        m.horizontal(0,.023,s*.744,.729,.045,0xc7af75,CARPET)
      }
    })
  }
  q.cabinets(118.436,-51.638,2.649,-half,.476)
  q.fountain(110.989,-48.592,pi)
  q.tag('WASHROOMS',108.606,-49.609,0,1.132)
}

// The older wing keeps its own 45-degree office grid even where it
// adjoins Hallman. Sequence breaks below are cross-corridors and stairs.
function offices(r:Room,q:Furnish){
  const n=r.level
  const lineup=(a:number,v:number,values:number[])=>{
    for(const t of values){
      const x=a%pi===0?t:v,z=a%pi===0?v:t
      q.workstation(x,z,a)
      if(r.rnd()<.39){
        const [u,b]=local(x,z,a,.418,.052)
        q.prop('deskLight',u,b,a,.761)
      }
    }
  }
  if(n===1){
    lineup(0,-68.511,[86.61,89.956,93.079,96.066,99.371,102.778,105.184])
    lineup(half,86.128,[-62.488,-59.46,-56.49,-53.466])
    lineup(-half,92.12,[-62.483,-59.498,-55.817])
    lineup(half,93.365,[-62.579,-59.646,-55.137])
    q.workstation(98.736,-60.636,pi)
    q.workstation(105.216,-61.153,0)
    lineup(half,79.156,[-43.536,-41.001,-38.412,-35.865,-33.237,-30.747,-27.766])
    lineup(pi,-31.071,[108.131,111.266,114.382])
    lineup(-half,122.817,[-49.072,-46.981,-43.737,-40.603,-37.476])
    computers(r,q)
    q.circle(85.961,-27.244,4,.545,.609)
    q.workstation(88.538,-26.125,pi)
    q.workstation(97.771,-57.615,0)
    q.workstation(99.117,-57.615,0)
    q.cabinets(98.382,-54.718,2.481,pi)
    q.workstation(69.314,-19.468,half)
    lineup(half,68.061,[-13.991,-9.602,-2.485])
    q.table(70.482,-9.215,1.798,1.012,half)
    q.cabinets(69.442,-6.443,3.817,pi)
    q.table(70.079,-2.024,2.889,1.023,half)
    q.workstation(72.646,-21.216,half)
    q.meeting(76.361,-22.027,half,6,2.118)
    q.cabinets(75.852,-16.45,3.771,0)
    q.table(76.416,-14.351,1.253,2.025)
    q.workstation(73.043,-9.041,half)
    q.cabinets(77.342,-10.187,2.669,0)
    q.meeting(76.362,-6.144,0,6,1.931)
    q.tag('1438 • 1439',73.993,-3.342,pi,1.116)
    q.whiteboard(89.879,-24.481,0,5.216)
    for(const u of [85.346,88.638,91.951]){
      q.table(u,-21.755,2.981,1.132,half)
      for(let i=-1;i<=1;i++)for(const s of [-1,1])q.chair(u+s*.88,-21.773+.814*i,-s*half,'grey')
    }
  }else if(n===2){
    lineup(0,-69.348,[85.741,90.452,93.612,96.711,99.735,102.719,105.882])
    lineup(half,84.291,[-63.935,-60.991,-57.887,-54.402])
    lineup(-half,91.901,[-61.576,-58.709])
    lineup(0,-64,[101.907,104.976])
    lineup(half,80.905,[-43.324,-40.086,-37.013,-33.897,-30.89,-27.46])
    lineup(pi,-26.414,[86.082,88.223,92.26,95.041,97.664,100.277])
    lineup(-half,86.891,[-42.001,-39.088,-35.337])
    q.meeting(93.175,-37.717,0,10,3.648,1.114,ivory,'black',true)
    q.cabinets(90.103,-38.675,2.176,half)
    lineup(pi,-30.765,[109.156,112.228,115.221,118.231,121.42])
    lineup(-half,123.34,[-51.591,-48.411,-45.411,-42.197,-39.157,-35.823])
    q.inGrid(96.121,-59.351,0,()=>{
      r.m.box(0,.511,0,4.151,1.022,.791,honey,WOOD)
      r.m.box(0,1.031,0,4.166,.045,.819,ivory,STONE)
    })
    q.block(96.121,-59.351,4.151,.812,0,1.073)
    q.prop('display',95.722,-59.372,0,1.055)
    q.workstation(97.822,-63.527,0)
    q.workstation(99.176,-63.512,0)
    q.carpet(115.741,-39.135,6.33,7.426,0x8a8580)
    for(const x of [114.476,117.263,108.035])for(const z of [-41.114,-37.184]){
      q.table(x,z,1.432,1.537)
      for(const side of [-1,1])q.chair(x,z+side*1.034,side===1?pi:0)
    }
    q.cabinets(105.31,-39.532,5.756,half)
    q.workstation(114.553,-48.923,0)
    q.workstation(117.839,-48.912,0)
    lineup(half,67.902,[-21.128,-14.6,-8.851,-4.272,-1.271])
    q.workstation(76.151,-10.023,0)
    q.workstation(77.601,-10.019,0)
    q.table(77.249,-6.495,1.844,1.117)
    q.cabinets(70.131,-23.316,3.717,0)
    q.table(70.666,-20.694,2.217,1.112)
    q.cabinets(69.938,-16.454,3.658,0)
    q.table(70.772,-14.074,1.912,1.078)
  }else{
    lineup(0,-69.512,[85.671,88.956,92.249,95.816,99.099,102.586,105.827])
    lineup(half,84.292,[-63.034,-59.951])
    lineup(0,-57.735,[85.619])
    lineup(half,84.448,[-53.823])
    lineup(-half,93.624,[-62.537,-59.328,-56.531])
    lineup(half,104.938,[-64.367,-61.281])
    lineup(pi,-50.803,[96.977,99.802])
    lineup(pi,-48.032,[89.782,92.974])
    q.workstation(88.321,-61.503,half)
    q.workstation(88.321,-58.478,half)
    q.cabinets(90.951,-59.694,2.758,-half)
    lineup(half,103.176,[-44.214,-40.947])
    lineup(half,103.145,[-38.571,-35.433])
    lineup(-half,109.76,[-42.51,-38.844,-35.338])
    lineup(pi,-30.719,[109.047,112.086,116.073,119.444,122.549])
    lineup(-half,123.751,[-51.41,-48.105,-45.246,-42.416,-36.071])
    q.workstation(124.267,-38.657,-half)
    q.zone('BMH 3048 · Kinesiology and Health Sciences',112.837,-40.148,3.976,6.571)
    q.tag('3048',112.922,-43.917,pi)
    q.table(112.341,-40.047,2.312,.823,0,honey)
    q.prop('display',111.747,-40.017,0,.769)
    q.chair(111.775,-39.238,pi)
    q.chair(112.717,-39.238,pi)
    r.row(()=>{
      q.chair(111.433,-42.325,half,'grey')
      q.chair(111.433,-41.468,half,'grey')
    })
    q.workstation(113.884,-35.736,0)
    q.workstation(117.447,-35.736,0)
    q.workstation(116.489,-47.553,0)
    q.table(117.373,-43.297,2.662,1.11)
    q.table(117.29,-39.562,2.546,1.192)
  }
}
