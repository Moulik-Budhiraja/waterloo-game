import {surface} from './things/reach-and-press/surfaces.ts'
import {label as words} from './things/localized-text-system/city.ts'
import {Batch,BOARD,BRICK,GLASS,LIGHT,PANEL,SLATS,STEEL,TILE,WOOD} from './mesh.ts'
import {half,pi,ivory,silver} from './furniture.ts'
import {service,banquette} from './foodrow.ts'
import {board,shopShell,gridLights,black,white,pipe} from './shoproom.ts'
import {beverage,pans,clamshells,down} from './takeout.ts'
import {stock} from './shops-market.ts'
import {assembly,printed,order} from './city-counter.ts'
import {cafeTable} from './city-bistro.ts'
import {hotPies} from './city-court-south.ts'
import {DEPOT,ROYALE,GLADIATOR,IN_OUT} from './city-albert-plan.ts'
import type {Room} from './room.ts'
import type {Tenant} from './shops-plan.ts'

const steel=0x7c8083,red=0xbb2330,oak=0xb4814b,wood=0x513727,green=0x285c3a,sky=0x2675bc
const charcoal=0x232325,cream=0xf0deba,whiteTile=0xeeeae0

// Pizza boxes with folded lid edges. The oven's conveyor advances a
// finished pie out of the opening and down to the cut table.
function oven(r:Room,x:number,z:number){
  const {m}=r
  for(const y of [1.189,1.707]){
    m.box(x,y,z,2.06,.468,.853,steel,STEEL)
    m.box(x,y,z+.433,1.647,.302,.057,black)
    m.box(x,y-.119,z+.478,1.55,.027,.077,0xc86c2a,LIGHT)
    m.box(x+.929,y,z+.433,.157,.378,.061,charcoal)
    for(const d of [-.087,.053])m.post(x+.934,y+d,z+.467,.065,.037,d>0?red:silver,7)
    for(const u of [-.753,.753])m.box(x+u,y+.015,z+.539,.054,.182,.186,steel,STEEL)
    m.box(x,y+.042,z+.627,1.571,.053,.048,silver,STEEL)
  }
  m.box(x-1.203,1.101,z,1.729,.127,.761,charcoal,SLATS)
  for(let i=0;i<16;i++)m.box(x-2+i*.099,1.162,z,.033,.026,.718,silver,STEEL)
  const pie=new Batch()
  pie.post(0,0,0,.028,.316,steel,14)
  pie.post(0,.025,0,.043,.29,0xb86530,15)
  pie.post(0,.067,0,.011,.259,0xfec363,15)
  for(let j=0;j<19;j++){
    const a=2.397*j,d=.228*Math.sqrt((j+.5)/19)
    pie.post(Math.sin(a)*d,.077,Math.cos(a)*d,.008,.029,j%3?red:green,7)
  }
  const tray=assembly(r,pie,x,1.176,z,'Pizza conveyor')
  let time=1.6
  r.activity.animate(dt=>{
    time=(time+dt)%12
    tray.position.x=x-.546-Math.min(1,time*.122)*1.229
    tray.visible=time<10.977
  })
}
function depot(r:Room,t:Tenant){
  const {m}=r
  shopShell(r,3.343,-6.333,0xe5dfd0,TILE,0xeadecc,white)
  gridLights(r,0,.179,7.926,13.094,4,6,0xfff6dd,1)
  service(r,-.109,-5.775,7.219,0,steel,silver)
  oven(r,-.876,-5.794)
  for(let j=0;j<3;j++)for(let k=0;k<7+j*2;k++){
    const x=1.057+.601*j,z=-5.665+(k%2)*.022,y=1.024+.074*k
    m.box(x,y,z,.546,.069,.534,ivory,BOARD)
    m.box(x,y+.012,z+.266,.516,.033,.015,k%5?red:green)
  }
  m.box(0,2.879,-3.473,7.923,.891,.714,green,PANEL)
  printed(r,t,-.228,-3.028,0,1.917,2.667)
  service(r,-.311,-2.514,6.261,0,red,white)
  order(r,-2.677,-2.489)
  hotPies(r,-.69,-2.491)
  clamshells(m,2.183,.992,-2.487,4)
  beverage(r,3.526,-2.581,-half,3)
  r.counter(words('city-albert-rooms.counter.order-a-tandoori-paneer-pizza'),-2.524,-1.941,'pizza')
  r.counter(words('city-albert-rooms.counter.pick-up-a-slice'),-.62,-1.941,'pizza')
  r.counter(words('city-albert-rooms.counter.get-garlic-sticks'),1.913,-1.941,'snack')
  for(const side of [-1,1]){
    const x=side*3.87
    for(let j=0;j<3;j++)m.box(x,1.215+j*.131,2.219,.117,.117,8.949,j===1?white:j===0?green:red)
    for(let j=0;j<(side===1?3:2);j++)
      board(r,t.sign+' wall '+j,x-.086*side,2.107,1.224+j*1.924,1.228,1.185,-side*half)
  }
  for(const [i,z] of [.381,2.658,4.987].entries())cafeTable(r,2.302,z,0,'king',4,i===1?3:0)
  for(const z of [.785,3.463])cafeTable(r,-3.304,z,0,'king')
  r.plant(3.485,6.304,true,1.046)
}

// Two independently turning, tapered rotisseries behind the glass counter.
function rotisserie(r:Room,x:number,z:number,chicken:boolean){
  const {m}=r
  m.frame(x,1.016,z,0,()=>{
    m.box(0,.682,-.221,.821,1.372,.201,steel,STEEL)
    for(let i=0;i<6;i++){
      m.box(0,.213+.178*i,-.115,.702,.172,.051,0x4e3931)
      for(let j=0;j<3;j++)m.box(0,.17+.178*i+j*.044,-.081,.62,.022,.031,0xff6c33,LIGHT)
    }
    m.box(0,1.348,.046,.611,.061,.626,silver,STEEL)
    m.box(0,.026,.083,.783,.05,.618,silver,STEEL)
    m.post(0,.05,.167,1.275,.016,silver,10,.016,STEEL)
    m.post(0,.081,.167,.039,.247,steel,20,.247,STEEL)
  })
  const cone=new Batch()
  for(let i=0;i<43;i++){
    const w=.124+.093*Math.sin(i*.043)+.012*Math.sin(i*1.71)
    const col=chicken?[0xc38546,0xa76b30,0xcc8f53]:[0x713c24,0x925534,0x61311c]
    cone.post(.014*Math.cos(i*1.2),i*.023,.011*Math.sin(i),.026,w,col[i%3],13,w+.004)
    for(const a of [i*.134,i*.147+2.834])cone.box(Math.sin(a)*w,.014+i*.023,Math.cos(a)*w,.082,.028,.024,chicken?0x743325:0xb56647,0,a)
  }
  const spit=assembly(r,cone,x,1.164,z+.167,chicken?'Chicken rotisserie':'Lamb rotisserie')
  r.activity.animate(dt=>spit.rotation.y=(spit.rotation.y+dt*(chicken?.677:.544))%(2*pi))
}
function royale(r:Room,t:Tenant){
  const {m}=r
  shopShell(r,3.615,-4.794,0xbdbab5,TILE,0xe5e1d6,0x3b3938)
  gridLights(r,0,.272,17.901,9.725,8,5,0xffefd1)
  service(r,-3.787,-4.118,9.621,0,steel,silver)
  m.box(-3.787,2.861,-3.982,9.876,.866,1.391,steel,STEEL)
  for(let k=-4;k<=4;k++)m.box(-3.787+k*1.045,2.737,-3.271,.022,.533,.039,0x555355)
  for(const s of [-1,1])rotisserie(r,-5.648+s*.682,-4.041,s===1)
  pans(m,-2.09,1.046,-4.112,2.889,5)
  printed(r,t,-1.325,-3.239,0,1.457,2.873)
  service(r,-3.493,-1.554,8.545,0,oak,charcoal)
  for(let i=-2;i<=2;i++)m.box(-3.108+i*1.259,.51,-1.148,1.247,.628,.047,0xc7945e,WOOD)
  order(r,-1.073,-1.541)
  pans(m,-5.212,1.055,-1.591,4.634,8)
  r.glass.face(-5.023,1.387,-1.205,5.353,.649,0x9aa49c)
  for(const x of [-7.677,-5.006,-2.342])m.box(x,1.387,-1.198,.047,.697,.052,silver)
  m.box(-5.015,1.703,-1.482,5.464,.054,.61,silver)
  for(let j=0;j<5;j++)clamshells(m,-6.163+j*.376,1.747,-1.517,4+j)
  beverage(r,-8.53,1.887,half,3)
  r.counter(words('city-albert-rooms.counter.order-a-chicken-wrap'),-1.05,-1.036,'meal')
  r.counter(words('city-albert-rooms.counter.get-a-royale-bowl'),-3.893,-1.031,'bowl')
  r.counter(words('city-albert-rooms.counter.pick-up-shawarma-poutine'),-6.094,-1.031,'snack')
  m.face(8.916,1.971,0,9.746,3.317,wood,SLATS,-half)
  banquette(r,8.625,.162,9.179,-half,red,red,wood)
  for(const [i,z] of [-3.008,-.783,1.462,3.706].entries()){
    cafeTable(r,7.998,z,-half,'shawarma',i===3?2:4,i===1?5:0,-1)
    board(r,t.sign+' wall '+i,8.825,2.069,z,1.827,1.428,-half,red)
    cafeTable(r,4.542,z,0,'shawarma',4,i===2?6:0)
  }
  for(const z of [-2.805,.036,2.965])cafeTable(r,1.934,z,0,'shawarma',2)
  r.label(t.sign,4.031,2.438,-4.652,4.677,.717,0,charcoal,white,'shop')
  r.plant(2.685,-4.248,true,1.11)
  const bulkhead=0xe9dbbb
  for(const x of [2.044,4.547,7.883])for(const z of [-3.104,.104,3.258]){
    m.post(x,2.672,z,.966,.011,black,6)
    m.post(x,2.431,z,.282,.198,bulkhead,13,.114)
    m.post(x,2.424,z,.019,.167,0xffd99a,13,.18,LIGHT)
  }
}

// Red service tiles, exposed ducts, silver chairs and a long mural over
// the banquette are visible in the Waterloo customer photographs.
function gladiator(r:Room,t:Tenant){
  const {m}=r
  shopShell(r,3.941,-7.599,0xc8bcb1,TILE,0xd1c4b9,0x252526,SLATS)
  m.face(0,2.011,-7.469,13.029,3.974,0xb72228,BRICK)
  for(const s of [-1,1]){
    m.face(6.54*s,1.994,.195,15.415,3.939,s===1?0xa5a3a0:0x363437,BRICK,-half*s)
    pipe(m,[4.492*s,3.565,-7.331],[4.492*s,3.565,7.935],.249,0x29282b)
    m.box(s*5.03,3.321,.135,.079,.089,14.746,charcoal)
    for(let j=0;j<8;j++){
      const z=-6.379+j*1.837
      m.post(s*5.03,3.187,z,.165,.073,charcoal,8)
      m.post(s*5.03,3.148,z,.042,.068,0xffe4b6,8,.072,LIGHT)
    }
  }
  for(let j=0;j<9;j++){
    const z=-6.678+j*1.69
    m.box(0,3.747,z,13.149,.312,.113,0x28272a,STEEL)
    for(const x of [-3.536,.01,3.53])down(m,x,z,3.564,.121)
  }
  for(let i=0;i<3;i++)pipe(m,[i*.33-1.912,3.416,-7.181],[i*.33-1.912,3.416,7.915],.071,charcoal)
  service(r,-2.978,-6.826,6.551,0,steel,silver)
  m.box(-3.038,2.738,-6.622,6.559,1.168,1.473,charcoal,PANEL)
  printed(r,t,-2.991,-5.791,0,1.791,2.679)
  for(let i=0;i<6;i++){
    const u=-5.279+i*.807
    m.box(u,1.014,-6.872,.74,.076,.544,black,SLATS)
    for(let j=0;j<=1;j++){
      m.post(u-.167+.37*j,1.051,-6.757,.042,.133,wood,11)
      if((j+i)%3)m.post(u-.167+.37*j,1.091,-6.755,.014,.125,0xe4a52c,8)
    }
  }
  service(r,-2.959,-4.08,6.904,0,red,charcoal)
  m.face(-2.976,.538,-3.672,6.814,.691,red,TILE)
  service(r,-5.987,-1.924,3.454,half,red,charcoal)
  order(r,-3.803,-4.068)
  clamshells(m,-1.98,.982,-4.131,6)
  for(let j=0;j<4;j++){
    const x=-3.33+j*.537
    m.box(x,.77,-3.643,.381,.209,.029,black)
    r.label(String(25+j),x,.77,-3.618,.29,.172,0,black,white)
  }
  beverage(r,-5.992,1.129,half,2)
  r.counter(words('city-albert-rooms.counter.order-a-gladiator-burger'),-3.78,-3.569,'burger')
  r.counter(words('city-albert-rooms.counter.pick-up-a-steak-sandwich'),-1.208,-3.58,'meal')
  r.counter(words('city-albert-rooms.counter.get-a-cold-drink'),-5.462,1.117,'drink')
  // The artwork sits in its own dark surround between the back
  // doorway and the tall customer windows. No shelf protrudes through it.
  board(r,'Gladiator arches',6.421,2.216,.403,13.307,1.626,-half,black)
  m.face(2.843,1.219,-7.376,1.412,2.438,0x222228,PANEL)
  m.box(3.37,1.09,-7.251,.031,.329,.096,steel)
  r.label(t.sign,2.799,2.982,-7.337,4.353,.737,0,black,white,'shop')
  banquette(r,6.133,.391,13.234,-half,red,red,charcoal)
  for(const [j,z] of [-5.091,-2.77,-.485,1.842,4.187,6.105].entries()){
    cafeTable(r,5.513,z,-half,'king',j===5?2:4,j===1?13:j===3?1:0,-1)
    if(j%2===0){
      m.box(5.378,.778,z-.171,.434,.024,.286,red)
      m.box(5.378,.798,z-.171,.393,.019,.241,ivory)
      for(const u of [-.113,.12]){
        m.post(5.378+u,.814,z-.171,.032,.087,0x653421,11)
        m.post(5.378+u,.845,z-.171,.061,.104,0xbf7537,12,.054)
      }
    }
  }
  for(const [j,z] of [-4.611,-1.615,1.384,4.257,6.742].entries())
    cafeTable(r,2.062,z,0,'king',4,j===2?12:0)
  for(const x of [-5.047,-3.007,-.427])cafeTable(r,x,3.511,0,'king',4,x===-3.007?1:0)
  for(const x of [-5.138,-.256])cafeTable(r,x,6.107,0,'king',2)
  for(const u of [-4.821,-2.988,-1.128])m.box(u,3.055,-3.433,.219,.274,.114,black)
}
function bowl(r:Room,t:Tenant){
  const {m}=r
  shopShell(r,3.252,-5.488,0xd8c9b6,TILE,0xf6edda,white)
  gridLights(r,0,0,10.417,11.452,5,6)
  service(r,-.801,-4.876,8.601,0,steel,silver)
  m.face(-.701,1.715,-5.381,8.568,1.493,whiteTile,TILE)
  m.box(-3.831,2.696,-4.987,2.888,.759,.842,steel,STEEL)
  m.box(-.703,2.801,-3.792,9.128,.897,.691,green,PANEL)
  printed(r,t,-.794,-3.402,0,1.606,2.568)
  service(r,-.241,-2.416,8.306,0,green,cream)
  order(r,2.416,-2.41)
  pans(m,-1.686,1.043,-2.44,4.752,9)
  for(const x of [-4.117,-1.921,.714])m.box(x,1.352,-2.147,.051,.662,.054,silver)
  m.box(-1.7,1.702,-2.22,4.896,.054,.498,silver)
  r.glass.face(-1.686,1.361,-2.112,4.809,.632,0xcdd5d4)
  for(let i=0;i<5;i++)for(let j=0;j<=i+2;j++)
    m.post(.978+i*.22,.99+j*.041,-2.469,.101,.074,i%2?cream:green,10,.106)
  clamshells(m,-2.332,.986,-4.849,5)
  beverage(r,4.933,-2.317,-half,3)
  r.counter(words('city-albert-rooms.counter.build-a-bulgogi-bowl'),-2.157,-1.924,'bowl')
  r.counter(words('city-albert-rooms.counter.order-a-slider-melt'),2.367,-1.927,'burger')
  r.counter(words('city-albert-rooms.counter.get-a-berry-smoothie'),4.27,-2.188,'drink')
  m.face(-5.36,1.678,2.384,7.069,3.134,0x356046,SLATS,half)
  banquette(r,-4.966,2.479,6.47,half,green,green,wood)
  for(let j=0;j<3;j++){
    const z=.359+j*2.144
    cafeTable(r,-4.302,z,half,'cafe',j===1?4:2,j===2?1:0,-1)
    board(r,t.sign+' wall '+j,-5.271,2.132,z,1.346,1.411,half,cream)
    cafeTable(r,-1.311,z,0,'cafe',4,j===1?1:0)
    cafeTable(r,4.238,z,0,'cafe',2)
    m.post(-4.072,2.298,z,1.031,.012,wood,6)
    m.post(-4.072,2.136,z,.265,.226,0xd1a364,14,.161,WOOD)
    m.post(-4.072,2.131,z,.018,.211,0xffe0b4,13,.22,LIGHT)
  }
  r.plant(-.222,5.62,true,1.108)
}

// A customer-facing slush dispenser. Three independent paddles turn
// behind the transparent hoppers. Pressing a lever fills the cup below it.
function slush(r:Room,x:number,z:number){
  const {m}=r
  service(r,x,z,2.46,0,0x204865,white)
  m.box(x,1.244,z-.067,1.336,.53,.497,charcoal)
  m.box(x,1.614,z,1.393,.219,.545,steel,STEEL)
  m.box(x,1.006,z+.327,1.352,.067,.29,black,SLATS)
  for(let j=-1;j<=1;j++){
    const u=x+.413*j,col=j<0?red:j===0?sky:0xf4a237
    m.box(u,2.294,z,.397,.101,.53,black)
    m.box(u,1.841,z,.359,.264,.496,col)
    m.box(u,1.471,z+.281,.138,.181,.177,black)
    m.box(u,1.568,z+.372,.051,.291,.065,col)
    m.post(u,1.354,z+.327,.081,.04,silver,7,.055)
    const rotor=new Batch()
    rotor.tube([0,0,-.226],[0,0,.226],.045,.045,white,10)
    for(let k=0;k<6;k++){
      const a=k*.628
      const dx=Math.sin(a)*.126,dy=Math.cos(a)*.126,v=(k-2.5)*.069
      rotor.tube([-dx,-dy,v],[dx,dy,v],.031,.031,col,8)
    }
    const mixer=assembly(r,rotor,u,2.02,z,'Ice mixer')
    r.activity.animate(dt=>mixer.rotation.z=(mixer.rotation.z+dt*(1.93+j*.153))%(2*pi))
    r.glass.face(u,1.991,z+.264,.389,.538,0x92bdc4)
    for(const s of [-1,1])m.box(u+s*.188,1.992,z,.016,.552,.537,0xc1c6c5,GLASS)
  }
  const cup=new Batch()
  cup.post(0,0,0,.129,.049,0x12649a,12,.072)
  cup.post(0,.125,0,.012,.076,white,12)
  cup.post(0,.134,0,.006,.071,sky,12)
  const drink=assembly(r,cup,x,1.047,z+.325,'Slush cup')
  const flow=new Batch()
  flow.post(0,-.192,0,.194,.016,sky,6)
  const stream=assembly(r,flow,x,1.382,z+.325,'Slush stream')
  let time=5
  drink.visible=stream.visible=false
  const [a,b]=r.world(x-.362,z+.852)
  const control=r.activity.interact(a,r.y,b,words('city-albert-rooms.action.fill-a-slush-cup'),note=>{
    if(time<2.98)return
    time=0
    for(let j=0;j<8;j++)note(97+j*3,.024,.217,.192*j)
    note(594,.034,.08,1.632)
    note(843,.04,.113,1.713)
  },1.934,'push',r.yaw+Math.PI)
  surface(r,control,x,1.568,z+.4045,0,.051,.291,{guard:()=>time>=2.98})
  r.activity.animate(dt=>{
    if(time>=3.03)return
    time=Math.min(3.04,time+dt)
    drink.visible=time<2.965
    stream.visible=time>.12&&time<1.594
    drink.position.z=z+.325+.197*Math.min(1,Math.max(0,(time-1.613)/.635))
  })
}
function inOut(r:Room,t:Tenant){
  const {m}=r
  shopShell(r,3.44,-4.526,0xc7bfb5,TILE,white,white)
  gridLights(r,0,.088,15.227,9.355,8,4,0xfffffd,1)
  stock(r,-2.146,-3.937,0,10.367,2.225,'cold')
  stock(r,-7.396,.147,half,6.846,1.879,'grocery')
  for(let j=0;j<4;j++){
    const x=-5.661+j*2.214
    stock(r,x,.657,half,4.894,1.358,j%3===1?'grocery':'snacks',true)
  }
  stock(r,7.394,-.693,-half,7.052,2.129,'toiletries')
  stock(r,-2.97,4.524,pi,7.448,.811,'snacks')
  slush(r,4.742,-3.897)
  r.label('FROZEN DRINKS',4.778,2.722,-4.374,2.282,.411,0,sky,white)
  r.label('COLD DRINKS',-4.166,2.719,-4.381,3.536,.362,0,0x153448,white)
  r.label('DAIRY',.053,2.719,-4.381,2.441,.362,0,0x153448,white)
  service(r,4.918,.649,3.661,0,0x295339,0xd9d5c5)
  service(r,6.375,-.538,1.589,-half,0x295339,0xd9d5c5)
  order(r,4.918,.652)
  for(let j=0;j<5;j++){
    const x=3.436+j*.143
    m.post(x,.992,.756,.195,.057,0xedbd69,8)
    m.post(x,1.186,.756,.043,.051,j%2?sky:green,8,.027)
  }
  r.counter(words('city-albert-rooms.counter.buy-a-cold-drink'),4.921,1.258,'drink')
  r.counter(words('city-albert-rooms.counter.get-a-snack'),2.552,.635,'snack')
  r.label(t.sign,4.914,2.484,.724,2.687,.484,0,t.back,t.ink,'shop')
  m.box(4.914,2.526,.662,2.758,.637,.092,black)
  for(const x of [3.836,5.992])m.post(x,2.774,.65,.721,.012,black,7)
  r.prop('green',7.227,4.085,0,0,1.092)
}
export function albertRooms(r:Room,t:Tenant){
  if(t.id===DEPOT)return depot(r,t)
  if(t.id===ROYALE)return royale(r,t)
  if(t.id===GLADIATOR)return gladiator(r,t)
  if(t.id===IN_OUT)return inOut(r,t)
  return bowl(r,t)
}
