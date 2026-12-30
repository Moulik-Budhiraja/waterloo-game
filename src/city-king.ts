import {tableGroup} from './things/restaurant-seating/groups.ts'
import {label as words} from './things/localized-text-system/city.ts'
import {BOARD,GLASS,LIGHT,PANEL,SLATS,STEEL,TILE,WOOD,type Batch} from './mesh.ts'
import {half,pi,silver} from './furniture.ts'
import {gridLights,white,black} from './shoproom.ts'
import {service,banquette} from './foodrow.ts'
import {printed,order} from './city-counter.ts'
import {beverage} from './takeout.ts'
import {courtRoom} from './city-university-shell.ts'
import {cafeTable} from './city-bistro.ts'
import type {Room} from './room.ts'
import type {Tenant} from './shops-plan.ts'

const orange=0xec7130,cream=0xfff0d9,brown=0x5c2b19,honey=0xe6a648,red=0xb3341d,wood=0xc89767,slate=0x4d4a46
function meal(m:Batch,x:number,z:number){
  m.box(x,.784,z,.558,.033,.318,red)
  m.post(x-.083,.806,z,.051,.1,honey,11)
  m.post(x-.083,.857,z,.024,.108,brown,10)
  m.post(x-.083,.881,z,.011,.122,0x6ea435,6)
  m.post(x-.083,.894,z,.015,.108,red,10)
  m.post(x-.083,.912,z,.062,.11,honey,12,.077)
  m.post(x+.173,.806,z+.059,.201,.054,cream,10,.067)
  m.post(x+.173,1.007,z+.059,.018,.076,white,10)
  m.post(x+.173,1.025,z+.059,.119,.006,red,5)
}
function counterKiosk(r:Room,x:number,z:number,j:number){
  const {m}=r
  m.box(x,.071,z,.546,.122,.651,slate,STEEL)
  m.box(x,.945,z,.373,1.889,.217,red)
  m.box(x,1.471,z+.133,.594,1.025,.148,black,PANEL)
  m.box(x,1.536,z+.216,.531,.839,.044,cream,LIGHT)
  m.box(x,1.881,z+.249,.519,.094,.036,red)
  for(let i=0;i<6;i++){
    const h=1.218+.223*Math.floor(i/2),u=x+(i%2-.5)*.225
    m.box(u,h,z+.254,.163,.133,.038,white)
    m.box(u,h-.043,z+.278,.137,.021,.037,honey)
    m.box(u,h-.022,z+.278,.134,.022,.037,brown)
    m.box(u,h+.01,z+.283,.128,.043,.036,i%2?honey:orange)
  }
  m.box(x,.922,z+.12,.397,.153,.16,black)
  m.box(x,.922,z+.211,.218,.024,.047,slate)
  r.block(x,z,.62,.694,0,2.017)
  r.counter(j?words('city-king.counter.get-an-original-chicken-sandwich'):words('city-king.counter.order-a-whopper'),x,z+.436,'burger')
}

export function kingRoom(r:Room,t:Tenant){
  const {m}=r
  // The renovated location has a dark open ceiling, cylindrical ducts,
  // a frame of off-white column wraps and the colour-block dining wall.
  courtRoom(r,t,3.269,0xeae7dd,0xccc7be,TILE,0x3a3632)
  gridLights(r,-.071,-6.901,15.474,3.711,6,2,0xfff3d7,1)
  for(let j=-2;j<=2;j++){
    const x=j*3.636
    m.box(x,3.146,1.683,.147,.229,14.072,black)
    for(let k=0;k<4;k++){
      const z=-3.312+3.32*k
      m.box(x,3.057,z,.471,.274,.141,black)
      m.box(x,2.911,z,.387,.057,.11,0xfff4db,LIGHT)
    }
  }
  for(const x of [-4.351,4.344]){
    m.tube([x,2.976,-7.693],[x,2.976,8.782],.201,.201,slate,12)
    for(let j=0;j<9;j++){
      const z=-7.073+1.812*j
      m.tube([x,2.976,z-.026],[x,2.976,z+.026],.212,.212,metalBand,11,STEEL)
    }
  }
  for(const z of [-1.276,3.811]){
    m.box(-1.232,1.556,z,.548,3.111,.578,0xe8ddcd)
    m.box(-1.232,.641,z,.591,1.283,.621,wood,SLATS)
    r.block(-1.232,z,.611,.631,0,3.092)
  }
  service(r,-.784,-4.689,13.437,0,brown,0xb8ab9b)
  service(r,-.671,-8.391,14.773,0,slate,silver)
  for(const x of [-5.232,.591,4.825])order(r,x,-4.56)
  printed(r,t,-1.571,-6.389,0,2.091,2.18)
  printed(r,t,4.045,-6.372,0,1.537,2.228)
  m.box(-.782,.513,-4.297,13.353,.72,.072,wood,SLATS)
  m.box(-.782,2.953,-4.933,13.684,.487,1.541,wood,BOARD)
  r.label('PICK UP',-5.469,2.935,-4.138,1.875,.369,0,brown,cream)
  r.label('ORDER HERE',3.893,2.935,-4.138,2.825,.369,0,brown,cream)
  for(let i=0;i<5;i++){
    const x=-6.21+1.637*i
    m.box(x,1.417,-8.436,1.346,.884,.767,silver,STEEL)
    m.box(x,1.531,-8.039,1.094,.434,.033,slate)
    m.box(x,1.541,-8.015,1.009,.308,.031,0xffd873,LIGHT)
    for(const k of [-1,1])m.box(x+.423*k,1.108,-7.903,.082,.114,.458,0x877263,STEEL)
  }
  beverage(r,7.344,-8.107,0,2)
  r.counter(words('city-king.counter.pick-up-a-cheeseburger'),4.978,-4.014,'burger')
  r.counter(words('city-king.counter.get-chicken-nuggets'),.499,-4.017,'snack')
  r.counter(words('city-king.counter.get-a-soft-drink'),-5.312,-4.061,'drink')
  for(const [j,x] of [-6.711,-4.273].entries())counterKiosk(r,x,-1.029,j)
  banquette(r,8.193,2.306,11.744,-half,brown,0xb65030)
  m.box(8.784,1.984,2.279,.111,1.276,11.614,slate)
  for(let i=0;i<5;i++){
    const z=-2.254+2.274*i
    m.box(8.693,1.973,z,.132,1.183,2.197,[orange,brown,cream,red,honey][i])
    if(i%2===0)r.label(['BURGERS','WHOPPER','FLAME GRILLED'][i/2],8.62,2.025,z,1.954,.488,-half,cream,brown)
    cafeTable(r,7.595,z,-half,'king',4,i===3?3:0,-1)
    r.lamp(7.389,z,0xffefca,.175,2.327)
  }
  for(const [x,z,who] of [[2.157,-1.594,0],[4.84,-1.46,2],[2.027,1.37,0],
    [4.808,1.441,0],[2.059,4.053,0],[4.893,4.131,6],[2.078,7.122,0],[4.813,7.084,0],
    [-4.398,2.105,3],[-4.352,5.126,0]]){
    cafeTable(r,x,z,0,'king',4,who)
    if(who)meal(m,x-.312,z-.091)
    r.lamp(x,z,0xffe4ae,.163,2.284)
  }
  const finishRail=tableGroup(r,'rail',-3.166,8.769,pi,3.841,.531,1.0395)
  m.box(-3.166,.999,8.769,3.841,.081,.531,wood,BOARD)
  r.block(-3.166,8.281,3.947,1.328,0,1.152,false)
  for(let i=0;i<4;i++){
    const x=-4.647+.963*i
    m.post(x,0,8.038,.672,.047,black,8)
    m.post(x,.673,8.038,.071,.213,wood,13)
    r.seat(x,8.038,0,.227)
    r.lamp(x,8.471,0xffecbd,.141,2.23)
  }
  finishRail()
}

const metalBand=0x605d57
