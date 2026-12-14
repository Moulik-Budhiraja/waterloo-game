import {local,type Pt} from './geo.ts'
import {CARPET,LIGHT,PANEL,PLASTER,SLATS,STEEL,STONE,TILE,WOOD} from './mesh.ts'
import {half,ivory,ink,pi,silver} from './furniture.ts'
import {east,expansionAngle as ea,upper,third} from './union-plan.ts'
import {lifeColumns,lifeFin} from './life-centre-plan.ts'
import {foyerDrops,foyerColumns,galleryDrop,lifeRise,lobbyEdge,pacLanding,midLanding,type Drop} from './life-rises.ts'
import type {Room} from './room.ts'

const steel=0x959697,wall=0xe5e3df,top=0xfcf6df,tile=0x696667,trim=0x262628,oak=0xc8a170
const foot=east(0,0)
const lane=(r:Room,q:Drop,h:number,glazed:boolean)=>{
  const {m}=r,{start,end,toe,head,rail:x,inside:u,aisles}=q
  const mid=(u+x)/2,tread=(end-start)/3,w=x-u
  for(let k=0;k<3;k++){
    const z=start+tread*(k+.5),y=h-k*midLanding/3
    m.box(mid,y-.097,z,w,.196,tread+.002,tile,TILE)
    m.box(mid,y-.006,z+tread/2-.019,w+.006,.018,.037,steel,STEEL)
  }
  m.horizontal(mid,h+.013,start-.164,w+.153,.321,0xbdb390,STONE)
  m.horizontal(mid,h-midLanding+.013,end+.119,w+.153,.227,0xbdb390,STONE)
  for(let i=0;i<=aisles;i++){
    const a=u+w*i/aisles,b=h+.882
    const hand=(z:number,y:number,z1:number,y1:number)=>m.tube([a,y,z],[a,y1,z1],.024,.024,steel,7,STEEL)
    hand(start-.19,b,end-.19,b-midLanding)
    for(const j of [0,1]){
      const z=(j?end:start)-.19,y=b-j*midLanding,s=j?1:-1
      hand(z,y,z+s*.283,y)
      m.post(a,y-.897,z+s*.283,.913,.026,steel,7,.026,STEEL)
      m.post(a,y-.897,z,.912,.022,steel,7,.022,STEEL)
    }
    r.wall(east(a,start-.481),east(a,end+.094),.029,h+.916,false)
  }
  // The guard runs along the entire ramp, including its upper landing.
  const b=h-midLanding,d=toe-head,z=.5*(toe+head)
  m.box(x,b+.299,z,.138,.665,d+.101,wall,PLASTER)
  if(glazed){
    const high=h+1.012
    r.glass.face(...eastFace(x,high-.474,z),d,.983,0x9cabb2,0,ea+half)
    m.box(x,high,z,.061,.052,d+.019,steel,STEEL)
    for(let j=0;j<=8;j++)m.post(x,h+.024,head+d*j/8,1.016,.022,steel,6,.022,STEEL)
  }else{
    m.box(x,b+.739,z,.151,.826,d+.116,wall,PLASTER)
    m.box(x,b+1.146,z,.166,.061,d+.136,top,PLASTER)
  }
  for(const s of [x+.163,-.844]){
    m.tube([s,h+.871,head],[s,b+.871,toe],.026,.026,steel,8,STEEL)
    for(let j=0;j<=6;j++)m.post(s,h-.023-midLanding*j/6,head+d*j/6,.909,.025,steel,7,.025,STEEL)
    if(s> -1)r.wall(east(s,head),east(s,toe),.042,h+.891,false)
  }
  r.wall(east(x,head),east(x,toe),.087,h+1.143,true)
  for(const [v,y] of [[head,h],[toe,b]])m.horizontal((x-.781)/2,y+.012,v+(v===head?-.09:.09),-x-.716,.18,0xbeb699,STONE)
}
function eastFace(u:number,y:number,v:number):[number,number,number]{
  const [x,z]=east(u,v)
  return [x,y,z]
}

function directory(r:Room){
  const {m}=r
  // The tall black directory stands on the high side of the first guard.
  m.frame(-2.597,pacLanding,-15.423,pi,()=>{
    m.box(0,1.203,0,.688,2.35,.164,0x171716,PLASTER)
    m.box(0,.044,0,.726,.085,.184,trim,STEEL)
    const list=['Physical Activities','Complex','Student Life Centre','→    Main Gym','→    Fitness Centre','→    Pool','↑    Marketplace','↑    Great Hall','↑    Turnkey Desk']
    for(const [j,s] of list.entries()){
      const y=(j<2?2.27:2.195)-j*.143-(j>2?.166:0)
      r.label(s,0,y,.084,.603,.083,0,0x161615,j===2?0xebce86:ivory)
      if(j===1||j===2||j===5)m.box(0,y-.113,.082,.608,.006,.003,0xb39244)
    }
    m.box(0,.472,.083,.631,.013,.011,0xa58042)
    r.label('WATERLOO',0,.337,.086,.508,.103,0,0x161615,0xe8d488)
    r.label('PAC',0,2.036,-.086,.51,.172,pi,0x161615,ivory)
  })
  r.block(...east(-2.597,-15.423),.731,.201,ea,pacLanding+2.38)
}
function benches(r:Room){
  const {m}=r
  for(const [u,v] of [[-7.964,-19.743],[-8.366,-21.32]]){
    m.frame(u,pacLanding,v,-.09,()=>{
      m.box(0,.428,0,2.027,.119,.608,0x444242,WOOD)
      for(const s of [-1,1]){
        m.box(s*.948,.201,0,.095,.402,.099,trim,STEEL)
        m.box(s*.948,.049,0,.092,.097,.589,trim,STEEL)
      }
    })
    r.block(...east(u,v),2.035,.613,ea-.09,pacLanding+.483,false)
    for(const x of [-.536,.536])r.seat(...east(...local(u,v,-.09,x,.046)),ea-.09,pacLanding)
  }
  for(const [j,[u,v]] of foyerColumns.entries()){
    const y=j===3?midLanding:pacLanding,radius=j===3?.326:.363
    const h=(j===3?upper-.263:third-1.598)+pacLanding-y
    m.post(u,y,v,h,radius,0xc9c4bc,20,radius,PLASTER)
    r.block(...east(u,v),radius*2,radius*2,ea,h+y)
    if(j===1||j===3)continue
    m.post(u,y+.772,v,.216,1.024,0x292625,28,1.024,WOOD)
    m.post(u,y+.983,v,.046,1.027,0x393535,28,1.027,WOOD)
    r.block(...east(u,v),1.864,1.864,ea,y+.995,false)
  }
}
function highLights(r:Room){
  const {m}=r,y=third+pacLanding-1.55,under=upper+pacLanding-1.674
  m.box(-5.607,y,-15.489,9.873,.127,18.76,0xd7d5cf,PANEL)
  for(let j=0;j<9;j++){
    const z=-7.349-2.026*j,u=-5.198+.094*j,w=7.736-.192*j
    m.box(u,y-.094,z,w,.061,.082,0xffecce,LIGHT)
    m.box(u,y-.071,z+.068,w+.081,.027,.018,0x666665,STEEL)
  }
  for(let j=0;j<7;j++)for(let k=0;k<4;k++){
    const z=-8.62-2.423*j,u=-11.897-2.354*k
    if(u< -10.462+(z+6.041)*1.027||u< -19.785-(z+15.631)*.918)continue
    m.post(u,y-.106,z,.14,.099,0xfff4e2,10,.104,LIGHT)
  }
  const west:Pt[]=[[-10.361,-6.056],[-19.16,-15.147],[-19.416,-17.633],[-12.542,-24.855],[-10.349,-24.855]]
  m.slab(west,y-.067,0xd3cec8,PANEL,[],true)
  m.box(-5.625,y+.664,-6.138,9.866,1.518,.182,0xbeb8af,PANEL)
  m.box(-6.086,under-.022,.632,11.941,.151,13.613,0xe5e3dc,PANEL)
  for(let j=0;j<8;j++){
    const z=-5.824+1.736*j
    m.box(-5.202,under-.108,z,7.361,.056,.072,0xfff7e6,LIGHT)
  }
  m.box(-11.835,under+.027,1.274,3.871,.202,9.2,0xd7d5cf,PANEL)
  m.box(-4.374,3.252,8.201,5.873,.077,.064,0xfff4df,LIGHT)
}
export function lifeFoyer(r:Room){
  const {m,level:n}=r
  for(const v of lifeColumns){
    const {d,out,w,h,bottom}=lifeFin(v)
    if(r.y>=r.l.b.base+h)continue
    const p=r.world(...east((out-d)/2,v))
    r.barriers.box(...p,d-out,w,r.yaw+ea,r.l.b.base+bottom,h-bottom,true,r.l)
  }
  m.frame(foot[0],0,foot[1],ea,()=>{
    if(n===1){
      lane(r,foyerDrops[0],pacLanding,true)
      lane(r,foyerDrops[1],midLanding,false)
      m.box(lobbyEdge,.243,4.606,.137,.664,7.458,wall,PLASTER)
      r.wall(east(lobbyEdge,.89),east(lobbyEdge,8.31),.071,.83,false)
      concourse(r)
      directory(r)
      benches(r)
      highLights(r)
    }else lane(r,galleryDrop,pacLanding,true)
  })
}

function entrance(r:Room,u:number,v:number,width:number,depth:number,y:number){
  const {m}=r

  const x=u-depth
  for(const s of [-1,1]){
    const z=v+s*width/2
    m.box((x+u)/2,y+1.611,z,depth+.054,3.227,.155,trim,STEEL)
    m.box((x+u)/2,y+1.33,z,depth+.073,.019,.193,steel,STEEL)
    m.box((x+u)/2,y+2.009,z+s*.081,1.094,.571,.018,0x363842)
    r.wall(east(x,z),east(u,z),.077,y+3.288)
    const w=width*.5-1.022
    r.glass.face(...eastFace(x,y+1.348,v+s*(1.022+w/2)),w,2.712,0x90999d,0,ea+half)
    r.wall(east(x,v+s*1.022),east(x,z),.042,y+2.791)
    for(const h of [0,.119,1.192,2.019,2.693])m.box(x,y+h,v+s*(1.022+w/2),.078,.059,w,trim,STEEL)
    for(const dz of [1.022,width/2])m.box(x,y+1.442,v+s*dz,.097,2.888,.114,trim,STEEL)
  }
  m.box(x,y+2.968,v,.217,.553,width+.131,trim,STEEL)
  m.box(x-.125,y+2.854,v,.049,.306,.557,0x216457)
  r.label('EXIT',x-.154,y+2.854,v,.513,.243,-half,0x166254,ivory)
  m.horizontal((x+u)/2,y+.018,v,depth+.107,width-.118,0x514f50,CARPET)
  m.box((x+u)/2,y+3.258,v,depth+.127,.118,width+.234,0x34353b,STEEL)
  m.box((x+u)/2,y+3.178,v,1.576,.061,.088,0xfff3cf,LIGHT)
}
function concourse(r:Room){
  const {m}=r
  r.zone('SLC Atrium',...east(-5.75,-12.584),11.471,23.423,ea)
  entrance(r,0,1.247,3.789,2.28,midLanding)
  entrance(r,0,-34.718,3.831,2.701,pacLanding)
  for(let j=0;j<lifeColumns.length-1;j++){
    const a=lifeColumns[j],b=lifeColumns[j+1],z=(a+b)/2
    if(z>31||[66.266,30.688,1.247,-34.718].some(t=>b<t&&a>t))continue
    const h=lifeRise(-.354,z)
    m.box(-.236,h+.073,z,.493,.179,a-b-.29,0x484746,STEEL)
    m.box(-.238,h+.182,z,.497,.052,a-b-.29,0x635f5a,STONE)
    if(z>5.99&&z<15.278||z< -10&&z> -18)continue
    if(z< -34.71)continue
    m.box(-.221,h+1.188,z,.082,.039,a-b-.387,steel,STEEL)
  }
  // Tall timber lining and the two menu boards beside the approach.
  m.box(-10.665,1.806,-5.281,.827,3.755,1.699,oak,WOOD)
  m.box(-10.659,.826,-7.954,.136,.754,3.759,0xc5a67b,WOOD)
  m.box(-10.659,1.209,-7.954,.146,.041,3.754,wall,PLASTER)
  r.wall(east(-10.647,-9.908),east(-10.647,-6.011),.073,1.745,false)
  r.block(...east(-10.665,-5.281),.827,1.699,ea,3.784)
  m.box(-13.126,2.405,4.561,4.795,1.412,.132,0x373050)
  m.box(-13.128,2.412,4.496,.091,1.428,.05,steel,STEEL)
  m.box(-13.126,1.796,4.793,4.911,3.638,.341,wall,PLASTER)
  r.wall(east(-15.581,4.747),east(-10.65,4.747))
  m.horizontal(-5.254,midLanding+.017,.209,2.353,12.361,0x55545a,CARPET)
  m.horizontal(-3.233,midLanding+.018,1.247,1.854,3.215,0x55545a,CARPET)
  m.box(-9.622,midLanding+1.567,5.281,2.968,3.168,.231,oak,WOOD)
  m.box(-7.757,1.938,8.124,.484,3.827,5.918,oak,WOOD)
  r.wall(east(-7.67,5.134),east(-7.67,11.153),.116,3.58)
  r.wall(east(-10.423,5.271),east(-7.646,5.271),.112,3.41)
  for(let k=0;k<2;k++){
    const x=-8.475-k*.764,y=midLanding
    m.box(x,y+.557,4.701,.731,1.101,.677,0x3d4244,STEEL)
    m.box(x,y+1.073,4.703,.747,.099,.684,0x232626,STEEL)
    m.box(x,y+1.17,4.953,.69,.283,.092,k?0x265c49:0x426484)
    m.box(x,y+.643,4.357,.317,.371,.023,0x212425)
    r.block(...east(x,4.701),.731,.666,ea,y+1.092)
  }
  for(const [x,z] of [[-12.227,2.193],[-14.637,.382],[-12.447,-1.847]]){
    m.post(x,3.245,z,1.561,.012,0x292929,6)
    m.post(x,3.109,z,.189,.172,0x332d2a,10,.063)
    m.post(x,3.098,z,.016,.158,0xfff6d8,10,.16,LIGHT)
  }
}
