import {stcRoom} from './stc.ts'
import {needlesCores,needlesRoom} from './needles.ts'
import {stcCores} from './stc-stairs.ts'
import {scienceCoffee} from './science-coffee.ts'
import {growingRooms} from './growing-rooms.ts'
import {glassHeight,labCeiling} from './greenhouse.ts'
import {biologyHall,inHall,theatreVoid} from './biology-hall.ts'
import {half,pi} from './furniture.ts'
import {PANEL,STONE,TILE} from './mesh.ts'
import type {Ring} from './geo.ts'
import type {Room} from './room.ts'
import {perimeter,partitions,lightGrid} from './measured.ts'
import {coreFlights,inCore,type Core} from './eng-stairs.ts'
import {glassPanels} from './eng-glazing.ts'
import {flexibleBiology,inBiologyClass} from './biology-flex.ts'
import {workAreas} from './study.ts'
import {biology1,biology2,chemistry,chemistryRise,scienceSection} from './science-plan.ts'

export const scienceCores:Record<string,Core[]>={
  NH:needlesCores,
  STC:stcCores,
  C2:[
    {name:'B',x:-78.802,z:-16.592,a:-half,w:1.381,well:.136,d:3.07,rest:1.274,s:1,door:[-79.573,-14.99],first:0,top:3},
    {name:'A',x:-44.108,z:15.095,a:half,w:1.363,well:.123,d:2.49,rest:1.265,s:1,door:[-41.481,15.521],landingY:{1:.573},first:0,top:3}
  ],
  B1:[
    {name:'185',x:-127.781,z:89.651,a:-half,w:1.418,well:.124,d:2.281,rest:1.842,s:1,door:[-129.37,88.672],passUnder:2.686,top:3},
    {name:'192',x:-138.752,z:152.951,a:half,w:1.47,well:.112,d:2.67,rest:1.582,s:1,door:[-136.561,153.884],top:3}
  ],
  B2:[
    {name:'135',x:-218.477,z:101.367,a:pi,w:1.616,well:.172,d:2.59,rest:1.666,s:1,door:[-218.07,99.706],top:3},
    {name:'121',x:-160.128,z:105.572,a:0,w:1.537,well:.169,d:2.604,rest:1.216,s:-1,door:[-158.156,108.525],top:3}
  ]
}

function serviceLane(r:Room){
  const m=r.m
  r.decks.push((x,z)=>chemistryRise(x,z)||undefined)
  const draw=(x:number,z:number,u:number,v:number)=>{
    const a=chemistryRise(x,z)+.009,b=chemistryRise(u,v)+.009
    m.quad([x,a,v],[u,b,v],[u,b,z],[x,a,z],0xb5aba0,STONE)
  }
  draw(-47.159,10.936,-41.447,13.544)
  m.box(-42.761,.476,15.144,2.688,.196,3.218,0xbab0a1,STONE)
  draw(-41.447,10.937,-36.718,14.248)
  for(const [z,v] of [[-12.668,-10.349],[-10.349,9.572],[9.572,10.952]]){
    const a=chemistryRise(-38.014,z)+.008,b=chemistryRise(-38.014,v)+.008
    m.quad([-39.33,b,v],[-36.59,b,v],[-36.59,a,z],[-39.33,a,z],0xbbb4a7,STONE)
  }
  // Beyond the service corridor the two storage bays sit on a flat slab.
  for(const [z,v,x] of [[-12.659,-1.16,-36.581],[-1.16,8.336,-36.581],[8.336,10.966,-37.545]]){
    const y=chemistryRise(-32,(v+z)*.5)
    m.box((x-29.295)*.5,y-.068,(z+v)*.5,-29.295-x,.154,v-z,0xbab0a1,STONE)
  }
}

export function scienceRoom(r:Room){
  const s=scienceSection(r.l.b)
  if(!s)return false
  if(s.ref==='STC')return stcRoom(r)
  if(s.ref==='NH'){needlesRoom(r);return true}
  const {level:n,m,h}=r,chem=s===chemistry,one=s===biology1,lane=chem&&n===1
  const cores=scienceCores[s.ref],below:Ring[]=[],above:Ring[]=[]
  coreFlights(r,cores,below,above,true)
  r.headroom=(x,z)=>cores.some(c=>inCore(c,x,z))?h+3.647:h
  if(one&&n<=2)(n===1?above:below).push(theatreVoid)
  r.floorVoids.push(...below)
  m.slab(r.outer,0,chem?n===0?0xada699:0xc1baac:0xc5c2b5,TILE,r.floorVoids)
  if(one&&n===2){
    const headroom=r.headroom
    r.headroom=(x,z)=>z>166.169?glassHeight(x,z):headroom(x,z)
  }
  m.slab(one&&n===2?labCeiling:r.outer,h,0xe6e3dc,PANEL,above,true)
  // On the shared wall the STC sheets show the double doors on all
  // three levels. B2-03 still shows window mullions inside the third
  // opening. Only suppress fragments wholly inside the shared doorway.
  const connectors=(r.l.joints??[]).filter(j=>j.level===n&&j.peer.b.ref==='STC').map(j=>{
    const [x,z]=r.toRoom([j.x,j.z])
    return {x,z,halfWidth:j.w*.5}
  })
  const skip=(x:number,z:number,w:number,d:number)=>{
    if(s===biology2&&connectors.some(j=>Math.abs(x-j.x)+Math.abs(w)*.5<j.halfWidth&&Math.abs(z-j.z)+Math.abs(d)*.5<.65))return true
    if(cores.some(c=>inCore(c,x,z)))return true
    if(chem&&x> -70.411&&x< -67.51&&z>13.221&&z<16.43)return true
    if(one&&z>100.579&&z<103.772&&x> -131.589&&x< -128.693)return true
    if(one&&n===1&&x> -124.211&&(z<91.072&&z>88.105||z>107.79&&z<110.633))return true
    return false
  }
  partitions(r,{
    cladding:chem?.527:s===biology2?.536:.447,
    color:one?0xd8c9ad:chem?0xdad4c9:0xdbdbd2,trim:one?0x78523a:0x626865,wood:0xa3744b,skip,
    sill:lane?chemistryRise:undefined,
    top:(x,z)=>{
      if(!one||n!==1)return h
      // Both pairs of side doors also sit under the wider upper
      // seating tiers. A full-height lintel cuts through the chairs.
      if(Math.abs(x+143.24)<.067&&Math.abs(z-99.384)<7.23)return 2.536
      return x>=-145.2&&x< -136.068&&z>=93.521&&z<105.218?Math.min(3.821,2.184+Math.max(0,x+144.831)*.233):h
    },
    door:(x,z)=>skip(x,z,0,0)?'omit':'open'
  })
  glassPanels(r,{skip:(x,z,w,d)=>skip(x,z,w,d)||one&&n===2&&z>166.11||one&&n<=2&&x> -154.3&&x< -135.67&&z>91.476&&z<107.395||one&&x> -129.5&&x< -123&&z>88.043&&z<91.251,edge:.452})
  perimeter(r)
  if(lane)serviceLane(r)
  if(one)biologyHall(r)
  if(one&&n===1)scienceCoffee(r)
  if(one&&n===2)growingRooms(r)
  if(chem)r.elevator(-68.984,13.546,pi,false,[0,1,2,3],'Chemistry 2',.608)
  if(one)r.elevator(-131.358,102.315,-half,false,[1,2,3],'Biology 1',1.196)
  if(s===biology2&&n===3)flexibleBiology(r)
  workAreas(r,(id,x,z)=>one&&(id==='160'||id==='271'||z>154||n<=2&&inHall(x,z))||chem&&x> -48.22||s===biology2&&id==='119')
  lightGrid(r,5.431,4.081,2.464,(x,z)=>cores.some(c=>inCore(c,x,z))||one&&(z>164||n<3&&inHall(x,z))||s===biology2&&n===3&&inBiologyClass(x,z))
  return true
}
