import {STEEL,SLATS,PLASTER,LIGHT,TILE,CARPET,PANEL,WOOD,PAINT} from './mesh.ts'
import type {Room} from './room.ts'
import {local,type Pt} from './geo.ts'
import {curve,walk,loop,trackPosition} from './city-wmrc-curve.ts'
import {across,along,window,closed,passage,meetingRoom,lightGrid,bench,white,half,pi,iron,ink,alloy,teal,birch,ivory} from './city-wmrc-kit.ts'
import {serviceDesk,vend,notice} from './west-furnish.ts'

function walkingTrack(r:Room){
  const m=r.m,d=walk.centre-walk.lane*.5
  r.zone('Walking track',loop.x,loop.z,42.819,16.884)
  curve(m,loop,d-.04,d+walk.lane*2+.052,.015,0x607298,CARPET)
  for(let i=0;i<3;i++)curve(m,loop,d+walk.lane*i-.023,d+walk.lane*i+.023,.027,ivory,PAINT)
  for(const s of [0,2,4,6]){
    for(const k of [0,1]){
      const {p,angle}=trackPosition(loop,walk.centre+k*walk.lane,s,.5)
      for(const side of [-1,1]){
        const [x,z]=local(...p,angle,0,side*.071)
        m.horizontal(x,.034,z,.302,.056,white,0,angle+side*.643)
      }
    }
  }
  // The east and west ends of both studios have rounded corners in the
  // tour. Carry the public lanes around them without cutting the glazing.
  for(const s of [-1,1]){
    const start=s<0?61.633:82.373,end=start+13.734
    const outer=s<0?start:end,inner=s<0?end:start
    const x=outer-s*1.786,z=84.382
    const east=s>0,dir=east?-half:half
    for(const sign of [-1,1]){
      const y=z+sign*4.572
      const a=x,b=inner
      if(sign<0)window(r,[a,y],[b,y],3.534,.154,3.178,teal)
      else across(r,a,b,y,0xf0eee9,3.63)
      for(let i=0;i<5;i++){
        const at=(k:number):Pt=>[x+s*1.786*Math.cos(k*pi/10),y+sign*1.786*(Math.sin(k*pi/10)-1)]
        window(r,at(i),at(i+1),3.57,.161,3.167,teal,1.646)
      }
    }
    along(r,outer,z-2.789,z+2.789,white,3.644)
    along(r,inner,z-4.556,z-.892,white,3.784)
    along(r,inner,z+.919,z+4.583,white,3.784)
    passage(r,inner,z,1.815,dir,'Fitness studio '+(east?'2':'1'),3.583)
    const u=(start+end)*.5
    const name='Fitness studio '+(east?'2':'1')
    r.zone(name,u,z,13.235,8.974)
    m.horizontal(u,.027,z,13.366,8.451,0xbbaca1,CARPET)
    m.box(u,2.014,z+4.432,7.426,2.412,.179,ink,STEEL)
    m.face(u,2.014,z+4.322,7.145,2.297,0x1e2b38,3,pi)
    m.box(u,1.913,z+4.233,.053,2.118,.018,iron)
    for(let j=0;j<4;j++)m.box(u+(j-1.5)*1.782,1.948,z+4.225,.018,2.207,.038,alloy,STEEL)
    r.label(name,u,3.404,z+4.202,3.973,.353,pi,teal,white)
    for(let j=0;j<5;j++){
      const q=u+(j-2)*1.574
      for(const side of [-1,1]){
        const v=z+side*1.34
        m.box(q,.056,v,.652,.038,1.711,j%2?0x315476:0x506673,CARPET)
        m.post(q-.358,.055,v-.776,.217,.048,j%2?teal:iron,8,.041,STEEL)
      }
    }
    m.box(outer-s*.419,.754,z,.603,1.491,4.826,0x747b7a,SLATS)
    r.block(outer-s*.419,z,.683,4.826,0,1.519)
    for(let i=0;i<8;i++){
      const v=z+(i-3.5)*.511
      m.post(outer-s*.422,1.496,v,.522,.173,i%2?0x993942:0x395478,9,.168,PAINT)
    }
    lightGrid(r,u,z,13.167,8.847,3.51,4,3)
  }
  for(const z of [77.218,91.075]){
    lightGrid(r,78.734,z,34.913,1,3.515,10,1)
    m.box(78.812,3.242,z,35.037,.118,.118,white,STEEL)
  }
}
function poolGallery(r:Room){
  const m=r.m
  r.zone('Pool gallery',77.191,73.704,42.617,4.117)
  for(const u of [56.761,98.02])m.post(u,-.041,71.549,6.839,.151,white,10,.148,STEEL)
  m.box(77.22,.449,71.438,40.899,.849,.133,white,PLASTER)
  m.box(77.19,.943,71.467,40.892,.064,.165,teal,STEEL)
  m.tube([56.835,1.094,71.38],[97.783,1.094,71.38],.039,.039,alloy,7,STEEL)
  for(let row=0;row<3;row++){
    const z=71.961+row*.792,y=.195+row*.239
    for(let i=0;i<5;i++){
      const x=61.166+i*7.972
      m.box(x,y-.214,z,7.131,.427,.841,0xadaba2,PLASTER)
      r.block(x,z,7.126,.797,0,y+.541,false)
      r.row(()=>{
        for(let j=0;j<13;j++){
          const u=x+(j-6)*.535
          r.prop('sunLifeTeal',u,z,pi,y)
          if((j===3||j===4)&&row===1&&i%2===0)r.patron('seated',u,z,pi,y)
          else r.seat(u,z,pi,y)
        }
      })
    }
  }
  const panes=[59.184,70.512,81.836,93.238]
  let prev=56.989
  for(const x of panes){
    window(r,[prev,75.369],[x-1.056,75.369],3.561,.44,3.012,alloy)
    passage(r,x,75.369,2.104,0,'Pool gallery',3.527)
    prev=x+1.056
  }
  window(r,[prev,75.369],[98.893,75.369],3.553,.435,3.012,alloy)
  m.box(77.693,3.605,75.381,42.686,.226,.263,white,STEEL)
}
function programs(r:Room){
  // Public program rooms overlook the east approach and share the
  // narrow north gallery reached from the walking track.
  const m=r.m
  for(const [i,z] of [45.076,52.299,58.259].entries()){
    const south=[49.048,55.107,61.535][i],north=[41.051,49.063,55.139][i]
    const name='Program room '+(200+i)
    const h=3.261
    along(r,108.013,north,z-.845,white,h)
    along(r,108.013,z+.846,south,white,h)
    passage(r,108.013,z,1.696,-half,name,h)
    across(r,108.017,117.832,south,white,h)
    meetingRoom(r,name,112.879,(north+south)*.5,9.614,south-north-.174,0,5,2)
    lightGrid(r,112.877,z,9.622,4.839,3.127,3,2)
  }
  m.box(111.201,3.185,55.591,13.257,.115,28.7,white,PANEL)
  m.box(104.711,1.769,53.174,.176,3.567,24.431,white,PLASTER)
  for(let i=0;i<8;i++)r.label(String(200+Math.floor(i/3)),104.822,1.961,44.432+i*2.709,.778,.496,half,teal,white)
  window(r,[99.674,71.431],[104.626,65.763],4.184,.963,3.417,alloy)
  for(let j=0;j<7;j++){
    const t=j/6,x=99.836+4.614*t,z=71.477-5.267*t
    m.box(x,3.695,z,.594,.631,.078,iron,STEEL,.851)
    m.face(x+.039,3.696,z+.041,.471,.522,j%2?0x7d8887:0x797d8d,0,.851)
  }
  for(const [u,v] of [[105.067,69.522],[106.633,72.275]])m.post(u,.008,v,3.519,.189,white,9,.199,STEEL)
  lightGrid(r,106.468,54.871,1.965,26.113,3.073,1,8)
  lightGrid(r,104.336,72.966,7.162,5.884,3.567,3,2)
}
export function upperPrograms(r:Room){
  walkingTrack(r)
  poolGallery(r)
  programs(r)
  const {m}=r
  // A rectangular acoustic soffit stops before the ice bowl.
  m.box(79.142,3.696,84.153,52.572,.145,17.24,white,PANEL)
  for(const x of [56.723,101.445]){
    for(let i=0;i<4;i++)m.box(x,3.449,78.842+i*3.724,2.353,.083,.145,0xfff7e8,LIGHT)
  }
  along(r,56.673,75.331,82.917)
  across(r,52.465,56.672,82.915)
  closed(r,54.605,83.064,0,'Washrooms',1.586,teal)
  r.zone('Promenade',55.028,87.179,4.615,5.825)
  r.label('Community Pavilion',52.665,3.078,86.97,3.707,.447,half,teal,white)
  notice(r,105.471,86.991,2.489,-half,'Arena programs')
  bench(r,105.023,83.296,-half,4)
  for(const z of [88.717,85.257])across(r,52.57,57.61,z,white,2.664)
  vend(r,53.115,90.053,half,false)
}
