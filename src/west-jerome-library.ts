import {fixed as boardText} from './things/localized-text-system/screen.ts'
import {label as words} from './things/localized-text-system/city.ts'
import {boxRing,inRing,local,type Ring} from './geo.ts'
import {CARPET,LIGHT,PANEL,STEEL,STONE,TILE,WOOD} from './mesh.ts'
import {guard,returnStair} from './stairs.ts'
import {half,pi,iron,trim,cream} from './west-shell.ts'
import {partition,locked,storey,deskLine} from './west-college.ts'
import {panelLights,notice,commonRoom,softSeat,writingBoard,cafeRow} from './west-furnish.ts'
import {cup} from './furniture.ts'
import {bookcase} from './field-guides.ts'
import {light} from './park-club-kit.ts'
import {fourSeats} from './west-jerome-residence.ts'
import {renClass,renOffices} from './west-renison-academic.ts'
import {copier} from './office-print.ts'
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
  r.counter(words('west-jerome-library.counter.order-a-coffee'),21.858,29.365,'coffee')
  r.counter(words('west-jerome-library.counter.grab-a-pastry'),21.858,26.011,'snack')
  r.counter(words('west-jerome-library.counter.order-tea'),21.858,32.134,'tea')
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

const maple=0xd1ac7e
function stacks(r:Room,x:number,z:number,a:number,n:number,low=false){
  const length=n*1.207
  for(let j=0;j<n;j++)r.prop(low?'lowStack':'stack',...local(x,z,a,1.207*(j-(n-1)*.5),0),a)
  bookcase(r,x,z,a,length,.615)
  r.block(x,z,length,.627,a,low?1.081:2.23)
}

function service(r:Room){
  // The welcome wall, glass screen, wayfinding pillars and light wood
  // entrance strip follow the library's own hours and contacts photograph.
  const {m}=r
  m.horizontal(15.412,.012,50.687,10.765,7.788,0xb19a82,WOOD)
  m.frame(10.833,0,50.951,0,()=>{
    m.box(0,.526,0,5.618,1.039,.812,0xebebe4)
    m.box(0,1.046,0,5.651,.058,.848,0xd4caba,STONE)
    m.box(0,.071,.407,5.638,.102,.035,iron,STEEL)
    m.box(2.81,.53,0,.097,1.084,.938,iron)
    r.label('Welcome',.457,.531,.422,4.536,.824,0,0xebebe4,0x49473d)
    for(const x of [-1.664,2.179]){
      m.box(x,r.h*.5,-.292,.492,r.h,.467,0xcac7b9)
      r.label('ask me',x,2.132,-.049,.424,.171,0,0xcac7b9,0x454239)
      m.post(x-.249,1.077,.133,.239,.052,trim,8,.077,STEEL)
      for(let j=-1;j<=1;j++){
        const u=x-.251+j*.074,y=1.424-.079*Math.abs(j)
        m.post(u,1.266,.132,.168,.008,0x6b8a34,6)
        m.post(u,y,.134,.099,.067,0xf4ce36,8,.041)
      }
    }
    for(const k of [-1,1]){
      m.post(.971*k,r.h-.531,.236,.628,.008,iron,6)
      m.post(.971*k,r.h-.667,.236,.139,.129,0xfcf2d4,8,.083,LIGHT)
    }
  })
  r.block(10.833,50.962,5.726,.908,0,2.367)
  r.glass.face(11.218,1.775,51.074,3.491,1.367,0xbac5c7)
  r.prop('display',10.912,50.901,pi,1.077)
  r.patron('counter',10.851,49.943,0)
  r.zone('Library circulation',12.76,52.432,10.443,3.769)
  copier(r,19.988,46.463,boardText('city.counter.print-a-library-map'),-half)
  r.label('information',10.7,2.634,50.313,2.251,.32,0,0x3d403c)
  r.m.box(10.696,2.627,50.272,2.358,.448,.061,iron)
}

// Glass-front group rooms 2002, 2003 and 2004 have published
// capacities of six, four and four. The large tables face the windows.
function groupStudy(r:Room){
  const {m}=r
  for(const [j,chairs] of [3,2,2].entries()){
    const x=20.733,z=51.757-j*5.341
    const label='SJ1 '+(2002+j)
    r.divider(x,z,5.34,-half,white,-1.162,true,r.h,label)
    partition(r,[x,z-2.67],[25.363,z-2.67],white)
    r.zone(label,21.426,z-1.127,4.63,5.33)
    cafeRow(r,23.113,z,half,chairs,0xddd4b9,0xb6b2a7,true)
    writingBoard(r,23.323,z-2.487,2.799,0)
    for(const side of [-1,1])light(m,23.18,r.h-.376,z+side*1.217,2.683,.106)
  }
  r.label('Group Study',20.605,2.37,52.604,1.845,.332,-half,white,iron)
  m.box(20.677,2.317,52.604,.081,.66,2.272,white)
  for(const z of [50.119,52.691]){
    for(const k of [-1,1])softSeat(r,18.196+k*.828,z,k<0?half:-half,0x674841,.862)
    m.post(18.196,.021,z,.678,.071,iron,8,.055,STEEL)
    m.post(18.196,.678,z,.062,.413,0x76513c,18,.402,WOOD)
    r.block(18.196,z,.574,.56,0,.736,false)
  }
}

function reading(r:Room){
  const {m}=r
  // Library entrance across the public lift. The larger tables sit
  // under the timber slats, alongside full-height volumes on display.
  r.divider(13.32,54.688,15.988,0,white,1.721,true,r.h,'St. Jerome’s Library')
  r.zone('St. Jerome’s Library',15.481,36.055,20.036,28.12)
  service(r)
  groupStudy(r)
  for(const x of [7.437,9.787,12.137,14.487,16.837]){
    stacks(r,x,38.443,half,12)
    panelLights(r,x+1.085,38.418,1,4,0,3.509)
  }
  stacks(r,19.172,31.732,half,10)
  for(const v of [23.032,26.297,29.562])cafeRow(r,15.95,v,0,3,maple,blue,true)
  for(const x of [21.634,24.27])for(const z of [23.223,27.89,32.557,37.224])
    deskLine(r,x,z,half,3,.771,maple,blue)
  for(let i=0;i<5;i++)light(m,22.961,r.h-.163,23.348+3.741*i,3.653,.164)
  for(const z of [40.265,44.423,48.639])cafeRow(r,.307,z,0,3,maple,blue,true)
  for(let j=0;j<25;j++)m.box(-2.651+.281*j,r.h-.106,44.365,.086,.212,12.316,walnut,WOOD)
  for(let j=0;j<3;j++)light(m,-1.354+j*2.271,r.h-.218,44.365,.132,11.989)
  for(const x of [6.6,8.596,12.416])softSeat(r,x,53.747,pi,blue)
  panelLights(r,14.303,49.761,2,2,7.142,3.361)
  panelLights(r,15.374,25.978,2,3,3.145,3.476)
  partition(r,[5.229,27.612],[8.843,27.612],white)
  partition(r,[8.843,27.612],[8.843,21.158],white)
  locked(r,6.891,27.746,0,'SJ1 2005B',walnut)
}

function mezzanineRoom(r:Room,top:boolean){
  const {m}=r
  // The taller southeast bay has a stepped outer wall. Keep a walk
  // behind all three sides of the balustrade above the study tables.
  for(let j=0;j<4;j++){
    const x=31.126+j*3.693,z=78.151+j*1.064
    deskLine(r,x,z,pi,3,.817,maple,blue)
  }
  if(top){
    for(const x of [33.311,37.809,42.297])stacks(r,x,72.296,0,2,true)
    for(let i=0;i<7;i++)softSeat(r,32.533+2.132*i,62.065,0,blue)
  }else{
    r.zone('Quiet reading area',35.08,64.413,16.252,10.689)
    for(const z of [64.241,68.003])for(const x of [34.795,39.41,44.048])cafeRow(r,x,z,0,3,maple,blue,true)
    for(const x of [33.327,35.547,37.767,39.987,42.207]){
      stacks(r,x,73.142,half,4)
      m.post(x,r.h-.21,66.453,3.576,.022,iron,6)
      light(m,x,r.h-.241,66.453,.202,4.96)
    }
  }
  for(let i=0;i<3;i++)panelLights(r,33.161+4.257*i,75.238+i,1,2,0,3.181)
  for(let j=0;j<5;j++)panelLights(r,9.47+4.415*j,63.47,1,1,0,0)
  m.horizontal(15.096,.012,57.134,11.353,4.077,0xaca799,TILE)
  renOffices(r,[8.231,61.236],0,8.347,2,top?'SJ1 3019':'WASHROOMS')
  partition(r,[12.405,61.236],[12.405,57.971],white)
  for(const k of [0,1])commonRoom(r,13.92+k*3.954,66.561,pi*.25,blue,false)
  for(const x of [15.957,18.746])softSeat(r,x,70.541,pi,0x5b6664)
  r.zone(top?'Library mezzanine':'Library gallery',29.119,68.255,4.608,16.212)
}

function classrooms(r:Room){
  partition(r,[5.229,30.232],[13.886,30.232],white)
  partition(r,[5.229,42.589],[13.886,42.589],white)
  partition(r,[16.277,24.223],[25.363,24.223],white)
  partition(r,[16.277,39.262],[25.363,39.262],white)
  renClass(r,'SJ1 3014',5.226,36.411,half,12.356,8.66,4,5,-1,true,true)
  renClass(r,'SJ1 3027',25.364,31.743,-half,15.039,9.086,4,6,1,true,true)
  renClass(r,'Seminar room',5.226,48.641,half,12.113,8.66,4,4,1,true,true)
  partition(r,[5.229,54.692],[13.886,54.692],white)
  renOffices(r,[16.277,46.938],-half,15.346,4,'SJ1 3021')
  renOffices(r,[20.807,24.168],0,9.03,3,'SJ1 3003')
  partition(r,[16.277,24.196],[16.277,21.158],white)
  notice(r,16.141,43.862,1.883,-half,'Class notices')
  for(let i=0;i<10;i++)light(r.m,15.084,r.h-.147,22.816+3.482*i,1.331,.179)
}

export function classesLibrary(r:Room){
  section(r)
  if(r.level===1){
    funcken(r)
    reflection(r)
    panelLights(r,14.787,56.636,4,2,3.874,2.944)
    for(let i=0;i<4;i++)softSeat(r,5.398+1.821*i,57.851,0,blue)
    renOffices(r,[17.583,64.935],0,18.186,5,'SJ1 1020')
    for(const p of [[8.486,64.935],[26.679,64.935]])partition(r,[p[0],p[1]],[p[0],62.054],white)
    partition(r,[8.486,62.054],[26.679,62.054],white)
  }else{
    if(r.level===2)reading(r)
    else classrooms(r)
    mezzanineRoom(r,r.level===3)
  }
}
