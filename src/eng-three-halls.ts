import {half,ink,ivory,pi,silver} from './furniture.ts'
import {clock,payphone} from './eng-physics-study.ts'
import {LIGHT,PAINT,PLASTER,STEEL,WOOD} from './mesh.ts'
import type {Room} from './room.ts'

const cream=0xe7d9bc,grey=0x777876,metal=0x554939,alder=0xc2a071
const lamp=0xfff7de
export const suspended=2.966
export function shopCeiling(x:number,z:number){
  return x>62.873&&x<66.407&&z>=88.625&&z<=161.913||x>=66.407&&x<94.657&&z>109.968&&z<113.413
}

// UW Faculty of Engineering guided walk, 3:22. The opening in 2121
// measures 2.73 m on the drawing. The right side slides behind the
// plywood panel, with a stainless letter slot on the public side.
function machineHatch(r:Room){
  const {m}=r
  const x=63.013,z=109.585
  m.frame(x,0,z,half,()=>{
    m.box(0,(r.h+2.231)/2,0,2.766,r.h-2.231,.21,cream,PLASTER)
    m.box(0,.499,0,2.748,1.002,.172,alder,WOOD)
    m.box(.929,1.626,.014,.861,1.256,.104,alder,WOOD)
    m.box(.526,1.604,.027,.034,1.239,.115,metal,STEEL)
    for(const s of [-1,1])m.box(s*1.342,1.11,.004,.073,2.229,.209,metal,STEEL)
    m.box(0,2.209,.012,2.737,.087,.208,metal,STEEL)
    m.box(0,.079,.032,2.742,.161,.177,metal,STEEL)
    for(const a of [-.989,.146])m.box(a,1.014,.055,.681,.096,.211,silver,STEEL)
    m.box(-.424,.984,.139,.474,.066,.236,silver,STEEL)
    m.box(-.423,1.112,-.024,.44,.17,.037,ink,STEEL)
    m.box(-.423,1.206,.004,.494,.033,.124,silver,STEEL)
    m.box(-.317,1.528,-1.982,3.167,2.801,.127,0xe2e1da,PLASTER)
    m.box(-.307,2.614,-.951,3.263,.092,2.041,0xe8e8e2,PLASTER)
    m.box(-.307,2.511,-1.017,1.673,.081,.273,0xf2f6ff,LIGHT)
    m.box(-.417,.882,-1.488,2.489,.136,.902,grey,STEEL)
    m.box(-.417,1.589,-1.851,2.158,.984,.026,0x414c51,STEEL)
    for(let j=0;j<5;j++)for(let i=0;i<9;i++){
      const u=-1.359+i*.235,y=1.176+j*.195
      m.box(u,y,-1.755,.212,.166,.161,i<4?0x9b3237:0x37588d,PAINT)
      m.box(u,y+.047,-1.668,.149,.058,.013,0x374049,PAINT)
      m.box(u,y-.025,-1.668,.094,.028,.012,ivory,PAINT)
    }
    m.box(0,2.433,-.112,2.57,.061,.356,0xf7f8f7,LIGHT)
    for(const s of [-1,1]){
      m.box(-.376+s*.838,1.373,.058,.187,.261,.017,ivory,PAINT)
      for(let j=0;j<6;j++)m.face(-.376+s*.838,1.428-j*.018,.067,.142,.009,j===0?ink:grey,PAINT)
    }
    m.box(1.727,1.818,.154,.512,.921,.069,0x302b28,STEEL)
    m.box(1.727,1.816,.199,.473,.857,.032,0x1d2325,PAINT)
    m.box(1.736,2.621,.338,.039,.267,.642,0xccc7b6,STEEL)
    for(const s of [-1,1]){
      r.label('Engineering',1.736+.027*s,2.683,.348,.578,.131,s*half,0xdedbcf,0x433b37)
      r.label('Machine Shop',1.736+.027*s,2.552,.348,.578,.124,s*half,0xdedbcf,0x433b37)
    }
    r.label('2121',-1.682,1.518,.142,.318,.192,0,0x3d464d,ivory)
  })
  r.glass.face(x+.014,1.597,z+.407,1.811,1.096,0xa2b0be,0,half)
  r.wall([x,108.212],[x,110.956],.101)
  r.sight.box(...r.world(x+.34,z-1.727),.68,.082,r.yaw,r.y+2.432,.377,true,r.l)
  r.zone('Engineering Machine Shop',64.676,109.209,3.003,4.247)
}

function cork(r:Room,x:number,z:number,a:number,width:number,blue=false){
  const {m}=r
  m.frame(x,1.573,z,a,()=>{
    m.box(0,0,0,width,1.117,.064,silver,STEEL)
    m.box(0,0,.036,width-.046,1.065,.024,blue?0x384268:0xbc9e73,PAINT)
    for(let j=0;j<(blue?6:4);j++){
      const u=(j%3-1)*width*.273,v=.21-Math.floor(j/3)*.494
      const w=width*.194
      m.box(u,v,.051,w,.403,.016,ivory,PAINT)
      m.face(u,v+.129,.062,w*.91,.094,[0x83576f,0x525f83,0xbf9543][j%3],PAINT)
      for(let t=0;t<4;t++)m.face(u,v+.027-.041*t,.063,w*(t===3?.513:.816),.011,grey,PAINT)
      m.face(u,v+.186,.069,.026,.019,ink,STEEL)
    }
  })
}

function machineAisle(r:Room){
  const {m}=r
  machineHatch(r)
  // The suspended lights run perpendicular to each corridor. The
  // columns projecting from the walls sit behind the acoustic ceiling.
  const run=(x:number,z:number,width:number,d:number,a:number)=>{
    m.frame(x,suspended,z,a,()=>{
      m.box(0,.036,0,width,.079,d,0xeee6d8,PLASTER)
      for(let j=-1;j<=1;j++)m.box(j*.632,-.006,0,.011,.013,d,0xcac3b6,STEEL)
      const bays=Math.round(d/2.532)
      for(let j=0;j<bays;j++){
        const u=(j+.5-bays/2)*d/bays
        m.box(0,-.021,u,1.218,.042,.572,0xb6ae9c,STEEL)
        m.box(0,-.047,u,1.177,.026,.494,lamp,LIGHT)
        for(const delta of [-.25,.25])m.box(0,-.006,u+delta*d/bays,width,.011,.013,0xcac3b6,STEEL)
      }
      for(const sign of [-1,1])m.box(0,.565,sign*(d*.5-.01),width,1.169,.076,cream,PLASTER)
    })
  }
  run(64.634,125.269,3.526,73.288,0)
  run(80.526,111.689,3.445,28.242,half)
  m.box(64.625,2.734,99.003,.041,.416,.055,metal,STEEL)
  clock(r,64.625,2.471,99.021,0)
  clock(r,64.625,2.471,98.996,pi)
  r.sight.box(...r.world(64.625,99.004),.411,.196,r.yaw,r.y+2.259,.723,true,r.l)
  for(const [x,z,a,w] of [
    [63.182,97.451,half,1.68],[66.136,102.177,-half,2.463],[63.163,107.017,half,.939],
    [62.993,117.913,half,1.477],[66.291,126.397,-half,2.417],[63.018,131.874,half,2.443],
    [62.997,147.367,half,1.657],[66.293,154.606,-half,2.389]
  ])cork(r,x,z,a,w,w<2)
  // Painted circles and the blue pair of shop doors appear together
  // behind the presenter at the machine-shop window.
  for(const [z,y,radius,c] of [[102.87,1.977,.744,0xc78b44],[101.96,2.197,.439,0xd8b25a],[100.79,2.211,.641,0x9c7548]]){
    m.tube([63.133,y,z],[63.147,y,z],radius,radius,c,18,PAINT)
  }
}

function northHall(r:Room){
  const {m}=r,n=r.level
  if(n===1){
    payphone(r,63.401,61.646,half)
    cork(r,66.157,62.864,-half,1.162,true)
    m.box(64.656,2.993,60.374,2.125,.334,.214,0x313a42,STEEL)
    r.label('Engineering 3',64.656,2.993,60.261,1.883,.294,pi,0x313a42,ivory)
    for(const z of [59.471,62.287])m.box(64.622,3.773,z,1.187,.077,.315,lamp,LIGHT)
  }else{
    // The upper office doors stay closed. Desks and shelving are seen
    // through the window bands, with spacing based on the office grid.
    for(const [i,x] of [74.306,77.293,80.239,83.293,86.354,89.353,92.371,95.418,98.361].entries()){
      r.prop('workstation',x,59.286,0,0,.963)
      r.block(x,59.619,1.354,1.391,0,1.244)
      if(i%3)r.prop('lowStack',x+(i%2?.865:-.865),60.842,half)
    }
    if(n===4){
      for(const x of [87.763,90.656,93.997])for(const z of [68.636,71.267,73.998]){
        r.prop('workstation',x,z,half,0,.961)
        r.block(x+.238,z,1.385,1.351,0,1.291)
      }
      for(const x of [81.219,83.413,85.257]){
        r.prop('workstation',x,74.671,pi,0,.939)
        r.block(x,74.372,1.381,1.342,0,1.285)
      }
    }
  }
}

export function threeHalls(r:Room){
  if(r.level===2)machineAisle(r)
  else northHall(r)
}
