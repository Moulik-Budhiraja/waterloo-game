import {boxRing,inRing,local,type Pt} from './geo.ts'
import {BOARD,PLASTER,CARPET,STEEL,LIGHT,TILE,WOOD} from './mesh.ts'
import {partition,locked,storey} from './west-college.ts'
import {sjResidence} from './west-jerome-plan.ts'
import {residenceCourt,court} from './west-jerome-gym.ts'
import {kitchenette,oval} from './west-grebel-lobby.ts'
import {softSeat,cafeChair,cafeRow,notice,writingBoard,panelLights} from './west-furnish.ts'
import {pi,half,cream,iron} from './west-shell.ts'
import {dryer} from './west-laundry.ts'
import {pingPong} from './eng-ping.ts'
import {foosball} from './west-foosball.ts'
import {poolTable} from './west-pool.ts'
import {upright} from './west-music.ts'
import {television} from './west-tv.ts'
import {gymEquipment} from './fitness.ts'
import {light} from './park-club-kit.ts'
import type {Room} from './room.ts'

// The Ryan and Siegfried amenity floor folds around the diagonal edge
// of the property. Measure rooms along this façade rather than true east.
export const residenceAngle=-Math.atan2(30.725,36.811)
const A=residenceAngle
export const alongResidence=(u:number,v:number)=>local(...sjResidence[2],A,u,v)
const q=alongResidence
const blue=0x315990,white=0xe8e7de,yellow=0xdba622,dark=0x61514b
function room(r:Room,name:string,left:number,right:number,front:number,back:number,delta=0,c=white,glass=false){
  const centre=(left+right)/2,width=right-left
  partition(r,q(right,front),q(right,back),c)
  r.divider(...q(centre,front),width,A+pi,c,-delta,glass,r.h,name)
  r.zone(name,...q(centre+delta,front+.523),width,back-front,A)
  for(let z=front+1.473;z<back-.295;z+=2.313){
    for(let x=left+1.515;x<right-.147;x+=2.896){
      const [u,v]=q(x,z)
      r.m.box(u,r.h-.079,v,1.067,.046,.249,0xfff8df,LIGHT,A)
    }
  }
}

export function fourSeats(r:Room,x:number,z:number,a:number,c=blue,top=0xe1cda9){
  r.m.post(x,.708,z,.061,.605,top,18,.605,WOOD)
  r.m.post(x,0,z,.728,.062,iron,8,.062,STEEL)
  r.m.post(x,.023,z,.048,.355,iron,12,.355,STEEL)
  r.block(x,z,.994,.994,a,.777,false)
  for(let i=0;i<4;i++){
    const heading=a+half*i
    cafeChair(r,...local(x,z,heading,0,.854),heading+pi,c,true)
  }
}

function ryan(r:Room){
  const {m}=r
  const study=[.147,3.744,7.429,11.232,14.93]
  for(let i=0;i<4;i++){
    const a=study[i],b=study[i+1],x=.5*(a+b)
    room(r,'Study '+(i+1),a,b,-5.445,0,.113,white,true)
    fourSeats(r,...q(x,-2.563),A+pi/4)
    writingBoard(r,...q(b-.159,-2.717),2.487,A-half)
  }
  room(r,'Creative room',14.93,21.644,-5.445,0,-1.844,white,true)
  cafeRow(r,...q(17.731,-2.253),A,4,0xe8cab3,blue,true)
  kitchenette(r,...q(21.169,-2.745),A-half,4.914)
  writingBoard(r,...q(15.105,-2.305),3.618,A+half)
  partition(r,q(21.644,-5.445),q(38.468,-5.445),white)
  for(let i=0;i<4;i++)locked(r,...q(23.338+4.135*i,-5.571),A+pi,i===2?'STAIRS':'',dark)
  partition(r,q(38.468,-5.445),q(38.468,0))
  const turn=q(38.468,-5.445)
  partition(r,turn,q(39.873,-8.839))
  // Music practice and the meeting room flank the entrance opposite
  // the central court. Sleeping floors continue beyond the lobby.
  partition(r,q(0,-5.445),q(.147,-5.445))
  partition(r,q(10.259,-8.415),[-90.474,-16.494],white)
  partition(r,[-90.474,-16.494],[-90.474,-20.756],white)
  const left=q(2.262,-8.415),right=q(10.259,-8.415)
  partition(r,[-102.43,-17.998],left)
  r.divider((left[0]+right[0])*.5,(left[1]+right[1])*.5,7.997,A,white,2.573,false,r.h,'Music')
  upright(r,-94.254,-20.232,0)
  const tripod=(x:number,z:number,a:number)=>{
    m.frame(x,0,z,a,()=>{
      m.post(0,0,0,1.209,.017,iron,6)
      m.box(0,1.257,0,.463,.32,.042,iron)
      m.post(0,.019,0,.029,.187,iron,6)
    })
    r.block(x,z,.369,.301,a,1.351)
  }
  tripod(-96.871,-17.572,.43);tripod(-92.876,-15.357,-half)
  r.zone('Music room',-94.114,-16.186,7.931,5.876)
  panelLights(r,-95.151,-17.597,3,2,2.314,2.678)
  const end=q(25.627,-9.137),join=q(10.497,-9.137)
  partition(r,right,join)
  partition(r,join,end,white)
  partition(r,end,[-79.787,-10.707],white)
  for(let i=0;i<3;i++)locked(r,...q(12.215+4.079*i,-9.012),A,['WASHROOMS','WASHROOMS','STAIRS'][i],dark)
  partition(r,[-79.787,-10.707],[-79.787,-20.756],white)
  r.divider(-77.253,-11.596,5.052,0,white,-.697,true,r.h,'Meeting room')
  oval(r,-77.221,-16.322,1.389,4.127,10)
  panelLights(r,-77.221,-16.322,1,3,0,2.353)
  writingBoard(r,-77.186,-20.593,3.118,0)
  r.zone('Meeting room',-77.336,-12.894,4.742,8.427)
  notice(r,-79.643,-10.108,.979,half,'Ryan Hall')
  r.zone('Ryan Hall',-77.741,-8.512,5.883,5.518)
  for(let i=0;i<11;i++){
    const [x,z]=q(2.119+3.112*i,-7.125)
    m.box(x,3.321,z,1.943,.051,.171,0xfff5d9,LIGHT,A)
  }
}

function lounge(r:Room){
  const {m}=r
  for(let j=0;j<6;j++){
    const x=-62.188+j*2.881
    softSeat(r,x,4.411,0,dark,.826)
    softSeat(r,x+1.319,4.411,0,dark,.826)
    m.box(x+.659,.225,4.75,.441,.439,.719,0xaba097,WOOD)
    r.block(x+.659,4.75,.441,.719,0,.448)
  }
  foosball(r,-56.846,7.984)
  for(let j=0;j<6;j++){
    const z=10.825+j*2.939
    softSeat(r,-45.638,z,-half,dark)
    softSeat(r,-45.638,z+1.383,-half,dark)
    m.box(-45.824,.206,z+.69,.662,.41,.407,0xaa9790,WOOD)
    r.block(-45.824,z+.69,.662,.41,0,.407)
  }
  for(const [x,z] of [[-53.328,8.58],[-49.418,8.58],[-49.384,12.642],[-49.231,16.426]])
    fourSeats(r,x,z,.632,0x565758,0xeee9dd)
  for(let j=0;j<4;j++){
    const x=-64.438+j*5.98
    m.post(x,0,5.998,3.527,.327,cream,12,.327,PLASTER)
    r.block(x,5.998,.596,.596,0,3.482)
    light(m,x,3.317,6.701,1.499,.217)
  }
  for(const z of [10.213,16.832,23.131]){
    m.post(-47.292,0,z,3.512,.31,white,12,.31,PLASTER)
    r.block(-47.292,z,.546,.546,0,3.494)
    light(m,-49.662,3.33,z,.214,2.013)
  }
  r.zone('Siegfried Hall',-58.426,8.318,18.011,5.495)
  r.zone('Lounge',-51.617,12.281,9.692,9.977)
  const pocket:Pt=[-58.214,10.627]
  softSeat(r,...pocket,A,dark)
  softSeat(r,-56.909,11.535,A,dark)
}

function laundry(r:Room){
  partition(r,q(39.873,-8.839),q(39.873,0),white)
  room(r,'Community kitchen',39.873,44.511,-8.839,0,-.425,white)
  kitchenette(r,...q(40.371,-4.797),A+half,6.946,true)
  cafeRow(r,...q(42.711,-3.578),A+half,3,0xb48659,white,true)
  const [x,z]=q(42.691,-.621)
  r.m.box(x,.941,z,1.41,1.877,.85,white,STEEL,A)
  r.block(x,z,1.431,.922,A,1.913)
  room(r,'Laundry',44.511,48.213,-8.839,0,.015)
  for(let i=0;i<7;i++){
    const z=-7.699+i*1.041
    dryer(r,...q(45.082,z),A+half,i===3)
    const [x,v]=q(47.571,z)
    r.m.frame(x,0,v,A-half,()=>{
      r.m.box(0,.498,0,.982,1.001,.907,white)
      r.m.box(0,.872,.429,.979,.194,.086,0xb5bcbb,STEEL)
      r.m.box(.156,.89,.484,.217,.063,.017,iron)
      for(const [s,c] of [[.313,0x9b9e9d],[.25,iron],[.217,0x404750]]){
        r.m.tube([0,.472,.418],[0,.472,.581-s*.289],s,s,c,14)
      }
    })
    r.block(x,v,.979,.983,A,.989)
  }
}

function games(r:Room){
  const {m}=r
  room(r,'Games room',48.213,58.649,-8.839,1.706,-2.529,yellow)
  pingPong(r,...q(50.659,-3.296),A+half)
  poolTable(r,...q(55.839,-2.513),A)
  for(let i=0;i<2;i++)softSeat(r,...q(52.927+i*.931,-7.609),A,dark)
  television(r,...q(56.438,-8.629),A,1.689)
  const [x,z]=q(53.431,-3.65)
  m.horizontal(x,.01,z,10.33,10.332,0xc39359,BOARD,A)
  // Both screening rooms retain their own television and remote.
  for(const [i,a,b,v] of [[1,58.649,64.255,-6.798],[2,64.255,69.519,-4.391]]){
    room(r,'TV room '+i,a,b,v,1.706,(a-b)/2+1.279)
    const x=(a+b)*.5
    television(r,...q(x,1.499),A+pi,2.665,1.695)
    for(let j=0;j<(i===1?3:2);j++)for(let k=-1;k<=1;k++){
      const u=x+.955*k,z=-1.021-j*1.592
      softSeat(r,...q(u,z),A,0xb3a58d,.899)
    }
  }
  room(r,'Fitness',69.519,81.339,-4.391,1.706,4.32,yellow)
  const [fx,fz]=q(75.43,-1.35)
  m.frame(fx,0,fz,A,()=>{
    m.horizontal(0,.018,0,11.573,5.817,0x55534e,CARPET)
  })
  for(let i=0;i<3;i++){
    gymEquipment(r,'cycle',...q(71.184+i*1.42,.344),A)
    gymEquipment(r,'flatBench',...q(71.171+i*1.429,-2.542),A-half)
  }
  gymEquipment(r,'handWeights',...q(76.979,1.155),A+pi)
  gymEquipment(r,'treadmill',...q(79.721,.138),A)
  notice(r,...q(76.818,-4.228),3.419,A,'Residence fitness')
  partition(r,q(81.339,-4.391),[-33.181,41.991])
  locked(r,...q(83.676,-4.511),A+pi,'WASHROOMS')
  locked(r,...q(87.857,-4.511),A+pi,'STAIRS')
  for(let i=0;i<6;i++){
    const [x,z]=q(68.342+i*3.541,-5.459)
    m.box(x,3.296,z,1.827,.034,.166,0xfff8db,LIGHT,A)
  }
}
export function rshLobby(r:Room){
  const courtWell=boxRing(...court,22.567,14.151,0)
  storey(r,sjResidence,3.407,0xc3bbad,TILE,[],[courtWell])
  r.headroom=(x,z)=>inRing(x,z,courtWell)?8.532:r.h
  ryan(r)
  lounge(r)
  laundry(r)
  games(r)
  residenceCourt(r)
}
