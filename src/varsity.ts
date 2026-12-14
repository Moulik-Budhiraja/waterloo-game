import type {Room} from './room.ts'
import {half,pi,ink,ivory,silver} from './furniture.ts'
import {LIGHT,STEEL,SLATS,BOARD,PLASTER,UPHOLSTERY,type Batch,type V} from './mesh.ts'
import {practice} from './park-games.ts'
import {basketball} from './athletics.ts'
import {local} from './geo.ts'
const wall=0xe1dace,iron=0x434344,black=0x191a21,white=0xf0ede6,gold=0xffc82c
const cx=-17.663,cz=-5.132
// Four telescopic banks flank three striped access stairs in the 2016
// UW installation photo. The two gold rows continue into both end blocks.
const ranks=13,rowHeight=.246,tread=.772,pitch=.534,aisle=1.424
const mid=16*pitch+aisle,width=2*mid+aisle+20*pitch
const depth=ranks*tread,rise=ranks*rowHeight
function seating(r:Room,side:number) {
  const m=r.m,angle=side<0?0:pi,z=cz+22.41*side
  const at=(u:number,v:number)=>local(cx,z,angle,u,v)
  r.wall(at(-width/2,0),at(width/2,0),.073,rise+1,false)
  m.frame(cx,0,z,angle,()=>{
    m.box(0,rise*.5,0,width,rise,.204,iron)
    for(const dir of [-1,1])for(const outer of [false,true]){
      const count=outer?10:16,w=count*pitch
      const x=dir*(outer?mid+(aisle+w)*.5:mid*.5)
      const lo=x-w/2,hi=x+w/2
      for(const u of [lo,hi])r.wall(at(u,0),at(u,depth),.031,rise+.89,false)
      r.wall(at(lo,depth),at(hi,depth),.054,.831,false)
      for(let j=0;j<ranks;j++){
        const y=rowHeight*(ranks-j),v=(j+.5)*tread
        m.box(x,y-rowHeight*.501,v,w,rowHeight+.018,tread+.005,black)
        m.box(x,y-.023,v+tread*.5,w,.041,.027,0x6f7074,STEEL)
        m.box(x,y+.073,v,w,.149,.192,black)
        r.row(()=>{
          for(let i=0;i<count;i++){
            const p=at(lo+(i+.5)*pitch,v)
            r.prop(j===2||j===3?'goldChair':'blackChair',...p,angle,y+.132)
            if(!outer&&r.rnd()<.025)r.patron('seated',...p,angle,y)
            else r.seat(...p,angle,y)
          }
        },outer?at(mid*dir,v):undefined)
        if(!outer)continue
        const u=dir*(width*.5-.04)
        m.box(u,y*.5,v,.094,y,tread,black)
        if(j%2===0){
          m.post(u,y,v,.898,.032,iron,6)
          if(j<ranks-1)m.tube([u,y+.877,v],[u,y+.877-rowHeight*2,v+2*tread],.04,.04,iron,6)
        }
      }
    }
    for(const x of [-mid,0,mid]){
      r.stairs.push({bottom:r.world(...at(x,depth)),top:r.world(...at(x,0)),
        width:aisle,lower:1,level:1,y:r.y,rise,landing:0})
      for(let j=0;j<2*ranks;j++){
        const v=(j+.5)*tread*.5,y=rise-j*rowHeight*.5
        m.box(x,y*.5,v,aisle,y,tread*.5+.012,0x232328)
        m.box(x,y-.014,v+tread*.25,aisle-.018,.037,.072,0xc7c5bf)
      }
    }
    // Black press fascia on the upper gallery.
    m.box(0,9.038,0,width,.988,.393,black)
    r.label('UNIVERSITY OF WATERLOO',0,9.038,.206,8.444,.669,0,black,ivory)
    for(let j=0;j<3;j++){
      const u=7.872+j*3.197
      for(const s of [-1,1]){
        m.box(s*u,9.035,.22,.817,.811,.116,iron)
        r.label('Warriors crest black',s*u,9.035,.291,.811,.811,0,black,gold,'art')
      }
    }
  })
  for(let j=0;j<3;j++){
    const x=cx+(j-1)*10.237
    m.tube([x,15.697,z-side*.571],[x,9.778,z-side*.571],.032,.032,iron,6)
    m.box(x,9.527,z-side*.462,3.216,.212,.496,silver)
  }
}
function courtPlay(r:Room,x:number,z:number,a:number){
  for(const side of [-1,1]){
    const origin=local(x,z,a,7.79*side,0),yaw=a+side*half
    practice(r.activity,r.group,{kind:'basketball',origin,yaw,range:12.488-7.79,flight:1.082,side},
      ()=>0,r.world(...origin),r.y,r.yaw+yaw)
  }
}

// The seating gallery and the upper maintenance walk stop below the
// acoustic panels. Close the four sides to the face of the central deck.
function acoustic(r:Room){
  const m=r.m
  for(const s of [-1,1]){
    const z=cz+s*22.523,x=cx+s*20.455
    m.frame(cx,0,z,s>0?pi:0,()=>{
      m.box(0,13.019,0,40.917,6.456,.132,0xc9c5ba,PLASTER)
      for(let j=0;j<18;j++){
        const u=(j-8.5)*2.272
        m.box(u,13.192,.083,2.246,5.867,.06,j%3?0xcac6bb:0xd5d0c6,PLASTER)
      }
      m.box(0,10.784,.166,32.441,1.685,.24,black)
      r.label('W A R R I O R S',0,10.783,.301,9.411,1.18,0,black,0xd5d0c8)
      // Press windows run through the length of the lower gallery.
      for(let i=0;i<18;i++){
        const u=(i-8.5)*1.781
        r.glass.face(cx+u,4.653,z,1.793,1.746,0x8d9c9d)
        m.box(u-.879,4.657,0,.043,1.986,.108,iron,STEEL)
      }
      m.box(16.023,4.649,0,.053,1.99,.108,iron,STEEL)
      m.box(0,5.752,0,32.182,.497,.159,wall,PLASTER)
      m.box(0,6.206,0,32.184,.447,.16,0xadaca3,PLASTER)
    })
    m.frame(x,0,cz,-s*half,()=>{
      m.box(0,13.026,0,45.119,6.601,.152,0xc9c7c3,PLASTER)
      for(let j=0;j<22;j++){
        const u=(j-10.5)*2.045,h=j%2?4.882:3.237
        m.box(u,16.158-h*.5,.096,2.024,h,.084,j%2?0xb5b3b1:0xdddcd6,PLASTER)
      }
      m.box(0,15.94,.208,45.092,.167,.314,iron,STEEL)
    })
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
  courtPlay(r,-47.291,-2.642,half)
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
  // The small gym sits beneath the steep western shed. The short
  // level band under the eaves is clear of the westmost backboard.
  const slope=(x:number)=>8.053+.468*Math.max(x+54.678,0)
  const roof=(x:number,z:number):V=>[x,slope(x),z]
  for(const [a,b] of [[-55.927,-54.678],[-54.678,-41.277],[-41.277,-39.993]]){
    m.quad(roof(a,-18.588),roof(b,-18.588),roof(b,13.18),roof(a,13.18),0xdddeda,PLASTER)
  }
  for(let j=0;j<7;j++){
    const z=-15.823+j*4.317
    for(const [x,u] of [[-55.831,-54.678],[-54.678,-41.277]]){
      m.tube([x,slope(x)-.132,z],[u,slope(u)-.132,z],.162,.162,0xb8b9b8,4,STEEL)
    }
    for(const x of [-53.274,-48.442,-43.776]){
      const h=slope(x)-1.237
      m.box(x,h,z,2.457,.116,.486,0xfff6e3,LIGHT)
      for(const s of [-1,1]){
        const u=x+s*.892
        m.post(u,h,z,slope(u)-h-.153,.024,iron,7)
      }
    }
  }
  // Sloping gable infill above the service walk. Keep the connection
  // into the main gym clear under the divider header at both ends.
  for(const z of [-18.503,13.071])for(const [a,b] of [[-55.927,-54.678],[-54.678,-39.963]]){
    const left:V=[a,6.434,z],right:V=[b,6.434,z]
    m.quad(left,right,roof(b,z),roof(a,z),0xccc9bf,PLASTER)
    m.quad(right,left,roof(a,z),roof(b,z),0xccc9bf,PLASTER)
  }
  m.box(-55.737,7.212,-2.713,.471,1.931,31.777,wall,PLASTER)
  m.box(-39.997,11.243,-2.713,.17,7.964,31.777,wall,PLASTER)
  m.box(-39.118,9.672,-2.713,1.988,.218,31.777,iron,STEEL)
  m.box(-38.123,9.149,-2.713,.201,1.72,31.777,0xbbccd0,PLASTER)
  for(let j=0;j<21;j++){
    m.box(-38.016,9.171,-18.443+j*1.572,.086,1.693,.078,iron)
  }
  // Retractable divider between courts, with a gap at either end.
  m.box(-38.228,4.631,-2.719,.191,9.251,25.321,0xa4a6a8,UPHOLSTERY)
  for(let j=0;j<96;j++)m.box(-38.092,4.623,-15.264+j*.2623,.153,9.231,.054,0x888c90,UPHOLSTERY)
  m.box(-38.072,1.438,-2.716,.372,2.844,25.553,black)
  m.box(-38.197,9.434,-2.717,.54,.317,25.659,iron)
  r.block(-38.198,-2.718,.692,25.665,0,9.511)
}
export function varsityHall(r:Room){
  if(r.level!==1){
    r.zone('PAC gallery',cx,19.12,39.471,3.549)
    r.zone('PAC gallery',cx,-29.472,39.471,3.747)
    return
  }
  smallGym(r)
  r.zone('Main Gym',cx,cz,41.015,45.213)
  r.carpet(cx,cz,40.898,45.022,0xe3be8d,0,BOARD)
  basketball(r,cx,cz,0,true)
  courtPlay(r,cx,cz,0)
  acoustic(r)
  r.m.frame(0,3.037,0,0,()=>ceiling(r.m))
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
