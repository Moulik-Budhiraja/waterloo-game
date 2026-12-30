import {tableGroup} from './things/restaurant-seating/groups.ts'
import {label as words} from './things/localized-text-system/city.ts'
import {Batch,BOARD,BRICK,GLASS,LIGHT,PANEL,SLATS,STEEL,TILE,WOOD} from './mesh.ts'
import {half,pi,ivory,silver} from './furniture.ts'
import {gridLights,white,black} from './shoproom.ts'
import {service,banquette,dining} from './foodrow.ts'
import {assembly,printed,order} from './city-counter.ts'
import {beverage,pans} from './takeout.ts'
import {courtRoom} from './city-university-shell.ts'
import {cafeTable} from './city-bistro.ts'
import type {Room} from './room.ts'
import type {Tenant} from './shops-plan.ts'
const red=0xb52a21,cream=0xffeecf,rice=0xfff6e1,walnut=0x532d1e,bamboo=0xca9456,ochre=0xd79432,iron=0x332e2d,sage=0x5c7934
const smooth=(t:number)=>t<=0?0:t>=1?1:t*t*(3-2*t)
function bowl(m:Batch,x:number,z:number,y=.765,broth=0x9b4d24){
  m.post(x,y,z,.081,.065,ivory,13,.138)
  m.post(x,y+.083,z,.019,.138,white,13)
  m.post(x,y+.099,z,.009,.122,broth,12)
  for(let j=0;j<8;j++){
    const a=2.399*j
    m.box(x+.071*Math.cos(a),y+.111,z+.067*Math.sin(a),.047,.014,.029,j===0||j===2?sage:j%3?bamboo:walnut,0,a)
  }
}
function lantern(r:Room,x:number,z:number,y:number,c=red){
  const {m}=r
  m.post(x,y+.216,z,r.h-y-.22,.016,black,6)
  m.post(x,y-.253,z,.521,.141,iron,12,.141,STEEL)
  m.post(x,y-.212,z,.088,.157,c,12,.209)
  m.post(x,y-.124,z,.248,.209,c,12,.209)
  m.post(x,y+.124,z,.088,.209,c,12,.157)
  for(let i=-2;i<3;i++)m.post(x,y+i*.053,z,.012,.213,0x732924,12)
  m.post(x,y-.276,z,.032,.117,0xffb258,11,.112,LIGHT)
}

// A hinged bamboo lid rises above the dumplings. A little water
// vapour escapes then dissipates while the lid falls shut again.
function basket(r:Room,x:number,z:number){
  const {m}=r
  m.post(x,.995,z,.056,.291,bamboo,17)
  for(let i=0;i<18;i++){
    const a=i*pi/9
    m.box(x+.269*Math.sin(a),1.107,z+.269*Math.cos(a),.098,.136,.043,bamboo,0,a)
  }
  for(let i=0;i<7;i++){
    const a=i*2.397,d=.191*Math.sqrt((i+.5)/7)
    const u=x+d*Math.cos(a),v=z+d*Math.sin(a)
    m.post(u,1.041,v,.06,.052,ivory,8,.072)
    m.post(u,1.101,v,.062,.072,rice,8,.013)
  }
  const disk=new Batch()
  disk.post(0,0,.267,.064,.312,bamboo,20)
  for(let i=-4;i<=4;i++)disk.box(.059*i,.064,.267,.023,.012,2*Math.sqrt(.282**2-(i*.059)**2),0xe6b377)
  disk.box(0,.106,.257,.152,.076,.089,0x7e552b,WOOD)
  const lid=assembly(r,disk,x,1.177,z-.273,'Steamer lid')
  const base=new Batch()
  for(let i=0;i<11;i++){
    const a=i*2.218
    base.post(.129*Math.sin(a),i*.032,.119*Math.cos(a),.082,.057,0xe3dfd1,6,.037)
  }
  const steam=assembly(r,base,x,1.199,z,'Steam')
  steam.visible=false
  let time=4
  const [u,v]=r.world(x,z+.414)
  const available=()=>time>=1.932
  const lift=r.activity.interact(u,r.y,v,words('city-court-north.action.lift-the-steamer-lid'),note=>{
    if(!available())return
    time=0
    note(416,.024,.077,.018)
    note(178,.017,.125,1.861)
  },1.913)
  lift.available=available
  r.activity.animate(dt=>{
    if(time>2.14)return
    time+=dt
    lid.rotation.x=-1.153*(smooth(time/.392)-smooth((time-1.491)/.392))
    steam.visible=time>.119&&time<1.07
    const rise=smooth((time-.124)/.908)
    steam.position.y=1.154+rise*.519
    steam.scale.setScalar(Math.sin(pi*rise)*.835)
    steam.rotation.y=rise*1.27
  })
}

export function yeRoom(r:Room,t:Tenant){
  const {m}=r
  courtRoom(r,t,3.179,0x724838,0xceb893,TILE,0x302927)
  gridLights(r,.132,-3.723,9.516,4.277,4,2,0xffdd8d)
  service(r,.352,-2.614,8.581,0,walnut,0x342925)
  service(r,.225,-5.697,8.18,0,walnut,silver)
  m.box(.313,.511,-2.216,8.399,.715,.035,0x462819,SLATS)
  order(r,-2.969,-2.617)
  r.counter(words('city-court-north.counter.order-pan-fried-dumplings'),-2.818,-2.092,'meal')
  r.counter(words('city-court-north.counter.get-a-wonton-soup'),2.629,-2.092,'bowl')
  printed(r,t,-.194,-4.141,0,1.512,2.104)
  basket(r,-.112,-2.494)
  for(let i=0;i<4;i++){
    bowl(m,1.736+.481*i,-2.509,.985)
    for(let j=0;j<3;j++)m.post(-2.277+.547*i,.983+.139*j,-5.694,.133,.229,bamboo,12)
  }
  m.box(5.357,1.615,1.331,.172,3.097,8.917,walnut,SLATS)
  banquette(r,4.944,2.374,6.866,-half,walnut,0x724238)
  for(let i=0;i<3;i++){
    const z=-.148+2.469*i
    cafeTable(r,4.331,z,-half,'dumpling',4,i===1?3:0,-1)
    cafeTable(r,1.493,z,half,'dumpling',4,i===2?8:0)
    cafeTable(r,-1.333,z,half,'dumpling',2)
    lantern(r,4.378,z,2.378)
    lantern(r,1.485,z,2.378)
    m.box(5.248,1.761,z,.071,1.003,1.256,black)
    r.label(['小叶家','水饺','馄饨'][i],5.195,1.783,z,.96,.617,-half,walnut,cream)
    for(const x of [-1.341,1.488])m.box(x,3.086,z,.12,.132,.52,0xffd182,LIGHT)
  }
  r.plant(-4.818,5.866,false)
  r.plant(4.794,5.944,false)
}

function grill(m:Batch,x:number,z:number,w:number){
  m.box(x,1.107,z,w,.284,.688,0x514942,STEEL)
  m.box(x,1.267,z,w-.167,.068,.566,0xff8037,LIGHT)
  for(let i=0;i<16;i++){
    const u=x+w*((i+.5)/16-.5)
    m.box(u,1.354,z+.057,.013,.019,.861,silver,STEEL)
    m.box(u,1.347,z+.401,.051,.059,.277,walnut,WOOD)
    for(let j=0;j<5;j++)m.box(u,1.351,z+(j-2)*.099,.082,.103,.093,j===1?red:i%2?ochre:walnut)
  }
  m.box(x,2.591,z,w+.147,.853,.904,silver,STEEL)
  m.box(x,2.172,z,w+.301,.159,1.173,metal,STEEL)
  m.box(x,2.093,z+.208,w-.284,.039,.066,0xffcc87,LIGHT)
}
const metal=0x8a8783
export function kabobRoom(r:Room,t:Tenant){
  const {m}=r
  courtRoom(r,t,3.008,0xb89c75,0xc0ac91)
  gridLights(r,-2.972,-2.719,9.731,4.289,6,3,0xffe7b0)
  gridLights(r,-.058,2.457,15.857,4.809,7,2,0xffe8bd)
  service(r,-2.571,-1.527,9.077,0,0x93796b,0x4a433f)
  m.box(-2.569,.539,-1.132,8.988,.669,.033,0x9c9183,BRICK)
  service(r,-2.789,-4.716,8.886,0,0x63513d,silver)
  grill(m,-1.073,-4.631,3.616)
  printed(r,t,-3.114,-3.863,0,1.281,2.087)
  order(r,-4.214,-1.422)
  pans(m,-.828,.986,-1.509,3.716,8)
  m.box(-1.021,1.561,-1.592,4.11,.077,.746,black)
  r.glass.face(-1.021,1.292,-1.173,4.07,.477,0xbfbeae)
  for(const s of [-1,1])m.box(-1.021+s*2.024,1.29,-1.159,.083,.483,.071,black)
  r.counter(words('city-court-north.counter.order-a-chicken-kofta-kabob'),-4.117,-.949,'meal')
  r.counter(words('city-court-north.counter.get-chicken-wings'),-.388,-.951,'snack')
  beverage(r,-7.691,-.192,half,2)
  r.counter(words('city-court-north.counter.grab-a-cold-drink'),-7.22,-.076,'drink')
  m.box(-2.611,2.796,-1.627,9.309,.352,1.113,0xa45125)
  r.label(t.sign,-2.335,2.792,-1.038,2.551,.291,0,black,t.ink,'shop')
  banquette(r,2.787,4.924,10.522,pi,walnut,0x734834)
  for(let j=0;j<4;j++){
    const x=-1.097+2.591*j
    cafeTable(r,x,4.283,pi,'cafe',4,j===2?3:0,-1)
    r.lamp(x,4.106,0xffce73,.196,2.044)
    m.box(x,1.943,5.391,1.478,1.013,.139,walnut)
    r.label(['KOFTA','KARAHI','CHAPLEE','BIRYANI'][j],x,1.949,5.303,1.329,.392,pi,cream,walnut)
  }
  for(const x of [-2.295,.518,3.291,6.003])cafeTable(r,x,1.568,0,'cafe',x>5?2:4,x<0?9:0)
  r.plant(-7.669,4.797,false,.629)
}

export function noodleRoom(r:Room,t:Tenant){
  const {m}=r
  courtRoom(r,t,3.247,0x403329,0x554237,WOOD,0x201f1d)
  gridLights(r,0,.07,6.188,19.542,3,7,0xffdec4)
  service(r,1.154,.019,11.021,-half,0x352822,0xe4d6ba)
  service(r,3.166,.137,10.912,-half,black,silver)
  m.box(.744,.534,.039,.038,.682,10.891,0xb28453,SLATS)
  for(const s of [-1,1]){
    const z=4.197*s
    r.prop('register',1.104,z,-half,.983,.824)
    r.patron('counter',2.267,z-.061,-half)
    printed(r,t,2.558,s*3.465,-half,1.046,2.091)
    for(let i=0;i<3;i++){
      const v=z-.638*s-i*.474*s
      m.post(3.055,.981,v,.322,.211,silver,10,.227,STEEL)
      m.post(3.054,1.257,v,.029,.199,0xa75a2c,10)
    }
  }
  r.counter(words('city-court-north.counter.order-hand-pulled-beef-noodles'),.646,4.184,'bowl')
  r.counter(words('city-court-north.counter.get-beef-chow-mein'),.642,-4.197,'meal')
  for(let j=0;j<15;j++){
    const z=.712*(j-7)
    m.box(1.142,2.81,z,1.691,.231,.28,0xa87c4b,WOOD)
    if(j%2===1)m.box(1.131,2.684,z,1.156,.047,.052,0xffd488,LIGHT)
  }
  for(const x of [.398,1.114,1.883])m.box(x,2.967,0,.162,.22,10.661,0xac7650,WOOD)
  const finishNoodle=tableGroup(r,'noodle',1.154,.019,-half)
  for(let j=0;j<5;j++){
    const z=.943*(j-2)
    m.post(.306,.021,z,.643,.049,metal,8)
    m.post(.306,.67,z,.068,.211,bamboo,11)
    r.block(.284,z,.473,.493,0,.733,false)
    if(j===1)r.patron('seated',.274,z,half,.196)
    else r.seat(.274,z,half,.196)
    bowl(m,.971,z,.993)
  }
  finishNoodle()
  banquette(r,-3.151,0,18.94,half,0x342519,0x50362b)
  for(let i=0;i<8;i++){
    const z=-8.223+i*2.354
    cafeTable(r,-2.532,z,half,'noodle',4,i===1||i===5?3:0,-1)
    bowl(m,-2.446,z-.333)
    lantern(r,-2.433,z,2.261,i%2?bamboo:red)
    m.box(-3.491,1.893,z,.089,1.111,1.296,iron)
    r.label(['蘭','州','牛','肉','拉','麵','蘭','州'][i],-3.427,1.891,z,1.117,.813,half,i%2?red:iron,cream)
  }
  for(const s of [-1,1]){
    for(const z of [7.276,9.462])cafeTable(r,2.471,s*z,-half,'noodle',z>9?2:4)
    m.box(3.512,1.432,7.93*s,.163,2.851,4.107,0x4e382e,BRICK)
    r.label(t.sign,3.406,1.971,7.992*s,3.624,.634,-half,t.back,t.ink,'shop')
  }
}

function station(r:Room,x:number,z:number,width:number){
  const {m}=r
  service(r,x,z,width,0,metal,silver)
  m.box(x,2.611,z,width,.782,.872,silver,STEEL)
  m.box(x,2.201,z,width+.078,.092,1.03,metal,STEEL)
  m.box(x,2.14,z+.263,width*.69,.067,.051,0xffe49e,LIGHT)
  for(let j=0;j<5;j++){
    const u=x+width*.178*(j-2)
    m.post(u,.981,z,.06,.204,iron,10)
    m.post(u,1.04,z,.27,.157,silver,9,.211,STEEL)
    m.post(u,1.299,z,.054,.215,metal,9,.094,STEEL)
    m.post(u,1.353,z,.043,.067,black,7)
    m.tube([u+.147,1.243,z],[u+.269,1.421,z+.241],.021,.032,walnut,6)
  }
}
export function mizuRoom(r:Room,t:Tenant){
  const {m}=r
  courtRoom(r,t,3.119,0x492c26,0x9a765c,WOOD,0x362e2e)
  gridLights(r,.113,-2.942,8.727,4.831,4,2,0xffe3bb)
  station(r,-.364,-4.863,6.504)
  service(r,-.611,-2.046,6.337,0,0x9c351b,black)
  printed(r,t,-.528,-3.321,0,1.213,2.217)
  order(r,1.976,-2.041)
  pans(m,-1.659,.984,-2.074,3.277,7)
  r.counter(words('city-court-north.counter.get-stir-fried-pork'),1.947,-1.51,'meal')
  r.counter(words('city-court-north.counter.order-a-soup-noodle-bowl'),-1.985,-1.51,'bowl')
  for(const side of [-1,1]){
    const x=side*3.531,a=-side*half
    banquette(r,4.097*side,2.66,4.696,a,0x632313,0x7a3021)
    for(let i=0;i<2;i++){
      const z=1.065+2.699*i
      cafeTable(r,x,z,a,'sushi',4,side<0&&i===0?1:0,-1)
      r.lamp(x,z,0xffbd82,.196,2.244)
      bowl(m,x,z-.324)
    }
    m.box(4.464*side,1.975,2.272,.163,1.253,5.484,0x2c2421,SLATS)
    r.label(side<0?'遇见美食':'川湘菜馆',4.371*side,2.017,2.054,3.933,.634,a,0x2c2421,cream)
  }
  for(const side of [-1,1]){
    const x=1.232*side
    cafeTable(r,x,1.208,0,'sushi',4,side<0?3:0)
    r.lamp(x,1.171,0xffcf83,.216,2.313)
  }
  r.plant(3.848,-1.052,false)
}

export function asakusaRoom(r:Room,t:Tenant){
  const {m}=r
  courtRoom(r,t,3.106,0xd4ac7f,0x896344,WOOD,0xe6d7b8)
  gridLights(r,.144,.004,8.293,8.973,4,4,0xffeab7)
  service(r,.373,-1.893,6.876,0,walnut,black)
  m.box(.382,.517,-1.49,6.73,.708,.035,0x976444,SLATS)
  order(r,2.606,-1.786)
  station(r,.307,-4.369,5.976)
  printed(r,t,.531,-3.033,0,1.34,2.215)
  r.counter(words('city-court-north.counter.get-a-shoyu-ramen'),2.536,-1.299,'bowl')
  r.counter(words('city-court-north.counter.order-chicken-teriyaki-don'),-1.575,-1.306,'meal')
  for(let i=0;i<7;i++)bowl(m,-2.477+i*.614,-1.967,.984,i%2?0xba772b:0x785331)
  for(const s of [-1,1]){
    const x=3.508*s,a=-s*half
    banquette(r,s*4.113,2.077,4.814,a,0x50271a,0x8d3024)
    for(let j=0;j<2;j++)cafeTable(r,x,.619+j*2.537,a,'ramen',4,s===1&&j===0?5:0,-1)
    m.box(4.481*s,1.877,2.317,.122,1.336,4.892,walnut)
    for(let j=0;j<6;j++){
      const v=.263+j*.827
      m.box(4.387*s,1.884,v,.08,1.134,.722,j%2?cream:0xe8bd8e)
      r.label((s<0?'浅草日本料理':'ラーメン定食')[j],4.327*s,1.9,v,.631,.672,a,j%2?cream:0xe8bd8e,black)
    }
    lantern(r,x,.611,2.151,0xe5b66f)
  }
  for(let j=0;j<2;j++){
    const z=.672+j*2.56
    cafeTable(r,.941,z,0,'ramen',4)
    lantern(r,.931,z,2.194)
  }
}
export function phoRoom(r:Room,t:Tenant){
  const {m}=r
  courtRoom(r,t,3.048,0xe3d9c4,0xc5c1af)
  gridLights(r,.031,.077,5.557,19.491,3,7,0xffecd2)
  m.box(0,1.478,-9.479,6.302,2.924,.094,0x57705a,SLATS)
  r.block(0,-9.518,6.373,.139,0,3.041)
  service(r,.054,-4.628,5.682,0,0x9a8365,0xf2eee1)
  station(r,-.287,-8.666,4.971)
  printed(r,t,-.125,-6.136,0,1.421,2.133)
  order(r,1.759,-4.604)
  for(let j=0;j<5;j++)bowl(m,-2.081+.656*j,-4.491,1.002,j%2?0x8d4c2b:0x8c6942)
  r.counter(words('city-court-north.counter.order-a-beef-pho'),1.718,-4.011,'bowl')
  r.counter(words('city-court-north.counter.get-crispy-spring-rolls'),-1.427,-4.062,'snack')
  r.label(t.sign,0,.535,-4.181,1.491,.548,0,white,black,'shop')
  banquette(r,-2.707,3.636,11.336,half,0xc5b49f,0x796453)
  for(let j=0;j<5;j++){
    const z=-1.253+j*2.496
    dining(r,-2.118,z,half,'pho',4,j===3?9:0,-1)
    r.lamp(-2.012,z,0xffdc86,.177,2.168)
    if(j<4)dining(r,2.076,z,-half,'pho',2,j===0?1:0)
    m.box(-3.047,1.921,z,.079,1.003,1.674,0x567a59)
    r.label(['Phở','Bún','Gỏi cuốn','Bò','Chả giò'][j],-2.995,1.917,z,1.561,.528,half,0x567a59,white)
  }
  m.box(3.043,1.56,1.516,.142,1.275,9.743,0xa88163,SLATS)
  r.label('VIETNAMESE CUISINE',2.962,1.537,1.51,5.131,.436,-half,white,black)
  r.plant(2.564,8.972,false)
}
