import {tableGroup} from './things/restaurant-seating/groups.ts'
import {label as words} from './things/localized-text-system/city.ts'
import {Batch,BOARD,GLASS,LIGHT,PANEL,STEEL,TILE,UPHOLSTERY,type V} from './mesh.ts'
import {half,pi,ivory,silver} from './furniture.ts'
import {service} from './foodrow.ts'
import {gridLights,white,black} from './shoproom.ts'
import {assembly,printed} from './city-counter.ts'
import {courtRoom} from './city-university-shell.ts'
import type {Tenant} from './shops-plan.ts'
import type {Room} from './room.ts'

const red=0xbe2733,chrome=0xc3c7c9,mint=0xbcd6ca,navy=0x252a33,gold=0xcd9a47

// A rounded shell, illuminated ribs, slatted grille and visibly rotating
// 45. The selection plays a short original tune, without an audio file.
function jukebox(r:Room,x:number,z:number){
  const {m}=r
  m.frame(x,0,z,half,()=>{
    m.box(0,.618,0,.879,1.231,.519,0x692e24,BOARD)
    const arc=(a:number,d:number,v:number):V=>[Math.cos(a)*d,1.222+Math.sin(a)*d,v]
    for(let j=0;j<14;j++){
      const a=j*pi/14,b=(j+1)*pi/14
      m.tri([0,1.222,.235],arc(a,.438,.235),arc(b,.438,.235),0x493324)
      m.quad(arc(a,.438,.251),arc(a,.438,-.244),arc(b,.438,-.244),arc(b,.438,.251),0x6b4226,BOARD)
      for(const d of [.324,.379,.434])m.tube(arc(a,d,.287),arc(b,d,.287),.028,.028,d===.379?0xffbc54:gold,7,d===.379?LIGHT:STEEL)
    }
    m.face(0,.461,.279,.596,.64,0x383734,GLASS)
    for(let i=-3;i<=3;i++)for(const s of [-1,1])m.tube([-.292,i*.062+.46+s*.106,.29],[.292,i*.062+.46-s*.106,.29],.009,.009,gold,5)
    m.box(0,.038,0,.971,.075,.648,black,STEEL)
    m.box(0,.911,.286,.643,.186,.193,gold,STEEL)
    for(let i=-4;i<=4;i++)m.box(i*.063,.934,.381,.052,.09,.041,i%2?white:red)
    for(const s of [-1,1]){
      for(const d of [.324,.379,.434])m.post(d*s,.143,.283,1.082,.028,d===.379?0xffbc54:gold,7,.028,d===.379?LIGHT:STEEL)
      m.box(.382*s,.478,.267,.131,.064,.111,chrome,STEEL)
      m.box(.382*s,1.073,.267,.131,.064,.111,chrome,STEEL)
    }
    m.box(0,1.144,.256,.57,.112,.247,navy)
  })
  const vinyl=new Batch()
  vinyl.post(0,0,0,.028,.176,black,22)
  vinyl.post(0,.029,0,.011,.068,red,16)
  vinyl.box(.083,.048,0,.135,.018,.019,white)
  const disc=assembly(r,vinyl,x+.318,1.201,z,'Jukebox record')
  r.block(x+.075,z,.758,.959,0,1.632)
  let time=0
  const [u,v]=r.world(x+.489,z)
  const available=()=>time<=0
  const point=r.activity.interact(u,r.y,v,words('city-diner.action.play-the-jukebox'),note=>{
    if(!available())return
    const tune=[330,392,440,494,440,392,330,294,247,294,330,392,330,294,247,196,220,247,294,330,392,294,330,247]
    for(const [i,f] of tune.entries()){
      const t=.138+i*.194+(i%2?.028:0)
      note(f,.052,i%4===3?.306:.164,t)
      if(i%2===0)note([98,123,147,165,110,147][Math.floor(i/4)],.043,.329,t)
    }
    time=5.146
  },1.655)
  point.available=available
  r.activity.animate(dt=>{
    if(available())return
    time-=dt
    disc.rotation.y+=dt*4.713
  })
}
function booth(r:Room,x:number,z:number,occupied=0){
  const finishGroup=tableGroup(r,'booth',x,z,0,1.218,.743,.7685)
  const {m}=r
  r.block(x,z,1.256,1.826,0,1.105,false)
  m.frame(x,0,z,0,()=>{
    m.box(0,.712,0,1.218,.083,.743,silver,STEEL)
    m.box(0,.753,0,1.193,.031,.718,mint)
    m.post(0,.073,0,.631,.067,chrome,10)
    m.post(0,.01,0,.082,.281,black,10)
    for(const s of [-1,1]){
      m.box(0,.222,s*.701,1.212,.382,.59,navy)
      m.box(0,.424,s*.702,1.229,.106,.628,red,UPHOLSTERY)
      m.box(0,.752,s*.915,1.231,.774,.154,red,UPHOLSTERY)
      m.box(0,1.139,s*.915,1.251,.045,.155,white)
      for(const u of [-1,1])m.box(.316*u,.76,.829*s,.119,.744,.052,white,UPHOLSTERY)
      if(occupied&(s>0?2:1))r.patron('dining',x,z+.637*s,s<0?0:pi)
      else r.seat(x,z+.637*s,s<0?0:pi)
      m.post(-.522,.771,s*.137,.201,.047,s>0?red:0xfad452,7,.039)
      m.post(-.522,.971,s*.137,.069,.029,s>0?red:0xfad452,6,.008)
    }
    m.box(-.491,.836,0,.191,.121,.113,chrome,STEEL)
    m.box(-.491,.915,0,.143,.062,.064,ivory)
  })
  finishGroup()
}

function stool(r:Room,x:number,z:number,guest=false){
  const finishGroup=tableGroup(r,'stool',x,z,half)
  const {m}=r
  m.post(x,.003,z,.06,.275,chrome,13,.218,STEEL)
  m.post(x,.062,z,.616,.047,silver,9)
  m.post(x,.631,z,.052,.231,silver,11)
  m.post(x,.673,z,.098,.225,navy,14,.204,UPHOLSTERY)
  for(const s of [-1,1])m.post(x-.148,.546,z+s*.136,.479,.018,silver,6)
  m.box(x-.189,.955,z,.096,.332,.364,navy,UPHOLSTERY)
  r.block(x,z,.469,.451,0,1.104,false)
  if(guest)r.patron('seated',x,z,half,.268)
  else r.seat(x,z,half,.246)
  finishGroup()
}
export function dinerRoom(r:Room,t:Tenant){
  const {m}=r
  courtRoom(r,t,3.071,0x847976,0xf4eddf,TILE)
  const w=.432
  for(let j=0;j<46;j++)for(let i=j%2;i<16;i+=2)m.horizontal(w*(i-7.5),.004,w*(j-22.5),w,w,black)
  gridLights(r,.123,-.066,6.277,19.474,3,7,0xffefda)
  jukebox(r,-2.939,8.877)
  for(let i=0;i<5;i++){
    const z=-3.317+2.509*i
    booth(r,-2.228,z,[0,1,0,3,0][i])
    r.lamp(-2.316,z,0xffeca7,.218,2.223)
  }
  service(r,2.183,.691,9.262,-half,navy,mint)
  for(let j=0;j<7;j++)stool(r,1.286,-3.126+1.101*j,j===4)
  r.patron('counter',2.879,1.192,-half)
  for(const z of [4.251,.761,-2.863]){
    m.box(2.193,1.073,z,.144,.183,.239,silver,STEEL)
    m.box(2.18,1.156,z,.129,.093,.179,white)
    for(const s of [-1,1])m.post(2.184,.987,z+s*.197,.258,.048,s>0?red:0xffce41,7,.036)
  }
  for(let j=0;j<4;j++){
    m.box(3.269,1.589,-2.771+2.41*j,.111,1.022,1.811,navy)
    r.label(['SPECIALS','BREAKFAST','COFFEE','MILKSHAKES'][j],3.191,1.613,-2.771+2.41*j,1.655,.294,-half,navy,cream)
  }
  service(r,.334,-6.122,5.888,0,red,mint)
  service(r,.318,-8.091,5.887,0,chrome,silver)
  printed(r,t,0,-7.673,0,1.579,2.073)
  r.prop('register',-.711,-6.102,0,.985,.861)
  r.patron('counter',-.704,-7.039,.036)
  r.counter(words('city-diner.counter.order-a-pancake-stack'),-.711,-5.571,'meal')
  for(const x of [-1.887,1.186]){
    m.box(x,1.213,-8.037,.618,.471,.552,chrome,STEEL)
    m.box(x,1.375,-7.741,.621,.139,.218,navy)
    for(let j=0;j<4;j++)m.post(x-.188+j*.129,1.453,-7.98,.163,.051,white,8)
  }
  r.counter(words('city-diner.counter.get-a-milkshake'),1.724,-5.617,'drink')
  r.label('Mel’s Diner',1.031,.519,-5.712,2.718,.532,0,ivory,red,'shop')
  // Framed record sleeves and a drooping row of individual lights.
  for(let j=0;j<12;j++){
    const z=-4.372+j*1.219,h=2.693-.154*Math.sin(pi*(j%4)/4)
    m.box(-3.323,2.732,z,.071,.439,.632,black,BOARD)
    m.face(-3.277,2.732,z,.561,.363,[0xd4a23e,0x553438,0xffdbb3,red][j%4],GLASS,half)
    m.box(-3.261,2.771,z,.038,.111,.154,ivory)
    if(j<11)m.tube([.401,h,z],[.401,2.693-.154*Math.sin(pi*((j+1)%4)/4),z+1.219],.009,.009,black,4)
    m.post(.401,h-.107,z,.097,.044,0xffda9e,7,.025,LIGHT)
  }
  for(const z of [6.414,8.917])booth(r,2.184,z)
}
const cream=0xffe9c9
