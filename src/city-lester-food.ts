import {label as words} from './things/localized-text-system/city.ts'
import {BOARD,BRICK,LIGHT,PANEL,PLASTER,SLATS,STEEL,TILE,WOOD,type Batch} from './mesh.ts'
import {half,pi,ivory,ink,silver} from './furniture.ts'
import {service,banquette,dining,water} from './foodrow.ts'
import {gridLights,shopShell,black,white} from './shoproom.ts'
import {beverage,clamshells,pans,vent} from './takeout.ts'
import {printed,teaMachines,order} from './city-counter.ts'
import {teaCup} from './tea.ts'
import {cafeTable} from './city-bistro.ts'
import type {Tenant} from './shops-plan.ts'
import type {Room} from './room.ts'

const green=0x2e6046,cream=0xe5d3ae,iron=0x252627,oak=0xbf8c56,bright=0xffc570

// Hood, splashback and preparation surface sit behind the open pass.
function kitchen(r:Room,t:Tenant,x:number,z:number,w:number,signY:number){
  const {m}=r
  service(r,x,z+.57,w,0,0xa9aba8,silver)
  if(r.repair==='fire'||r.repair==='secured'){
    for(const side of [-1,1]){
      const width=w/2+side*x-.6
      m.box(side*(.6+width/2),1.524,z+.114,width,1.628,.061,0x635952,STEEL)
    }

  }else m.box(x,1.524,z+.114,w,1.628,.061,r.repair==='alarm'?0x624936:silver,STEEL)
  m.box(x,r.h-.314,z+.583,w+.032,.617,1.139,0x868a8c,STEEL)
  pans(m,x-.095*w,1.015,z+.622,w*.73,Math.ceil(w/.728))
  clamshells(m,x+w*.394,.986,z+.548,4)
  printed(r,t,x,z+1.176,0,Math.min(1.405,w*.322),signY)
}
function pendants(m:Batch,x:number,z:number,h:number,span:number,n:number,color:number){
  for(let i=0;i<n;i++){
    const v=z+span*((i+.5)/n-.5),low=2.293+i%2*.116
    m.post(x,low,v,h-low,.011,iron,5)
    m.post(x,low-.013,v,.194,.219,color,14,.084,STEEL)
    m.post(x,low-.022,v,.034,.197,0xffdfae,14,.206,LIGHT)
  }
}

// Naija Jollof's Waterloo gallery shows the skyline mural, green
// upholstery and tree of orange lamps on the right of the entrance.
function jollof(r:Room,t:Tenant){
  const {m}=r,lime=0x90ad34,orange=0xce6726
  shopShell(r,3.274,-6.734,0xd0c2ae,TILE,0xfff4e1,0xeee5d7)
  gridLights(r,0,.129,6.461,13.497,4,7,0xfff3db)
  kitchen(r,t,.471,-6.721,5.236,2.453)
  service(r,.667,-3.541,5.527,0,ivory,0xf2eedf)
  order(r,-1.113,-3.523)
  pans(m,1.397,1.018,-3.611,3.312,6)
  for(const x of [-.228,3.047])m.box(x,1.278,-3.316,.042,.561,.053,silver)
  r.glass.face(1.416,1.327,-3.302,3.337,.482,0xadc1ba)
  r.counter(words('city-lester-food.counter.order-jollof-rice-with-chicken'),-1.137,-2.988,'meal')
  r.counter(words('city-lester-food.counter.try-fried-plantain'),1.814,-2.974,'snack')
  beverage(r,-3.04,-4.273,half,2)
  // A continuous skyline under the white acoustic ceiling.
  r.label('Naija skyline',-3.509,2.171,3.165,8.579,1.337,half,white,green,'shop')
  banquette(r,-3.148,3.083,8.661,half,lime,lime,orange)
  for(const [j,z] of [.528,3.141,5.78].entries())cafeTable(r,-2.508,z,half,'jollof',4,j===1?3:j===2?8:0,-1)
  m.box(3.394,1.602,1.58,.287,3.226,6.396,green,SLATS)
  for(let i=0;i<22;i++){
    const z=-1.37+i*.276
    m.box(3.244,1.953+.231*Math.sin(i),z,.108,2.224,.233,i%2?0x425c32:green)
  }
  banquette(r,2.836,1.417,5.372,-half,lime,lime,orange)
  for(const z of [-.001,2.462])cafeTable(r,2.186,z,-half,'jollof',4,z<1?4:0,-1)
  m.box(2.201,3.202,1.54,2.532,.092,6.607,iron,SLATS)
  m.post(3.086,.005,1.44,3.089,.094,orange,14)
  for(let j=0;j<5;j++)for(let i=0;i<3;i++){
    const x=1.482+i*.617+(j%2)*.167,z=-.75+1.12*j+i*.148,y=2.66+.25*Math.sin(i+j*.841)
    m.tube([3.093,3.084,1.44],[x,y+.116,z],.022,.016,orange,6)
    m.post(x,y,z,.157,.193,orange,13,.289)
    m.post(x,y-.022,z,.025,.146,bright,14,.172,LIGHT)
  }
  r.zone(t.name,0,2.243,6.882,10.713)
}

function bap(r:Room,t:Tenant){
  const {m}=r,cedar=0xc99460
  shopShell(r,3.49,-6.599,0xb8b2a9,TILE,0xf1e7d9,0xeae6de)
  gridLights(r,0,.314,6.618,13.263,4,6,0xfff1dc)
  service(r,-.573,-2.927,5.641,0,0xc79a6c,white)
  service(r,-.386,-5.953,5.934,0,0x889092,silver)
  m.box(-.614,2.834,-3.325,5.857,1.324,.376,0xe9ebdf,PLASTER)
  printed(r,t,-.576,-3.115,0,1.683,2.741)
  for(let i=0;i<3;i++){
    const x=-2.721+i*.811
    m.post(x,.985,-5.947,.335,.328,silver,15,.292,STEEL)
    m.post(x,1.321,-5.947,.069,.308,iron,15)
    m.box(x,1.149,-5.626,.211,.123,.065,black)
  }
  pans(m,.776,1.014,-5.936,2.529,6)
  order(r,1.185,-2.911)
  r.counter(words('city-lester-food.counter.order-bulgogi-bap'),1.232,-2.353,'bowl')
  r.counter(words('city-lester-food.counter.collect-kimbap'),-1.869,-2.392,'meal')
  r.label(t.sign,-.586,.622,-2.508,2.061,.398,0,t.back,t.ink,'shop')
  for(let j=0;j<5;j++){
    const x=-2.631+j*.342
    m.post(x,.984,-2.892,.155,.127,white,14,.18)
    m.post(x,1.143,-2.892,.023,.173,[0xb4522f,green,cream][j%3],14)
  }
  beverage(r,3.021,-2.614,-half,2)
  for(const s of [-1,1]){
    m.box(s*3.507,.592,3.153,.094,1.187,8.452,cedar,BOARD)
    const zz=s<0?[.073,2.686,5.297]:[.064,2.639]
    for(const [j,z] of zz.entries()){
      dining(r,s*2.517,z,0,'seoul',4,j===1&&s<0?6:0)
      r.label(t.sign+' menu '+j,s*3.431,1.942,z,1.561,.929,-s*half,t.back,t.ink,'art')
    }
    pendants(m,s*2.504,3.008,3.489,8.026,4,0xbb5143)
  }
  r.plant(-2.944,7.307,true,1.231)
  r.zone(t.name,0,2.836,7.111,9.971)
}

// The owner photos of Top Chicken show an exposed black ceiling,
// chandelier above the till, backlit timber and green bottle shelves.
function chicken(r:Room,t:Tenant){
  const {m}=r
  shopShell(r,3.725,-6.171,0x90694a,WOOD,0x544e46,0x242423,SLATS)
  gridLights(r,0,-.063,5.975,11.354,3,4,0xffe2b7)
  for(const s of [-1,1]){
    m.tube([s*1.572,3.398,-6.114],[s*1.572,3.398,7.949],.124,.124,0x414141,10,STEEL)
    for(let i=0;i<5;i++)m.box(s*1.75,3.565,-5.547+i*3.087,3.576,.267,.216,iron,STEEL)
  }
  kitchen(r,t,-.069,-6.133,5.462,2.674)
  service(r,.963,-1.327,4.829,0,0x8a613b,0x262829)
  for(let i=0;i<21;i++)m.box(-1.299+.226*i,.505,-.923,.217,.766,.047,i%3?0x9d7350:0xb17c4e,BOARD)
  m.box(.959,.871,-.891,4.728,.028,.063,0xffbf66,LIGHT)
  order(r,-.671,-1.323)
  r.counter(words('city-lester-food.counter.order-boneless-chicken'),-.656,-.734,'meal')
  r.counter(words('city-lester-food.counter.get-honey-butter-fries'),1.813,-.747,'snack')
  beverage(r,-2.863,-3.792,half,2)
  for(let j=0;j<3;j++){
    const y=1.214+j*.657
    m.box(3.184,y,-3.273,.541,.079,3.134,0x53412e,WOOD)
    m.box(3.372,y+.119,-3.273,.035,.054,3.119,0x48e5af,LIGHT)
    for(let i=0;i<11;i++){
      const z=-4.616+i*.279
      m.post(3.14,y+.04,z,.247,.078,i%2?0x214334:0x713b2b,8,.073)
      m.post(3.14,y+.278,z,.105,.051,green,7,.03)
      m.box(3.06,y+.17,z,.017,.084,.089,cream)
    }
  }
  const lamps=(x:number,z:number)=>{
    for(const s of [-1,1])m.tube([x+s*.156,3.457,z],[x+s*.677,2.527,z],.013,.013,iron,6)
    m.box(x,2.538,z,1.428,.047,.126,iron)
    for(let i=-3;i<=3;i++)m.post(x+.198*i,2.556,z,.165,.039,0xffe6b9,8,.084,LIGHT)
  }
  lamps(.688,-.827);lamps(-1.998,3.208);lamps(2.092,5.457)
  m.box(-3.413,1.725,3.301,.098,3.449,8.044,0x736150,BRICK)
  for(const s of [-1,1]){
    for(const [i,z] of (s>0?[1.727,4.94]:[1.332,4.029]).entries())
      dining(r,s*2.169,z,0,'pub',4,s>0&&i===1?5:0)
    r.plant(s*2.902,s>0?-.693:-1.324,true,1.041)
    m.box(s*3.421,2.061,2.849,.081,.543,.373,0x453829)
    m.box(s*3.368,2.061,2.849,.084,.316,.206,0xffdfa7,LIGHT)
  }
  r.zone(t.name,0,3.587,6.94,8.711)
}

// Hand lettering, angular bronze pendant cages and a dark feature wall
// face the window in the Now Tea photographs at 280 Lester #106.
function now(r:Room,t:Tenant){
  const {m}=r,walnut=0x573b2d
  shopShell(r,3.588,-6.446,0xc3b298,TILE,0xd2bea1,0x282728,SLATS)
  gridLights(r,0,.338,6.278,11.661,4,5,0xffe3b9)
  service(r,-.616,-2.766,5.875,0,0x644632,0xeae0d2)
  service(r,-.593,-5.894,5.839,0,0x362f2c,0xdad5ca)
  teaMachines(m,-2.344,-5.839,1.932)
  teaMachines(m,.373,-5.82,3.114)
  printed(r,t,-.429,-5.491,0,1.727,2.479)
  order(r,1.447,-2.73)
  r.counter(words('city-lester-food.counter.order-a-now-tea-trio'),1.535,-2.188,'tea')
  r.counter(words('city-lester-food.counter.pick-up-rose-oolong'),-2.054,-2.196,'tea')
  for(let i=0;i<6;i++)teaCup(m,-2.626+.196*i,.996,-2.661,[0xeba765,0xb08055,0x986354][i%3],true)
  m.box(-3.512,1.783,2.782,.226,3.578,8.948,walnut,BOARD)
  m.box(-3.328,1.773,2.111,.197,3.566,4.152,0x61564a,PLASTER)
  r.label(t.sign,-3.213,2.168,2.109,2.936,1.459,half,0x61564a,white,'shop')
  for(const z of [.034,4.19])m.box(-3.185,1.798,z,.053,3.556,.046,0xffdfa9,LIGHT)
  for(const x of [-2.214,2.281])for(const z of [.587,3.321,6.144]){
    if(x>0&&z>5)continue
    cafeTable(r,x,z,0,'tea',z>5?2:4,x<0&&z===3.321?1:0)
    m.post(x,2.652,z,.973,.012,iron,6)
    m.post(x,2.431,z,.269,.083,0xffebbf,9,.027,LIGHT)
    for(let i=0;i<6;i++){
      const a=pi*i/3,b=pi*(i+1)/3
      const u=x+.236*Math.sin(a),v=z+.236*Math.cos(a)
      m.tube([u,2.509,v],[x,2.776,z],.011,.011,oak,6)
      m.tube([u,2.509,v],[x,2.287,z],.011,.011,oak,6)
      m.tube([u,2.509,v],[x+.236*Math.sin(b),2.509,z+.236*Math.cos(b)],.011,.011,oak,6)
    }
  }
  for(const x of [3.133,-2.967])r.plant(x,-1.508,true,1.722)
  for(const [i,z] of [1.101,3.526].entries()){
    m.box(3.553,2.047,z,.162,1.563,2.152,walnut,WOOD)
    r.label(t.sign+' menu '+i,3.463,2.047,z,1.979,1.367,-half,t.back,t.ink,'art')
  }
  r.zone(t.name,0,2.802,7.221,9.856)
}

function kabob(r:Room,t:Tenant){
  const {m}=r
  shopShell(r,3.398,-6.917,0xb4a999,TILE,0xf2e9dc,0xffeee4)
  gridLights(r,0,-.271,4.554,12.319,3,6,0xffe8bd)
  kitchen(r,t,0,-6.908,4.172,2.416)
  service(r,-.457,-3.239,3.774,0,0x633929,0xc5ad8f)
  order(r,.511,-3.236)
  r.counter(words('city-lester-food.counter.order-a-koobideh-kabob'),.46,-2.693,'meal')
  r.label(t.sign,-.475,.543,-2.822,2.963,.562,0,t.back,t.ink,'shop')
  // Stacked metal skewers alternate koobideh and tomato behind glass.
  for(let i=0;i<6;i++){
    const x=-2.014+.234*i
    m.box(x,1.045,-3.25,.027,.019,.724,silver,STEEL)
    for(let j=0;j<4;j++)m.box(x,1.084,-3.525+j*.15,.126,.106,.14,i%3?0x77432b:0xba412a,0,i%2?.109:-.039)
  }
  r.glass.face(-1.389,1.285,-2.91,1.668,.586,0xb2c1c5)
  beverage(r,2.061,-1.146,-half,2)
  banquette(r,-2.029,2.488,8.131,half,0x493023,0x774037)
  for(let j=0;j<3;j++){
    const z=-.118+j*2.61
    dining(r,-1.383,z,half,'pub',4,j===2?9:0,-1)
    r.label(t.sign+' menu '+j%3,-2.448,1.923,z,1.491,.882,half,t.back,t.ink,'art')
  }
  for(const z of [1.512,4.263])cafeTable(r,1.755,z,0,'cafe')
  r.plant(-1.904,6.971,true,1.191)
  pendants(m,-1.321,2.439,r.h,7.505,4,0xa05a39)
  m.box(2.469,1.927,2.216,.126,1.607,2.83,oak,BOARD)
  r.label('Kabob Place',2.397,1.927,2.217,2.671,1.458,-half,t.back,t.ink,'shop')
  r.zone(t.name,0,2.228,4.847,9.578)
}

function berry(r:Room,t:Tenant){
  const {m}=r,pine=0x126045
  shopShell(r,3.667,-4.779,0xc8b598,TILE,0xf1ebdc,0xece9df)
  gridLights(r,0,.117,6.012,8.538,4,5,0xfff3dc)
  service(r,-.647,-1.413,5.438,0,0x1b604c,0xe6dccc)
  service(r,-.497,-4.176,5.491,0,0x976a45,0xdbd3c6)
  for(let k=0;k<41;k++)m.box(-3.173+k*.128,.516,-1.014,.048,.686,.034,0x228060)
  printed(r,t,-.57,-4.547,0,1.615,2.487)
  order(r,-2.498,-1.404)
  teaMachines(m,.441,-4.123,3.151)
  // Clear ingredient jars in front of the bowl counter and the
  // diagonal timber racks visible through the Lester corner windows.
  for(let j=0;j<7;j++){
    const x=-1.551+j*.315
    m.post(x,.98,-1.453,.309,.129,[0x853744,0xc09a55,0x56413e,0xe6c465][j%4],12)
    m.post(x,1.29,-1.453,.044,.129,oak,12)
  }
  r.counter(words('city-lester-food.counter.order-an-ac-ai-bowl'),-2.506,-.868,'bowl')
  r.counter(words('city-lester-food.counter.try-strawberry-matcha'),1.341,-.878,'tea')
  m.box(3.065,1.138,2.136,.514,2.207,5.168,0xb68c5e,WOOD)
  r.block(3.051,2.134,.523,5.171,0,2.275)
  for(const s of [-1,1]){
    const x=3.052+s*.259
    m.box(x,1.113,2.139,.033,2.174,5.026,0x53422c)
    for(let j=-2;j<=2;j++){
      const z=2.132+j*.991
      for(let k=0;k<3;k++){
        const y=.293+k*.643
        m.box(x,y,z,.117,.049,.961,oak,WOOD)
        for(const i of [-1,1]){
          m.tube([x,y,z-.438*i],[x,y+.626,z+.422*i],.027,.027,cream,6,WOOD)
          m.post(x-s*.033,y+.024,z+.329*i,.143,.101,ivory,10,.077)
        }
      }
    }
  }
  r.label(t.sign,-.626,.493,-.977,2.314,.478,0,pine,white,'shop')
  banquette(r,-3.017,1.871,3.529,half,pine,pine)
  for(const z of [.678,2.644])cafeTable(r,-2.389,z,half,'cafe',2,0,-1)
  cafeTable(r,.792,1.246,0,'tea',4,4)
  cafeTable(r,1.135,3.792,half,'tea',2)
  pendants(m,.814,2.36,r.h,4.55,3,0xc8a15e)
  r.plant(-2.911,4.582,true,1.718)
  r.zone(t.name,0,1.727,6.705,6.137)
}

function manna(r:Room,t:Tenant){
  const {m}=r
  shopShell(r,3.577,-4.487,0xb4aea2,TILE,0xe5ddcf,0xe8dfd5)
  gridLights(r,-.061,.193,5.844,8.411,3,4,0xffebc9)
  kitchen(r,t,-.002,-4.478,5.282,2.497)
  service(r,-.42,-1.527,5.014,0,0x693029,cream)
  order(r,1.103,-1.508)
  r.counter(words('city-lester-food.counter.order-chicken-dum-biryani'),1.19,-.956,'bowl')
  r.counter(words('city-lester-food.counter.try-egg-kothu'),-1.923,-.961,'meal')
  pans(m,-1.334,1.025,-1.512,2.496,5)
  const broken=r.repair==='fire'||r.repair==='secured'
  if(!broken){
    r.glass.face(-1.303,1.322,-1.147,2.637,.614,0xb1c3cb)
    if(r.repair==='alarm')for(let i=0;i<8;i++){
      const a=i*Math.PI/4
      m.tube([-1.28,1.31,-1.13],[-1.28+.48*Math.cos(a),1.31+.29*Math.sin(a),-1.13],.008,.002,0xd3eaeb,4)
    }
    r.barriers.line(r.world(-2.6215,-1.147),r.world(.0155,-1.147),.012,r.y+1.015,r.y+1.629,false)
  }else for(let i=0;i<17;i++){
    m.frame(-2.52+i*.15,1.014,-1.163,i*2.44,()=>m.box(0,0,0,.094,.023,.061,0x9cbfc7,STEEL))
  }
  for(let j=0;j<2;j++){
    const x=-1.737+j*2.441
    if(!j||!r.repair||r.repair==='open'||r.repair==='inspection'||r.fitted)
      dining(r,x,1.412,0,'rani',4,j===0?4:0)
    else if(broken||r.repair==='alarm'){
      m.frame(x,.19,1.412,.18,()=>{
        for(let i=-2;i<=2;i++)m.box(0,i*.029,i*.153,1.285,.06,.137,i%2?0x563722:0x996c4a,WOOD)
        for(const side of [-1,1])m.box(side*.392,-.112,.059,.106,.145,.683,iron,STEEL)
      })
      r.block(x,1.412,1.44,1.564,0,.32,false)
    }else{
      for(const s of [-1,1])for(const t of [-1,1]){
        m.box(x+s*.59,.009,1.412+t*.76,.236,.012,.044,0xe3aa31)
        m.box(x+s*.69,.009,1.412+t*.652,.036,.012,.18,0xe3aa31)
      }
    }
    m.post(x,2.394,1.423,.316,.142,0xbd6031,10,.087)
    m.post(x,2.685,1.423,.902,.012,iron,6)
  }
  // A short pair of tables facing the high illustrated windows.
  dining(r,-1.416,3.979,half,'rani',2)
  r.label(t.sign,-.531,.546,-1.103,1.787,.438,0,t.back,t.ink,'shop')
  for(const s of [-1,1])r.label(t.sign+' menu '+(s<0?1:2),s*3.114,1.986,2.086,2.386,1.362,-s*half,t.back,t.ink,'art')
  r.zone(t.name,0,1.866,6.137,5.838)
}

function redbox(r:Room,t:Tenant){
  const {m}=r,crimson=0xc4211e
  shopShell(r,3.477,-6.716,0x9f9382,TILE,0x433e3b,0x393636,SLATS)
  gridLights(r,0,.004,3.751,12.468,3,5,0xffddaa)
  kitchen(r,t,-.113,-6.695,3.916,2.519)
  service(r,-.415,-3.058,3.546,0,iron,0xede0cc)
  order(r,.69,-3.041)
  r.counter(words('city-lester-food.counter.order-chilli-chicken'),.681,-2.482,'meal')
  r.counter(words('city-lester-food.counter.try-hakka-noodles'),-1.47,-2.468,'bowl')
  m.box(-.212,2.853,-3.517,4.094,1.22,.384,crimson,SLATS)
  printed(r,t,-.296,-3.287,0,1.222,2.703)
  r.label(t.sign,-.555,.536,-2.633,2.094,.428,0,t.back,t.ink,'shop')
  m.box(-2.166,1.69,2.74,.088,3.378,8.783,crimson,SLATS)
  banquette(r,-1.736,2.496,8.451,half,0x8a1e23,iron)
  for(const [j,z] of [-.308,2.425,5.171].entries()){
    cafeTable(r,-1.122,z,half,'shawarma',j===1?4:2,j===2?2:0,-1)
    m.box(-2.061,1.948,z,.109,1.101,1.556,iron)
    r.label(t.sign+' menu '+j%3,-1.994,1.938,z,1.479,.924,half,t.back,t.ink,'art')
  }
  pendants(m,-1.068,2.276,r.h,7.493,4,iron)
  beverage(r,1.774,-1.646,-half,2)
  service(r,1.731,2.261,4.345,-half,0x472e26,oak)
  for(let i=0;i<3;i++)water(m,1.548,.992,1.165+i*1.126)
  vent(m,1.055,5.264,r.h)
  m.box(2.171,2.055,2.272,.095,.962,3.321,crimson,SLATS)
  r.label(t.sign,2.112,2.055,2.27,3.191,.812,-half,t.back,t.ink,'shop')
  r.zone(t.name,0,2.212,4.465,9.78)
}

export function lesterFood(r:Room,t:Tenant,n:number){
  if(n===102)return jollof(r,t)
  if(n===104)return bap(r,t)
  if(n===105)return chicken(r,t)
  if(n===106)return now(r,t)
  if(n===108)return kabob(r,t)
  if(n===111)return berry(r,t)
  if(n===112)return manna(r,t)
  if(n===116)return redbox(r,t)
}
