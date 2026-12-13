import {local} from './geo.ts'
import {CARPET,LIGHT,STEEL,TILE,WOOD} from './mesh.ts'
import {half,pi,trim,iron,cream} from './west-shell.ts'
import {locked} from './west-college.ts'
import {notice,panelLights,softSeat} from './west-furnish.ts'
import {projector} from './west-grebel-rooms.ts'
import {hanging} from './west-grebel-lobby.ts'
import {upright} from './west-music.ts'
import type {Room} from './room.ts'

const pewter=0x6e6c6a,green=0x375840,fir=0x66442c,white=0xece7df
function foyer(r:Room){
  const {m}=r,n=r.level
  const north=-8.201,z=31.532,title=n===1?'Dunker Family Lounge':'St. Bede’s Chapel'
  const a=-16.226,b=-5.385
  r.divider((a+b)*.5,z,b-a,pi,white,(a+b)*.5-north,false,n===1?r.h:6.525,title)
  m.box(north,2.638,z-.135,2.728,.351,.146,green)
  r.label(title,north,2.644,z-.214,2.514,.282,pi,green)
  r.zone(n===1?'Dunker foyer':'Chapel foyer',-8.941,26.923,12.658,8.572)
  for(const x of [-14.229,-12.87])softSeat(r,x,30.763,pi,0x8f5347)
  notice(r,-13.581,z-.118,2.725,pi,n===1?'Dunker Family Lounge':'Ministry Centre')
  m.box(-14.946,1.218,26.394,2.29,2.441,3.453,0xc3b4a6)
  r.block(-14.946,26.394,2.29,3.461,0,2.461)
  locked(r,-14.946,24.578,pi,'Storage')
  if(n===1){
    m.box(-12.263,2.536,24.156,2.722,.417,.202,0xd9d1bd)
    r.label('CHAPEL',-12.26,2.528,24.043,1.433,.273,pi,green)
  }else{
    notice(r,-7.299,26.154,1.802,half,'Chapel of St. Bede')
  }
  for(const x of [-8.314,-5.256])panelLights(r,x,26.965,1,3,0,2.599,n===1?r.h-.131:3.11)
  panelLights(r,-13.578,29.134,1,1,0,0,n===1?r.h-.131:3.11)
}
function seminar(r:Room){
  // The 1992 meeting room under St Bede's is photographed set up in
  // a rectangle, with wheeled two-place desks and red seats.
  const {m}=r,x=-10.865,z=36.147
  r.zone('Dunker Family Lounge',x,z,10.739,9.116)
  m.horizontal(x,.009,z,9.49,8.438,0x928a7d,CARPET)
  m.horizontal(x,.013,z,3.978,2.831,0xc4b9a8,TILE)
  for(const s of [-1,1])for(const k of [0,1]){
    const a=(k?half:0)+(s>0?0:pi)
    const count=k?3:4,pitch=k?1.257:1.476
    const distance=k?2.638:2.257
    for(let j=0;j<count;j++){
      if(!k&&s<0&&j===1)continue
      const [u,v]=local(x,z,a,pitch*(j-(count-1)/2),distance)
      m.frame(u,0,v,a,()=>{
        m.box(0,.741,0,pitch-.022,.061,.623,0x5e5048,WOOD)
        for(const side of [-1,1]){
          const t=(pitch*.5-.127)*side
          m.box(t,.368,0,.052,.701,.041,iron,STEEL)
          m.box(t,.054,0,.062,.041,.579,trim,STEEL)
          for(const b of [-1,1])m.post(t,.004,b*.231,.039,.039,iron,6)
        }
      })
      r.block(u,v,pitch,.612,a,.774,false)
      for(const side of [-1,1]){
        const p=local(u,v,a,pitch*.249*side,.588)
        r.prop('chair-red',...p,a+pi)
        r.block(...p,.451,.446,a,.949,false)
      }
    }
  }
  projector(r,[-16.075,36.085],half,3.474,[-15.109,32.607])
  for(const t of [33.631,34.689,35.738])softSeat(r,-6.017,t,-half,0x833737,.815)
  hanging(r,[-15.996,38.948],half,.924,.694,0x7d4b32)
  hanging(r,[-11.461,31.706],0,1.23,.713,0x535d53)
  for(const u of [-14.197,-10.99,-7.848])m.box(u,r.h-.101,z,.276,.193,8.917,white)
  panelLights(r,x,z,3,3,3.214,2.829)
}
function chapel(r:Room){
  const {m}=r,x=-10.622,z=35.574
  r.zone('St. Bede’s Chapel',x,z,10.991,9.573)
  m.horizontal(-10.936,.011,35.409,10.084,7.448,0x776d61,CARPET)
  // A circle of moveable chairs leaves a wide opening at the altar
  // and separate aisles toward the piano and the upper parking court.
  for(const [radius,count] of [[2.262,19],[3.763,32]]){
    for(let j=0;j<count;j++){
      const angle=(j+.5)*2*pi/count
      const [u,v]=local(x,z,angle,0,-radius)
      if(u> -9.184&&u< -7.245&&v<34.383)continue
      if(v>z+radius*.40&&Math.abs(u-x)<2.154||radius>3&&(u> -8.947&&v>36.783||u< -13.372&&v>34.681&&v<36.659))continue
      r.prop('chair-chapel',u,v,angle)
      r.block(u,v,.466,.431,angle,.944,false)
    }
  }
  upright(r,-15.876,35.611,half)
  // Modest oak communion table and lectern in front of the tall light.
  m.frame(x,0,39.231,pi,()=>{
    m.box(0,.958,0,1.968,.117,.624,fir,WOOD)
    m.box(0,.903,.148,2.041,.048,.429,white)
    for(const side of [-1,1]){
      const u=.812*side
      m.box(u,.456,0,.126,.896,.472,fir,WOOD)
      m.post(u,1.038,.038,.277,.039,cream,8)
      m.post(u,1.293,.038,.063,.016,0xf9ca64,7,.008,LIGHT)
      m.post(u,.976,.038,.089,.074,0xa5793e,8)
    }
    m.box(0,.632,.302,.811,.599,.043,green)
    m.face(0,.628,.332,.046,.411,cream)
    m.face(0,.685,.334,.265,.05,cream)
  })
  r.block(x,39.231,2.017,.741,0,1.116)
  m.box(-12.384,1.549,39.851,.081,2.936,.09,fir,WOOD)
  m.box(-12.384,2.28,39.851,1.149,.082,.087,fir,WOOD)
  m.box(-12.384,.067,39.851,.438,.134,.487,fir,WOOD)
  r.block(-12.384,39.851,.351,.399,0,2.927)
  for(const t of [-13.777,-8.871]){
    const c=t< -10?0x273a60:green
    m.box(t,3.427,40.458,1.247,2.226,.047,c)
    m.box(t,3.418,40.423,.052,1.566,.018,cream)
    m.box(t,3.721,40.422,.889,.064,.021,cream)
    m.box(t,4.606,40.461,1.513,.042,.067,fir)
  }
  m.box(-15.973,2.951,35.342,.177,5.903,7.556,fir,WOOD)
  for(let j=0;j<26;j++)m.box(-15.867,2.974,31.763+j*.287,.073,5.95,.041,0x89614a,WOOD)
  m.box(-15.887,6.065,35.342,.249,.236,7.56,white)
  r.block(-15.973,35.342,.218,7.554,0,5.934)
  for(const k of [-1,1])for(const t of [-1,0,1]){
    m.post(x+2.842*k,4.125,z+t*2.792,2.316,.011,iron,6)
    m.post(x+2.842*k,3.923,z+t*2.792,.31,.276,pewter,12,.236)
    m.post(x+2.842*k,3.897,z+t*2.792,.067,.261,0xffefd2,12,.257,LIGHT)
  }
}
export function stBede(r:Room){
  if(r.level!==1&&r.level!==2)return
  foyer(r)
  if(r.level===2)chapel(r)
  else seminar(r)
}
