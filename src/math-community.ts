import {tableGroup,support} from './things/restaurant-seating/groups.ts'
import {label as words} from './things/localized-text-system/city.ts'
import {essentials} from './w-store.ts'
import {bay,pane,suite} from './academic-space.ts'
import {board} from './classroom.ts'
import {book,cup,half,ink,ivory,pi,silver,teal} from './furniture.ts'
import {pastryCase,service} from './foodrow.ts'
import {local} from './geo.ts'
import {CARPET,LIGHT,PAINT,PLASTER,STEEL,WOOD,UPHOLSTERY} from './mesh.ts'
import {board as print} from './shoproom.ts'
import {beverage,clamshells,illustration} from './takeout.ts'
import type {Room} from './room.ts'
const black=0x222224,walnut=0x674630,pink=0xe04681
const colors=[0x307288,0x4e535e,0x784249,0x475b50,0x41687c]
function cabaret(r:Room,x:number,z:number,n:number,a=0){
  const m=r.m
  const finishCabaret=tableGroup(r,'cabaret',x,z,a,1.1,1.1,.764)
  m.post(x,.008,z,.033,.292,black,12)
  m.post(x,.019,z,.717,.046,black,10)
  m.post(x,.71,z,.054,.546,0x443526,20,.544,WOOD)
  m.post(x,.712,z,.039,.55,black,20)
  r.block(x,z,1.094,1.092,0,.768)
  for(let j=0;j<n;j++){
    const q=a+j*2*pi/n
    const [u,v]=local(x,z,q,0,.774)
    m.post(u,0,v,.045,.181,black,10)
    m.post(u,0,v,.46,.042,black,8)
    m.post(u,.423,v,.057,.229,walnut,12,.229,WOOD)
    m.post(u,.413,v,.031,.232,black,12)
    r.barriers.circle(...r.world(u,v),.171,r.y,.451,false)
    if(r.rnd()<.26){
      r.patron('dining',u,v,q+pi)
      cup(m,...[x+.353*Math.sin(q),.765,z+.353*Math.cos(q)] as const)
    }else{
      const [x,z]=r.world(u,v)
      support(r,{x,y:r.y,z,angle:r.yaw+q+pi,decor:true})
    }
  }
  if(r.rnd()>.66)r.prop('laptop',x,z,a,.766)
  finishCabaret()
}
function counter(r:Room){
  const {m}=r
  service(r,-.695,37.642,4.663,pi,0x99694a,0xcfc0b0)
  pastryCase(r,3.092,37.641,2.861,pi)
  service(r,5.587,37.641,2.076,pi,0x99694a,0xd2c3b5)
  for(const x of [-2.175,-1.673,-1.176,-.68]){
    m.box(x,1.01,37.59,.41,.051,.516,black)
    m.post(x,1.061,37.65,.557,.164,silver,14,.171,STEEL)
    m.post(x,1.193,37.65,.29,.173,0x2b211d,14)
    m.post(x,1.602,37.65,.056,.173,black,14)
    m.post(x,1.127,37.392,.133,.023,black,7)
    m.box(x,1.175,37.476,.043,.064,.202,black)
    r.label(x>-1?'TEA':'COFFEE',x,1.389,37.47,.212,.086,pi,black,ivory)
  }
  for(const [i,x] of [.23,.816].entries()){
    m.post(x,1.19,37.641,.308,.234,silver,16,.239,STEEL)
    m.post(x,1.012,37.641,.235,.263,black,16,.231,PAINT)
    m.post(x,1.476,37.641,.04,.243,silver,16,.213,STEEL)
    m.post(x,1.524,37.641,.042,.071,black)
    r.label(i?'CHILI':'SOUP',x,1.153,37.366,.259,.117,pi,black,ivory)
  }
  clamshells(m,4.92,.995,37.564,5)
  r.prop('register',5.987,37.5647,pi,.993)
  r.counter(words('math-community.counter.order-a-math-c-d-coffee'),5.987,37.134,'coffee')
  r.patron('staff',5.771,38.69,pi)
  r.patron('staff',2.788,38.685,pi-.462)
  for(const x of [1.689,3.428,5.296]){
    m.box(x,1.832,40.166,1.834,3.553,.221,0xe1ded1,PLASTER)
    r.block(x,40.166,1.834,.221,0,3.609)
  }
  print(r,'Coffee counter',2.773,2.254,40.006,2.236,1.557,pi)
  r.shelf(5.214,39.614,2,pi,'market')
  service(r,.045,39.979,2.971,pi,0x91745b)
  r.prop('espresso',.042,39.949,pi,.989)
  beverage(r,-2.686,39.941,pi,2)
  r.zone('Math Coffee + Donuts',2.315,38.812,13.335,6.346)
}

function coffee(r:Room){
  const {m}=r
  const low=25.829,x=11.2935
  pane(r,x,low,13.814,pi,[x-14.625,x-7.743],'','full',1.767)
  pane(r,4.386,30.012,8.365,half,[],'','full')
  pane(r,18.2,33.776,15.89,-half,[],'','solid')
  pane(r,13.518,41.723,9.365,0,[],'','half')
  pane(r,8.83,37.956,7.548,half,[1.321],'','full',2.188)
  pane(r,6.627,34.184,4.481,pi,[],'','full')
  pane(r,4.446,35.431,8.755,pi,[],'','solid')
  pane(r,-3.491,35.431,7.123,0,[1.154],'','solid')
  pane(r,-.177,33.188,4.531,half,[],'','solid')
  pane(r,-3.748,33.188,4.531,half,[],'','solid')
  pane(r,-3.628,30.89,7.011,0,[.364],'','solid')
  pane(r,-3.998,25.832,1.392,0,[],'','solid')
  pane(r,1.062,41.723,15.494,0,[],'','half')
  for(const u of [4.715,10.849,16.954])r.column(u,31.021,0xb0a797,.687)
  r.carpet(11.295,30.049,13.573,8.364,0xb2997b,0,25)
  r.carpet(13.539,37.861,9.073,7.471,0xb2997b,0,25)
  for(const u of [12.829,13.69]){
    m.post(u,2.011,25.659,r.h-2.018,.006,silver,6)
    m.tube([u,2.181,25.69],[u,2.269,25.602],.01,.01,silver,6)
  }
  const x0=13.266
  m.box(x0,1.741,25.699,1.072,1.365,.061,0x230910)
  illustration(r,'Math Coffee + Donuts',x0,1.742,25.658,1.056,1.339,pi)
  for(const s of [-1,1]){
    m.post(14.625+s*.911,0,25.826,2.396,.047,black,5)
    m.tube([14.625+s*.97,1.201,25.828],[14.625+s*1.349,1.201,26.571],.032,.032,black,6)
  }
  m.tube([12.766,1.261,25.678],[12.381,1.914,25.684],.008,.008,black,5)
  m.tube([12.381,1.914,25.684],[11.056,2.415,25.681],.008,.008,black,5)
  m.box(x0,2.362,25.728,.918,.039,.043,0xff172e,LIGHT)
  m.box(x0,1.062,25.708,.926,.029,.042,0xe8173a,LIGHT)
  for(const u of [9.297,16.495]){
    m.box(u,1.277,25.825,.049,2.483,.161,black,STEEL)
    m.box(u,1.401,25.731,.085,.392,.057,silver,STEEL)
  }
  cabaret(r,5.733,28.547,3,.212)
  cabaret(r,8.975,29.84,4)
  cabaret(r,10.847,27.578,3,-1.63)
  cabaret(r,13.006,29.511,4,.36)
  cabaret(r,16.568,28.628,3)
  for(const x of [12.088,15.37])for(const z of [32.469,35.417,38.03])cabaret(r,x,z,4,.8)
  for(const x of [11.313,14.409,16.693]){
    r.bench('sofa-blue',x,41.127,pi)
    r.prop('table',x,40.176)
    r.block(x,40.176,.86,.723,0,.763)
  }
  beverage(r,5.697,33.565,pi,2)
  r.bench('drinks',17.54,33.299,-half)
  counter(r)
  r.zone('Math Coffee + Donuts',11.261,29.997,13.785,8.527)
  r.zone('C&D Lounge',13.598,37.878,9.31,7.541)
}
function comfy(r:Room){
  const {m}=r
  pane(r,-9.467,25.829,11.074,pi,[-3.478,3.139],'','full')
  pane(r,-14.993,33.781,15.938,-half,[],'','half')
  pane(r,-3.947,28.33,5.051,half,[],'','full')
  pane(r,-7.19,36.288,10.86,half,[],'','solid')
  pane(r,-11.116,41.723,7.894,0,[],'','half')
  r.carpet(-9.47,28.356,10.919,4.974,0x68676a)
  r.carpet(-11.106,36.277,7.661,10.902,0x68676a)
  r.column(-13.151,31.021,0xa9a59c,.689)
  for(const x of [-13.045,-7.244])r.pod(x,28.58)
  for(const x of [-14.187,-7.998]){
    for(let j=0;j<5;j++){
      const z=32.932+j*1.756
      r.bench('sofa-'+(j%2?'grey':'black'),x,z,x<-10?half:-half)
      if(x> -10)continue
      const u=x+1.048
      r.prop('coffee',u,z,half)
      r.block(u,z,.659,1.257,0,.453)
      if(j%2)book(m,u,.442,z-.263,.233,teal)
      else cup(m,u,.439,z)
    }
  }
  for(const z of [34.283,37.31,40.169])r.bench('seat-grey',-9.413,z,pi-.377)
  m.box(-7.341,1.761,36.994,.138,1.497,2.556,black)
  m.face(-7.416,1.763,36.991,2.456,1.414,0x16222b,3,-half)
  r.label('MC 3001',-10.112,2.643,25.726,1.805,.301,pi,black,ivory)
  r.zone('MC Comfy Lounge',-9.446,28.329,11.116,5)
  r.zone('MC Comfy Lounge',-11.157,36.683,7.743,11.481)
  for(let j=0;j<3;j++){
    r.bench(j%2?'drinks':'vend',-15.526,28.235+j*1.201,-half)
    r.bench(j%2?'vend':'drinks',-26.194,15.523+j*1.367,half)
  }
  for(const x of [-19.784,19.768])for(const z of [30.983,36.992])r.column(x,z,0xaba393,.634)
  for(const z of [32.109,39.343]){
    const u=-18.333
    r.bench('sofa-black',u,z,pi)
    r.prop('coffee',u,z-.986)
    r.block(u,z-.986,1.201,.657,0,.439)
  }
  for(const z of [33.917,39.212])r.bench('sofa-black',19.901,z,-half)
  // Framed collection by the third-floor gathering area.
  m.frame(-2.338,0,25.701,pi,()=>{
    m.box(0,1.547,0,3.118,2.048,.288,0x76523d,WOOD)
    m.box(0,1.538,.157,2.961,1.897,.031,0x342e31)
    r.label('The Pink Tie',0,2.292,.198,1.484,.263,0,0x342e31,0xf1dfd7)
    for(let i=-4;i<=4;i++){
      const x=i*.318,h=1.046+.047*(i%3)
      const color=[0xf788aa,0xe03475,0xff5d8d,0xc83a77,0xee5883][i+4===4?2:(4+i)%5]
      m.quad([x-.091,1.93,.204],[x+.091,1.93,.204],[x+.043,2.067,.204],[x-.043,2.067,.204],color,UPHOLSTERY)
      m.quad([x-.088,h,.207],[x+.088,h,.207],[x+.036,1.887,.207],[x-.036,1.887,.207],color,UPHOLSTERY)
      m.tri([x-.088,h,.207],[x,h-.087,.207],[x+.088,h,.207],color,UPHOLSTERY)
      for(let j=0;j<4;j++)m.box(x,.839-.022*j,.196,.142+j*.013,.009,.003,ivory)
    }
    for(const dir of [-1,1])m.box(dir*1.529,1.534,.164,.059,2.038,.196,0x937255,WOOD)
  })
  r.glass.face(-2.338,1.551,25.472,3.038,1.956,0xb6bbb9,0,pi)
  r.block(-2.338,25.731,3.141,.571,0,2.617)
}

function bookcase(r:Room,x:number,z:number,w:number,a:number,style='games'){
  const {m}=r
  m.frame(x,.062,z,a,()=>{
    const games=style==='games'
    m.box(0,1.121,-.212,w,2.233,.043,walnut,WOOD)
    for(let j=0;j<6;j++){
      const y=j*.437
      m.box(0,y+.022,0,w,.041,.444,0xb88b60,WOOD)
      if(j===5)continue
      let u=.073-w*.5
      while(u<w/2-.244){
        const wid=games?.093+r.rnd()*.23:.294
        const h=.243+.134*r.rnd(),color=[pink,0x345b40,0x9b4740,0x335667,0xdbad4c,ivory,0x3a353a,0xe6873b][Math.floor(r.rnd()*8)]
        m.box(u+wid*.5,y+h*.5+.048,0,wid-.006,h,.398,color)
        if(games){
          m.box(u+wid*.5,y+.049+h*.739,.199,wid*.796,.037,.012,0xffedd2)
          m.box(u+wid*.5,y+.049+h*.265,.2,wid*.767,.043,.012,0x261f24)
        }else{
          m.box(u+wid*.5,y+.049+h*.493,.201,wid*.58,.106,.012,0x151716)
          m.box(u+wid*.5,y+.049+h*.768,.203,wid*.595,.036,.012,0xd8dadb)
        }
        u+=wid
      }
    }
    for(const j of [-1,1])m.box(j*(w/2-.016),1.094,0,.035,2.221,.422,0xb28558,WOOD)
  })
  r.block(x,z,w,.437,a,2.231)
}
function wStore(r:Room){
  const b=bay(-13.221,-29.204,-4.437,-17.41)
  suite(r,b,'W Store Essentials', 'west',2.936,'full',0xd4d1c9,2.182)
  r.carpet(b.x,b.z,b.w-.322,b.d-.328,0x625e5b)
  essentials(r)
}
function clubs(r:Room){
  const {m}=r
  // Room 3038 turns around the end of the east corridor. Its west
  // service window and south exit both face public hallways.
  const mathSoc=bay(17.541,11.316,24.043,17.012)
  r.zone('MathSoc',mathSoc.x,mathSoc.z,mathSoc.w,mathSoc.d)
  pane(r,17.541,14.164,5.696,-half,[1.919],'MathSoc','half',1.343)
  pane(r,18.744,11.316,2.406,pi,[],'','solid')
  pane(r,19.947,10.305,2.022,half,[],'','solid')
  pane(r,21.96,9.294,4.026,pi,[],'','solid')
  pane(r,20.794,17.012,6.506,0,[-1.399],'MC 3038','solid',1.657)
  bookcase(r,23.596,11.453,3.543,-half)
  bookcase(r,23.596,15.057,3.475,-half)
  bookcase(r,21.621,9.633,2.967,0)
  print(r,'mathsoc window',17.591,1.759,14.263,1.42,1.649,-half)
  service(r,20.427,14.104,3.235,-half,0xaa7353,0xd2b89d)
  r.prop('display',20.214,14.794,-half,.998)
  r.prop('register',20.269,15.586,-half,.981)
  r.patron('staff',21.347,14.295,-half)
  for(const s of [-1,1])r.prop('chair-black',21.227,14.235+s*.997,-half)
  for(const z of [15.415,15.656])book(m,20.146,1.003,z,half,teal)
  r.bench('sofa-red',22.205,16.466,pi)
  r.label('MATHEMATICS SOCIETY',23.864,2.585,14.485,4.357,.437,-half,0x302431,0xf38aaa)
  suite(r,bay(10.769,13.291,14.865,19.293),'CS Club', 'east',1.214,'solid')
  r.shelf(11.217,15.934,3,half,'stack',[1])
  r.bench('drinks',11.734,18.643,pi)
  for(let i=0;i<2;i++)r.bench('workstation',12.524+1.336*i,13.941)
  for(let i=0;i<3;i++){
    const z=15.937+i*1.103
    m.box(14.323,.679,z,.767,.083,1.129,0xaf936d,WOOD)
    r.prop('display',14.476,z,-half,.74)
    r.prop('chair-grey',13.661,z,half)
  }
  r.block(14.276,17.011,.854,3.286,0,.941)
  r.label('3036 / 3037',14.881,1.517,18.167,.68,.194,half,black,ivory)
  const offices:[number,number,string][]=[[-4.883,-1.944,'MC 3028'],[-1.944,1.041,'MC 3029'],[1.041,4.12,'mathNEWS'],[4.12,7.339,'MC 3031'],[7.339,10.473,'MC 3033'],[10.473,13.291,'MC 3034']]
  for(const [a,b,name] of offices){
    const room=bay(8.313,a,14.865,b),z=(a+b)/2
    suite(r,room,name,name==='mathNEWS'||a<0?'west':'east',0,'solid',0xddd7cd,1.292)
    r.bench('workstation',10.957,z,-half)
    r.shelf(a>0&&name!=='mathNEWS'?8.812:14.176,z,1,half,'lowStack')
    if(name==='mathNEWS'){
      print(r,'mathNEWS',8.262,1.811,z+1.139,.516,.814,-half)
      print(r,'mathNEWS',13.773,1.44,z,.783,.967,-half)
    }
  }
  suite(r,bay(8.313,13.291,10.769,19.293),'MC 3035','west',1.642,'solid',0xddd7cd,1.237)
  r.bench('workstation',9.539,13.978)
  for(let i=0;i<4;i++){
    const b=bay(17.526,-5.022+i*3.814,23.976,-1.218+i*3.814)
    suite(r,b,'MC '+(3042+i),'west',0,'half',0xe5dfd6,1.442)
    r.pod(b.x,b.z)
    board(r,23.746,b.z,-half,2.367)
  }
}
export function community(r:Room){
  comfy(r)
  coffee(r)
  clubs(r)
  wStore(r)
}
