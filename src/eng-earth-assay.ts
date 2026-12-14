import {random} from './geo.ts'
import type {Room} from './room.ts'
import {half,ink,ivory,pi,silver} from './furniture.ts'
import {LIGHT,PLASTER,STEEL,STONE,WOOD} from './mesh.ts'
import {swingDoors} from './room-door.ts'
import {specimen} from './eng-earth-cases.ts'
import {plaque,soffit} from './eng-earth-foyer.ts'

const pine=0xb37d48,oak=0x7a4b2e

// Window views into the geologist's office in 1030. The public path
// is in 1820 on the other side of this glass, including at the turn.
export function assayOffice(r:Room){
  const {m}=r,rnd=random(1030)
  const edge=-42.836
  m.box(-39.101,1.363,105.694,7.47,2.779,.103,0x989890,STONE)
  r.wall([-49.284,105.694],[-35.366,105.694],.076,2.769)
  m.box(edge,1.252,105.182,.109,2.504,1.047,0x676560,STEEL)
  for(let j=0;j<74;j++){
    const x=edge-j*.087
    m.box(x,.272,105.665,.089,.544,.048,j%2?0x686864:0x828580,STEEL)
    m.box(x,2.316,105.665,.089,.402,.048,j%2?0x686864:0x828580,STEEL)
    m.box(x,1.207,104.608,.088,2.413,.064,j%2?0x5a5650:0x736d64,STEEL)
  }
  m.box(-46.147,2.501,105.145,6.221,.114,1.222,oak,WOOD)
  for(let j=0;j<3;j++){
    const x=-43.922-j*2.135,z=105.691
    for(const s of [-1,1])m.box(x+s*.856,1.33,z,.069,1.611,.134,pine,WOOD)
    for(const y of [.54,2.119])m.box(x,y,z,1.791,.084,.166,pine,WOOD)
    for(const s of [-1,1])m.box(x+s*.974,1.276,z-.003,.162,2.503,.108,0x606256,STEEL)
    r.glass.face(x,1.327,z,1.652,1.492,0xa2abb3)
    m.box(x,2.396,105.115,1.018,.053,.071,0xffe1b2,LIGHT)
    m.box(x,.763,104.997,2.108,.074,.646,pine,WOOD)
    m.box(x,1.869,104.829,2.123,.063,.354,pine,WOOD)
    for(const s of [-1,1])m.box(x+s*.986,1.116,104.811,.088,2.209,.165,oak,WOOD)
    for(let i=0;i<6;i++){
      const u=x+.729-.282*i
      m.box(u,2.053,104.849,.255,.287,.223,[0x536247,0x494841,0x644730][(i+j)%3],WOOD)
      m.box(u,2.036,104.963,.112,.05,.012,ivory)
      if(j<2)specimen(m,rnd,u,.802,105.044,.168,.114+rnd()*.116,.155,[0x645857,0x8a8b82,0x895548][i%3])
    }
    if(!j){
      for(let k=0;k<3;k++){
        const y=1.059+k*.277
        m.box(x,y,104.859,1.732,.047,.266,pine,WOOD)
        for(let i=0;i<5;i++){
          const u=x-.685+i*.329
          m.post(u,y+.028,104.892,.159,.051,i===2?0x754331:0xd7d0b7,8,.059,STEEL)
          m.post(u,y+.183,104.892,.023,.064,ink,8)
        }
      }
    }else if(j===1){
      m.box(x-.314,1.469,104.702,.844,.609,.063,0x978458)
      for(let i=0;i<6;i++)m.box(x-.314,1.613-i*.046,104.736,.563-i*.042,.01,.01,ivory)
      m.box(x+.598,.932,105.134,.32,.27,.079,0x222931,STEEL)
      m.box(x+.598,.933,105.177,.292,.211,.014,0x4695ac,LIGHT)
      m.box(x+.588,1.444,104.885,.64,.672,.244,0x51934d,WOOD)
      for(const u of [x+.45,x+.722])m.box(u,1.446,105.025,.028,.161,.035,ivory)
    }else{
      // A typewriter, rotary phone and the round stool below the bench.
      m.box(x-.555,.914,105.066,.474,.186,.401,ink,STEEL)
      m.box(x-.555,1.103,104.976,.311,.274,.023,ivory)
      for(let j=0;j<3;j++)for(let i=0;i<8;i++)m.post(x-.72+i*.047,1.008,105.109+j*.056,.019,.016,ivory,6)
      m.box(x+.509,.85,105.108,.336,.109,.246,0x252a26,STEEL)
      m.tube([x+.304,.994,105.126],[x+.714,.994,105.126],.032,.032,ink,8)
      for(const s of [-1,1])m.post(x+.509+s*.177,.898,105.13,.106,.06,ink,8)
      m.post(x,.529,105.427,.069,.165,0xb97824,16,.166,WOOD)
      for(const s of [-1,1])m.post(x+s*.112,.009,105.418,.539,.021,pine,7)
      r.label('ASSAY OFFICE',x,2.294,z+.046,1.131,.182,0,0x39261e,ivory)
    }
  }
  for(const [z,s] of [[105.972,1],[107.174,-1]]){
    const x0=s===1?-47.006:-46.94
    m.tube([x0,.917,z],[-35.282,.917,z],.034,.034,oak,8,WOOD)
    r.wall([x0,z],[-35.282,z],.043,.968,false)
    for(let i=0;i<9;i++){
      const x=-46.863+i*1.427
      m.tube([x,.919,z],[x,.821,z-s*.171],.017,.017,ink,6,STEEL)
    }
  }
  // The shallow locker bank faces the office, just before the doors.
  m.box(-44.427,1.261,107.329,4.758,2.504,.067,0xafaaa2,STONE)
  for(let i=0;i<6;i++){
    const x=-46.663+i*.428
    for(let j=0;j<2;j++){
      const y=.571+j*.921
      m.box(x,y,107.214,.419,.91,.267,i%2?0xa47142:0x996134,WOOD)
      m.box(x,y+.299,107.072,.153,.083,.016,0x514940,STEEL)
      m.box(x,y+.299,107.06,.113,.052,.01,ivory)
      m.box(x-.147,y-.028,107.057,.034,.081,.053,silver,STEEL)
    }
  }
  r.block(-45.594,107.19,2.588,.303,0,2.1)
  r.label('LOCKERS',-45.593,2.143,107.105,1.311,.211,pi,0x342a21,ivory)
  plaque(r,'Mining at Cobalt',-42.95,1.481,107.286,1.178,1.33,pi)
  soffit(r,-41.814,106.527,13.96,1.689,2.518,6,1)
  m.box(-41.988,2.497,106.212,11.264,.046,.142,0xfff7e5,LIGHT)
  m.box(-47.83,2.547,107.849,2.803,.121,3.393,0x92938d,PLASTER)
  m.box(-48.031,2.415,108.487,.498,.064,.306,0xfff7d7,LIGHT)
  m.box(-47.69,2.33,109.575,1.369,.311,.145,0x343937,STEEL)
  r.label('MINE TUNNEL',-47.692,2.334,109.491,1.26,.225,pi,ink,ivory)
  m.box(-36.365,1.041,107.152,.211,2.068,.301,0xbab7ac,STONE)
  r.block(-36.365,107.166,.211,.295,0,2.084)
  swingDoors(r,-48.119,107.451,0,1.597,{height:2.099,style:'timber',color:0xc6b89c,name:'Mine vestibule'})
  m.box(-49.245,1.49,107.052,.089,.945,.512,ivory)
  plaque(r,'Cobalt Discovery Mine',-49.192,1.49,107.052,.487,.906,half)
}
