import {half,ink,ivory,pi,silver} from './furniture.ts'
import {CARPET,GLASS,LIGHT,PAINT,SLATS,STEEL,STONE,type Batch,type V} from './mesh.ts'
import type {Room} from './room.ts'

const amber=0xe3b21e,blue=0x28527c,red=0x9e2d2b,graphite=0x393d41

// UW Waterloo News, A partnership for the future of electric vehicles.
// The two cars on the rigs in the laboratory photo are red and white.
// Equipment positions are fitted to the structural grid of room 1709.
function testVehicle(m:Batch,colour:number,wagon=false){
  const h=wagon?1.624:1.432
  const section=(z:number,w:number,floor:number,roof:number,top:number):V[]=>[
    [-w,floor,z],[w,floor,z],[w*.994,.816,z],[w*.972,.962,z],
    [top,roof,z],[-top,roof,z],[-w*.972,.962,z],[-w*.994,.816,z]
  ]
  const sections=[
    section(-2.254,.794,.287,1.026,.677),section(-1.805,.919,.186,wagon?h:1.042,.727),
    section(-1.192,.939,.176,h,.724),section(.414,.939,.176,h,.729),
    section(1.065,.92,.19,1.005,.828),section(1.789,.901,.247,.976,.801),
    section(2.216,.713,.375,.915,.697)
  ]
  for(let j=1;j<sections.length;j++){
    const a=sections[j-1],b=sections[j]
    for(let k=0;k<8;k++){
      const e=(k+1)%8
      const pane=(k===3||k===5)&&j>=2&&j<=4||k===4&&(j===(wagon?1:2)||j===4)
      m.quad(a[k],a[e],b[e],b[k],pane?0x273844:k===0?graphite:colour,pane?GLASS:PAINT)
    }
  }
  m.box(0,.617,.001,1.348,.509,4.438,colour,PAINT)
  for(const sign of [-1,1]){
    for(const z of [-1.417,1.404]){
      m.tube([.704*sign,.363,z],[.982*sign,.363,z],.356,.356,0x222326,14)
      m.tube([.982*sign,.363,z],[.991*sign,.363,z],.231,.222,silver,12,STEEL)
      m.tube([.995*sign,.363,z],[1.011*sign,.363,z],.139,.143,graphite,10)
    }
    m.tube([.904*sign,.944,-.396],[.724*sign,h,-.396],.056,.058,ink,5)
    m.box(sign*.542,.744,2.198,.353,.161,.076,ivory,STEEL)
    m.box(sign*.568,.746,-2.247,.351,.142,.061,red,PAINT)
    m.box(sign*.963,1.051,.725,.206,.095,.143,colour,PAINT)
  }
  m.box(0,.704,2.234,.79,.369,.073,ink,SLATS)
  m.box(0,.531,2.278,.393,.152,.019,ivory)
}

function bay(r:Room,x:number,z:number,white=false){
  const {m}=r
  m.frame(x,0,z,0,()=>{
    m.box(0,.086,0,3.739,.166,6.331,graphite,STEEL)
    for(const s of [-1,1]){
      m.box(s*1.756,.223,0,.074,.141,6.348,amber,PAINT)
      m.box(s*.835,.193,0,.718,.078,5.743,0x656768,SLATS)
      for(const v of [-1.416,1.402])for(const t of [-1,1]){
        m.tube([s*.458,.18,v+t*.176],[s*1.347,.18,v+t*.176],.145,.145,silver,8,STEEL)
      }
      m.box(s*1.536,1.032,-.366,.265,2.024,.371,blue,PAINT)
      m.box(s*1.536,1.948,-.367,.29,.107,.387,amber,PAINT)
    }
    m.frame(0,.283,0,white?0:pi,()=>testVehicle(m,white?0xe7e5dc:0xa72e2c,white))
    for(const [q,h] of [[-1.256,.928],[-.581,1.78]]){
      m.box(q,h*.5+.191,-2.716,.581,h,.583,0xd2d3ce,STEEL)
      m.box(q,.843*h+.191,-2.416,.412,.158,.027,ink,SLATS)
      m.box(q-.121,.565*h+.194,-2.416,.064,.064,.031,red,PAINT)
    }
  })
  r.block(x,z,3.794,6.387,0,2.033)
}

function fencedBench(r:Room,x:number,z:number){
  const {m}=r
  m.frame(x,0,z,0,()=>{
    m.box(0,.181,0,3.44,.364,2.475,0x434747,STEEL)
    m.box(-.943,.756,0,1.04,.831,1.473,0x92999d,STEEL)
    m.box(.837,.439,0,.867,.872,1.176,red,PAINT)
    m.tube([-.211,.846,0],[1.523,.846,0],.262,.196,graphite,10,STEEL)
    m.tube([-1.262,.844,0],[.33,.844,0],.318,.317,amber,12,PAINT)
    for(const s of [-1,1]){
      for(const t of [-1,1])m.post(s*1.802,0,t*1.406,1.606,.063,amber,5,.062,PAINT)
      for(const y of [.156,.81,1.544]){
        m.box(s*1.806,y,0,.046,.056,2.823,amber,PAINT)
        m.box(0,y,s*1.414,3.624,.056,.042,amber,PAINT)
      }
      for(let i=-9;i<=9;i++)m.box(.182*i,.866,1.418*s,.019,1.376,.019,amber,PAINT)
    }
  })
  r.block(x,z,3.65,2.873,0,1.602)
}

function equipment(r:Room){
  const {m}=r
  for(const z of [61.039,66.296,71.276,76.234]){
    m.frame(34.431,0,z,-half,()=>{
      for(let j=0;j<4;j++){
        const s=j-1.5
        m.box(s,.991,0,.968,1.93,.963,0xc8c5ba,STEEL)
        m.box(s,1.49,.494,.549,.477,.031,j%3?0x616664:blue,SLATS)
        m.box(s-.351,.888,.53,.041,.331,.044,ink)
      }
    })
    r.block(34.432,z,1.085,4.012,0,1.938)
  }
  for(const x of [22.786,26.292,29.799,33.308]){
    m.box(x,.648,81.297,3.391,1.282,.949,0x556574,STEEL)
    m.box(x,1.332,81.297,3.445,.087,1.037,0xd8d8d4,STEEL)
    m.box(x,1.757,81.296,2.162,.669,.711,0xc3c3bc,SLATS)
    r.block(x,81.297,3.436,1.09,0,2.086)
  }
  // A clear screen separates the vehicle stands from the bench rigs.
  // The glass preserves sightlines from the high garage door.
  for(const x of [24.326,29.946,34.109]){
    const width=x>32?3.441:5.606
    m.box(x,.312,68.713,width,.624,.097,0x747878,STEEL)
    for(const y of [.646,2.007])m.box(x,y,68.713,width,.058,.092,amber,PAINT)
    for(const s of [-1,0,1])m.box(x+s*width/2,1.319,68.713,.058,1.416,.083,amber,PAINT)
    r.glass.face(x,1.34,68.713,width,1.368,0x89999a,0)
    r.wall([x-width/2,68.713],[x+width/2,68.713],.049,2.02)
  }
  for(const x of [21.761,26.835,32.774]){
    m.box(x,3.155,70.335,.212,.378,24.669,red,PAINT)
    r.block(x,71.193,.419,1.337,0,2.05)
    m.box(x,1,71.193,.419,2,1.337,0xd2d0c8,SLATS)
  }
  for(let j=0;j<7;j++)m.box(27.182,3.366,59.604+j*3.707,12.227,.25,.256,0xdcdad2,STEEL)
  m.horizontal(28.387,.013,73.742,14.292,30.912,0x93918d,STONE)
  m.horizontal(26.807,.021,86.579,10.618,5.063,0x737272,STONE)
  for(const s of [-1,1])m.box(28.684+s*2.158,.027,85.409,.098,.013,7.617,amber,PAINT)
}

export function cimLab(r:Room){
  if(r.level!==1)return
  equipment(r)
  bay(r,24.277,63.406)
  bay(r,29.959,63.406,true)
  for(const x of [24.317,29.972])for(const z of [70.972,75.951])fencedBench(r,x,z)
  const {m}=r
  // An internal pair of glazed doors front the instrumentation bay.
  m.frame(40.173,0,65.736,half,()=>{
    m.box(0,2.479,0,2.174,.353,.092,blue,STEEL)
    r.label('Mechatronic Vehicle Systems',0,2.481,.057,2.016,.274,0,blue,ivory)
    r.label('1709',1.259,1.609,.015,.416,.196,0,blue,ivory)
  })
  m.box(37.481,.409,65.589,1.744,.816,.682,0x8c9294,STEEL)
  m.box(37.481,.847,65.589,1.839,.085,.737,ivory,PAINT)
  r.prop('display',37.321,65.583,half,.908,.928)
  r.block(37.481,65.589,1.864,.75,0,1.273)
  r.carpet(39.168,88.239,2.238,2.172,0x4a5058,0,CARPET)
}
