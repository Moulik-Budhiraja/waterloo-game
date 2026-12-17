import {type Pt} from './geo.ts'
import type {Room} from './room.ts'
import {BRICK,LIGHT,PLASTER,STEEL,STONE,WOOD} from './mesh.ts'
import {ink,ivory,silver,half,pi} from './furniture.ts'
import {screen} from './eng-atrium.ts'

export function plaque(r:Room,title:string,x:number,y:number,z:number,w:number,h:number,a=0){
  r.label(title,x,y,z,w,h,a,0x373d3f,0xfff8e9,'art')
}

export function wallLight(r:Room,x:number,z:number,y:number,a=0){
  const m=r.m
  m.frame(x,y,z,a,()=>{
    m.tube([0,0,.024],[0,0,.183],.193,.107,0x999b9a,12,STEEL)
    m.tube([0,-.047,.184],[0,-.062,.183],.079,.079,0xfff2ce,10,LIGHT)
  })
}

export function soffit(r:Room,x:number,z:number,w:number,d:number,y:number,nx:number,nz:number){
  const {m}=r
  m.box(x,y+.061,z,w,.124,d,0xece6d9,PLASTER)
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    const X=x+w*((i+.5)/nx-.5),Z=z+d*((j+.5)/nz-.5)
    m.post(X,y-.036,Z,.037,.099,0xc6c0ae,9)
    m.post(X,y-.047,Z,.016,.087,0xfff2ce,10,.087,LIGHT)
  }
}

// Landing, return and first steps exposed on both 1802 and 2801.
// The entrance graphics span the two storeys and wrap around the pier.
export function domtar(r:Room){
  const m=r.m
  const white=0xd6d3c6,aluminum=0xb7b7af,blue=0x0b6db4
  m.box(-19.559,3.32,62.583,.184,5.82,6.378,0x656362,BRICK)
  m.box(-17.269,1.803,66.216,4.687,3.698,.142,white,BRICK)
  r.block(-17.269,66.216,4.687,.142,0,r.h)
  // The draught lobby has a second pair of doors and fixed sidelights.
  for(const x of [-21.728,-19.876,-18.496])m.box(x,2.213,59.343,.087,2.967,.102,aluminum,STEEL)
  m.box(-20.111,3.55,59.341,3.383,.205,.153,aluminum,STEEL)
  r.glass.face(-19.181,2.096,59.351,1.255,2.62,0xa1b8be,0)
  r.wall([-19.853,59.35],[-18.535,59.35],.045,r.h)
  screen(r,-21.835,57.913,2.933,half,2.91,.742)
  r.wall([-21.835,56.421],[-21.835,59.389],.075,r.h)
  r.carpet(-20.72,58.523,1.858,3.63,0x485052,0,undefined,.753)
  // Exposed concrete on the stair and warm white tile around the door.
  // Only the lintel remains above the open passage.
  m.box(-20.57,3.428,65.967,2.122,.419,.287,white,PLASTER)
  m.box(-20.668,3.187,65.839,.439,.193,.096,ink,STEEL)
  m.box(-21.589,2.246,66.147,.733,4.072,.651,blue)
  m.box(-20.774,4.601,65.994,2.808,2.071,.388,blue)
  plaque(r,'Earth Sciences Museum',-20.775,4.608,65.79,2.802,2.065,pi)
  plaque(r,'Amethyst return',-21.599,1.991,65.801,.711,3.161,pi)
  m.box(-22.017,3.062,66.092,.063,5.02,.566,0x1373bd)
  // The large black panel is at the left of the ramp when climbing.
  m.box(-27.039,3.212,62.417,.172,5.626,6.782,0x565554,BRICK)
  m.box(-26.921,3.139,62.618,.063,4.224,6.344,0x24252b)
  plaque(r,'Periodic Table Project',-26.884,3.139,62.618,6.338,4.22,half)
  m.box(-27.104,3.492,58.523,.255,5.732,2.597,0xd5d1b8,BRICK)
  plaque(r,'Plates of time',-26.948,2.774,58.498,1.498,1.83,half)
  // Below the turn is a low stone balustrade with a wooden round rail.
  const a:Pt=[-23.529,62.407],b:Pt=[-23.805,65.878]
  m.tube([a[0],1.656,a[1]],[b[0],3.293,b[1]],.044,.044,0x784326,9,WOOD)
  for(let j=0;j<=3;j++)m.post(a[0]-.092*j,1.027+.54*j,a[1]+1.146*j,.682,.024,ink,6)
  for(const u of [-22.045,-19.479]){
    m.tube([u,1.687,65.312],[u,.959,66.718],.043,.043,0x794b2f,8,WOOD)
    for(const i of [0,1])m.post(u,.751-.732*i,65.312+i*1.406,.942,.023,0x797a76,7)
  }
  soffit(r,-20.132,57.843,3.562,3.556,3.535,2,1)
  soffit(r,-20.409,67.546,2.327,2.362,3.529,1,1)
  m.box(-20.303,3.489,70.751,4.237,.142,4.944,white,PLASTER)
  for(let i=0;i<4;i++)m.box(-20.376,3.394,68.846+i*1.212,3.671,.051,.066,0xfff2d1,LIGHT)
  // Wall telephone adjacent to the double lift.
  m.box(-18.081,1.34,66.348,.372,.604,.192,silver,STEEL)
  m.box(-18.081,1.398,66.467,.24,.153,.079,ink)
  m.box(-18.198,1.297,66.51,.078,.387,.067,0x393834)
  for(let j=0;j<4;j++)for(let i=0;i<3;i++)m.box(-18.067+i*.041,1.319-j*.039,66.482,.023,.019,.034,0x575553)
  m.box(-17.763,2.919,66.39,1.837,.356,.059,ink,STEEL)
  r.label('ELEVATORS',-17.763,2.928,66.424,1.443,.252)
}

export function foyerLanding(r:Room){
  r.wall([-27.054,57.231],[-27.054,65.88],.171,2.356)
  soffit(r,-22.181,61.869,9.304,8.161,3.538,4,4)
  const m=r.m
  for(const x of [-20.816,-25.791])m.box(x,3.441,63.923,.056,.173,9.127,0xfff6d5,LIGHT)
  m.box(-21.14,2.34,65.813,2.772,.192,.494,whiteStone,STONE)
  m.box(-21.472,1.023,66.222,.718,2.047,.67,whiteStone,STONE)
  for(const x of [-22.292,-20.765])m.box(x,3.177,67.81,1.096,.096,.151,0xfff7d8,LIGHT)
  r.label('Earth Sciences Museum',-21.689,1.481,66.614,1.73,.296,0,0x0b537b,ivory)
}
const whiteStone=0xd3cab9
