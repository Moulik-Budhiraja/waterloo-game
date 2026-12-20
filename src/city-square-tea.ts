import {label as words} from './things/localized-text-system/city.ts'
import {cafeTable} from './city-bistro.ts'
import {BOARD,BRICK,LIGHT,PANEL,PLASTER,SLATS,STEEL,TILE,WOOD,type Batch} from './mesh.ts'
import {half,pi,silver,ivory} from './furniture.ts'
import {gridLights,shopShell,white,black,pipe,tapware} from './shoproom.ts'
import {banquette,service} from './foodrow.ts'
import {clamshells,pans,spits} from './takeout.ts'
import {teaCup} from './tea.ts'
import {order,printed,teaMachines} from './city-counter.ts'
import {HEYTEA,TAHINI} from './city-square-plan.ts'
import type {Room} from './room.ts'
import type {Tenant} from './shops-plan.ts'

const crimson=0xa41b28,oak=0xdab487,iron=0x2a2929,jade=0x2c5038

function shade(m:Batch,x:number,z:number,h:number){
  m.post(x,2.501,z,h-2.511,.014,iron,6)
  m.post(x,2.424,z,.109,.234,jade,14,.091,STEEL)
  m.post(x,2.531,z,.078,.092,jade,11)
  m.post(x,2.408,z,.021,.218,0xffebbc,14,.218,LIGHT)
}

// The broker photographs of unit E (X14104638) show a green bench on
// the left, three rows of blond tables, the order hatch at the back
// and the illuminated Hong Kong street lettering on the right.
function hooland(r:Room,t:Tenant){
  const {m}=r,h=3.594
  shopShell(r,h,-6.864,0xafaaa4,TILE,0xc6b9ad,0x232325,SLATS)
  for(const s of [-1,1]){
    pipe(m,[s*1.419,3.345,-6.563],[s*1.419,3.345,9.381],.167,iron)
    for(const z of [-1.317,3.311,7.919]){
      m.box(s*3.482,1.718,z,.257,3.509,.427,0xb8b1a9,BRICK)
      m.box(s*1.732,3.319,z,3.516,.321,.436,0x422f2d)
    }
  }
  gridLights(r,-.878,-3.832,5.147,5.52,3,2,0xffeed4)
  for(const x of [-2.64,0,2.61])for(const z of [.542,2.941,5.298,7.712])shade(m,x,z,h)
  // The pictures behind the bench are separated by painted brickwork.
  for(const [i,z] of [.995,5.618].entries()){
    m.box(-3.53,2.183,z,.143,1.837,4.171,0x513424,BOARD)
    r.label(i?'HK Tram':'HK Street',-3.447,2.176,z,4.083,1.749,half,jade,ivory,'shop')
    r.label(i?'Hooland Wall':'Hooland Neon',3.514,1.998,z,4.129,2.367,-half,0xcdbca2,0x922520,'shop')
  }
  m.post(3.197,.032,6.847,1.601,.038,black,8)
  m.box(3.197,.067,6.847,.652,.068,.537,iron)
  m.box(3.181,1.982,6.847,.105,.828,1.27,0x191e21)
  r.block(3.194,6.847,.703,.562,0,2.396)
  service(r,-.823,-1.707,4.853,0,0x957564,ivory)
  m.box(-1.008,2.826,-1.801,5.168,1.539,.356,0x76635a,PLASTER)
  m.box(-3.431,1.486,-1.77,.349,2.051,.325,0x756155,BRICK)
  m.box(1.609,1.477,-1.798,.283,2.091,.319,0x756155,BRICK)
  r.label('Hooland Counter',-.829,.512,-1.287,4.738,.594,0,0x992d22,ivory,'shop')
  service(r,-.837,-4.494,4.591,0,0x65685e,silver)
  teaMachines(m,-1.774,-4.437,2.513)
  tapware(m,.13,.984,-4.479,4)
  printed(r,t,-.842,-1.552,0,1.443,2.692)
  order(r,-1.873,-1.704)
  for(let i=0;i<5;i++)teaCup(m,-.33+.213*i,.983,-1.519,0xc49367,true)
  r.counter(words('city-square-tea.counter.order-hong-kong-milk-tea'),-1.814,-1.117,'tea')
  r.counter(words('city-square-tea.counter.pick-up-curry-rice'),.613,-1.104,'meal')
  // Side aisle and the solid staff room door at its far end.
  m.box(1.633,1.763,-4.408,.117,3.532,4.911,0x96948d,BRICK)
  r.wall([1.633,-6.871],[1.633,-1.94])
  m.box(2.684,1.129,-6.747,1.366,2.267,.165,0x645646,BOARD)
  r.label('STAFF',2.667,1.636,-6.653,.526,.132,0,iron,ivory)
  banquette(r,-3.076,2.721,6.951,half,jade,jade)
  for(const [i,z] of [.336,2.811,5.286].entries())
    cafeTable(r,-2.445,z,half,'cafe',2,i===1?1:0,-1)
  for(const z of [2.518,5.366,8.025])cafeTable(r,.046,z,0,'cafe',4,z===5.366?5:0)
  for(const z of [.991,3.822])cafeTable(r,2.794,z,0,'cafe',2)
  r.zone(t.name,0,3.337,7.11,11.957)
}

function heytea(r:Room,t:Tenant){
  const {m}=r
  shopShell(r,3.689,-5.418,0xd2cfc7,TILE,0xf3f0e9,0xe4e5df)
  gridLights(r,0,1.062,7.652,12.612,4,7,0xfff7e9)
  m.box(-1.511,1.817,-5.254,4.617,3.641,.107,0xaaa9a6,SLATS)
  service(r,-.23,-2.066,6.938,0,0xdedbd5,white)
  service(r,-.466,-4.654,6.469,0,0xbdbbb5,silver)
  for(let i=0;i<52;i++)m.box(-3.614+.133*i,.49,-1.657,.057,.741,.039,0xd4cfc5)
  teaMachines(m,-1.765,-4.583,3.355)
  tapware(m,.536,1,-4.59,6)
  printed(r,t,-.461,-5.098,0,1.623,2.553)
  for(let j=0;j<6;j++){
    const x=-2.861+j*.294
    m.post(x,1.01,-2.116,.204,.103,ivory,14,.119)
    m.post(x,1.215,-2.116,.027,.119,[0xbd7342,0x50724c,0x863848][j%3],14)
  }
  order(r,1.917,-2.058)
  for(let i=0;i<5;i++)teaCup(m,-2.731+i*.286,.985,-1.846,[0xd94d4d,0x824563,0xecbd4d][i%3],true)
  r.counter(words('city-square-tea.counter.order-a-grape-tea'),1.987,-1.491,'drink')
  r.counter(words('city-square-tea.counter.collect-a-jasmine-milk-tea'),-1.936,-1.491,'tea')
  r.label(t.sign,.423,.554,-1.609,1.921,.493,0,t.back,t.ink,'shop')
  m.box(-3.799,1.778,3.153,.164,3.571,7.532,0xbdbdb7,PANEL)
  r.label(t.sign,-3.703,2.171,3.471,2.934,.847,half,t.back,t.ink,'shop')
  banquette(r,-3.289,3.539,6.452,half,0xd0c6b4,0xd8cbbb,oak)
  for(const z of [1.093,3.006,4.881,6.021])cafeTable(r,-2.674,z,half,'tea',2,z===3.006?1:0,-1)
  r.plant(3.451,6.758,true,1.318)
  for(const z of [1.441,4.104])cafeTable(r,2.637,z,0,'tea',4,z===1.441?12:0)
  r.zone(t.name,0,1.611,7.891,10.411)
}

function tahini(r:Room,t:Tenant){
  const {m}=r
  shopShell(r,3.462,-5.742,0xb5a696,WOOD,0xede8db,iron,SLATS)
  gridLights(r,0,.723,8.884,12.427,4,6,0xffebc3)
  for(const s of [-1,1])pipe(m,[s*2.977,3.159,-5.387],[s*2.977,3.159,6.958],.153,0x333333)
  // A black ceiling and red booth face a long open shawarma line.
  service(r,-.521,-2.343,7.562,0,0x39353c,0xe4e0d8)
  service(r,-.564,-5.096,7.512,0,0x625b5f,silver)
  spits(m,-2.994,.986,-5.01,3)
  pans(m,-1.091,1.041,-2.31,3.464,7)
  clamshells(m,1.168,.985,-2.432,8)
  clamshells(m,1.432,.985,-2.411,11)
  m.box(-1.228,1.557,-2.292,4.009,.052,.696,black)
  r.glass.face(-1.228,1.308,-1.945,3.988,.441,0x9fbdc6)
  for(const s of [-1,1])m.box(-1.228+s*1.985,1.304,-1.924,.034,.504,.054,black)
  m.box(-.562,2.652,-3.331,7.219,1.114,.139,0x282329)
  printed(r,t,-.558,-3.17,0,1.844,2.683)
  order(r,2.447,-2.386)
  r.counter(words('city-square-tea.counter.order-a-chicken-wrap'),2.317,-1.715,'meal')
  r.counter(words('city-square-tea.counter.pick-up-a-falafel-bowl'),-.947,-1.727,'bowl')
  r.label(t.sign,1.463,.554,-1.937,2.522,.595,0,t.back,t.ink,'shop')
  m.box(-4.471,1.657,.807,.181,2.919,3.662,0x5b6838,SLATS)
  for(const [i,title] of ['GOOD FOOD','GOOD MOOD'].entries())r.label(title,-4.364,2.263-i*.469,.819,2.886,.397,half,0x566432,white)
  banquette(r,-4.043,4.686,3.713,half,crimson,crimson,ivory)
  for(const z of [3.509,5.311])cafeTable(r,-3.424,z,half,'shawarma',2,z===5.311?1:0,-1)
  for(const z of [1.241,3.754,6.281])cafeTable(r,-.573,z,0,'shawarma',4,z===3.754?3:0)
  cafeTable(r,3.226,1.193,0,'shawarma',4)
  m.box(4.423,1.647,4.519,.133,3.282,4.939,0xdac5a8,BOARD)
  for(const z of [3.263,5.31])r.label(t.sign+' menu '+(z<4?0:2),4.337,1.984,z,1.526,.876,-half,t.back,t.ink,'art')
  r.zone(t.name,0,2.062,9.243,10.616)
}

export function eloraInterior(r:Room,t:Tenant){
  if(t.id===HEYTEA)return heytea(r,t)
  if(t.id===TAHINI)return tahini(r,t)
  return hooland(r,t)
}
