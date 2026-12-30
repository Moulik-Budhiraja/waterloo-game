import {callButtons} from './things/reach-and-press/surfaces.ts'
import type {Room} from './room.ts'
import {boxRing,local,type Ring} from './geo.ts'
import {CARPET,GLASS,LIGHT,PAINT,PLASTER,STONE,STEEL,TILE,WOOD} from './mesh.ts'
import {half,pi,ink,ivory,silver,book,cup} from './furniture.ts'
import {partitions,perimeter} from './measured.ts'
import {guard} from './stairs.ts'
import {storeys} from './levels.ts'
import {glassPanels} from './eng-glazing.ts'
import {longLight,screen} from './eng-atrium.ts'
import {sixRise} from './eng-six-plan.ts'
import {cornerStairs,sixCores} from './eng-six-stairs.ts'

const concrete=0xaba699,blue=0x122f67,grey=0x434747
const near=(x:number,y:number,d=.15)=>Math.abs(x-y)<d

function partitionsSix(r:Room){
  const skip=(x:number,z:number,w:number,d:number)=>{
    if(x< -27.072&&Math.abs(z)<12.1&&(r.level<=2||x> -28.127))return true
    if(x< -21.98&&x> -22.49&&z> -2.149&&z<3.745)return true
    if(x> -27.181&&x< -22.614&&Math.abs(z)>13.697)return true
    for(const {x:a,s} of sixCores){
      if(x>a-.531&&x<a+3.611&&(z-.028)*s>14.024&&(z-.028)*s<17.749)return true
    }
    return false
  }
  partitions(r,{
    color:0xe4e1d9,trim:grey,wood:0xc6ad87,skip,
    door:(x,z)=>{
      if(x< -22.34&&Math.abs(z)>13.71)return 'omit'
      if(near(Math.abs(z),13.876,.088)&&(near(x,-20.952)||near(x,16.875)))return 'open'
      if(near(x,-17.128,.096)&&near(Math.abs(z),12.75,.584))return 'open'
      return 'closed'
    }
  })
  glassPanels(r,{skip})
  if(r.level===1)for(const [x,z] of [[-18.535,-11.617],[-19.115,11.674]]){
    // The two first-floor service return doors have no swing arc.
    r.m.box(x,1.114,z,1.027,2.245,.123,0xc6ad87,WOOD)
    r.m.box(x,(r.h+2.235)/2,z,1.027,r.h-2.235,.183,0xe4e1d9,PLASTER)
    r.m.box(x+.326,.925,z+.091*Math.sign(z),.176,.067,.053,silver,STEEL)
    r.wall([x-.507,z],[x+.507,z],.082,r.h)
  }
}

function elevator(r:Room){
  const {m,level,h}=r,c=.815,x=-22.024
  // Both cars share the cobalt tile return behind the wood screen.
  const [u,v]=r.world(x-.466,c)
  r.lift={name:'Engineering 6',x:u,z:v,angle:r.yaw-half,stops:storeys(r.l),home:1}
  r.elevators.push(r.lift)
  callButtons(r,r.lift,x,c,-half,0,.146,[.973,1.175],.08,.04)
  r.block(x+1.044,c,2.109,5.662,0,h)
  m.box(x+1.062,h*.5,c,2.102,h,5.664,concrete,STONE)
  m.frame(x,0,c,-half,()=>{
    m.box(0,h*.5,0,5.731,h,.058,blue,TILE)
    for(let i=0;i<19;i++)m.box((i-9)*.296,h*.5,.032,.007,h,.005,0x132546)
    for(let j=0;j<h/.296;j++)m.box(0,j*.296,.032,5.717,.007,.006,0x10294b)
    for(const s of [-1,1]){
      const p=s*1.401
      m.box(p,1.237,.044,1.627,2.476,.075,0x9c9c94,STEEL)
      m.box(p,1.187,.083,1.543,2.385,.031,ink)
      for(const k of [-1,1]){
        m.box(p+k*.373,1.186,.106,.742,2.381,.02,0x71787c,STEEL)
        m.box(p+k*.373,1.426,.122,.137,.161,.017,ink)
        r.label(String(level),p+k*.373,1.426,.134,.079,.097,0,ink,ivory)
      }
      m.box(p,2.417,.119,1.313,.035,.028,0xe7e6dc,LIGHT)
    }
    m.box(0,1.061,.055,.148,.493,.091,silver,STEEL)
    for(const y of [.953,1.155])m.post(0,y,.105,.04,.041,ink,8)
  })
}

// The second-floor balcony and the first-floor atrium are visible together.
// Image reference: Wikimedia Commons, University of Waterloo Engineering 6
// Building foyer. White cylinders, bare slabs and a timber-screen lift wall.
function atrium(r:Room){
  const {m,h,level:n}=r
  const base=n===2?-sixRise:0,double=n<=2,top=double?sixRise+h:h
  const z0=.028
  if(n===1)m.slab(boxRing(-26.418,z0,3.99,22.21,0),sixRise+h,0xada595,STONE,[],true)
  if(n===2)m.horizontal(-26.417,base+.018,z0,4.073,22.202,0x686861,TILE)
  const Y=n===1?sixRise:0
  if(double){
    guard(r,-24.474,Y,z0,22.084,half)
    for(const s of [-1,1])guard(r,-26.444,Y,z0+s*11.059,3.955)
    m.box(-24.412,Y-.168,z0,.135,.347,22.112,0x929d96,STEEL)
    for(const s of [-1,1])m.box(-26.399,Y-.168,z0+s*11.059,3.951,.337,.135,0x929d96,STEEL)
    if(n===1){
      m.box(-23.329,Y-.153,z0,2.118,.243,22.18,0xd0cec2,PLASTER)
      m.box(-22.158,Y+1.867,z0,.122,3.824,22.601,0xa47546,WOOD)
    }else{
      m.box(-22.158,base+2.018,z0,.125,4.216,22.601,0xa47546,WOOD)
      for(const s of [-1,1])m.box(-26.288,base+1.941,z0+s*11.069,3.753,3.899,.062,0xa0aea7,GLASS)
    }
  }
  if(n===1)r.headroom=(x,z)=>x< -24.43&&Math.abs(z)<11.066?top:h
  for(let i=0;i<5;i++){
    const z=z0+(i-2)*5.724
    m.post(-27.555,base,z,top,.351,concrete,20,.351,STONE)
    if(double){
      m.post(-27.555,base+3.703,z,.493,.375,0xa9aba5,20,.375,STEEL)
      m.post(-27.555,base+2.992,z,.713,.363,0x7a7e7a,20,.363,STEEL)
    }
    r.barriers.circle(...r.world(-27.555,z),.361,r.y-.116,r.h)
  }
  // Timber slats either side of the porcelain-tiled elevator bay.
  for(const [start,end] of [[-11.537,-2.059],[3.686,4.144],[5.289,11.546]]){
    const w=end-start,z=(start+end)*.5
    m.box(-22.259,h*.5,z,.076,h,w,0x543824,WOOD)
    for(let j=0;j<52;j++)m.box(-22.313,.069+.072*j,z,.046,.047,w,0xb48146,WOOD)
    m.box(-22.314,.055,z,.071,.117,w,silver,STEEL)
    r.wall([-22.264,start],[-22.264,end],.069,h)
  }
  m.box(-23.318,h-.195,z0,2.215,.379,22.998,0xd7d7d3,PLASTER)
  for(let k=0;k<10;k++)m.post(-23.326,h-.395,-10.137+2.262*k,.021,.092,0xffeacb,10,.092,LIGHT)
  for(let k=0;k<8;k++){
    const z=z0+(k-3.5)*2.859,y=base+top
    m.tube([-26.601,y-.089,z],[-24.47,y-.089,z],.023,.023,0x332e25,6)
    m.post(-25.817,y-.961,z,.982,.017,0x666965,5)
    m.post(-25.817,y-1.634,z,.735,.224,ivory,12,.224,PAINT)
    m.post(-25.817,y-1.653,z,.037,.217,0xffe4b9,12,.217,LIGHT)
  }
  if(n===1){
    m.horizontal(-25.318,.012,z0,6.072,27.12,0x777570,TILE)
    // Seven backless benches in the window bays. Leave the two column
    // service bands and the bin at the end clear of each seating group.
    for(const [i,z] of [-9.917,-7.228,-4.186,-1.489,1.578,4.277,7.289].entries()){
      const x=-27.184
      m.box(x,.454,z,.547,.097,1.736,0xc59b6c,WOOD)
      m.box(x,.394,z,.43,.047,1.678,0x5e5853,STEEL)
      for(const s of [-1,1])m.box(x,.208,z+s*.633,.431,.409,.071,0x81868a,STEEL)
      r.block(x,z,.53,1.738,0,.497,false)
      if(i===2||i===5)r.patron('seated',x+.061,z,half)
      else r.seat(x+.061,z,half)
    }
    m.box(-27.553,.488,10.447,.819,.939,1.033,grey,STEEL)
    m.box(-27.553,.966,10.447,.838,.043,1.059,0x838789,STEEL)
    m.post(-27.55,.987,10.705,.017,.143,ink,12)
    r.block(-27.553,10.447,.825,1.049,0,.989,false)
    r.patron('talk',-23.669,-8.717,.181)
    r.patron('talk',-23.444,-7.314,pi+.133)
  }
  r.zone(n===1?'Engineering 6 Atrium':'Engineering 6 North Common',-25.249,z0,6.296,27.006)
  elevator(r)
}

function study(r:Room){
  const {m,level:n}=r
  // The fifth floor omits the last two-place desk near the office.
  const rows=[-10.306,-7.878,-4.549,-2.117,1.179,3.579]
  for(const [i,z] of rows.entries()){
    if(i===5&&n===5)break
    const count=i===3||i===4?2:1,w=count===2?2.073:1.211,x=-28.087+w*.5
    m.box(x,.732,z,w,.057,1.205,0xd1bf9c,WOOD)
    for(const u of [-1,1])for(const v of [-1,1])
      m.box(x+u*(w*.5-.129),.345,z+v*.469,.053,.715,.053,grey,STEEL)
    r.block(x,z,w,1.212,0,.756,false)
    for(const s of [-1,1])for(let j=0;j<count;j++){
      // Pull the window-side chair out beside a column rather than
      // through it. Each table stays on its plotted footprint.
      const v=z+s*.769,a=s===1?pi:0
      const nearPost=Math.abs(v-.028-5.724*Math.round((v-.028)/5.724))<.629
      const u=x+(j-(count-1)*.5)*.783+(nearPost?.341:0)
      r.prop('chair-grey',u,v,a)
      if(((i*2+n+j)*3+s)%5===0){
        r.patron('study',u,v,a)
        r.prop('laptop',u,z+s*.287,a,.762,.832)
      }else r.seat(u,v,a)
    }
    if(i===1||i===3)book(m,x,.777,z,-.359,0x284651)
    if(i===4||i===2)cup(m,x-.219,.765,z+.062)
  }
  r.zone('Study '+n+'802A',-26.765,-3.442,2.884,15.901)
}

function vestibules(r:Room){
  const {m,h}=r
  for(const s of [-1,1]){
    const z=.026+s*13.925,x=-24.876
    screen(r,x-1.575,z,1.278)
    screen(r,x+1.575,z,1.278)
    m.box(x,(h+2.487)*.5,z,1.891,h-2.487,.077,0x6d8188,GLASS)
    m.box(x,2.498,z,1.922,.094,.148,silver,STEEL)
    m.box(x,2.609,z,1.962,.132,.214,grey,STEEL)
    for(const d of [-1,1]){
      m.box(x+d*.937,1.26,z,.061,2.513,.092,silver,STEEL)
      m.box(x+d*.694,2.487,z,.218,.131,.077,ink)
    }
    m.horizontal(x,.021,z+s*1.461,3.279,2.754,0x313636,CARPET)
    r.label('EXIT',x,2.947,z-s*.131,.536,.226,s===1?pi:0,0x196948,ivory)
  }
}

export function engineeringSix(r:Room){
  const {m,h,level:n}=r,below:Ring[]=[],above:Ring[]=[]
  const opening=boxRing(-26.409,.028,3.943,22.071,0)
  if(n===1)above.push(opening)
  if(n===2)below.push(opening)
  cornerStairs(r,below,above)
  r.floorVoids.push(...below)
  m.slab(r.outer,0,0x969792,TILE,below)
  m.slab(r.outer,h,0xd0ccc4,PLASTER,above,true)
  partitionsSix(r)
  perimeter(r)
  atrium(r)
  if(n>=4)study(r)
  if(n===1)vestibules(r)
  for(const s of [-1,1]){
    const z=.028+s*12.746
    for(let j=0;j<12;j++)longLight(r,-20.97+j*3.645,z,3.302,h-.146)
  }
  for(let j=0;j<7;j++)longLight(r,16.793,-9.64+j*3.238,2.871,h-.113,half)
}
