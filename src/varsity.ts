import type {Room} from './room.ts'
import {half,pi,ink,ivory,silver} from './furniture.ts'
import {LIGHT,STEEL,SLATS,BOARD,PLASTER,UPHOLSTERY,type Batch,type V} from './mesh.ts'
import {basketball} from './athletics.ts'
import {local} from './geo.ts'
const wall=0xe1dace,iron=0x434344,black=0x191a21,white=0xf0ede6,gold=0xffc82c
const cx=-17.663,cz=-5.132
function seating(r:Room,side:number) {
  const m=r.m,angle=side<0?0:pi,z=cz+22.41*side
  const width=32.372
  m.frame(cx,0,z,angle,()=>{
    m.box(0,2.417,0,width,4.804,.234,iron)
    for(let j=0;j<13;j++){
      const y=.357*(13-j),v=.453+j*.767
      m.box(0,y-.206,v,width,.404,.804,black)
      m.box(0,y-.056,v+.391,width,.046,.054,0x6f7074)
      for(const column of [-1,0,1]){
        const x=column*10.225
        for(let i=0;i<18;i++){
          const p=local(cx,z,angle,x+(i-8.5)*.502,v)
          const color=j===2||j===3?'goldChair':'blackChair'
          r.prop(color,...p,angle,y-.012)
        }
      }
      for(let i=-2;i<2;i++){
        const x=(i+.5)*10.225
        m.box(x,y-.099,v+.281,1.041,.189,.739,0x48494a)
        m.box(x,y-.025,v+.624,1.038,.042,.089,ivory)
      }
      for(const s of [-1,1]){
        const x=s*(width/2-.063)
        m.box(x,y*.5,v,.154,y,.768,0x151617)
        if(j%2===0){
          m.post(x,y,v,.898,.032,0x53585c,6)
          if(j<12)m.tube([x,y+.877,v],[x,y+.163,v+1.534],.041,.041,iron,6)
        }
      }
    }
    // Black press fascia on the upper gallery.
    m.box(0,9.038,0,width,.988,.393,black)
    r.label('W A R R I O R S',0,9.038,.206,9.411,.898,0,black,0xd5d0c8)
    for(let j=0;j<3;j++){
      const u=7.872+j*3.197
      for(const s of [-1,1]){
        m.box(s*u,9.035,.22,.817,.811,.116,iron)
        r.label('Warriors crest black',s*u,9.035,.291,.811,.811,0,black,gold,'art')
      }
    }
  })
  r.block(cx,z-side*5.117,width,10.266,angle,4.852)
  for(let j=0;j<3;j++){
    const x=cx+(j-1)*10.237
    m.tube([x,12.665,z-side*.571],[x,9.778,z-side*.571],.032,.032,iron,6)
    m.box(x,9.527,z-side*.462,3.216,.212,.496,silver)
  }
}
function ceiling(m:Batch){
  m.box(cx,13.398,cz,41.612,.357,45.194,0x888d8c,SLATS)
  for(let i=0;i<9;i++){
    const x=cx+(i-4)*4.681
    m.frame(x,0,cz,0,()=>{
      for(const y of [11.634,13.151])m.box(0,y,0,.221,.16,44.792,0xb4b9ba,STEEL)
      for(let j=0;j<20;j++){
        const z=(j-10)*2.227
        const y=j%2?11.669:13.124
        m.tube([0,y,z],[0,24.793-y,z+2.227],.042,.042,silver,6)
        m.box(0,12.395,z,.087,1.503,.11,0x8e989a)
      }
      for(let j=0;j<8;j++){
        const z=(j-3.5)*5.081
        m.post(0,10.916,z,.772,.026,iron,6)
        m.post(0,10.791,z,.264,.394,0x787c7e,12,.191,STEEL)
        m.post(0,10.694,z,.116,.353,0xfff8e8,12,.369,LIGHT)
      }
    })
  }
  for(let j=0;j<14;j++)m.box(cx,13.071,cz+(j-6.5)*3.182,40.867,.161,.214,0xb9bbbb)
  for(const s of [-1,1]){
    const z=cz+s*9.166
    m.tube([cx-19.88,12.441,z],[cx+19.87,12.441,z],.284,.284,0x979c9f,11,STEEL)
    for(let j=0;j<12;j++)m.box(cx-17.341+j*3.152,12.103,z,.734,.123,.392,0x292928,SLATS)
  }
}
function wallDisplay(r:Room){
  const m=r.m
  m.frame(2.728,0,cz,-half,()=>{
    m.box(0,5.829,.031,34.349,11.657,.208,wall,PLASTER)
    m.box(0,1.677,.265,34.348,3.312,.249,black,UPHOLSTERY)
    for(let i=-15;i<=15;i++)m.box(1.081*i,1.685,.409,1.052,3.256,.072,0x222327,UPHOLSTERY)
    for(let i=-8;i<=8;i++){
      const x=1.974*i
      m.box(x,10.12,.214,1.714,3.032,.019,white)
      r.label('PAC pennant',x,10.11,.239,1.713,3.032,0,white,ink,'art')
      m.tri([x-.858,8.603,.223],[x,8.063,.223],[x+.858,8.603,.223],ivory)
    }
    for(const s of [-1,1])m.tube([1.817*s,8.668,.156],[1.817*s,7.113,.97],.061,.061,ink,6)
    m.box(0,6.491,1.02,6.227,3.449,.291,iron)
    r.label('PAC scoreboard',0,6.488,1.179,6.097,3.324,0,black,ivory,'art')
  })
  r.block(2.486,cz,.685,34.409,0,11.756)
}
function smallGym(r:Room){
  const m=r.m
  r.zone('Small Gym',-47.633,-2.729,18.691,31.357)
  r.carpet(-47.636,-2.685,18.877,31.398,0xcda370,0,BOARD,.017)
  basketball(r,-47.291,-2.642,half)
  // Secondary badminton and volleyball markings laid over the maple boards.
  for(let j=0;j<4;j++) {
    const z=-13.713+7.303*j
    for(const s of [-1,1]){
      m.horizontal(-47.462,.049,z+s*3.039,13.212,.039,0x8d3430)
      m.horizontal(-47.462+s*6.588,.049,z,.04,6.115,0xa44334)
      m.horizontal(-47.462+s*2.285,.049,z,.041,6.112,ivory)
    }
    m.horizontal(-47.462,.052,z,13.213,.032,0x712f26)
  }
  m.box(-47.265,10.349,-2.562,17.868,.241,31.859,0xd5d5d2,PLASTER)
  for(let j=0;j<7;j++){
    const z=-15.823+j*4.317
    m.box(-47.17,9.873,z,17.532,.811,.242,0xcacbca)
    for(let s=-1;s<=1;s++)m.box(-47.093+5.366*s,9.448,z,2.661,.11,.558,0xfff6e3,LIGHT)
  }
  // Retractable divider between courts, with a gap at either end.
  m.box(-38.228,4.631,-2.719,.191,9.251,25.321,0xa4a6a8,UPHOLSTERY)
  for(let j=0;j<96;j++)m.box(-38.092,4.623,-15.264+j*.2623,.153,9.231,.054,0x888c90,UPHOLSTERY)
  m.box(-38.072,1.438,-2.716,.372,2.844,25.553,black)
  m.box(-38.197,9.434,-2.717,.54,.317,25.659,iron)
  r.block(-38.198,-2.718,.692,25.665,0,9.511)
}
export function varsityHall(r:Room){
  if(!r.ground){
    r.zone('PAC gallery',cx,19.12,39.471,3.549)
    r.zone('PAC gallery',cx,-29.472,39.471,3.747)
    return
  }
  smallGym(r)
  r.zone('Main Gym',cx,cz,41.015,45.213)
  r.carpet(cx,cz,40.898,45.022,0xe3be8d,0,BOARD)
  basketball(r,cx,cz,0,true)
  ceiling(r.m)
  for(const s of [-1,1]){
    seating(r,s)
    for(const k of [-1,1]){
      const x=cx+k*18.547,z=cz+s*19.653
      r.m.box(x,3.762,z,3.64,1.998,.481,wall,PLASTER)
      r.m.box(x,2.707,z,3.718,.235,.617,ink)
      r.label('EXIT',x,2.895,z-s*.26,1.095,.331,s>0?pi:0,0x24744a,ivory)
    }
  }
  wallDisplay(r)
  r.patron('talk',cx-8.735,cz+8.921,-.945)
  r.patron('browse',cx+9.015,cz-10.021,2.771)
}
