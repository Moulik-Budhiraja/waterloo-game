import {label as words} from './things/localized-text-system/city.ts'
import {half,ink,ivory,mahogany,oak,pi,silver} from './furniture.ts'
import {local,type Pt} from './geo.ts'
import {BRICK,CARPET,LIGHT,PAINT,PLASTER,SLATS,STEEL,TILE,WOOD} from './mesh.ts'
import {lounge} from './eng-south-plan.ts'
import {swingDoors} from './room-door.ts'
import type {Room} from './room.ts'

const stone=0xbb9c73,cream=0xe2decd,black=0x22211e,iron=0x443f37
const shirts=[0x653b69,0x333644,0xa93731,0xefdab1,0xf9f9ed,0x276379,0x412d24,0x448463]
function hang(r:Room,x:number,y:number,z:number,c:number,a:number,w=.757,h=.949){
  r.m.frame(x,y,z,a,()=>{
    const {m}=r
    m.box(0,0,0,w,h,.062,0x332e24,WOOD)
    m.box(0,0,.036,w-.056,h-.057,.03,0xd8d3c8,PAINT)
    m.box(0,.005,.055,w-.118,h-.118,.01,c,PAINT)
    for(let j=0;j<4;j++)m.box(0,.124-j*.082,.065,w*(j===0?.532:.356),j===0?.039:.014,.016,ivory)
  })
}
function poets(r:Room){
  const {m}=r,h=lounge
  // A dark partition stands between the small bar and the raised
  // seating area. Its east face carries the screen.
  m.box(126.956,3.404,270.089,.611,6.525,3.047,stone,BRICK)
  r.wall([126.971,268.921],[126.971,271.251],.298,6.521)
  m.box(127.273,h+2.327,270.297,.092,1.814,2.669,ink,PAINT)
  m.box(127.337,h+2.327,270.297,.062,1.675,2.561,0x4a5150,PAINT)
  r.label('P.O.E.T.S.',127.376,h+2.328,270.297,2.148,.482,half,0x4a5150,ivory)
  m.box(132.799,h+1.716,269.136,5.33,3.447,.156,black,PAINT)
  r.label('POETS',132.781,h+1.767,269.232,5.304,2.548,0,black,0xf9ce0d)
  for(const [u,color] of [[130.018,'yellow'],[131.826,'black'],[133.791,'red']] as const){
    r.row(()=>{
      for(let j=0;j<2;j++){
        const z=269.774+j*.936
        r.prop('seat-'+color,u,z,-half,h)
        r.seat(u-.068,z,-half,h)
      }
    },[u,271.734])
    r.block(u,270.243,.788,1.781,0,h+.914)
  }
  for(const z of [270.883,272.645,273.937]){
    const x=123.31
    r.prop('seat-black',x,z,half,h)
    r.seat(x+.074,z,half,h)
    r.block(x,z,.77,.814,0,h+.874)
  }
  m.box(125.249,h+.528,273.688,1.74,1.066,.352,0x766044,WOOD)
  m.box(125.249,h+1.071,273.606,1.852,.076,.547,0x503829,WOOD)
  r.block(125.252,273.642,1.813,.441,0,h+1.097)
  for(const x of [124.812,125.697]){
    r.prop('stool',x,273.034,0,h,.831)
    r.seat(x,273.034,0,h)
  }
  // Framed year shirts, a clock, and the arched brass frame by the bar.
  for(let j=0;j<5;j++)for(let k=0;k<4;k++)
    hang(r,121.412,2.673+k*.814,270.673+j*.841,shirts[(3*j+5*k)%shirts.length],half,.782,.791)
  m.tube([126.884,2.341,271.625],[126.884,2.341,271.744],.372,.372,0xccaa6c,28,STEEL)
  m.tube([126.884,2.341,271.744],[126.884,2.341,271.758],.296,.296,0x4f493b,28)
  m.box(126.884,2.446,271.763,.019,.207,.013,ivory)
  m.box(126.802,2.34,271.763,.171,.024,.012,ivory)
  for(let j=0;j<5;j++)for(let k=0;k<2;k++){
    const x=128.152+j*1.532,z=270.403+k*2.243
    m.post(x,6.921,z,.071,.119,0xffeac4,12,.113,LIGHT)
  }
  // The booth beyond the entrance was the first shop. The current
  // Novelties counter is in 1419 at Engineering 7.
  r.label('ENGINEERING SOCIETY',135.813,2.692,274.353,.799,.183,half,0x523d2e,ivory)
}

function study(r:Room){
  const {m}=r
  for(let i=0;i<4;i++){
    const x=144.517,z=272.426+i*2.033
    r.prop('round',x,z,0,0,.929)
    r.block(x,z,.744,.744,0,.72)
    for(let j=0;j<4;j++){
      const a=(j+.5)*half
      r.prop('chair-black',...local(x,z,a,0,-.694),a)
    }
    if(i===1||i===3)r.prop('laptop',x,z,.619,.733,.842)
  }
  const nodes:Pt[]=[[143.213,271.723],[143.213,272.887],[142.715,274.344],[142.715,277.217],[143.168,278.742]]
  for(let i=1;i<nodes.length;i++){
    const [x,z]=nodes[i-1],[u,v]=nodes[i],a=Math.atan2(z-v,u-x),d=Math.hypot(x-u,z-v)
    m.box((x+u)/2,.526,(z+v)/2,d,1.051,.225,stone,BRICK,a)
    m.box((x+u)/2,1.076,(z+v)/2,d+.041,.051,.279,mahogany,WOOD,a)
    r.wall([x,z],[u,v],.106,1.107)
  }
  for(const [x,z,a] of [[141.412,267.794,half],[142.805,266.676,0],[144.078,267.794,-half]]){
    r.prop('sofa-black',x,z,a)
    r.block(x,z,1.592,.778,a,.964)
  }
  r.prop('coffee',142.757,267.884,half,0,.746)
  r.block(142.757,267.884,1.043,.447,half,.321)
  for(const z of [271.512,273.715,276.666,278.663,282.42]){
    const c=shirts[Math.floor(z)%shirts.length]
    hang(r,146.146,1.774,z,c,-half,.917,1.215)
  }
  // Three blue bins and the glass-fronted cases line the approach from E2.
  for(const [i,c] of [0x335186,0x245884,0x394637].entries()){
    const z=257.51+i*.667
    m.box(135.446,.517,z,.471,1.04,.532,c,PAINT)
    m.box(135.457,1.031,z,.541,.088,.601,iron,PAINT)
    m.box(135.689,.862,z,.017,.151,.364,ivory,PAINT)
    r.block(135.449,z,.489,.527,0,1.041)
  }
  for(const z of [242.537,249.29,253.77,261.844]){
    m.box(138.221,1.674,z,.193,1.577,2.166,mahogany,WOOD)
    m.box(138.111,1.681,z,.04,1.44,2.017,0xddd1aa,PAINT)
    for(let j=0;j<3;j++)for(let k=0;k<2;k++){
      const Z=z-.59+j*.581,Y=1.381+k*.639
      m.box(138.072,Y,Z,.011,.577,.458,ivory,PAINT)
      m.box(138.059,Y+.149,Z,.015,.16,.395,shirts[(Math.floor(z)+2*j+k)%shirts.length],PAINT)
      for(let n=0;n<4;n++)m.box(138.058,Y-.031-n*.049,Z,.019,.015,.321,iron,PAINT)
    }
  }
}

function office(r:Room){
  const {m}=r
  r.zone('Engineering Society Office',131.836,229.878,7.818,7.491)
  m.horizontal(133.329,.009,231.804,4.548,4.887,0x928f87,CARPET)
  m.horizontal(129.085,.01,228.329,3.885,4.056,0x928f87,CARPET)
  m.box(135.849,.61,228.907,.216,1.221,5.879,cream,PLASTER)
  m.box(135.849,2.988,228.907,.216,1.073,5.879,cream,PLASTER)
  for(const s of [-1,1])m.box(135.849,1.806,228.908+s*2.406,.216,1.322,1.057,cream,PLASTER)
  r.wall([135.849,225.981],[135.849,231.824],.105)
  m.box(135.823,1.221,228.899,.344,.062,3.797,oak,WOOD)
  r.glass.face(135.875,1.826,228.891,3.886,1.227,0xb4b0b4,0,half)
  for(let i=0;i<2;i++){
    const z=226.683+i*1.852
    m.box(129.014,.418,z,3.034,.821,.565,0xb4b2ad,PAINT)
    m.box(129.012,.847,z,3.083,.064,.614,ivory,PAINT)
    r.block(129.014,z,3.04,.583,0,.881)
    for(let j=0;j<2;j++){
      const x=128.217+j*1.608
      r.prop('display',x,z-.101,0,.878,.912)
      r.prop('chair-black',x,z+.585,pi)
    }
  }
  r.prop('register',132.727,230.635,0,.922)
  m.box(132.122,.439,230.536,2.302,.887,.68,0xd4d3cc,PAINT)
  m.box(132.122,.902,230.536,2.394,.063,.703,iron,PAINT)
  r.block(132.122,230.536,2.377,.708,0,.934)
  r.patron('stand',132.181,229.742,0)
  for(const z of [227.021,229.725])r.prop('longTable',135.125,z,half)
  r.block(135.125,227.021,1.78,.853,half,.825)
  r.block(135.125,229.725,1.78,.853,half,.825)
  r.label('Engineering Society',136.036,2.43,232.712,1.867,.356,half,0xebe2cc,ink)
  r.label('1327',136.134,1.617,233.996,.447,.221,half,ink,ivory)
  m.tube([136.014,1.441,234.052],[136.063,1.441,234.052],.659,.659,iron,28)
  m.tube([136.063,1.441,234.052],[136.079,1.441,234.052],.597,.597,cream,28)
  r.label('W',136.095,1.392,234.05,.423,.395,half,0xede1c7,ink)
}

// Shop opening at the angled corner. The low shelf with the register
// is opposite the drinks wall and can be reached from either aisle.
function coffee(r:Room){
  const {m}=r
  m.horizontal(136.726,.018,283.523,8.653,4.634,0xe8e2d1,TILE)
  for(let j=0;j<3;j++){
    const x=133.347+j*1.117
    m.box(x,1.034,281.626,1.088,2.064,.673,0x424746,STEEL)
    m.box(x,2.098,281.629,1.089,.218,.689,ivory,LIGHT)
    for(let k=0;k<4;k++){
      const y=.356+k*.399
      m.box(x,y,281.99,.998,.047,.147,silver,STEEL)
      for(let i=0;i<6;i++){
        const X=x+(i-2.5)*.157
        m.post(X,y+.041,281.976,.258,.059,shirts[(k+j*2+i)%shirts.length],8,.046,PAINT)
        m.post(X,y+.29,281.976,.047,.032,ivory,8)
      }
    }
    r.glass.face(x,1.096,282.055,1.076,1.798,0x97a5b1)
    r.block(x,281.669,1.103,.735,0,2.201)
  }
  m.box(133.025,.459,284.153,.736,.928,2.616,0xccc8c3,PAINT)
  m.box(133.028,.942,284.153,.785,.059,2.674,iron,STEEL)
  r.block(133.025,284.153,.777,2.632,0,1.387)
  r.prop('espresso',133.087,283.58,half,.982,.941)
  r.prop('espresso',133.087,284.67,half,.982,.941)
  m.box(136.942,.454,284.978,3.591,.901,.767,cream,PAINT)
  m.box(136.942,.917,284.978,3.612,.077,.821,black,STEEL)
  r.block(136.942,284.976,3.612,.811,0,1.202)
  r.prop('register',137.94,284.993,pi,.957)
  r.patron('stand',137.742,285.852,pi)
  for(let j=0;j<3;j++){
    m.box(136.334,1.006+j*.221,284.977,1.691,.026,.664,0xb4aaa0,STEEL)
    for(let i=0;i<6;i++)for(let k=0;k<2;k++){
      const X=135.705+.245*i,Z=284.841+k*.263,Y=1.024+.221*j
      m.post(X,Y,Z,.087,.102,0xae6738,12,.106)
      m.post(X,Y+.081,Z,.028,.097,k===0?0x6e4137:0xe6c28b,12,.088)
      m.post(X,Y+.103,Z,.009,.037,0x672f1c,10)
    }
  }
  r.glass.face(136.32,1.244,284.613,1.782,.6,0x9bb7bc,0,pi)
  r.counter(words('eng-pollock-life.counter.pour-an-engineering-c-d-coffee'),133.847,283.646,'coffee')
  r.counter(words('eng-pollock-life.counter.pick-up-a-doughnut'),136.813,284.198,'snack')
  r.counter(words('eng-pollock-life.counter.choose-a-cold-drink'),134.438,282.619,'drink')
  const edge=(p:Pt,q:Pt,door=false)=>{
    const [x,z]=p,[u,v]=q,d=Math.hypot(x-u,z-v),X=(x+u)/2,Z=(z+v)/2,a=Math.atan2(z-v,u-x)
    m.box(X,2.899,Z,d,.995,.132,cream,PLASTER,a)
    if(door){
      swingDoors(r,X,Z,a,d-.151,{name:'Coffee and Donut Shop',color:0x343732,style:'glass',hinge:-1,swing:-1})
      return
    }
    r.wall(p,q,.052,3.346)
    r.glass.face(X,1.148,Z,d,2.276,0x8599a2,0,a)
    for(const y of [.056,2.343])m.box(X,y,Z,d,.126,.096,ink,STEEL,a)
    for(const [U,V]of [p,q])m.box(U,1.166,V,.092,2.323,.091,ink,STEEL,a)
  }
  edge([138.941,281.21],[140.456,281.21])
  edge([140.456,281.21],[141.204,281.967])
  edge([141.204,281.967],[141.204,283.097])
  edge([141.204,283.097],[141.204,284.628],true)
  r.label('Engineering C&D',141.319,2.631,283.306,2.368,.498,half,0x262e30,ivory)
  r.label('Coffee and Donut Shop',140.994,1.621,281.524,.938,.259,pi-.794,cream,ink)
  r.label('COFFEE',133.393,2.486,283.956,1.214,.26,half,0x26303a,ivory)
  for(let z=282.252;z<286;z+=1.787)for(let x=133.792;x<141;x+=2.603){
    m.box(x,2.97,z,1.32,.114,.717,0xd6d2cb,SLATS)
    m.box(x,2.912,z,1.216,.046,.608,0xfffdea,LIGHT)
  }
}
export function pollockLife(r:Room){
  if(r.level!==1)return
  poets(r)
  coffee(r)
  study(r)
  office(r)
}
