import {callButtons} from './things/reach-and-press/surfaces.ts'
import {museumLeavesAt} from './eng-east-leaves.ts'
import {museumLink,throughLift,inLink} from './eng-physics-link.ts'
import {museumGallery} from './eng-earth-gallery.ts'
import {dinoPit} from './eng-earth-dino.ts'
import {cobalt} from './eng-earth-mine.ts'
import {domtar,foyerLanding} from './eng-earth-foyer.ts'
import {domtarEntry} from './eng-earth-door.ts'
import {brickReturn,domtarReturn,lowWall,overDoors,upperGlass,windowHeater} from './eng-earth-lobby.ts'
import {roofGarden} from './eng-earth-patio.ts'
import {boxRing,distSq,inRing,local,type Pt,type Ring} from './geo.ts'
import {half,pi,ivory,ink} from './furniture.ts'
import {LIGHT,PLASTER,STEEL,STONE,TILE} from './mesh.ts'
import type {Room} from './room.ts'
import {partitions,perimeter} from './measured.ts'
import {glassPanels} from './eng-glazing.ts'
import {domtarFloor,gallerySoffit} from './eng-east-plan.ts'
import {earthFlights,earthCores,timeWalk,atriumVoid,highVoid,northVoid,lobbyPlate} from './eng-earth-stairs.ts'
import {earthHall,lecture1015} from './eng-earth-hall.ts'
import {inCore} from './eng-stairs.ts'
import {longLight,screen} from './eng-atrium.ts'

const same=(a:number,b:number,d=.079)=>Math.abs(a-b)<d
const inside=(x:number,z:number,a:number,b:number,c:number,d:number)=>x>a&&x<c&&z>b&&z<d

function galleries(r:Room){
  const {level:n}=r
  const landing=n>=1&&n<=3&&r.l.joints?.some(j=>j.peer.b.ref==='PHY')
  const skip=(x:number,z:number,w:number,d:number)=>{
    if(landing&&inLink(x,z,w,d))return true
    if(n<=1){
      if(n===1&&x< -49.95&&(same(z,108.755,.03)||inside(x,z,-70.4,107.636,-69.234,107.948)))return true
      if(n===1&&(inside(x,z,-26.23,80.788,-23.377,97.311)||inside(x,z,-39.09,103.402,-35.103,105.386)||inside(x,z,-32.654,98.491,-27.287,104.963)))return true
      if(n===1&&same(x,-36.365)&&same(z,106.95,.186))return true
      if(n===1&&inside(x,z,-36.978,75.204,-28.978,83.927))return true
      if(same(z,66.235)&&x> -24&&x< -16)return true
      if(inRing(x,z,earthHall)||inside(x,z,-38.29,94.68,-33.83,n===0?99.133:101.678))return true
      if(inside(x,z,-26.98,55.51,-19.62,66.96))return true
      if(inside(x,z,-31.64,94.06,-28.24,100.65))return true
    }
    if((n===2||n===3)&&inside(x,z,-51.021,99.958,-49.366,108.256))return true
    if(n===3&&inside(x,z,-51.946,90.632,-34.929,107.487))return true
    if(n===2&&inside(x,z,-37.296,81.333,-32.531,87.486))return true
    if(n===2&&inside(x,z,-31.856,81.031,-23.829,104.837))return true
    if(n===2&&inside(x,z,-49.88,108.25,-45.169,110.717))return true
    if(n>0&&inside(x,z,-18.816,69.074,-15.867,74.795))return true
    if(n<=3&&inside(x,z,-23.323,109.287,-19.72,112.518))return true
    if(n>=2){
      if(inside(x,z,-35.389,69.561,-32.677,73.16)||inside(x,z,-19.397,110.142,-16.443,114.113))return true
      if(same(z,112.53,.153)&&same(x,-19.47,.125)&&w>.687)return true
      if(n===4&&same(x,-23.775,.151)&&same(z,112.33,.233))return true
      if(inside(x,z,-35.272,74.111,-34.025,74.974))return true
    }
    if(n===3&&(inside(x,z,-.092,90.716,3.138,92.332)||inside(x,z,-72,107.608,-67.071,109.111)))return true
    return earthCores.some(c=>n>=(c.first??1)&&n<=c.top&&inCore(c,x,z))
  }
  partitions(r,{cladding:.445,
    color:0xe2ded0,trim:0x828077,wood:0xaa7053,skip,
    // The plan line over the north doors is glass below its bulkhead.
    sill:(x,z)=>n===2&&same(z,57.16)&&inside(x,z,-21.7,57,-18.4,57.3)?upperGlass.head:0,
    // Low block wall beside the ramp, 1 m above the landing. Its end post
    // was drawn as a white column the full height of the floor.
    paint:(x,z)=>n===1&&inside(x,z,-27.45,59.7,-26.5,64.15)?0x84837a:0,
    top:(x,z,w)=>n===1&&w>.8&&same(z,59.7455,.02)&&same(x,-26.98,.05)?lowWall:r.h,
    paintDoor:(x,z)=>n===2&&same(x,-21.37)&&z>94.767&&z<97.172?0x9f251c:undefined,
    door:(x,z)=>{
      if(landing&&inLink(x,z,0,0))return 'omit'
      if(n===0&&same(x,-24.07)&&same(z,104.55))return 'open'
      if(n===1){
        if(same(x,-48.104,.602)&&same(z,107.447,.13))return 'omit'
        if(same(z,59.24)&&same(x,-20.8,.613))return 'omit'
      }
      if(n===2){
        if(same(z,76.1)&&same(x,-34.4))return 'open'
        if(same(x,-18.15)&&same(z,107.83))return 'open'
        if(inside(x,z,-49,108.28,-45.43,110.61))return 'omit'
        if(same(z,117.4)&&same(x,-47.844,.504))return 'open'
        if(same(x,-34.36)&&same(z,94.28))return 'open'
      }
      if(n===5&&same(z,106.54)&&same(x,-11.015,.5))return 'open'
      if(n===3&&same(z,107.87)&&same(x,-36.51,.58))return 'open'
      if(n===3&&same(x,-61.2)&&same(z,109.365,.55))return 'open'
      if(n>=2&&inside(x,z,-35.331,74.33,-34.204,74.81))return 'open'
      if(n>=2&&inside(x,z,-19.194,109.253,-16.348,110.583))return 'open'
      if(n>=2&&inside(x,z,-19.434,110.583,-16.388,114.161))return 'omit'
      return 'closed'
    }
  })
  glassPanels(r,{skip,edge:.338})
  // The lobby window is two storeys high. No floor or skirting crosses it.
  perimeter(r,false,e=>n===2&&same(e.z,57.132,.1)&&same(e.x,-24.461,.2))
}

function shafts(r:Room){
  const {level:n}=r
  if(n>0)r.elevator(-18.439,71.979,-half,true,[1,2,3,4,5],'EIT north',.581)
  if(n>3)return
  if(n===0){
    r.elevator(-21.52,109.534,pi,false,[0,1,2,3],'Museum',.833)
    throughLift(r,r.elevators[r.elevators.length-1])
    return
  }
  // The arrows on 1817 and 2815 continue through the car. A second
  // door at the back serves the narrow passage to the Physics building.
  const {m,h}=r,x=-21.52,z=110.935
  const [X,Z]=r.world(x,z)
  const origin={x:X,z:Z,angle:r.yaw+pi,stops:[0,1,2,3],name:'Museum',home:1}
  throughLift(r,origin)
  r.elevators.push(origin)
  m.frame(x,0,z,0,()=>{
    m.horizontal(0,.014,0,2.68,2.862,0x585b59,TILE)
    m.box(0,2.524,0,2.951,.089,2.878,ink,STEEL)
    m.box(0,2.466,0,1.677,.041,1.883,0xfffaeb,LIGHT)
    for(const side of [-1,1]){
      m.box(side*1.273,h*.5,0,.18,h,2.895,0xa4a8a8,STEEL)
      m.box(side*1.148,.867,0,.051,.048,2.127,0x605f5c,STEEL)
      r.block(x+side*1.273,z,.18,2.91,0,h)
      // The rear jamb backs onto the Physics boundary. Put its controls
      // inside the car, facing the same way as the front hall panel.
      const button=side<0&&n===1?.8:.9
      m.frame(0,0,side*1.376,side>0?0:pi,()=>{
        m.box(0,(h+2.318)*.5,0,2.612,h-2.318,.208,0xbcb6a6,STONE)
        for(const sign of [-1,1]){
          m.box(sign*.993,1.171,0,.716,2.343,.17,0xbfc1c1,STEEL)
          m.box(sign*.677,1.162,0,.066,2.334,.23,0x5d6163,STEEL)
          r.block(x+.996*sign,z+side*1.376,.713,.177,0,h)
        }
        m.box(0,.023,0,1.316,.043,.208,0x70716d,STEEL)
        m.box(-side*button,1.178,-side*.103,.193,.418,.047,ink)
        for(const k of [-1,1])m.box(-side*button,1.176+k*.075,-side*.131,.074,.074,.018,k===1?0xffda68:ivory,LIGHT)
        r.label(String(n),0,2.535,.122,.502,.241,0,ink,0xffce43)
      })
      // Register after the jamb so the hand sweep can identify its supporting barrier.
      callButtons(r,origin,x,z+side*1.376,pi,button,.14,[1.101,1.251],.074,.074)
    }
  })
}

export function earthScience(r:Room){
  const {level:n,m,h}=r
  const above:Ring[]=[],below:Ring[]=[]
  if(n===1){
    r.holdInside=(x,z)=>x< -47.347&&x>=-71.926&&z>106.949&&z<110.779
    r.decks.push((x,z)=>{
      if(x< -47.347&&z>106.9&&z<110.79)return 0
      if(z<69.58&&x< -18.283&&x> -27.68)return domtarFloor(x,z)
    })
  }
  r.headroom=(x,z)=>{
    if(n===2&&inLink(x,z,0,0))return h+4.081
    if(timeWalk.some(s=>s.n===n&&distSq(x,z,s.from,s.to)<(s.width*.5+.14)**2))return h+3.73
    if(n===0&&inRing(x,z,earthHall))return 6.692
    if(n===1&&(inRing(x,z,atriumVoid)||inside(x,z,-26.83,57.423,-19.54,66.213)))return 7.767
    if(n===2&&inRing(x,z,highVoid))return 7.971
    return h
  }
  earthFlights(r,below,above)
  museumLink(r,below,above)
  lecture1015(r)
  r.floorVoids.push(...below)
  const plate=(holes:Ring[])=>holes.includes(northVoid)?lobbyPlate(r.outer):r.outer
  const rest=(holes:Ring[])=>holes.filter(p=>p!==northVoid)
  m.slab(plate(below),0,n<3?0xc3bdb0:0xaaa8a1,TILE,rest(below))
  m.slab(n===3?gallerySoffit:plate(above),h,n<3?0xd6d0c5:0xd4d0c6,PLASTER,rest(above),true)
  galleries(r)
  shafts(r)
  museumGallery(r)
  museumLeavesAt(r)
  if(n===3)roofGarden(r)
  if(n===1){
    domtar(r)
    domtarEntry(r)
    domtarReturn(r)
    brickReturn(r)
    windowHeater(r)
    dinoPit(r)
    r.zone('Domtar Foyer',-22.655,61.324,8.821,10.17)
    r.zone('Earth Sciences Museum',-28.819,85.039,16.02,37.073)
    cobalt(r)
  }
  if(n===2){
    foyerLanding(r)
    overDoors(r)
    r.zone('Earth Sciences Museum',-28.515,85.047,19.199,42.216)
    screen(r,-45.604,108.55,.362,half)
    screen(r,-45.604,110.432,.392,half)
  }
  if(n>=3){
    for(let i=0;i<14;i++)longLight(r,-48.599+i*3.427,61.912,2.862,h-.088)
    for(let i=0;i<12;i++)longLight(r,-20.003,66.135+i*3.426,2.775,h-.073,half)
  }
}
