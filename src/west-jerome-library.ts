import {boxRing,inRing,local,type Ring} from './geo.ts'
import {CARPET,LIGHT,PANEL,PLASTER,SLATS,STEEL,STONE,TILE,WOOD} from './mesh.ts'
import {guard,returnStair} from './stairs.ts'
import {half,pi,iron,trim,cream} from './west-shell.ts'
import {partition,locked,storey,deskLine} from './west-college.ts'
import {panelLights,notice,commonRoom,softSeat,writingBoard,cafeRow,cafeChair} from './west-furnish.ts'
import {cup,book} from './furniture.ts'
import {bookcase} from './field-guides.ts'
import {light} from './park-club-kit.ts'
import {fourSeats} from './west-jerome-residence.ts'
import {renClass,renOffices} from './west-renison-academic.ts'
import {projector} from './west-grebel-rooms.ts'
import {sjSurvey,sj1,sjLibrary,chapelOutline} from './west-jerome-plan.ts'
import {reflection} from './west-jerome-chapel.ts'
import type {Room} from './room.ts'

const tan=0xb28b68,walnut=0x6b412a,green=0x185343,white=0xe7e3da,blue=0x3e5665
const middle:Ring=[...sjLibrary.slice(0,29),sjLibrary[35],...sjLibrary.slice(44)]
const high:Ring=[sjLibrary[0],...middle.slice(5)]
const rise=sjSurvey[sj1].rise
const stairs=[[10.862,27.813,0],[22.178,70.635,pi]]
const openings=stairs.map(([x,z,a])=>boxRing(...local(x,z,a,0,-2.361),2.959,4.791,0))
const mezzanine=boxRing(39.229,66.456,13.148,6.142,0)
function section(r:Room){
  const {m,level:n}=r
  const p=n===3?high:n===2?middle:sjLibrary
  const cuts=n===1?[]:n===2?openings:[...openings,mezzanine]
  const overhead=n===3?[]:n===2?[...openings,mezzanine]:openings
  storey(r,p,rise[n]-rise[n-1]-.189,n===1?0xbab1a0:0x747573,n===1?TILE:CARPET,
    cuts,overhead,n===1?middle:p)
  if(n===1){
    m.slab([[30.511,61.286],...sjLibrary.slice(35,44)],r.h,white,PANEL,[],true)
    r.headroom=(x,z)=>inRing(x,z,chapelOutline)?4.419:openings.some(t=>inRing(x,z,t))?6.668:r.h
  }else{
    if(n===3)partition(r,sjLibrary[1],sjLibrary[4],white)
    partition(r,sjLibrary[28],sjLibrary[35],white)
    partition(r,sjLibrary[35],sjLibrary[44],white)
    if(n===2)r.headroom=(x,z)=>overhead.some(t=>inRing(x,z,t))?6.644:r.h
    if(n===3){
      for(const k of [-1,1]){
        guard(r,39.229,0,66.456+k*3.071,13.193)
        guard(r,39.229+k*6.574,0,66.456,6.187,half)
        m.box(39.229,-.099,66.456+k*3.071,13.237,.207,.123,trim,STEEL)
        m.box(39.229+k*6.574,-.099,66.456,.118,.207,6.183,trim,STEEL)
      }
    }
  }
  r.elevator(15.048,59.195,pi,false,[1,2,3],'Classrooms and Library')
  for(const [x,z,a] of stairs){
    for(const k of [1,2])returnStair(r,x,z,a,1.431,3.147,1.521,rise[k]-rise[k-1],k)
    if(n===1)partition(r,[x,z],local(x,z,a,1.439,0))
    if(n===3){
      const [u,v]=local(x,z,a,-.718,0)
      guard(r,u,0,v,1.436,a,trim,.094)
    }
  }
}

function funcken(r:Room){
  const {m}=r
  // Lower café and its courtyard entrance. The accessible route to the
  // library continues south on the same level to the elevator.
  r.zone('Funcken Café',21.483,38.548,8.874,26.238)
  r.zone('Café seating',14.575,44.238,22.662,12.356)
  partition(r,[17.785,21.158],[17.785,35.648],tan)
  m.horizontal(20.486,.011,30.226,5.284,17.032,0xccad81,WOOD)
  m.horizontal(11.234,.011,44.362,28.012,12.524,0xbc996f,WOOD)
  m.box(21.103,.474,28.846,.897,.942,9.591,walnut,WOOD)
  m.box(21.149,.971,28.846,1.138,.083,9.747,0xa19587,STONE)
  r.block(21.153,28.846,1.16,9.74,0,1.153)
  for(let j=0;j<9;j++){
    const z=24.68+j*1.011
    m.box(21.561,.515,z,.031,.751,.941,oakPanel(j),WOOD)
    m.box(18.324,.462,z,.938,.908,.986,walnut,WOOD)
    for(let k=0;k<3;k++){
      m.box(18.126,1.463+k*.354,z,.492,.048,.99,tan,WOOD)
      for(let i=-1;i<=1;i++)m.post(18.198,1.485+k*.354,z+.257*i,.254,.087,[green,cream,walnut][(k+j)%3],7,.089)
    }
  }
  m.box(18.342,.943,28.727,.972,.087,9.326,0x69615b,STONE)
  r.block(18.301,28.727,1.046,9.352,0,2.15)
  m.frame(21.102,0,26.418,half,()=>{
    m.box(0,1.056,0,2.715,.084,.893,trim,STEEL)
    for(const j of [0,1]){
      const y=1.183+j*.314
      m.box(0,y,-.041,2.628,.027,.779,trim,STEEL)
      for(let i=-4;i<=4;i++)m.post(.269*i,y+.032,.087,.093,.133,i%2?0xa27349:0xcc944d,8,.098)
    }
    m.box(0,1.766,0,2.671,.067,.867,trim,STEEL)
    m.box(0,1.728,.128,2.472,.033,.359,0xffefb1,LIGHT)
  })
  r.glass.face(21.527,1.42,26.411,2.668,.66,0xb5d6d5,0,half)
  r.prop('display',21.161,29.286,-half,1.026)
  r.patron('counter',19.639,29.186,half)
  r.patron('counter',19.626,24.234,half)
  for(let j=0;j<3;j++){
    const z=30.919+j*.5
    m.post(21.127,1.014,z,.374,.158,trim,10,.133,STEEL)
    m.post(21.127,1.383,z,.073,.146,iron,10,.14)
    cup(m,21.317,1.013,z+.208)
  }
  r.label('FUNCKEN CAFÉ',21.105,2.503,29.209,3.737,.513,half,green,cream)
  r.counter('Order a coffee',21.858,29.365,'coffee')
  r.counter('Grab a pastry',21.858,26.011,'snack')
  r.counter('Order tea',21.858,32.134,'tea')
  for(let j=0;j<3;j++)for(const x of [.086,4.153,8.353,12.472,16.238,20.428]){
    if(j===2&&x>15)continue
    fourSeats(r,x,40.329+4.064*j,.488,greyChair,tan)
  }
  for(let i=0;i<5;i++)softSeat(r,24.409,41.462+1.746*i,-half,green)
  panelLights(r,21.388,29.488,2,5,4.396,3.11)
  for(let i=0;i<7;i++)for(const z of [40.381,44.378,48.397]){
    const x=.031+3.615*i
    m.post(x,r.h-.642,z,.638,.013,iron,6)
    m.post(x,r.h-.748,z,.245,.241,walnut,12,.111,STEEL)
    m.post(x,r.h-.77,z,.025,.219,0xffefcf,11,.212,LIGHT)
  }
  // Offices north of the cafe, and the corridor link to the chapel doors.
  renOffices(r,[9.082,30.876],0,7.692,2,'SJ1 1004')
  partition(r,[5.229,30.876],[5.229,37.992],white)
  partition(r,[12.918,30.876],[12.918,38.014],white)
  partition(r,[5.229,38.014],[12.918,38.014],white)
  notice(r,13.062,34.122,3.571,half,'Campus events')
  for(let j=0;j<2;j++)locked(r,8.051+j*3.18,30.743,pi,j===0?'SJ1 1017':'',walnut)
  panelLights(r,15.465,29.121,1,5,0,3.191)
}
const greyChair=0x424239
const oakPanel=(j:number)=>j%2?0x865733:0x7d4b2d
