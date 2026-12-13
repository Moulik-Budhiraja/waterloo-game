import {clamp,type Ring} from './geo.ts'
import {half} from './furniture.ts'
import {PLASTER,TILE} from './mesh.ts'
import type {Room} from './room.ts'
import {partitions,perimeter} from './measured.ts'
import {coreFlights,inCore,type Core} from './eng-stairs.ts'
import {fillLeaves} from './eng-east-leaves.ts'
import {glassPanel,glassPanels} from './eng-glazing.ts'
import {scienceDetails} from './eng-sciences-details.ts'

export const escCores:Core[]=[
  {name:'231',x:-81.348,z:33.287,a:-half,w:1.448,well:.128,d:2.542,rest:1.253,s:1,door:[-83.773,33.832],top:3},
  {name:'239',x:-89.875,z:55.435,a:half,w:1.452,well:.138,d:2.374,rest:1.157,s:1,door:[-87.108,55.486],top:3},
  {name:'214',x:-76.461,z:105.785,a:half,w:1.418,well:.148,d:2.467,rest:1.226,s:1,door:[-75.095,107.761],top:3}
]
const near=(x:number,u:number,d=.102)=>Math.abs(x-u)<d
function geologyPartitions(r:Room){
  const n=r.level
  const skip=(x:number,z:number,w:number,d:number)=>{
    if(escCores.some(c=>inCore(c,x,z)))return true
    if(d<.197&&z>122.85)return true
    if(x> -83.486&&x< -80.763&&z>104.121&&z<107.931)return true
    if(z>107.819&&z<110.961&&x< -121.604)return true
    if(n===1&&x> -72.553&&z>108.665&&z<110.972)return true
    if(n===3&&x> -73.633&&z>108.021&&z<111.179)return true
    if(x> -85.974&&x< -84.221&&z<32.498)return true
    return false
  }
  const door=(x:number,z:number,vertical:boolean)=>{
    if(escCores.some(c=>inCore(c,x,z)))return 'omit'
    if(n<3&&near(x,-85.113,.957)&&near(z,52.933,.141))return 'open'
    if(n===1){
      if(near(x,-85.11,.953)&&!vertical&&(near(z,35.077)||near(z,103.232)))return 'open'
      if(near(x,-95.09)&&near(z,109.311,.952))return 'open'
      if(near(x,-87.16)&&near(z,58.375,.822))return 'open'
      if(near(x,-74.619,.647)&&near(z,107.681))return 'open'
    }
    if(n===2){
      if(near(x,-85.116,.962)&&near(z,106.928))return 'open'
      if(near(x,-77.082)&&near(z,109.462,.744))return 'open'
    }
    if(n===3){
      if(near(z,112.614)&&(near(x,-90.31)||near(x,-80.24)))return 'omit'
      if(near(x,-89.871,.162)&&z<104.079)return 'omit'
      if(near(x,-95.39,.949)&&near(z,53.791))return 'open'
      if(near(x,-97.172,.945)&&(near(z,81.741)||near(z,103.949)))return 'open'
      if(near(x,-85.113,.962)&&near(z,31.681))return 'open'
      if(near(x,-88.258,.743)&&near(z,57.022))return 'open'
      if(x> -73.95&&near(z,109.442,1.485))return 'omit'
    }
    if(n>1){
      if(near(x,-83.383,.513)&&near(z,33.84,.903))return 'open'
      if(near(x,-87.108)&&near(z,55.524,.818))return 'open'
    }
    return 'closed'
  }
  partitions(r,{cladding:.445,color:n===3?0xe8e7e2:0xd7d4c8,trim:n===3?0x575956:0x706c63,wood:n===3?0x414443:0x93613c,skip,door})
  glassPanels(r,{skip,edge:.395})
  if(n!==2)fillLeaves(r,[[-83.841,104.041,-80.688,104.041]])
  if(n===3){
    // The recessed entrances on the renovated upper level have
    // sidelights facing the work spaces. These fine double lines are
    // below the wall threshold on ESC-03.
    fillLeaves(r,[[-90.366,112.112,-90.366,113.718,'3144'],[-80.18,112.112,-80.18,113.781,'3144']])
    const bays=[40.959,51.397,61.844,72.283,76.612,87.027,91.326,101.758]
    for(const [j,z] of bays.entries()){
      glassPanel(r,-92.345,z,-91.218,z,{frame:0x373939})
      const c=z+(j%2?1:-1)*.957
      fillLeaves(r,[[-89.858,c-.827,-89.858,c+.827,['3104','3106','3112','3113','3119','3121','3127','3128'][j]]])
    }
  }
  perimeter(r)
}

export function earthChemistry(r:Room){
  const {m,level:n,h}=r
  const below:Ring[]=[],above:Ring[]=[]
  coreFlights(r,escCores,below,above,true)
  r.floorVoids.push(...below)
  m.slab(r.outer,0,n===3?0xc2c4c3:0xc5c0b6,TILE,below)
  m.slab(r.outer,h,n===3?0xedece9:0xe0ddd3,PLASTER,above,true)
  geologyPartitions(r)
  r.elevator(-82.216,107.612,0,false,[1,2,3],'Earth Sciences',1.188)
  if(n===1){
    r.holdInside=(x,z)=>x< -71.561&&x> -73.571&&z>107.756&&z<111.075
    r.decks.push((x,z)=>r.holdInside?.(x,z)?0:undefined)
  }
  if(n===3){
    r.decks.push((x,z)=>x> -75.846&&z>107.852&&z<111.187?.12*clamp((x+75.846)/3.926,0,1):undefined)
    m.quad([-75.846,.006,111.187],[-71.92,.126,111.187],[-71.92,.126,107.852],[-75.846,.006,107.852],0xc2c4c3,TILE)
  }
  scienceDetails(r)
}
