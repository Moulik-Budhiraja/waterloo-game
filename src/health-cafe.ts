import {tableGroup} from './things/restaurant-seating/groups.ts'
import {label as words} from './things/localized-text-system/city.ts'
import {cup,half,ink,ivory,oak,pi,silver,tableTop} from './furniture.ts'
import {local} from './geo.ts'
import {LIGHT,PAINT,PLASTER,STEEL,STONE,WOOD,tint} from './mesh.ts'
import type {Room} from './room.ts'

const dark=0x303331,walnut=0x895631,plank=0xac7741,green=0x15513d
const milk=0xf6f4e9,chalk=0x343534
const level=.964

// The courtyard-side window opens onto the short side of the servery.
// Both counters back onto 1691, and the longer one faces the café tables.
function servery(r:Room){
  const m=r.m
  const counter=(x:number,z:number,w:number,d:number,wood:number)=>{
    m.box(x,.488,z,w-.095,.914,d-.059,wood,WOOD)
    m.box(x,.056,z,w-.073,.108,d-.033,dark,STEEL)
    m.box(x,level-.027,z,w,.054,d,0xc7b49a,STONE)
    r.block(x,z,w,d,0,.979)
  }
  m.box(25.21,1.613,41.791,8.41,3.329,.141,0x302d26,WOOD)
  m.box(28.864,1.102,41.886,.979,2.21,.044,dark,STEEL)
  r.wall([28.287,41.815],[29.473,41.815],.092)
  // Formica back bar, espresso ledge, checkout and glass bakery case.
  // Their front edges vary, from 44.38 to 44.78 on BMH-01.
  counter(24.731,42.253,7.228,.772,walnut)
  counter(21.745,44.063,.688,.708,walnut)
  counter(23.375,44.249,2.664,1.066,0x806346)
  counter(25.914,44.126,2.435,.816,0x98744e)
  counter(28.231,43.991,2.311,.793,dark)
  r.block(21.268,43.197,.446,2.148,0,1.322)
  m.box(21.268,.522,43.197,.446,1.04,2.148,walnut,WOOD)
  for(let j=0;j<15;j++)m.box(24.79+j*.158,.516,44.533,.147,.759,.022,j%3?walnut:plank,WOOD)
  for(const [x,z,w] of [[23.372,44.781,2.614],[25.912,44.544,2.366],[28.21,44.397,2.327]]){
    m.box(x,.878,z,w,.068,.033,0x725440,WOOD)
    strip(r,x,.858,z,w)
  }
  // Three illustrated panels above the brewing equipment.
  for(let i=0;i<3;i++){
    const x=22.518+i*2.223
    m.box(x,2.159,41.952,2.212,1.232,.102,0x171d1d)
    r.label('Coffee menu '+i,x,2.167,42.011,2.149,1.159,0,0x24302a,milk,'shop')
    strip(r,x,2.838,42.524,1.711)
  }
  for(const x of [21.916,22.402,23.065]){
    m.post(x,level,42.315,.407,.133,silver,9,.116,STEEL)
    m.post(x,level+.383,42.315,.072,.124,ink,9,.138)
    m.post(x,level+.452,42.315,.142,.084,0x623a28,9,.133,WOOD)
  }
  for(let j=0;j<16;j++){
    const x=23.399+j*.313
    m.post(x,level,42.506,.214,.041,j%2?0x755835:0xb58e56,7,.037)
    m.post(x,level+.213,42.506,.086,.026,silver,6)
  }
  r.prop('espresso',22.797,44.223,pi,level)
  r.prop('espresso',23.97,44.223,pi,level)
  for(const x of [24.898,25.12,25.391])cup(m,x,level,44.187)
  r.prop('register',25.913,44.151,0,level)
  r.prop('register',26.603,44.159,0,level)
  m.box(28.495,1.119,44.046,1.727,.318,.682,dark)
  m.box(28.494,1.441,43.791,1.706,.708,.138,walnut,WOOD)
  for(const y of [1.269,1.489,1.712]){
    m.box(28.494,y,44.032,1.713,.029,.686,dark,STEEL)
    strip(r,28.494,y-.023,44.291,1.643)
    for(let j=0;j<6;j++){
      const x=27.829+.266*j
      m.post(x,y+.022,44.128,.081,.093,j%2?0x965029:0xe2a65b,6,.068)
      m.box(x,y-.012,44.379,.142,.059,.013,milk)
    }
  }
  for(const s of [-1,1])m.box(28.494+s*.844,1.483,44.376,.036,.497,.036,ink,STEEL)
  r.glass.face(28.494,1.479,44.381,1.675,.474,0xcddece)
  // White channel letters reflect in the glass vestibule opposite.
  m.box(25.244,3.067,44.015,8.313,.645,.382,0x282923,PAINT)
  r.label('STARBUCKS COFFEE',25.13,3.092,44.222,5.592,.534,0,0x282923,milk,'shop')
  for(const x of [22.882,25.172,27.463])strip(r,x,2.741,44.038,1.971)
  m.box(28.903,2.471,44.003,.051,.719,.046,ink,STEEL)
  m.box(28.903,2.296,44.005,.861,.862,.135,0x142821,STEEL)
  r.label('Coffee seal',28.903,2.296,44.079,.788,.788,0,green,milk,'shop')
  r.patron('counter',24.604,43.189,.023)
  r.patron('counter',27.331,43.196,-.062)
  r.counter(words('health-cafe.counter.order-starbucks-coffee'),26.299,44.59,'coffee')
  r.counter(words('health-cafe.counter.pick-up-a-snack'),28.52,44.411,'snack')
  // Adjacent roll and bowl window, next to the ramp landing.
  m.box(30.952,2.735,42.39,3.126,1.076,.175,0xf8f7ef,PLASTER)
  r.label('ROLLTATION',30.959,2.736,42.491,2.468,.819,0,0xf8f7ef,0x242525,'shop')
  counter(30.982,42.176,3.046,.651,0xc4965d)
  m.box(30.985,1.153,42.294,2.999,.145,.349,silver,STEEL)
  for(let i=0;i<7;i++){
    const x=29.845+i*.272
    m.post(x,1.243,42.308,.031,.118,silver,8,.112,STEEL)
    m.post(x,1.273,42.308,.014,.107,[0xa9bf4c,0x824528,0xc55733,0xf7de80][i%4],8,.091)
  }
  r.prop('register',32.02,42.177,0,level)
  m.box(31.033,.578,40.12,2.563,1.159,.582,0xbcbfbc,STEEL)
  r.block(31.033,40.12,2.563,.582,0,1.159)
  strip(r,30.957,2.192,42.388,2.886)
  for(const x of [29.496,32.47])m.box(x,1.115,42.312,.113,2.196,.154,0x323b36,STEEL)
  r.patron('counter',30.432,41.358,.003)
  r.counter(words('health-cafe.counter.order-a-bowl-at-rolltation'),31.205,42.528,'bowl')
}
function strip(r:Room,x:number,y:number,z:number,w:number){
  r.m.box(x,y,z,w,.029,.098,0xfff6d7,LIGHT)
}

function wallPanel(r:Room){
  const m=r.m
  // Chalk botanical frieze under the tall south windows.
  m.frame(26.743,3.201,53.313,pi,()=>{
    m.box(0,.968,0,11.602,1.927,.127,chalk,PAINT)
    r.label('COFFEE AGRICULTURE',0,.979,.071,10.853,1.721,0,chalk,ivory,'shop')
    m.box(0,2.152,.32,11.613,.057,.057,dark)
    for(let j=0;j<11;j++){
      m.tube([j-5,2.135,.32],[j-5,1.978,.249],.061,.063,dark,7,STEEL)
      m.tube([j-5,1.974,.249],[j-5,1.955,.232],.046,.049,0xffedc4,7,LIGHT)
    }
  })
  m.box(20.997,3.43,48.853,.236,.641,8.884,walnut,WOOD)
  for(let i=0;i<37;i++)m.box(21.135,3.426,44.532+i*.238,.07,.615,.232,i%2?walnut:plank,WOOD)
  for(const x of [22.237,24.131,26.024,27.921,29.81,31.713])for(const z of [46.178,48.668,51.163]){
    const y=4.929+(z>50?.25:0)
    m.post(x,y+.313,z,7.555-y,.013,ink,6)
    m.post(x,y+.183,z,.214,.086,dark,8,.066,STEEL)
    m.post(x,y,z,.263,.267,silver,14,.108,STEEL)
    m.post(x,y-.006,z,.032,.275,dark,14,.273,STEEL)
    m.post(x,y-.039,z,.033,.238,0xffefc9,14,.252,LIGHT)
  }
}

// The U in the facilities drawing is the tall timber back of the booth.
// Four café tables sit inside it and bistro seating continues to the glass.
function seating(r:Room){
  const m=r.m
  // Narrow black frames with a single bent-plywood back rail.
  const chair=(x:number,z:number,a:number,y=0)=>{
    m.frame(x,y,z,a,()=>{
      m.box(0,.441,0,.421,.048,.408,0x9d6845,WOOD)
      m.box(0,.412,0,.437,.037,.421,ink,STEEL)
      for(const s of [-1,1]){
        for(const t of [-1,1])m.tube([s*.213,-y,.22*t],[s*.189,.42,.181*t],.014,.015,ink,5,STEEL,false)
        m.tube([s*.187,.414,-.188],[s*.208,.822,-.224],.013,.015,ink,5,STEEL,false)
        m.box(s*.194,.245,0,.014,.016,.392,ink,STEEL)
      }
      m.box(0,.765,-.223,.426,.143,.036,0x815237,WOOD)
      m.box(0,.245,-.186,.394,.016,.016,ink,STEEL)
      if(y)m.box(0,.002,.211,.417,.019,.023,ink,STEEL)
    })
    r.block(x,z,.438,.445,a,.848+y,false)
    if(r.rnd()<.179)r.patron('study',x,z,a,y)
    else r.seat(x,z,a,y)
  }
  const partition=(x:number,z:number,a:number,w:number)=>{
    m.frame(x,0,z,a,()=>{
      m.box(0,.596,0,w,1.163,.16,walnut,WOOD)
      m.box(0,1.167,0,w+.039,.062,.215,plank,WOOD)
      m.box(0,.073,0,w,.146,.176,dark,STEEL)
      const n=Math.round(w/.162)
      for(let j=0;j<n;j++)m.box((j+.5)*w/n-w/2,.644,0,w/n-.006,.984,.176,tint(plank,.724+r.rnd()*.513),WOOD)
    })
    r.block(x,z,w,.153,a,1.207)
  }
  partition(27.142,46.123,0,5.309)
  for(const x of [24.489,29.795])partition(x,47.525,half,2.797)
  m.box(27.144,.31,46.542,5.124,.529,.678,0x46362c)
  m.box(27.144,.734,46.293,5.124,.718,.164,0x483f37)
  m.box(27.144,.465,46.632,5.127,.151,.47,0x64594c)
  r.block(27.144,46.542,5.124,.677,0,.912,false)
  for(let i=0;i<4;i++){
    const x=25.166+i*1.315
    const finishPair=tableGroup(r,'pair',x,47.303,0,.619,.684,.754)
    m.frame(x,0,47.303,0,()=>tableTop(m,.619,.684,oak,.754,true))
    r.block(x,47.303,.619,.684,0,.791,false)
    chair(x,48.025,pi)
    if(i===2){
      r.patron('study',x,46.641,.028)
      r.prop('laptop',x,47.31,pi,.758)
    }else r.seat(x,46.711)
    if(i%2===0)cup(m,x+.234,.766,47.259)
    finishPair()
  }
  // Edge bar, small circular tables and dark metal chairs.
  const finishEdge=tableGroup(r,'edge',21.419,49.36,half,.616,6.867,1.01)
  m.box(21.419,.969,49.36,.616,.082,6.867,walnut,WOOD)
  m.box(21.214,.448,49.36,.144,.893,6.82,plank,WOOD)
  r.block(21.419,49.36,.616,6.867,0,1.01,false)
  for(let j=0;j<6;j++){
    const z=46.863+j*1.036
    chair(21.985,z,-half,.255)
    if(j%3===0)cup(m,21.467,1.015,z+.144)
  }
  finishEdge()
  const table=(x:number,z:number,a:number)=>{
    const finishRoundCafe=tableGroup(r,'roundCafe',x,z,a,.81,.81,.777)
    m.post(x,.012,z,.043,.237,dark,10,.235,STEEL)
    m.post(x,.041,z,.701,.036,dark,8,.036,STEEL)
    m.post(x,.707,z,.057,.404,dark,14,.405,STEEL)
    m.post(x,.76,z,.017,.387,0x5f4534,14,.392,WOOD)
    r.block(x,z,.693,.692,0,.811,false)
    for(const s of [-1,1]){
      const [u,v]=local(x,z,a,0,s*.666)
      chair(u,v,a+(s>0?pi:0))
    }
    if(r.rnd()>.497)cup(m,x-.14,.777,z-.125)
    finishRoundCafe()
  }
  for(const x of [23.78,25.949,28.155])for(const z of [50.148,52.244])table(x,z,half+.076)
  for(const z of [46.182,48.71,51.02])table(30.921,z,.008)
}

function piano(r:Room){
  const x=31.089,z=53.048,a=pi,m=r.m
  m.frame(x,0,z,a,()=>{
    const ebony=0x201f20,brass=0xb99b54
    m.box(0,.614,0,1.476,1.185,.389,ebony,WOOD)
    m.box(0,1.229,0,1.534,.053,.432,0x1e1f1e,STEEL)
    m.box(0,.679,.263,1.474,.085,.358,ebony,WOOD)
    m.box(0,.842,.229,1.376,.119,.089,ebony)
    m.box(0,.961,.211,.398,.028,.073,brass,STEEL)
    for(let i=0;i<52;i++){
      const u=(i-25.5)*.023411
      m.box(u,.736,.341,.022,.036,.174,0xfaf5eb)
      if(i<51&&![1,4].includes(i%7))m.box(u+.0116,.766,.313,.014,.029,.108,ink)
    }
    for(const s of [-1,1]){
      m.box(s*.673,.749,.303,.107,.099,.284,ebony,WOOD)
      m.box(s*.666,.33,.334,.066,.671,.073,ebony,WOOD)
      m.box(s*.668,.055,.146,.104,.104,.536,ebony,WOOD)
      m.box(s*.069,.092,.294,.041,.029,.235,brass,STEEL)
      for(const j of [-1,1])m.box(s*.268,.238,.883+j*.114,.042,.474,.043,ebony)
    }
    m.box(0,.452,.883,.668,.103,.342,ebony)
  })
  r.block(x,z-.111,1.452,.629,0,1.26)
  r.block(x,z-.883,.633,.287,0,.502,false)
  const [u,v]=r.world(x,z-.883)
  let variation=0
  r.activity.interact(u,r.y,v,words('health-cafe.action.play-piano'),note=>{
    // Short original phrases vary with each visit to the keyboard.
    const melody=variation++%2===0?[0,4,7,11,14,11,9,7,4]:[9,12,16,19,17,16,12,11,7]
    for(const [i,t] of melody.entries()){
      const time=i*.232
      note(261.626*2**(t/12),i%4?.087:.121,.774,time)
      if(i%4===0)note(130.813*2**((i===4?5:0)/12),.078,1.238,time)
    }
  },1.73,'piano',r.yaw)
}

export function healthCafe(r:Room){
  if(r.level!==1)return
  r.zone('Starbucks',26.766,48.842,11.691,8.974)
  r.zone('Rolltation',31.209,43.768,3.182,2.323)
  servery(r)
  wallPanel(r)
  seating(r)
  piano(r)
}
