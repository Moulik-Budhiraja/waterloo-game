import {tableGroup} from './things/restaurant-seating/groups.ts'
import {label as words} from './things/localized-text-system/city.ts'
import {cafeTable} from './city-bistro.ts'
import {Batch,BOARD,BRICK,GLASS,LIGHT,PANEL,SLATS,STEEL,STONE,TILE,UPHOLSTERY,WOOD} from './mesh.ts'
import {cup,half,pi,ivory,silver} from './furniture.ts'
import {gridLights,shopShell,white,black,tapware} from './shoproom.ts'
import {dining,service} from './foodrow.ts'
import {assembly,order,printed} from './city-counter.ts'
import {local} from './geo.ts'
import {KEN,MYUNG,PARCEL} from './city-square-plan.ts'
import {eloraInterior} from './city-square-tea.ts'
import type {Room} from './room.ts'
import type {Tenant} from './shops-plan.ts'

const maple=0xb1784b,red=0x962526,wine=0x632326,slate=0x403a3a

function padded(r:Room,x:number,z:number,a:number,color:number,occupied=false,high=false){
  const {m}=r,h=high?.677:.468
  m.frame(x,0,z,a,()=>{
    for(const s of [-1,1])for(const t of [-1,1])m.box(s*.189,h*.5,t*.19,.041,h,.041,black,STEEL)
    m.box(0,h,.004,.463,.087,.438,color,UPHOLSTERY)
    m.box(0,h+.218,-.201,.463,.458,.091,slate)
    m.box(0,h+.234,-.147,.409,.388,.053,color,UPHOLSTERY)
    if(high)m.box(0,.272,.201,.434,.027,.032,silver,STEEL)
  })
  r.block(x,z,.486,.481,a,h+.385,false)
  if(occupied)r.patron('dining',x,z,a,h-.468)
  else r.seat(x,z,a,h-.468)
}

// The sushi bar has a curved end beneath a wood soffit. Glass cases
// follow the same arc as the serving edge and the upholstered stools.
function ken(r:Room,t:Tenant){
  const {m}=r
  shopShell(r,3.442,-6.916,0x535150,TILE,0xe7dcc9,0xede1ca)
  gridLights(r,0,1.28,15.484,12.863,6,5,0xffedc8)
  m.face(0,1.751,-6.788,15.601,3.509,0xb5a38c,BRICK)
  service(r,-.18,-6.254,12.978,0,0x614632,silver)
  for(let i=0;i<6;i++){
    const x=-5.437+i*1.697
    m.box(x,1.692,-6.536,1.62,1.293,.416,i===3?wine:0x41322c,BOARD)
    for(let j=0;j<4;j++){
      const y=1.118+j*.296
      m.box(x,y,-6.254,1.642,.042,.599,maple,BOARD)
      for(let k=0;k<5;k++)m.post(x-.615+k*.309,y+.022,-6.189,.126,.123,i%2?ivory:slate,8,.144)
    }
  }
  printed(r,t,5.294,-6.669,0,1.225,2.477)
  function bar(x:number,z:number,a:number,w:number,seat:boolean,staff=false){
    const finishSushi=tableGroup(r,'sushi',x,z,a,w,1.21,1.06)
    m.frame(x,0,z,a,()=>{
      m.box(0,.499,0,w+.052,.988,.831,0x733d24,BOARD)
      m.box(0,1.014,.138,w+.061,.092,1.21,maple,WOOD)
      m.box(0,1.185,-.142,w+.034,.302,.478,0x91442a,WOOD)
      m.box(0,1.393,-.113,w+.036,.174,.409,0xd7dfdf,GLASS)
      m.box(0,1.498,-.113,w+.057,.034,.472,0x767776,STEEL)
      m.box(0,3.132,.071,w+.112,.667,2.042,0x8f4a2a,WOOD)
      m.post(0,2.78,.577,.027,.078,0xffeac2,8,.078,LIGHT)
      for(const s of [-1,1]){
        m.post(s*w*.237,1.065,.331,.009,.109,ivory,12)
        m.box(s*w*.237,1.092,.331,.126,.044,.069,white)
        m.box(s*w*.237,1.121,.331,.146,.024,.079,s===1?0xe78a67:0xb34b42)
      }
    })
    r.block(x,z,w+.039,1.14,a,1.167,false)
    if(seat)padded(r,...local(x,z,a,0,1.14),a+pi,0x29252c,staff,true)
    finishSushi()
    if(staff)r.patron('counter',...local(x,z,a,0,-.889),a)
  }
  for(let i=0;i<9;i++)bar(-6.137+i*.866,-3.432,0,.866,i!==7,i===2||i===5)
  for(let i=0;i<5;i++){
    const a=(i+.5)*half/5
    bar(.98+1.92*Math.sin(a),-5.352+1.92*Math.cos(a),a,.791,i===0||i===2)
  }
  r.counter(words('city-square-rooms.counter.order-salmon-nigiri'),-.086,-2.648,'meal')
  service(r,5.651,-3.788,3.814,0,0x513527,maple)
  order(r,5.119,-3.811)
  r.counter(words('city-square-rooms.counter.pick-up-a-sushi-roll'),5.056,-3.206,'snack')
  // Red waiting and counter chairs by the front windows.
  const finishWindow=tableGroup(r,'window',-3.544,7.568,pi,7.788,.624,.7975)
  m.box(-3.544,.762,7.568,7.788,.071,.624,maple,BOARD)
  r.block(-3.544,7.562,7.788,.638,0,.808,false)
  for(let j=0;j<8;j++)padded(r,-6.711+j*.906,6.891,0,red,j===2)
  finishWindow()
  for(const z of [.203,2.848,5.029]){
    for(const x of [-5.948,-3.353,-.775]){
      cafeTable(r,x,z,0,'sushi',4,x===-3.353&&z===2.848?7:0)
    }
    cafeTable(r,5.994,z,0,'sushi',4,z===.203?5:0)
  }
  for(const z of [-1.532,1.044,3.654,6.236]){
    m.box(7.665,1.183,z,.249,2.441,2.437,0x593a28,BOARD)
    m.box(7.511,1.685,z,.163,1.23,2.264,0xb5a48d,BRICK)
    m.post(7.121,2.432,z,.937,.029,0x473b2c,8)
    m.post(7.121,2.056,z,.407,.219,0xffcc8e,14,.221,LIGHT)
  }
  r.zone('Ken Sushi House',0,2.72,15.726,10.864)
}

function korean(r:Room,t:Tenant){
  const {m}=r
  shopShell(r,3.316,-5.114,0xb6a998,TILE,0xe9deca,0x565150,SLATS)
  gridLights(r,0,1.176,9.785,12.183,4,6,0xffddaf)
  service(r,-.683,-2.357,6.349,0,0x552f21,0x44342a)
  service(r,-.288,-4.417,7.525,0,0x83807a,silver)
  printed(r,t,-.871,-4.869,0,1.992,2.426)
  order(r,1.757,-2.397)
  tapware(m,1.728,.994,-4.407,6)
  for(let j=0;j<4;j++)for(let i=0;i<6;i++){
    const colour=j===1?red:slate
    m.post(-3.311+j*.493,1.006+i*.052,-4.353,.091,.141,colour,12,.191)
  }
  r.label(t.sign,-.336,.493,-1.943,2.958,.681,0,t.back,t.ink,'shop')
  r.counter(words('city-square-rooms.counter.order-a-bowl-of-bibimbap'),1.667,-1.786,'bowl')
  r.counter(words('city-square-rooms.counter.pick-up-dumplings'),-2.118,-1.774,'snack')
  for(const s of [-1,1]){
    for(const [i,z] of [.635,3.267,5.887].entries()){
      m.frame(4.903*s,0,z,-s*half,()=>{
        m.box(0,1.61,0,2.541,2.964,.133,0x643c2c,WOOD)
        m.box(0,1.906,.092,2.234,1.794,.082,0xd9b173,BOARD)
        for(let j=0;j<7;j++)m.box((j-3)*.323,1.908,.148,.039,1.747,.045,0x6b4931,WOOD)
        for(let j=0;j<6;j++)m.box(0,1.907+(j-2.5)*.292,.142,2.159,.038,.049,0x69442d)
      })
      const x=s*3.312
      dining(r,x,z,0,'seoul',4,i===(s>0?0:2)?5:0)
      m.post(x,.767,z,.043,.213,slate,12)
      m.post(x,.811,z,.106,.173,black,12,.189)
      m.post(x,.917,z,.011,.172,i===2?0x984423:0xae6033,12)
      m.post(x,2.593,z,.665,.032,slate,8)
      m.post(x,2.199,z,.414,.252,0xfcb478,16,.192,LIGHT)
    }
  }
  for(const z of [.608,3.249])dining(r,0,z,0,'seoul',4)
  r.zone(t.name,0,2.226,10.031,10.523)
}

function cardboard(m:Batch,x:number,y:number,z:number,w:number,h:number,d:number,color:number){
  m.box(x,y+h/2,z,w,h,d,color,BOARD)
  m.box(x,y+h+.003,z,.047,.007,d+.009,ivory)
  m.box(x,y+h*.864,z+d*.5,.045,h*.272,.014,ivory)
  m.box(x-w*.214,y+h*.575,z+d*.5+.008,w*.276,h*.386,.014,white)
  for(let i=0;i<6;i++)m.box(x-w*(.274-i*.024),y+h*.603,z+d*.5+.017,.005,h*.137,.005,black)
}
function parcelStore(r:Room,t:Tenant){
  const {m}=r,blue=0x1a6285,gold=0xe6ad35
  shopShell(r,3.246,-4.893,0x958877,TILE,0xf4e8d6,white)
  gridLights(r,0,.269,6.074,10.329,3,5,0xfff6e8,1)
  m.box(.021,1.428,-4.621,5.917,2.832,.359,0x493f35,SLATS)
  for(let j=0;j<5;j++){
    const y=.073+.501*j
    m.box(0,y,-4.324,5.896,.043,.572,white)
    for(let k=0;k<8;k++){
      const x=-2.546+k*.712
      if((k+j)%5!==1)cardboard(m,x,y+.023,-4.307,.532,.263+.07*((j+k)%3),.441,(j+k)%4?0xbb9060:white)
    }
  }
  service(r,-.341,-1.961,5.024,0,0x614b39,0x383137)
  r.label(t.sign,-.244,.483,-1.551,2.313,.613,0,t.back,t.ink,'shop')
  order(r,-.399,-1.999)
  // Numbered steel post boxes occupy the inside wall.
  m.box(-2.856,1.211,1.564,.32,2.333,4.678,slate,STEEL)
  r.block(-2.837,1.561,.421,4.699,0,2.406)
  for(let i=0;i<14;i++)for(let j=0;j<9;j++){
    const z=-.556+.319*i,y=.221+.219*j
    m.box(-2.659,y,z,.071,.204,.31,0xb1b7b8,STEEL)
    m.box(-2.621,y-.049,z,.018,.036,.054,slate)
    m.box(-2.618,y+.037,z,.018,.056,.092,ivory)
  }
  r.label('MAILBOXES',-2.573,2.261,1.556,2.847,.294,half,blue,white)
  m.box(2.706,1.156,1.179,.627,2.324,4.319,0xc1a576,BOARD)
  for(let j=0;j<4;j++){
    m.box(2.546,.206+j*.515,1.154,.509,.029,4.335,white)
    for(let i=0;i<8;i++)m.frame(2.529,.223+j*.515,-.678+i*.514,-half,()=>{
      cardboard(m,0,0,0,.461,.209+(i%3)*.074,.327,[0xcd995f,white,0xac854d][(i+j)%3])
    })
  }
  r.block(2.623,1.176,.811,4.404,0,2.401)
  r.label('PACKING SUPPLIES',2.335,2.142,1.178,3.021,.317,-half,blue,white)
  m.box(1.249,1.014,-1.936,.794,.072,.537,white)
  m.box(1.249,1.067,-1.936,.702,.046,.503,silver,STEEL)
  cardboard(m,1.25,1.093,-1.912,.473,.357,.379,0xcda36b)
  m.box(1.251,1.016,-1.653,.279,.078,.072,black)
  m.face(1.251,1.017,-1.613,.192,.046,0x7bc48d,LIGHT)
  m.box(.433,1.162,-1.963,.321,.357,.411,black)
  m.box(.435,1.198,-1.746,.236,.043,.044,gold)
  const paper=new Batch()
  paper.box(0,0,.131,.198,.006,.263,ivory)
  for(let j=0;j<12;j++)paper.box(-.078+j*.014,.004,.196,.006,.003,.078,slate)
  const slip=assembly(r,paper,.435,1.199,-1.722,'Shipping label')
  slip.scale.z=.023
  let age=1
  const [x,z]=r.world(1.232,-1.492)
  r.activity.interact(x,r.y,z,words('city-square-rooms.action.weigh-a-parcel'),note=>{
    if(age<1)return
    age=0
    note(765,.047,.085,0);note(925,.039,.069,.17);note(318,.017,.336,.245)
  },1.965)
  r.activity.animate(dt=>{
    if(age>=1)return
    age=Math.min(1,age+dt*.72)
    slip.scale.z=.023+.978*Math.min(1,age*3,(1-age)*4)
  })
  r.zone(t.name,0,.932,6.282,8.076)
}

export function squareInterior(r:Room,t:Tenant){
  if(t.id===KEN)return ken(r,t)
  if(t.id===MYUNG)return korean(r,t)
  if(t.id===PARCEL)return parcelStore(r,t)
  return eloraInterior(r,t)
}
