import {mount} from './things/checkout-counters-and-tills/view.ts'
import {snackFacing} from './things/food-and-drink-items/placements.ts'
import {label as words} from './things/localized-text-system/city.ts'
// A walk from the pair of automatic doors past lane 9 faces the hot kitchen.
// The meat cases, loose produce, bakery and blue seafood tanks follow around
// the perimeter. The loading spur at the rear is outside the sales floor.
import {Batch,BOARD,GLASS,LIGHT,MARKET,PAINT,PLASTER,SLATS,STEEL,STONE,TILE,WOOD} from './mesh.ts'
import {local,random} from './geo.ts'
import {half,pi,ivory,silver,ink} from './furniture.ts'
import {board,shopShell,black,white,grey} from './shoproom.ts'
import {pans,illustration,LINO} from './takeout.ts'
import type {Room} from './room.ts'

const green=0x046242,melon=0x5c942b,red=0xb92b21,cream=0xf0e9d6,clay=0xbc905c
// Dry stock and freezer doors share an adjustable module. Draw individual
// faces for end caps and promotions, continuous cases down long aisles.
export function stock(r:Room,x:number,z:number,a:number,w:number,h:number,kind:'snacks'|'grocery'|'cold'|'books'|'toiletries',two=false,packaged=kind==='snacks'&&!two){
  const {m}=r,cold=kind==='cold',base=cold?black:white,depth=two?.982:cold?.881:.569
  r.block(x,z,w,depth+.045,a,h)
  const n=Math.ceil(w/1.194),sw=(w-.06)/n,rows=Math.round((h-.12-(cold?.213:0))/.284)
  m.frame(x,0,z,a,()=>{
    m.box(0,.095,0,w,.186,depth,0x454440)
    m.box(0,h*.495,0,w-.088,h*.954,depth-.109,ivory,MARKET)
    m.box(0,h-.032,0,w,.064,depth,base)
    for(const s of [-1,1]){
      m.box(s*(w/2-.024),h/2,0,.045,h,depth,base)
      if(two)m.frame(s*w/2,0,0,s*half,()=>{
        m.face(0,.58*h,.014,depth-.092,h*.726,white,MARKET)
        m.box(0,h*.753,.022,.891,.415,.039,green)
        r.label('WEEKLY SPECIAL',0,h*.753,.044,.869,.228,0,red,0xffdb28)
      })
    }
    for(const f of two?[0,pi]:[0])m.frame(0,0,0,f,()=>{
      const v=depth/2
      const step=(h-.17-(cold?.216:0))/rows
      for(let i=0;i<rows;i++){
        const y=.173+step*i
        m.box(0,y,v-.043,w,.033,.118,cold?grey:white)
        for(let j=0;j<n;j++){
          const u=(j+.5-n/2)*sw
          if((i+j)%3!==2){
            const start=m.indices.length
            illustration(r,kind+' '+(kind==='books'?0:(i*2+j)%3),u,y+step*.525,v-.046,sw-.014,step-.042)
            if(packaged&&kind==='snacks')snackFacing(r,start,u,y+.0165,v-.019,sw,step-.033,(i*2+j)%3)
          }
          m.face(u+.251,y,v+.018,.086,.032,cream)
        }
      }
      if(!cold)return
      m.box(0,h-.12,0,w,.241,depth,white,STEEL)
      m.box(0,h-.238,v-.072,w-.125,.025,.091,white,LIGHT)
      for(let i=0;i<n;i++){
        const u=sw*(i-n/2)
        m.box(u,.5*h,v,.053,h,.077,black)
        m.box(u+.061,1.055,v+.078,.029,.574,.052,silver,STEEL)
        r.glass.face(...m.world(u+sw*.5,(h-.169)*.5,v+.045),sw-.062,h-.267,0xabbeb9,0,a+f)
      }
    })
  })
}
function slattedColumn(r:Room,x:number,z:number){
  const {m,h}=r
  r.block(x,z,.469,.469,0,h)
  m.box(x,h/2,z,.464,h,.464,0xc09969,SLATS)
  for(const s of [-1,1])m.box(x+s*.231,h/2,z+s*.23,.028,h,.028,silver,STEEL)
  m.box(x,.106,z,.49,.212,.49,0x69635c,STEEL)
  m.box(x,2.39,z+.24,.327,.589,.033,green)
  r.label('大統華 T&T',x,2.417,z+.269,.292,.124,0,green,white,'shop')
}
function lampRows(r:Room){
  const {m}=r
  for(let j=0;j<8;j++){
    const z=14.383-j*5.129
    m.box(-11.132,4.323,z,48.575,.343,.264,cream)
    for(let i=0;i<12;i++){
      const x=-33.247+i*4.018
      m.box(x,3.963,z,.187,.132,2.331,white)
      m.box(x,3.887,z,.152,.034,2.292,0xfff8d9,LIGHT)
      if(i%4===3&&j%2)m.box(x-.654,4.522,z,.525,.182,4.998,0xbab8af,STEEL)
    }
  }
  for(const x of [-29.164,-22.153,-12.886,-3.62,5.647])for(const z of [5.284,-8.724,-18.431])slattedColumn(r,x,z)
}
function entrance(r:Room){
  const {m}=r
  const front=r.entrances[0][1],inside=front-3.082
  for(const [x] of r.entrances){
    const w=2.36
    m.box(x,2.849,inside,5.443,.76,.168,ink)
    m.box(x,2.536,inside,3.731,.142,.207,black)
    r.label('EXIT',x,2.849,inside-.096,.479,.262,pi,green,ivory)
    for(const side of [-1,1]){
      const u=x+side*(w/2+.779)
      r.block(u,inside,1.552,.11,0,2.867)
      r.glass.face(u,1.249,inside,1.542,2.478,0x95aba6)
      m.box(u,1.117,inside,1.539,.068,.087,black)
      m.box(u,.13,inside,1.538,.262,.101,black)
      for(const s of [-1,1])m.box(u+.751*s,1.293,inside,.052,2.587,.124,black)
    }
    r.carpet(x,inside,2.399,1.436,0x393b37)
  }
  m.box(-5.57,3.277,front-1.514,10.897,.136,3.221,cream)
  for(const x of [-11.015,-5.565,-.119]){
    r.block(x,front-1.523,.131,3.057,0,3.289)
    r.glass.face(x,1.548,front-1.567,3.05,3.106,0x9eaaa6,0,half)
    for(const z of [front-.128,front-1.544,inside])m.box(x,1.642,z,.078,3.221,.088,ink)
    m.box(x,1.116,front-1.556,.09,.057,3.042,black)
  }
  for(const x of [-1.244,.913,1.736,-10.264]){
    const z=x<0?14.723:12.929
    r.block(x,z,.55,.426,0,.668)
    m.box(x,.297,z,.569,.588,.404,green,SLATS)
    m.box(x,.571,z,.581,.048,.419,melon)
    m.box(x,.578,z,.534,.048,.383,0x084730)
  }
  stock(r,3.511,15.984,pi,6.602,2.077,'snacks')
  r.zone('T&T entrance',-5.562,14.966,11.088,3.198)
}
function checkout(r:Room){
  const {m}=r
  for(let j=0;j<9;j++){
    const x=-30.21+j*2.181,z=10.002
    r.block(x,z,.991,3.407,0,1.24)
    const adopted=mount(r,j+1,x,z,-half,j%3===1?'conversion':'long')
    if(!adopted){
      m.box(x,.445,z,.87,.89,3.287,0xc6c5b4,STEEL)
      m.box(x,.941,z,.949,.117,3.35,silver,STEEL)
      m.box(x,1.009,z-.794,.667,.026,1.621,black)
      m.box(x,1.044,z+.131,.507,.102,.389,ink)
      m.box(x+.187,1.281,z+.202,.061,.537,.058,black)
      m.box(x+.188,1.525,z+.222,.432,.279,.065,ink)
      m.box(x+.185,1.525,z+.186,.353,.196,.021,0xaed1c9,LIGHT)
    }
    r.prop('register',x+.133,z+.613,-half,1.016,.836)
    if(adopted)r.items.replaceDraw(r.items.entries.get('register')!.at(-1)!)
    m.post(x-.348,1.004,z+.135,1.879,.037,black,7)
    m.box(x-.35,2.68,z+.138,.414,.577,.267,green)
    for(const s of [-1,1])r.label(String(j+1),x-.35,2.681,z+.283*s,.34,.434,s<0?pi:0,green,white)
    if(j%3!==1){
      r.patron('counter',x+.708,z+.92,-half)
      r.counter(words('shops-market.counter.pick-up-groceries'),x-.708,z+.312,'snack')
    }
  }
  for(const x of [-30.854,-27.9,-24.946,-21.992,-19.038,-16.084,-13.13]){
    m.post(x,.014,7.143,.943,.036,black,8)
    m.post(x,.005,7.143,.045,.172,black,9)
    if(x===-13.13||x===-21.992)continue
    r.block(x+1.477,7.143,2.953,.045,0,.909,false)
    m.box(x+1.477,.897,7.143,2.955,.065,.033,red)
  }
  r.zone('Checkout',-21.112,10.891,20.331,7.668)
}
// Open-top cases have transparent lids and separate rows of wrapped trays.
export function island(r:Room,x:number,z:number,a:number,w:number,food:number){
  const {m}=r
  r.block(x,z,w,1.653,a,1.024)
  m.frame(x,0,z,a,()=>{
    m.box(0,.429,0,w-.012,.821,1.595,0xd0cebf,STEEL)
    m.box(0,.816,0,w,.152,1.649,0x535557)
    const n=Math.floor(w/.487)
    for(let i=0;i<n;i++)for(const k of [-1,1]){
      const u=(i+.5-n*.5)*(w-.133)/n
      m.box(u,.923,k*.389,.431,.079,.689,white)
      m.box(u,.975,k*.389,.371,.056,.623,food)
      m.face(u,.837,k*.827,.185,.061,cream,0,k<0?pi:0)
    }
    for(let j=-1;j<2;j++)m.box(0,.98,j*.818,w,.068,.044,white,STEEL)
    for(const u of [0,-w/2,w/2])m.box(u,.932,0,.076,.227,1.666,white,STEEL)
    m.box(0,1.198,0,w*.26,.334,.042,green)
    for(const side of [-1,1])r.label('WEEKLY SPECIAL',0,1.206,side*.027,w*.246,.241,side<0?pi:0,red,0xffd53a)
  })
}
export function crates(r:Room,x:number,z:number,col:number,seed:number){
  const {m}=r,rs=random(seed)
  r.block(x,z,2.53,1.755,0,1.109)
  m.box(x,.465,z,2.474,.933,1.693,0xbebaa6,STEEL)
  for(const s of [-1,1]){
    m.box(x,.967,z+s*.799,2.517,.213,.074,clay,BOARD)
    m.box(x+s*1.22,.947,z,.089,.186,1.62,green)
  }
  for(let j=0;j<4;j++)for(let i=0;i<8;i++){
    const u=x+(i-3.5)*.288+(rs()-.5)*.107,v=z+(j-1.5)*.359
    const rad=.11+.044*rs(),top=.886+rs()*.108
    m.post(u,top,v,.128,rad*.734,col,6,rad)
    m.post(u,top+.128,v,.143,rad,col,6,.061)
  }
  m.box(x+.69,1.123,z,.036,.414,.057,ink)
  m.box(x+.69,1.414,z,.484,.299,.033,green)
  m.box(x+.69,1.408,z+.021,.443,.231,.028,cream)
  m.box(x+.69,1.443,z+.038,.349,.053,.021,red)
}
function department(r:Room,title:string,x:number,z:number,a:number,w:number,col:number,paper=white){
  const m=r.m
  m.frame(x,0,z,a,()=>{
    m.box(0,3.253,0,w,1.274,.132,paper,PLASTER)
    m.box(0,3.91,0,w,.048,.167,col)
    m.box(0,2.621,0,w,.032,.213,0xfffaed,LIGHT)
    r.label(title,0,3.257,.071,w*.756,.931,0,paper,col)
  })
}
function seafood(r:Room){
  const {m}=r
  const x=-32.332,z=-9.581
  m.box(x-1.263,1.721,z,.345,3.451,7.924,0x164478,TILE)
  r.block(x-.597,z,1.575,7.932,0,2.397)
  for(let j=0;j<2;j++){
    m.box(x-.337-j*.433,.468+j*.736,z,1.092,.915,7.687,silver,STEEL)
    m.box(x-.313-j*.437,1.183+j*.734,z,.978,.642,7.512,0x1585ab,GLASS)
    for(let k=0;k<=4;k++){
      const v=z-3.773+k*1.881
      m.box(x+.181-j*.438,1.201+j*.721,v,.045,.695,.048,0x58615c)
      if(k===4)continue
      for(let i=0;i<5;i++){
        const u=x+.188-j*.439,w=v+(i+.5)*.385
        m.box(u,1.117+j*.73+(i%3)*.109,w,.068,.084,.265,i%3?0xd3bd8a:0x884832)
        m.tube([u,1.144+j*.73+(i%3)*.109,w-.091],[u,1.226+j*.728+(i%3)*.109,w-.177],.026,.02,0xc75224,6)
      }
      r.glass.face(x+.242-j*.439,1.218+j*.735,v+.933,1.869,.578,0x95d1e5,0,half)
    }
    m.box(x+.147-j*.437,1.523+j*.734,z,.122,.052,7.649,white,LIGHT)
  }
  department(r,'SEAFOOD',x-.14,z,half,7.914,white,0x233b5f)
  r.zone('Seafood',x+1.927,z,5.891,8.125)
}
function kitchen(r:Room){
  const {m}=r
  const x=-32.211,z=3.173,w=14.193
  department(r,'KITCHEN',x-1.411,z,half,w,ivory,green)
  m.box(x-3.359,1.793,z,.123,3.591,w,green,TILE)
  r.block(x,z,1.118,w,0,1.646)
  m.frame(x,0,z,half,()=>{
    m.box(0,.517,0,w,1.014,1.088,0xcac9ba,STEEL)
    m.box(0,1.069,0,w,.092,1.114,silver,STEEL)
    m.box(0,1.842,0,w,.147,1.033,silver,STEEL)
    m.box(0,1.749,.085,w-.067,.025,.759,0xffefbb,LIGHT)
    for(let i=0;i<6;i++){
      const u=w*((i+.5)/6-.5)
      m.box(u-w/12,1.434,.432,.045,.717,.044,black)
      pans(m,u,1.116,.044,w/6-.095,6)
      board(r,'大統華 T&T Supermarket menu '+(i%3),u,2.358,-.567,1.338,.731)
      r.glass.face(...m.world(u,1.464,.439),w/6-.057,.627,0xefece8,0,half)
      if(i%2===0)r.patron('counter',x-1.209,z-u,half)
    }
  })
  r.counter(words('shops-market.counter.choose-a-hot-lunch'),x+.726,4.621,'bowl')
  r.counter(words('shops-market.counter.pick-up-sushi'),x+.726,.577,'meal')
  r.zone('Kitchen',x+2.03,z,5.838,w)
  department(r,'BAKERY',-28.351,-22.622,0,9.147,0xb27643)
  stock(r,-28.322,-22.533,0,9.077,2.214,'snacks',false,false)
  island(r,-29.031,-15.817,0,5.483,0xd89b4d)
  island(r,-26.518,-1.387,half,7.116,0xc5804a)
  r.zone('Bakery',-27.185,-19.227,9.82,6.728)
  r.counter(words('shops-market.counter.pick-up-a-pastry'),-28.833,-21.672,'snack')
}
function dryGoods(r:Room){
  for(let i=0;i<8;i++){
    const x=-22.149+i*3.089
    stock(r,x,-2.189,half,11.357,2.021,i%3?'grocery':'snacks',true)
    r.m.box(x,2.949,3.041,.844,.557,.045,green)
    r.m.box(x,3.787,3.018,.029,1.274,.019,black)
    r.label(String(8-i),x,2.958,3.079,.299,.452,0,green,ivory)
  }
  r.zone('Grocery',-11.344,-1.95,24.213,12.407)
  for(let i=0;i<3;i++){
    const x=-19.486+i*8.151
    for(const z of [-15.921,-11.691])island(r,x,z,0,6.428,i===0?0xdea369:i===1?0xd28476:0xab493a)
  }
  stock(r,-18.388,-22.536,0,9.947,2.317,'cold')
  department(r,'DAIRY',-18.388,-22.595,0,9.947,0xd1a965)
  stock(r,-6.592,-22.526,0,13.184,2.392,'cold')
  department(r,'MEAT',-6.592,-22.573,0,13.184,0xcc4f23)
  stock(r,13.427,-2.348,-half,15.882,2.346,'cold')
  r.zone('Fresh meat',-6.592,-19.614,12.898,5.774)
  r.zone('Frozen',-11.673,-14.391,24.521,9.421)
  for(const [x,z] of [[3.461,7.579],[8.476,8.868]])stock(r,x,z,half,5.129,1.835,'snacks',true)
}
function produce(r:Room){
  const {m}=r
  stock(r,6.643,-22.451,0,12.643,2.137,'grocery')
  department(r,'PRODUCE',6.643,-22.422,0,12.644,melon)
  stock(r,13.38,-16.387,-half,11.089,2.031,'grocery')
  const fruit=[0x42693d,0xb84123,0x7d9c32,0x416928,0xf7ac21,0xe0ce4c]
  for(let i=0;i<2;i++)for(let j=0;j<5;j++)crates(r,3.774+i*5.029,-16.252+4.219*j,fruit[(i*3+j)%6],i*21+j+126)
  for(const x of [6.498,10.592]){
    const z=-8.296
    r.block(x,z,.879,.941,0,1.112)
    for(let i=0;i<4;i++){
      m.box(x,.144+i*.295,z,.833,.281,.801,0xd7b47e,BOARD)
      m.box(x-.043,.15+.295*i,z+.407,.293,.091,.016,cream)
    }
  }
  r.zone('Produce',6.201,-9.934,12.458,22.148)
}
export function market(r:Room){
  const {m}=r,h=4.696
  shopShell(r,h,-24.018,0xf1eee5,TILE,cream,0xe8e0d1,PLASTER)
  const x=14.122,z=r.entrances[0][1]
  for(const [u,v,w,d] of [[x,(z-24.018)/2,.159,24.018+z],[(7.394+x)/2,z,x-7.394,.177]]){
    r.block(u,v,w,d,0,h)
    m.box(u,h/2,v,w,h,d,cream,PLASTER)
  }
  lampRows(r)
  entrance(r)
  checkout(r)
  kitchen(r)
  seafood(r)
  dryGoods(r)
  produce(r)
  for(const [u,v,a] of [[-.025,7.073,half],[-1.915,1.564,half],[-24.193,-4.739,half],[7.155,-1.4,half],[-28.277,2.943,-half],[-15.293,-9.411,0],[-9.047,-5.799,-half],[5.291,4.27,pi]])r.patron('standing',u,v,a)
}
