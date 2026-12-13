import {LIGHT,PANEL,PLASTER,STEEL,STONE,TILE,type V} from './mesh.ts'
import {half,pi,silver} from './furniture.ts'
import {edgeFrame} from './layout.ts'
import {local,type Pt} from './geo.ts'
import {flight,guard} from './stairs.ts'
import {gridLights,white,graphite} from './shoproom.ts'
import {barberPole,chairs,deskBell,stylingStation,wall} from './city-icon-service.ts'
import {service} from './foodrow.ts'
import {groundFood,foodie} from './city-linden-food.ts'
import type {Room} from './room.ts'

const mezzanine=3.84,rail=0x657375,marine=0x265978
const west=-.594,east=-10.122,north=9.213,south=-.562
const atrium:Pt[]=[[east,south],[west,south],[west,north],[east,north]]

// The Lester stair turns on a square half landing. Bind all three walking
// surfaces on both levels so changing ownership halfway up does not interrupt
// a descent. Only one storey draws the continuous handrails and stringers.
function gallery(r:Room){
  const {m,ground}=r
  const offset=ground?0:-mezzanine
  const stair={lower:1,width:1.668,landing:0,brushed:true,glazed:true,draw:ground,edge:rail}
  flight(r,{...stair,from:[-4.718,4.022],to:[-7.983,4.022],level:1,pair:true,y:offset,rise:1.804,steps:5})
  r.stairs.push({bottom:r.world(-8.818,4.862),top:r.world(-8.818,3.18),lower:1,level:1,
    width:1.693,landing:0,rise:0,y:r.y+offset+1.804})
  flight(r,{...stair,from:[-8.818,3.193],to:[-8.818,-.587],y:offset+1.804,rise:2.036,steps:6})
  for(const [x,z,a] of [[-8.818,4.856,0],[-9.654,4.021,half]]){
    if(ground)guard(r,x,1.804,z,1.684,a)
    r.barriers.line(r.world(...local(x,z,a,-.843,0)),r.world(...local(x,z,a,.843,0)),.082,
      r.y+offset-.1,r.y+offset+2.989,true,r.l)
  }
  if(ground){
    m.box(-8.818,1.677,4.022,1.688,.254,1.69,rail,STONE)
    // Close the low space under the staircase and retain the narrow ATM bay.
    m.box(-8.911,.772,2.083,2.261,1.557,4.443,white,PLASTER)
    m.box(-8.911,1.695,1.29,2.261,1.494,2.856,white,PLASTER)
    r.block(-8.911,2.083,2.27,4.453,0,1.57)
    m.box(-7.368,.934,.384,.664,1.86,.721,0x292931)
    m.box(-7.365,1.639,.754,.591,.252,.06,0x1b2144)
    r.label('ATM',-7.365,1.633,.792,.527,.201,0,0x1b2144,0xdcffbd)
    m.box(-7.368,1.14,.782,.477,.297,.048,0x516e83,LIGHT)
    m.box(-7.368,.981,.858,.524,.117,.287,graphite,STEEL)
    for(const y of [.391,.717])m.box(-7.368,y,.751,.348,.041,.079,silver)
    r.block(-7.368,.441,.671,.853,0,1.863)
    r.column(-6.217,-.695,white,.462)
    r.label('UNIVERSAL AVE',-6.179,3.943,-.382,1.863,1.01,0,marine,white,'shop')
  }else{
    const x=(west+east)/2,z=(south+north)/2
    guard(r,x,0,north,west-east)
    guard(r,west,0,z,north-south,half)
    guard(r,east,0,z,north-south,half)
    guard(r,(west-7.977)/2,0,south,west+7.977)
    guard(r,(east-9.655)/2,0,south,-east-9.655)
    for(const [u,v,w,d] of [[x,north,west-east,.116],[west,z,.116,north-south],[x,south,west-east,.116]]){
      m.box(u,-.074,v,w,.149,d,white,PLASTER)
    }
  }
}
function directory(r:Room){
  const {m}=r
  m.frame(4.292,0,11.465,0,()=>{
    m.box(0,1.787,0,4.914,2.171,.108,graphite)
    m.box(0,2.615,.047,4.934,.037,.089,0xffebc5,LIGHT)
    r.label('LINDEN SQUARE',-1.396,2.235,.064,1.739,.497,0,graphite,white,'shop')
    r.label('203 LESTER',1.355,2.258,.064,1.729,.214,0,graphite,white)
    for(const [i,name] of ['Song’s Lamian','嘿 · 鐵板堂','CoCo','Lily Turkish Cuisine','YANG YUM'].entries()){
      r.label(name,.376+(i-2)*.834,1.622,.065,.791,.492,0,0x212224,white,'shop')
    }
    for(const [i,name] of ['Foodie Fruitie','ANDREW NURI','UNIVERSAL AVE'].entries()){
      r.label(name,.376+(i-1)*1.388,1.054,.065,1.331,.491,0,0x212224,white,'shop')
    }
    for(const [i,y] of [1.622,1.054].entries())r.label('0'+(1+i),-2.065,y,.062,.483,.445,0,white,graphite)
  })
  r.plant(1.118,11.853,true,1.11)
  r.plant(9.601,15.895,true,1.201)
  r.label('Food court',9.963,2.167,12.784,2.124,.372,-half,graphite,white)
  m.box(10.058,2.167,12.784,.132,.479,2.253,graphite)
}
function foyer(r:Room){
  const {m,l}=r
  for(const [i,[x,z]] of r.entrances.entries()){
    const a=l.doors[i].yaw-r.yaw
    r.carpet(...local(x,z,a,0,-.838),l.doors[i].w+.291,1.643,0x3b3937,a)
    m.frame(x,0,z,a,()=>{
      m.box(0,2.682,-.168,.523,.262,.29,white)
      r.label('EXIT',0,2.681,-.322,.469,.214,pi,0x9d2223,0xfffbe7)
    })
  }
  // The floor stripe and exposed steel duct both follow the long aisle.
  for(const x of [-4.233,-1.303])r.carpet(x,-1.424,.216,30.328,0x92867a,0,TILE,.006)
  const duct=(a:V,b:V)=>m.tube(a,b,.229,.229,0xb1b1af,16,STEEL)
  duct([.218,3.379,-15.89],[.218,3.379,11.094])
  for(const z of [-12.16,-6.771,-4.115,2.33,6.67,11.101]){
    duct([.218,3.379,z],[6.941,3.379,z])
    m.box(.022,3.379,z,1.394,.269,.064,rail,STEEL,half)
    for(let k=0;k<8;k++)m.box(-.021,3.378,z+.129*(k-3.5),.047,.264,.024,silver)
  }
  gridLights(r,4.421,5.574,8.455,16.83,4,6,0xffeed4)
  gridLights(r,.831,-8.569,19.146,15.615,7,6)
  for(let i=0;i<6;i++){
    const z=-1.481-2.619*i
    m.post(-2.726,2.803,z,.902,.014,graphite,6)
    m.post(-2.726,2.631,z,.196,.377,0xffedcf,16,.588,LIGHT)
    m.post(-2.726,2.819,z,.174,.589,white,16,.341)
  }
  r.column(-.451,8.936,0xdad7cb,.206,true)
}
function studio(r:Room){
  const {m}=r
  wall(r,[-1.729,-16.776],[-1.729,-7.739],0x363a3c)
  wall(r,[7.627,-16.776],[7.627,-7.739],0x363a3c)
  r.carpet(2.942,-12.183,9.125,8.911,0x807269,0,TILE)
  for(const [i,x] of [-.426,1.846,4.118,6.39].entries())stylingStation(r,x,-16.663,0,i===1)
  for(const x of [-1.64,7.551])m.box(x,1.543,-7.71,.146,3.074,.279,graphite)
  m.box(2.941,2.838,-7.71,9.291,.852,.298,graphite)
  r.label('ANDREW NURI',2.938,2.85,-7.551,3.16,.781,0,graphite,white,'shop')
  service(r,4.527,-9.033,3.21,0,0x5a4434,white)
  barberPole(r,3.277,-8.975)
  r.prop('register',5.34,-9.133,0,.982,.84)
  r.patron('counter',5.214,-9.913,.148)
  chairs(r,-1.14,-10.68,half,4)
  r.plant(6.932,-8.603)
  r.zone('Andrew Nuri Hair Studio',2.98,-11.981,9.119,9.532)
}
function reception(r:Room){
  const {m}=r
  wall(r,[3.514,14.163],[3.514,16.752])
  wall(r,[3.516,14.129],[6.275,14.129],marine)
  m.box(4.905,2.293,14.038,2.317,1.143,.105,marine)
  r.label('UNIVERSAL AVE',4.903,2.293,13.977,2.223,1.074,pi,marine,white,'shop')
  service(r,5.008,12.576,2.611,pi,marine,white)
  deskBell(r,5.747,12.524,pi)
  r.prop('register',4.269,12.536,pi,.982,.809)
  r.patron('counter',4.471,13.361,pi-.12)
  r.plant(3.095,13.461,false)
  chairs(r,9.697,13.621,-half,4)
  r.label('Reception',8.404,2.433,16.747,2.073,.411,pi,marine,white)
  r.zone('Universal Ave Dental',6.532,13.412,7.433,6.213)
}

// Reference points are the two portals, the atrium and the street glazing.
// Interior partitions beyond the gallery are estimates using published
// tenant photos, unit numbers and the ground-level storefront sequence.
export function linden(r:Room){
  const {m,outer,ground}=r
  r.h=ground?3.702:4.671
  if(!ground){
    r.holes=[atrium]
    r.floorVoids=[atrium]
  }else r.headroom=(x,z)=>x<west&&x>east&&z<north&&z>south?8.511:r.h
  m.slab(outer,0,0xddcfc1,TILE,r.floorVoids)
  m.slab(outer,r.h,0xf0eae4,PANEL,ground?[atrium]:[],true)
  for(const e of edgeFrame(outer).slice(1,3)){
    m.frame(e.x,0,e.z,e.yaw,()=>{
      m.box(0,r.h/2,-.037,e.length,r.h,.121,white,PLASTER)
      m.box(0,.073,-.109,e.length,.147,.061,graphite)
    })
  }
  gallery(r)
  r.elevator(8.698,9.108,0,false,[1,2],'Linden Square')
  if(ground){
    foyer(r)
    groundFood(r)
    directory(r)
  }else{
    gridLights(r,.139,-1.034,20.035,31.844,7,10)
    studio(r)
    reception(r)
    foodie(r)
  }
}
