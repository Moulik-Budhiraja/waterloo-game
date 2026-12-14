import {half,pi,silver,ivory,ink} from './furniture.ts'
import {inRing,local,type Ring} from './geo.ts'
import {FORMWORK,LIGHT,PANEL,PAINT,PLASTER,STEEL,TILE,UPHOLSTERY,WOOD} from './mesh.ts'
import type {Room} from './room.ts'

// STC basement column centres come from the structural grid. The two
// round benches and mirrored wall seats follow the 0060 entry tour.
const columns=[
  [-202.67,116.86],[-193.26,116.86],[-183.86,116.86],[-174.45,116.86],
  [-183.86,119.73,1.174],[-174.45,119.73],[-174.45,126.02,1.343],
  [-179.35,126.06],[-174.45,133.99]
]
const soffit=3.521,ash=0xc8bfb3,navy=0x1f4371,timber=0xd8a75a
const hall:Ring=[
  [-205.49,116.49],[-205.49,117.477],[-202.942,117.477],
  [-188.68,127.038],[-180.717,132.69],[-169.104,140.456],
  [-166.278,140.456],[-166.278,116.49]
]

function island(r:Room,x:number,z:number,radius:number){
  const {m}=r
  const count=radius>1.24?10:8
  for(const i of [0,1]){
    const y=.159+i*.177,h=i?.106:.177
    m.post(x,y,z,h,radius,i?0x999791:navy,40,i?radius-.038:radius,UPHOLSTERY)
  }
  for(let j=0;j<count;j++){
    const a=pi*2*j/count
    m.post(...foot(x,z,a,radius-.093),.173,.039,silver,7,.036,STEEL)
    r.seat(...local(x,z,a,0,radius-.225),a)
  }
  for(const a of [0,pi]){
    const [u,v]=local(x,z,a,0,(radius+.3)/2)
    m.box(u,.34,v,.024,.206,radius-.279,0x363638,STEEL)
  }
  r.barriers.circle(...r.world(x,z),radius-.042,r.y-.05,.507,false)
}
function foot(x:number,z:number,a:number,d:number):[number,number,number]{
  const [u,v]=local(x,z,a,0,d)
  return [u,0,v]
}

function bench(r:Room,x:number,z:number,w:number,a=0){
  const {m}=r
  m.frame(x,0,z,a,()=>{
    m.box(0,.223,0,w,.43,.584,timber,WOOD)
    m.box(0,.442,0,w+.013,.031,.602,0xeac479,WOOD)
    m.box(0,.031,0,w-.114,.062,.493,ink)
    for(const s of [-1,1])m.box(s*(w/2-.041),.226,.291,.008,.43,.01,0xac8347,PAINT)
    const n=Math.floor(w/.743)
    for(let j=0;j<n;j++)r.seat(...local(x,z,a,w*((j+.5)/n-.5),.093),a)
  })
  r.block(x,z,w,.589,a,.458)
}

function recycling(r:Room,x:number,z:number,a:number){
  r.m.frame(x,0,z,a,()=>{
    const {m}=r
    for(let i=0;i<3;i++){
      const u=(i-1)*.518,c=[0x435a49,0x235679,0x494442][i]
      m.box(u,.555,0,.509,1.095,.593,0x262832,STEEL)
      m.box(u,1.231,-.27,.507,.324,.048,c,STEEL)
      m.box(u,1.111,0,.438,.034,.527,silver,STEEL)
      m.box(u,1.128,.037,.343,.01,.254,ink)
      m.face(u,.792,.298,.406,.195,c,PAINT)
      for(const v of [0,.094,-.094])m.face(u+v,.793,.303,.065,.074,ivory,PAINT)
      for(const y of [.497,.454,.411])m.face(u,y,.298,.311,.013,ivory,PAINT)
    }
  })
  r.block(x,z,1.552,.601,a,1.134)
}

function ceiling(r:Room){
  const {m}=r,previous=r.headroom!
  r.headroom=(x,z,y)=>inRing(x,z,hall)?soffit:previous(x,z,y)
  m.slab(hall,soffit,0xe8e5df,PANEL,[],true)
  // Keep the open gallery and the two stair flights full height.
  m.box(-185.956,4.908,116.499,39.053,2.801,.13,0xd8d5cd,PLASTER)
  m.box(-185.956,3.497,116.547,39.053,.107,.162,ash,STEEL)
  for(const z of [118.352,121.382,124.412,127.442,130.472,133.502,136.532,139.562]){
    for(let x=-167.944;x> -204;x-=3.042){
      if(!inRing(x,z+.731,hall))continue
      m.box(x,soffit-.024,z,.629,.04,1.235,0xc8c7c1,STEEL)
      for(const u of [-.161,.161])m.box(x+u,soffit-.051,z,.229,.013,1.157,0xfff8e7,LIGHT)
    }
  }
  // The long light well runs along the transfer girder at the courtyard.
  for(const x of [-178.633,-174.722])m.box(x,soffit-.078,126.88,.08,.169,13.734,ash)
  m.box(-176.678,soffit-.074,120.039,3.969,.163,.087,ash)
}

export function lowerFoyer(r:Room){
  const {m}=r
  ceiling(r)
  for(const [x,z,radius] of columns){
    m.post(x,0,z,soffit,.321,0xc8bfb3,22,.321,FORMWORK)
    m.post(x,.006,z,.094,.326,0x66635c,20,.326,STEEL)
    r.barriers.circle(...r.world(x,z),.316,r.y-.06,soffit+.07,true)
    if(radius)island(r,x,z,radius)
  }
  // White and grey tile strips lead to the pairs of lower lecture doors.
  for(const [u,v,w,d,c] of [
    [-185.223,121.421,20.648,1.173,0xe1dfd9],[-184.614,123.452,11.347,.567,0xcac3b7],
    [-170.862,129.51,7.25,1.17,0xe8e6dc],[-171.419,130.973,8.364,.594,0x90908c],
    [-171.037,132.169,9.092,.608,0xe1ddd6],[-170.382,133.651,8.054,.559,0x959592],
    [-170.189,134.552,7.682,1.197,0xeeeae1]
  ])m.horizontal(u,.007,v,w,d,c,TILE)
  for(const x of [-176.066,-171.521,-169.038])bench(r,x,114.43,2.311)
  for(const x of [-196.482,-198.963,-201.446])bench(r,x,114.43,2.311)
  const a=-.594
  bench(r,-172.098,137.289,3.808,a+pi)
  recycling(r,-166.819,119.666,-half)
  recycling(r,-174.537,135.564,a+pi)
  recycling(r,-182.579,126.298,a+pi)
  // Horizontal formwork joints under the study gallery.
  m.face(-172.642,1.46,114.094,11.091,2.907,ash,FORMWORK)
  m.face(-199.184,1.46,114.094,12.363,2.907,ash,FORMWORK)
  for(const x of [-168.696,-169.949,-171.202,-172.455,-173.708,-174.961,-176.214,-177.467])
    m.box(x,1.468,114.099,.014,2.853,.016,0xa69e92)
  for(const x of [-188.642,-173.245]){
    m.box(x,2.53,116.628,.391,.239,.079,ivory,PAINT)
    r.label('EXIT',x,2.531,116.671,.371,.197,0,0xb12b28,ivory)
  }
}

export function lowerGallery(r:Room){
  const {m}=r
  // Five pairs of opposed chairs and individual tables on STC-MB.
  for(const x of [-181.95,-179.15,-176.35,-172.52,-169.73]){
    const z=111.519
    m.box(x,.737,z,1.187,.064,1.183,0xcab494,WOOD)
    m.post(x,.024,z,.686,.061,silver,9,.061,STEEL)
    m.post(x,0,z,.043,.347,0x57565a,18,.342,STEEL)
    r.block(x,z,1.192,1.167,0,.774)
    for(const side of [-1,1])r.prop('chair-blue',x+side*.848,z,-side*half)
  }
}
