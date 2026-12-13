import {local,random,type Ring} from './geo.ts'
import {half,pi,ink,ivory,silver,cup} from './furniture.ts'
import {BRICK,LIGHT,PLASTER,STEEL,STONE,TILE,WATER,WOOD,tint,type V} from './mesh.ts'
import type {Room} from './room.ts'
import {galleryCase,specimen} from './eng-earth-cases.ts'
import {plaque,soffit,wallLight} from './eng-earth-foyer.ts'

// The banded slab stands inside opening 0805 beside the lecture hall.
// The second, longer opening to the east overlooks the same corridor.
function gneiss(r:Room){
  const {m}=r,rnd=random(805)
  const x=-38.201,z=104.659
  r.block(x,z,.649,1.478,-.035,r.h)
  if(r.level!==0)return
  m.frame(x,0,z,-.035,()=>{
    const shape=[[-.31,-.661],[-.297,.617],[-.163,.777],[.108,.749],[.22,.525],[.24,-.615],[.147,-.759],[-.143,-.768]]
    const side=(height:number,shift:number):V[]=>shape.map(([u,v])=>[u+rnd()*.051-shift,height+rnd()*.097,v+rnd()*.093-.05])
    const colors=[0x9d8b79,0x8a766c,0x756c63,0xc2b09d,0x897666]
    let prev=side(.084,0)
    for(let i=0;i<44;i++){
      const next=side(.298+.202*i,.06*Math.sin(i*.232))
      for(let j=0;j<prev.length;j++){
        const k=(j+1)%prev.length,c=0xae9a89
        m.tri(prev[j],prev[k],next[k],tint(c,.698+rnd()*.442),STONE)
        m.tri(next[k],next[j],prev[j],tint(c,.736+rnd()*.365),STONE)
        if(rnd()<.34)m.tube(prev[j],next[j],.018,.011,colors[(i+j)%5],4)
      }
      prev=next
    }
    m.box(0,.081,0,.789,.179,1.686,0x978979,STONE)
    for(let j=0;j<26;j++){
      const u=.256+rnd()*.01,d=rnd()*1.259-.615,y=rnd()*8.476
      m.tube([u,y,d],[u-.025,y+.313,d+.127],.014,.009,colors[j%5],5,STONE)
    }
    for(const v of [.464,-.464]){
      m.post(.409,.009,v,.013,.117,silver,8)
      m.post(.409,.026,v,.016,.089,0xffebc9,9,.089,LIGHT)
    }
  })
  m.box(-39.615,1.887,104.988,.139,3.714,1.257,0xa09788,STONE)
  r.block(-39.615,104.988,.139,1.26,0,3.71)
  plaque(r,'Plates of time',-39.539,1.41,104.978,1.017,1.193,half)
  m.box(-36.66,1.553,105.588,.925,1.217,.061,ink)
  r.label('GRANITE GNEISS',-36.66,1.881,105.548,.83,.212,pi,ink,ivory)
  r.label('French River, Ontario',-36.66,1.611,105.548,.846,.119,pi,ink,ivory)
  for(let j=0;j<6;j++)m.box(-36.689,1.46-j*.048,105.552,.686-j*.043,.012,.015,ivory)
}

// Five connected basins by 1809. The familiar shorelines sit at
// different heights, with a low stainless rim along the visitor side.
function greatLakes(r:Room){
  const {m}=r,rnd=random(1809)
  const lakes:Ring[]=[
    [[0,.13],[.23,-.28],[.45,-.34],[.55,-.26],[.98,-.48],[1.19,-.19],[1.394,-.16],[1.25,.055],[.963,.11],[.853,.33],[.431,.197]],
    [[1.452,.05],[1.531,-.138],[1.896,-.164],[2.043,-.061],[2.282,-.191],[2.538,-.137],[2.747,.096],[2.367,.159],[1.923,.106],[1.749,.264]],
    [[2.541,.309],[2.417,.05],[2.598,-.173],[2.734,-.173],[2.732,-.368],[3.035,-.507],[3.386,-.164],[3.474,-.297],[3.868,-.036],[3.713,.251],[3.174,.347],[3.281,.105],[2.878,.069]],
    [[4.077,.314],[4.294,.067],[4.947,-.181],[5.334,-.149],[5.106,.023],[4.372,.302]],
    [[5.515,.019],[5.785,-.217],[6.174,-.269],[6.527,-.217],[6.297,.069],[5.667,.161]]
  ]
  m.frame(-24.266,0,82.382,-half,()=>{
    m.box(3.309,.345,0,7.113,.691,1.517,0x81766a,STONE)
    m.box(3.309,.689,0,7.213,.081,1.575,0xcbbb9e,STONE)
    m.box(3.309,.516,.776,7.064,.051,.052,silver,STEEL)
    const h=[1.121,.998,.994,.946,.777]
    const cuts=[-.125,1.402,2.555,3.992,5.432,6.757]
    for(const [i,lake] of lakes.entries()){
      const a=cuts[i],b=cuts[i+1]
      m.box((a+b)/2,(h[i]+.687)/2,0,b-a,.001+h[i]-.687,1.29,0xc0ac87,STONE)
      m.slab(lake,h[i]+.012,0x258199,WATER)
      for(let j=0;j<lake.length;j++){
        const [u,v]=lake[j],[q,t]=lake[(j+1)%lake.length]
        m.tube([u,h[i]+.014,v],[q,h[i]+.014,t],.012,.011,0x776452,5)
      }
      for(let j=0;j<7;j++)specimen(m,rnd,a+rnd()*(b-a),h[i],-.519,.134,.077+rnd()*.089,.146,0x877968,5)
    }
    for(const [i,x,u,v,d] of [[0,1.309,1.517,-.062,-.074],[1,2.398,2.792,.01,.018],[2,3.727,4.382,.176,.123],[3,5.172,5.69,-.084,-.055]]){
      const y=h[i]+.014,Y=h[i+1]+.014,t=cuts[i+1],p=v+(d-v)*(t-x)/(u-x)
      m.tube([x,y,v],[t,y,p],.026,.024,0x4989a7,6,WATER)
      m.tube([t,y,p],[t+.031,Y,p],.029,.033,0x91b3b8,7,WATER)
      m.tube([t,Y,p],[u,Y,d],.027,.021,0x4989a7,6,WATER)
    }
  })
  r.block(-24.266,85.692,1.603,7.227,0,1.138)
  plaque(r,'Great Lakes',-23.496,2.217,85.729,2.131,1.645,-half)
}

const cream=0xdcccac,grey=0xc0bbae,metal=0x74706c
function floorBands(r:Room,x:number,z:number,w:number,d:number){
  const {m}=r
  m.horizontal(x,.005,z,w,d,0xd5d1c8,TILE)
  for(let j=z-d/2+.648;j<z+d/2;j+=4.828){
    m.horizontal(x,.009,j,w,.365,0xa29d94,STONE)
    m.horizontal(x,.009,j+.267,w,.032,0x939086,STEEL)
  }
}

function mainExhibits(r:Room){
  const {m}=r
  floorBands(r,-25.19,81.195,3.626,23.641)
  floorBands(r,-29.447,90.617,4.738,7.625)
  // Brickwork on the east side is continuous past the two levels of
  // glass and the row of round hooded luminaires.
  m.box(-23.377,3.872,83.152,.141,7.669,13.611,cream,BRICK)
  r.block(-23.377,83.152,.141,13.611,0,r.h)
  for(const z of [77.372,80.209,83.046,85.883,88.72]){
    wallLight(r,-23.496,z,3.034,-half)
    m.box(-24.976,7.481,z,2.711,.081,.043,0xfff3d3,LIGHT)
  }
  greatLakes(r)
  // Deep, cantilevered display cases beside the fountain.
  m.box(-23.831,1.876,93.528,.325,3.739,7.811,grey,STONE)
  r.block(-23.831,93.528,.325,7.811,0,r.h)
  galleryCase(r,-24.451,91.16,2.55,-half,1810)
  galleryCase(r,-24.451,93.978,2.828,-half,1811,true)
  galleryCase(r,-24.451,96.236,1.529,-half,1812)
  for(const z of [91.066,93.131,95.196]){
    m.box(-24.591,2.668,z,.796,.161,2.066,cream,BRICK)
    wallLight(r,-24.901,z,3.121,-half)
  }
  for(const [i,name] of ['vend','drinks'].entries()){
    const x=-23.218+i*1.125
    r.bench(name,x,102.67)
    r.counter(i?'Get a drink':'Get a snack',x,103.19,i?'drink':'snack')
  }
  // Posters and maps at the large public circulation intersections.
  for(const [x,z,w,h,a] of [[-34.411,74.343,1.248,1.031,pi],[-39.673,86.914,1.212,.822,pi-.163]]){
    m.box(x,1.479,z,w,h,.069,0x7b4c2b,WOOD,a)
    const [X,Z]=local(x,z,a,0,.039)
    plaque(r,'CEIT Bulletin',X,1.479,Z,w-.074,h-.074,a)
  }
  soffit(r,-21.709,106.048,4.986,6.651,3.422,2,3)
  soffit(r,-29.521,71.653,10.237,4.482,3.501,4,2)
  soffit(r,-39.771,85.518,8.455,1.591,3.363,4,1)
}

function atrium(r:Room){
  const {m,level:n,h}=r
  if(n===2){
    floorBands(r,-31.145,82.165,4.621,17.506)
    floorBands(r,-22.424,85.379,2.434,29.679)
    floorBands(r,-31.415,105.394,10.007,2.047)
    for(const [x,z,w] of [[-24.24,86.639,5.879],[-24.622,93.698,7.222],[-24.616,99.144,3.462]]){
      m.box(x,2.683,z,.242,1.988,w,cream,BRICK)
      for(let j=1;j<4;j++)wallLight(r,x-.142,z+(j-2)*w/3,2.184,-half)
    }
    for(const [x,z] of [[-27.694,74.468],[-27.694,80.241],[-24.128,83.948],[-24.128,89.832],[-24.624,95.826]]){
      m.box(x,h*.5,z,.586,h,.567,grey,STONE)
      r.block(x,z,.586,.567,0,h)
    }
    soffit(r,-30.764,77.829,5.153,7.126,h-.172,2,3)
    soffit(r,-21.603,88.484,3.873,26.822,h-.211,2,8)
    soffit(r,-32.496,108.929,15.297,2.631,h-.129,5,1)
    for(const [x,z] of [[-23.73,79.991],[-31.246,90.49],[-32.71,95.622],[-33.074,101.233]]){
      m.box(x,h-.162,z,.063,.077,4.86,0xfff3d4,LIGHT)
    }
  }
  if(n===3){
    m.box(-24.863,2.011,94.089,.218,4.112,25.049,cream,BRICK)
    for(let j=0;j<7;j++){
      const z=82.982+j*3.654
      m.box(-24.997,2.241,z,.019,1.828,3.081,0x82969a,STEEL)
      for(const y of [1.324,3.17])m.box(-25.031,y,z,.052,.063,3.128,ivory,STEEL)
      for(const v of [-1.52,0,1.52])m.box(-25.051,2.24,z+v,.043,1.873,.057,ivory,STEEL)
      wallLight(r,-25.076,z,1.038,-half)
      m.box(-28.9,3.641,z,6.872,.054,.092,0xfff9dc,LIGHT)
    }
  }
}

export function museumGallery(r:Room){
  if(r.level<=2)gneiss(r)
  if(r.level===1)mainExhibits(r)
  if(r.level===2)cafe(r)
  if(r.level===2||r.level===3)atrium(r)
}

function cafe(r:Room){
  const {m}=r
  r.zone('CEIT Café',-34.243,85.317,9.288,8.332)
  // The servery wraps around 2028A, with its open side facing the
  // atrium. Chalkboards hang over the green wall and the panini press.
  m.box(-37.281,1.789,84.917,.186,3.552,7.618,0x84c066)
  m.box(-35.073,1.788,81.13,4.512,3.526,.137,0x8fc671)
  r.block(-37.284,84.917,.188,7.621,0,3.552)
  const front=-33.127
  const counter=(x:number,z:number,w:number,a:number)=>{
    m.box(x,.477,z,w,.938,.791,0x825337,WOOD,a)
    m.box(x,.971,z,w+.063,.084,.884,0x59554f,STONE,a)
    m.box(x,.891,z,w,.043,.815,silver,STEEL,a)
    m.box(x,.079,z,w,.151,.821,ink,STEEL,a)
    const n=Math.ceil(w/.493)
    for(let j=0;j<n;j++){
      const [u,v]=local(x,z,a,(j+.5-n*.5)*w/n,.397)
      m.box(u,.505,v,w/n-.018,.714,.021,j%2?0xb48350:0xae804b,WOOD,a)
    }
    r.block(x,z,w,.866,a,1.012)
  }
  counter(-36.839,84.719,6.84,half)
  counter(front,84.181,5.958,half)
  counter(-35.007,87.618,4.612,0)
  m.box(-35.162,3.253,84.576,5.218,.478,6.959,0xeae4da,PLASTER)
  soffit(r,-35.152,84.576,5.183,6.85,2.893,2,4)
  m.box(-36.641,2.189,84.728,.073,.827,5.28,ink)
  plaque(r,'CEIT Menu',-36.594,2.189,84.728,5.261,.816,half)
  for(const z of [82.329,84.729,87.128])m.post(-36.643,2.529,z,.363,.014,ink,5)
  for(const z of [82.833,86.587])m.post(-33.243,2.368,z,.668,.024,metal,6)
  m.box(-33.244,2.397,84.717,.166,.127,4.144,silver,STEEL)
  for(let i=0;i<6;i++){
    const z=82.899+i*.743
    m.post(-33.242,2.255,z,.115,.076,ink,8)
    m.post(-33.242,2.227,z,.026,.069,0xffeda9,8,.069,LIGHT)
  }
  plaque(r,'CEIT café',-32.508,3.19,84.875,1.489,.544,half)
  m.box(-32.548,3.193,84.875,.065,.581,1.537,ivory)
  r.prop('espresso',-36.792,83.069,half,1.014)
  r.prop('register',front,85.847,half,1.017)
  r.patron('talk',-34.141,85.923,half)
  // Presses, coffee flasks and stacked paper cups.
  for(const z of [85.811,86.514]){
    for(const y of [1.084,1.246])m.box(-36.674,y,z,.493,.093,.584,silver,STEEL)
    m.box(-36.496,1.221,z,.064,.035,.536,ink)
  }
  for(let i=0;i<3;i++){
    m.post(-36.714,1.011,84.119+i*.286,.381,.116,silver,10,.127,STEEL)
    m.post(-36.714,1.386,84.119+i*.286,.046,.129,ink,8)
    cup(m,front,1.027,86.562+i*.14)
  }
  m.box(front,1.396,83.162,.649,.041,2.705,silver,STEEL)
  m.box(front,1.792,83.162,.657,.077,2.721,ink)
  m.box(front+.227,1.751,83.162,.047,.019,2.642,0xffddb1,LIGHT)
  for(const z of [81.855,83.16,84.467])m.box(front+.298,1.401,z,.027,.762,.059,silver,STEEL)
  r.glass.face(front+.32,1.382,83.162,2.651,.733,0xd0d8d6,0,half)
  r.block(front,83.162,2.716,.657,half,1.766)
  for(let j=0;j<2;j++)for(let i=0;i<9;i++){
    const z=82.011+i*.286,y=1.073+.391*j
    m.box(front+.125,y,z,.309,.109,.224,0xc59051,0,0)
    m.box(front+.125,y-.007,z,.323,.027,.237,i%3===0?0x7d9f47:0xb0614d)
    m.box(front+.204,y-.055,z,.174,.036,.136,ivory)
    for(let k=0;k<5;k++)m.box(front+.223-k*.051,y+.058,z,.013,.007,.203,0x895527,0,-.153)
  }
  r.counter('Order a CEIT coffee',-32.568,85.857,'coffee')
  r.counter('Order a panini',-32.546,83.033,'meal')
  // Small public dining room behind the angled return (2027).
  for(const [x,z] of [[-38.021,89.847],[-35.371,89.494],[-38.039,92.197],[-35.476,92.079]]){
    m.post(x,.017,z,.044,.238,ink,10)
    m.post(x,.053,z,.671,.046,silver,8,.046,STEEL)
    m.post(x,.707,z,.074,.491,0xb88a57,17,.49,WOOD)
    cup(m,x+.085,.782,z-.219)
    for(const s of [-1,1]){
      r.prop('chair-green',x+s*.689,z,-s*half)
      r.block(x+s*.689,z,.43,.493,0,.826,false)
    }
    r.block(x,z,.88,.85,0,.788,false)
  }
  soffit(r,-36.523,91.474,5.285,6.422,3.193,2,3)
  m.box(-39.16,1.757,91.449,.111,1.115,2.941,0x684329,WOOD)
  plaque(r,'CEIT Bulletin',-39.096,1.765,91.449,2.856,1.056,half)
}
