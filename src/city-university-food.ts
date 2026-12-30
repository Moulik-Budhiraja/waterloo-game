import {label as words} from './things/localized-text-system/city.ts'
import {BOARD,BRICK,GLASS,LIGHT,PANEL,SLATS,STEEL,TILE,WOOD,type Batch} from './mesh.ts'
import {half,pi,ivory,silver} from './furniture.ts'
import {service,banquette,dining} from './foodrow.ts'
import {gridLights,white,black} from './shoproom.ts'
import {pans,beverage} from './takeout.ts'
import {courtRoom} from './city-university-shell.ts'
import {teaCup} from './tea.ts'
import {cafeTable} from './city-bistro.ts'
import {order,printed,teaMachines} from './city-counter.ts'
import type {Tenant} from './shops-plan.ts'
import type {Room} from './room.ts'

const charcoal=0x262323,oak=0x946039,cream=0xf7e6c9,green=0x225340,red=0xbe3b2b

function hood(m:Batch,x:number,z:number,w:number){
  m.box(x,2.463,z,w,.437,.726,silver,STEEL)
  m.box(x,2.213,z,w+.021,.201,1.032,0x9c9083,STEEL)
  m.box(x,2.116,z+.263,.834*w,.029,.062,0xffdd97,LIGHT)
  for(let i=-1;i<=1;i++){
    m.post(x+.761*i,.986,z,.087,.286,black,11)
    m.post(x+.761*i,1.062,z,.183,.126,silver,12,.246,STEEL)
    m.tube([x+.761*i+.171,1.236,z],[x+.761*i+.307,1.341,z+.266],.019,.016,charcoal,5)
  }
}
function menu(r:Room,t:Tenant,x:number,z:number,w:number,h=2.163){
  for(const u of [-1,1])r.m.post(x+u*w,h,z,r.h-h,.016,silver,7)
  printed(r,t,x,z,0,w,h)
}

export function onnuri(r:Room,t:Tenant){
  const {m}=r
  courtRoom(r,t,3.096,0x362725,0x795137,WOOD,0x3b3632)
  gridLights(r,0,-.663,10.299,17.239,4,5,0xffdea1)
  service(r,-1.036,-5.422,8.947,0,0x65311b,0xd7b379)
  service(r,-1.042,-8.977,8.667,0,0x655047,silver)
  hood(m,-2.316,-8.912,4.223)
  order(r,1.589,-5.271)
  menu(r,t,.498,-6.766,1.527)
  r.counter(words('city-university-food.counter.order-bulgogi'),1.596,-4.872,'meal')
  r.counter(words('city-university-food.counter.get-pork-bone-soup'),-2.834,-4.872,'bowl')
  m.box(-4.208,1.871,-7.191,2.851,1.203,.127,0xede269)
  r.label('ONNURI',-4.207,1.855,-7.117,2.746,.893,0,0xede269,black,'shop')
  beverage(r,4.749,-8.926,0,2)
  for(let i=0;i<8;i++){
    const u=-4.973+i*.46
    m.post(u,.983,-5.602,.116,.113,ivory,10,.142)
    m.post(u,1.089,-5.602,.022,.133,[0x8a341b,0x87672c,0xe1a44b][i%3],9)
  }
  for(const side of [-1,1]){
    m.box(5.768*side,1.409,2.305,.133,2.818,13.702,0x794535,BRICK)
    banquette(r,5.245*side,1.682,11.924,-side*half,0x442c20,0x664338)
    for(let i=0;i<4;i++){
      const z=-2.868+3.013*i,a=-side*half
      dining(r,4.619*side,z,a,'seoul',4,side<0&&i===2?3:0,-1)
      r.lamp(4.303*side,z,0xffcf8c,.168,2.27)
      m.box(5.668*side,1.974,z,.079,1.102,1.317,oak)
      r.label(['불고기','온 누 리','한 식','치킨'][i],5.617*side,1.991,z,1.202,.638,a,0x352420,cream)
    }
  }
  for(let j=0;j<4;j++){
    const z=-2.413+3.229*j
    dining(r,0,z,half,'seoul',6,j===1?14:0)
    const x=.047
    m.box(x,2.817,z,.867,.417,2.041,0x4a3d33,BOARD)
    for(const q of [-1,1]){
      const v=z+q*.574
      m.post(x,2.134,v,.721,.072,silver,10)
      m.post(x,2.006,v,.153,.197,0xd7a262,11,.098,STEEL)
      m.post(x,1.991,v,.036,.166,0xffe7a9,10,.178,LIGHT)
    }
  }
  r.plant(-5.292,9.256)
  r.plant(5.391,9.261,false,.717)
}

export function momoyaRoom(r:Room,t:Tenant){
  const {m}=r
  courtRoom(r,t,3.154,0xf0d8b5,0xbb9979,TILE,0xe9d8bf)
  gridLights(r,0,-.125,5.387,18.165,3,6,0xffebb9)
  service(r,-.151,-4.798,5.346,0,0x3a3026,ivory)
  service(r,-.069,-8.984,5.319,0,0x745540,silver)
  order(r,1.583,-4.769)
  r.counter(words('city-university-food.counter.order-a-salmon-roll'),1.594,-4.206,'meal')
  r.counter(words('city-university-food.counter.get-gyoza'),-.908,-4.194,'snack')
  m.box(-1.021,1.144,-4.829,2.843,.319,.614,charcoal)
  m.box(-1.021,1.57,-4.829,2.846,.081,.661,silver,STEEL)
  r.glass.face(-1.021,1.385,-4.529,2.816,.322,0xa2bec4)
  for(let j=0;j<12;j++){
    const x=-2.277+.229*j
    m.box(x,1.329,-4.711,.153,.052,.217,white)
    m.box(x,1.371,-4.711,.123,.053,.203,[0xc77a63,0xd34629,0xfcad71][j%3])
  }
  menu(r,t,0,-6.372,1.229,2.236)
  m.box(0,1.564,-9.929,5.889,3.057,.068,0x302923,SLATS)
  r.label('momoya',.012,1.998,-9.866,3.031,.959,0,charcoal,white,'shop')
  for(let j=0;j<5;j++){
    const z=-2.417+j*2.459
    cafeTable(r,-1.916,z,half,'sushi',4,j===1?3:0)
    r.lamp(-1.903,z,0xffde9f,.182,2.298)
    m.box(-2.904,1.763,z,.117,1.173,1.801,charcoal)
    m.box(-2.833,1.764,z,.035,1.081,1.711,cream)
    r.label(['ももや','寿司','おにぎり','さしみ','日本料理'][j],-2.808,1.77,z,1.491,.671,half,cream,red)
  }
  banquette(r,2.576,1.861,9.932,-half,0x9d3326,0x93362f)
  for(let j=0;j<4;j++)cafeTable(r,1.968,-1.696+2.392*j,-half,'sushi',2,j===2?1:0,-1)
  m.box(2.929,2.121,1.763,.103,1.307,10.915,oak,SLATS)
  for(const z of [-1.074,2.809,6.483])r.lamp(2.226,z,0xffb84c,.116,2.233)
  r.plant(-2.331,9.202)
}
export function machiRoom(r:Room,t:Tenant){
  const {m}=r
  courtRoom(r,t,2.965,0xe4cfac,0xc1ac90,TILE)
  gridLights(r,0,.146,11.415,9.371,6,4,0xffefcf)
  service(r,1.918,-1.999,8.317,0,0xb8946b,white)
  service(r,1.939,-4.511,8.222,0,0xd8bb95,white)
  teaMachines(m,2.61,-4.566,5.516)
  menu(r,t,2.636,-3.411,1.508,2.07)
  order(r,4.693,-1.887)
  r.counter(words('city-university-food.counter.get-milk-tea-with-panna-cotta'),4.594,-1.466,'tea')
  r.counter(words('city-university-food.counter.pick-up-a-mango-smoothie'),.017,-1.459,'drink')
  r.label('machi machi',2.149,.511,-1.571,2.741,.553,0,cream,charcoal,'shop')
  for(let i=0;i<7;i++)teaCup(m,-1.593+i*.329,.981,-2.021,[0xbb8653,0x986c41,0xf6b963][i%3],i%2===0)
  m.box(-5.972,1.407,-.214,.421,2.741,8.431,0xab8250,BOARD)
  m.box(-5.729,1.583,-.086,.063,2.33,7.481,0xc79e6d,SLATS)
  banquette(r,-5.287,.604,6.718,half,0xb99563,0xdcbc93)
  for(let j=0;j<4;j++)cafeTable(r,-4.692,-1.718+1.619*j,half,'tea',2,0,-1)
  for(let j=0;j<3;j++){
    cafeTable(r,-2.307+2.213*j,2.61,0,'tea',2,j===1?1:0)
    r.lamp(-2.307+2.213*j,2.61,0xffead4,.143,2.248)
  }
  m.box(-3.876,1.739,-4.973,4.362,2.104,.141,cream)
  r.label('machi machi',-3.876,1.71,-4.881,3.767,1.081,0,cream,black,'shop')
  r.plant(-5.441,4.459)
  r.plant(5.954,3.591,false,.737)
}

// bb.q Canada's opening announcement describes a Broadway-inspired
// restaurant, pub and café, 150 seats and a separate room for twelve.
export function chickenRoom(r:Room,t:Tenant){
  const {m}=r,brass=0xd7a962,velvet=0x702426,blackwood=0x402e22
  courtRoom(r,t,3.227,0x294137,0x644433,WOOD,0x292726)
  gridLights(r,-3.192,-6.04,22.116,3.619,8,2,0xffd792)
  r.divider(7.816,-5.901,4.598,half,green)
  r.divider(11.527,-3.602,7.424,0,green,.993,true,r.h,'PRIVATE DINING')
  r.carpet(11.53,-5.831,7.186,4.277,velvet)
  for(let i=-1;i<=1;i++){
    const x=11.531+i*1.445
    cafeTable(r,x,-5.966,0,'cafe',4)
    r.lamp(x,-5.961,0xffb455,.192,2.187)
  }
  r.label(t.sign,11.427,1.932,-8.106,3.712,1.034,0,green,cream,'shop')
  service(r,-3.901,-4.317,21.632,0,green,0xe3c896)
  service(r,-3.893,-7.529,21.337,0,0x483c32,silver)
  hood(m,3.164,-7.393,4.312)
  teaMachines(m,-11.584,-7.512,4.213)
  beverage(r,6.922,-7.307,0,1)
  for(const u of [-11.461,-3.035,5.338])order(r,u,-4.214)
  for(const u of [-9.337,3.232])menu(r,t,u,-6.792,1.506,2.186)
  r.counter(words('city-university-food.counter.order-honey-garlic-chicken'),-3.032,-3.789,'meal')
  r.counter(words('city-university-food.counter.get-a-rice-bowl'),5.235,-3.786,'bowl')
  r.counter(words('city-university-food.counter.get-a-strawberry-dessert'),-11.361,-3.785,'snack')
  r.counter(words('city-university-food.counter.get-a-coffee'),-13.862,-3.785,'coffee')
  const canopy=(x:number,y:number,z:number,w:number,h:number,caption:string,style:string)=>{
    m.box(x,y,z,w+.069,h+.074,.381,brass,STEEL)
    m.box(x,y,z+.031,w-.084,h-.062,.404,green)
    r.label(caption,x,y,z+.244,w-.399,h-.177,0,green,cream,style)
    const count=Math.floor(w/.331)
    for(const s of [-1,1])for(let j=0;j<count;j++){
      const u=x+(.5-(.5+j)/count)*w
      m.box(u,y+s*(h*.5-.019),z+.237,.057,.057,.051,0xffdc91,LIGHT)
    }
  }
  canopy(-3.224,2.647,-4.268,5.722,.93,t.sign,'shop')
  canopy(-12.591,2.707,-4.268,3.582,.707,'CAFÉ','plain')
  canopy(5.934,2.707,-4.268,2.876,.707,'PUB','plain')
  for(let i=0;i<=4;i++){
    const z=-3.467+2.699*i
    m.post(-4.443,0,z,3.196,.113,blackwood,10)
    m.post(-4.443,0,z,.726,.147,green,10)
    for(const y of [.068,.651,2.248,2.42])m.post(-4.443,y,z,.078,.161,brass,10,.161,STEEL)
    r.block(-4.443,z,.262,.262,0,3.227)
    if(i<4){
      for(let j=0;j<12;j++){
        const arc=(n:number):[number,number,number]=>[-4.443,2.279+.7*Math.sin(pi*n/12),z+1.3495*(1-Math.cos(pi*n/12))]
        m.tube(arc(j),arc(j+1),.059,.059,brass,6,STEEL)
        const [x,h,v]=arc(j+.5)
        m.box(x,h-.019,v,.136,.078,.078,0xffcc82,LIGHT)
      }
    }
  }
  banquette(r,14.597,2.302,10.288,-half,green,0x2c5840)
  banquette(r,-14.668,.988,6.323,half,velvet,0x903428)
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){
    const x=-.713+2.934*i,z=-1.581+2.611*j
    cafeTable(r,x,z,-half,'cafe',4,i===0&&j===2?3:i===5&&j===1?7:0,i===5?-1:0)
    r.lamp(x,z,0xffbb62,.151,2.189)
    if(j===0){
      m.box(x,3.149,2.34,.507,.121,10.487,blackwood,SLATS)
      m.box(x+.234,3.071,2.34,.031,.042,10.422,0xffd581,LIGHT)
    }
  }
  for(let i=0;i<4;i++)for(let j=0;j<(i===0?3:4);j++){
    const x=-14.071+2.643*i,z=(i===0?-1.309:-1.585)+2.611*j
    cafeTable(r,x,z,half,'cafe',j===3?2:4,i===0&&j===2?1:0,i===0?-1:0)
    r.lamp(x,z,0xffdfa3,.182,2.226)
    if(i===0){
      m.box(-15.166,1.921,z,.081,1.265,1.371,brass,STEEL)
      r.label(['CHICKEN','CAFÉ','VILLAGE'][j],-15.119,1.921,z,1.293,1.181,half,velvet,cream)
    }
  }
  r.plant(-14.918,7.487,false,.564)
  r.plant(14.84,7.771,false)
}
