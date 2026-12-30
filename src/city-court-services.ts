import {label as words} from './things/localized-text-system/city.ts'
import {Batch,BOARD,LIGHT,PANEL,SLATS,STEEL,STONE,TILE,WOOD} from './mesh.ts'
import {half,pi,ivory,silver} from './furniture.ts'
import {gridLights,white,black} from './shoproom.ts'
import {service} from './foodrow.ts'
import {stock} from './shops-market.ts'
import {assembly,order} from './city-counter.ts'
import {courtRoom} from './city-university-shell.ts'
import type {Room} from './room.ts'
import type {Tenant} from './shops-plan.ts'

const pearl=0xefe8dc,oak=0xc39367,sky=0x2069a6,paper=0xfdfdfa,yellow=0xf7cf49,metal=0x727981
const smooth=(t:number)=>t<=0?0:t>=1?1:t*t*(3-2*t)

export function convenienceRoom(r:Room,t:Tenant){
  const {m}=r
  courtRoom(r,t,3.158,0xe2d5b7,0xc4bdae)
  gridLights(r,0,.053,3.559,16.647,2,7)
  stock(r,-1.812,-.281,half,12.747,2.118,'grocery')
  stock(r,1.814,2.271,-half,9.711,1.931,'snacks')
  stock(r,1.683,-4.651,-half,3.811,2.214,'cold')
  for(const z of [-3.533,.332,4.218])stock(r,-.119,z,half,2.817,1.401,z<0?'toiletries':'snacks',true)
  service(r,-.295,-6.636,2.796,0,0xae3428,ivory)
  order(r,.079,-6.56)
  r.counter(words('city-court-services.counter.get-a-snack'),.123,-6.131,'snack')
  r.counter(words('city-court-services.counter.grab-a-cold-drink'),1.197,-2.957,'drink')
  r.label(t.sign,0,1.948,-8.718,3.916,.742,0,t.back,t.ink,'shop')
  m.box(.064,1.914,-8.808,4.118,.899,.078,t.back)
  for(let i=0;i<11;i++){
    const x=-1.511+.108*i
    m.box(x,1.042,-6.41,.093,.119,.264,[0x89492c,0x1b6a45,0xcf3837,0x331f24][i%4])
    m.box(x,1.064,-6.274,.073,.043,.013,ivory)
  }
  for(const side of [-1,1]){
    const a=-half*side
    for(const [j,name] of (side<0?['GROCERY','CANDY','SNACKS']:['COLD DRINKS','CHIPS','CHOCOLATE']).entries()){
      const z=-4.612+4.693*j
      m.box(2.019*side,2.579,z,.233,.592,4.666,t.back,PANEL)
      r.label(name,1.891*side,2.577,z,3.441,.364,a,t.back,white)
    }
  }
}

// A moving sheet passes through the print engine and onto the tray.
// The scanner light and the sheet are independent of the fixed cabinet.
function copier(r:Room,x:number,z:number){
  const {m}=r
  r.block(x,z,1.511,1.624,0,1.443)
  m.box(x,.461,z,1.313,.922,1.162,pearl,PANEL)
  m.box(x,1.088,z-.26,1.312,.361,.631,metal,STEEL)
  m.box(x,1.345,z,1.39,.251,1.181,pearl,PANEL)
  m.box(x,1.482,z,.791,.026,.92,0x467378)
  for(const y of [.236,.499,.762]){
    m.box(x,y,z+.546,1.291,.223,.146,white,PANEL)
    m.box(x,y+.034,z+.632,.266,.051,.038,metal)
  }
  m.box(x,.938,z+.681,.876,.031,.462,black)
  m.box(x,1.332,z+.621,.797,.144,.074,black)
  m.box(x-.153,1.332,z+.668,.451,.113,.031,0x91bfd1,LIGHT)
  for(let i=0;i<3;i++)m.box(x+.185+.074*i,1.334,z+.671,.038,.053,.024,i===0?0x4fa43d:pearl)
  const sheet=new Batch()
  sheet.box(0,0,0,.541,.009,.374,paper)
  sheet.box(-.149,.006,0,.159,.008,.307,sky)
  for(let i=0;i<6;i++)sheet.box(.092,.007,-.108+.042*i,.224,.005,.012,metal)
  const scan=new Batch()
  scan.box(0,0,0,.022,.026,.907,0xd7ffff)
  const lamp=assembly(r,scan,x,1.507,z,'Scanner beam')
  const out=assembly(r,sheet,x,.991,z+.338,'Printed page')
  out.visible=lamp.visible=false
  let time=4
  const [u,v]=r.world(x,z+.816)
  r.activity.interact(u,r.y,v,words('city-court-services.action.print-a-test-page'),note=>{
    time=0
    note(758,.027,.051,0)
    note(115,.018,.622,.201)
    note(148,.027,.426,.917)
    note(962,.025,.064,1.473)
  },1.962)
  r.activity.animate(dt=>{
    if(time>3.251)return
    time+=dt
    lamp.visible=time<.967
    lamp.position.x=x-.381+.77*smooth(time/.887)
    out.visible=time>.812&&time<3.183
    out.position.z=z-.126+.829*smooth((time-.824)/.579)
    out.position.y=1.097-.137*smooth((time-1.357)/.184)
  })
}

function postage(r:Room,x:number,z:number){
  const {m}=r
  m.box(x,1.037,z,.667,.121,.591,metal,STEEL)
  m.box(x,1.137,z,.598,.094,.531,silver,STEEL)
  m.post(x-.401,.985,z,1.015,.032,metal,8)
  m.box(x-.401,1.832,z,.618,.231,.129,black)
  m.box(x-.401,1.832,z+.067,.536,.19,.033,0x23623d)
  const box=new Batch()
  box.box(0,0,0,.455,.371,.396,oak)
  box.box(0,.025,0,.046,.343,.407,0xd8b788)
  box.box(-.102,.19,0,.127,.011,.169,paper)
  const item=assembly(r,box,x,1.371,z,'Parcel on scale')
  const face=new Batch()
  for(let j=0;j<5;j++)face.box(.07*(j-2),0,0,.042,.113,.03,0xadff9d)
  const dial=assembly(r,face,x-.401,1.832,z+.099,'Scale readout')
  dial.visible=false
  let time=4
  const [u,v]=r.world(x,z+.572)
  r.activity.interact(u,r.y,v,words('city-court-services.action.weigh-a-parcel'),note=>{
    time=0
    note(191,.02,.079,.909)
    note(841,.026,.099,1.282)
  },1.757)
  r.activity.animate(dt=>{
    if(time>3.81)return
    time+=dt
    item.position.y=1.371+.287*(smooth(time/.404)-smooth((time-.631)/.286))
    dial.visible=time>.887&&time<3.719
    dial.scale.x=.093+.91*smooth((time-.871)/.413)
  })
}
function parcels(m:Batch,x:number,z:number,n:number){
  for(let j=0;j<4;j++){
    const y=.188+.498*j
    m.box(x,y,z,.69*n+.138,.052,.599,metal,STEEL)
    for(let i=0;i<n;i++){
      const u=x+.69*(i-(n-1)/2),h=.263+.075*((i+2*j)%3)
      m.box(u,y+.023+h/2,z,.618,h,.461,(i+j)%2?0xcd9962:0xa97e4e)
      m.box(u,y+h/2+.031,z+.232,.061,h,.017,0xe0ba8e)
      m.box(u-.152,y+h/2+.031,z+.236,.157,.093,.017,paper)
    }
  }
  for(const s of [-1,1])m.box(x+s*(n*.345+.046),1.168,z,.063,2.341,.597,metal)
}
export function printRoom(r:Room,t:Tenant){
  const {m}=r
  courtRoom(r,t,3.074,0xe7e4dc,0xa9a6a1)
  gridLights(r,0,.045,9.334,9.193,4,4)
  service(r,-1.736,-1.867,5.563,0,sky,pearl)
  order(r,-3.32,-1.792)
  postage(r,.072,-1.821)
  copier(r,3.167,-.487)
  parcels(m,-2.61,-4.393,6)
  parcels(m,2.243,-4.393,6)
  for(const x of [-2.61,2.243])r.block(x,-4.393,4.314,.626,0,2.231)
  m.box(0,2.657,-4.821,9.413,.573,.093,t.back,SLATS)
  r.label(t.sign,.011,2.671,-4.761,5.015,.478,0,t.back,white,'shop')
  m.box(-4.712,1.126,1.373,.427,2.249,5.271,black)
  r.block(-4.712,1.373,.49,5.271,0,2.249)
  for(let j=0;j<7;j++)for(let i=0;i<15;i++){
    const z=1.373+.344*(i-7),y=.278+.292*j
    m.box(-4.466,y,z,.091,.272,.327,(i+j)%2?metal:silver,STEEL)
    m.box(-4.411,y,z-.101,.036,.042,.041,black)
    m.box(-4.411,y+.061,z,.024,.044,.133,white)
  }
  r.label('MAILBOXES',-4.41,2.537,1.373,3.431,.443,half,t.back,white)
  for(let j=0;j<3;j++){
    const z=-2.769+2.414*j
    m.box(4.927,1.734,z,.119,1.33,1.731,t.back)
    r.label(['COLOUR COPIES','PRINTING','PARCELS'][j],4.854,1.734,z,1.486,.468,-half,t.back,white)
  }
  for(const x of [1.414,2.512,3.611])r.bench('seat-blue',x,4.203,pi)
}

// A scale block study on its own turntable, with each wing a
// different height. Visitors can rotate it from the waiting aisle.
function buildingModel(r:Room,x:number,z:number){
  const {m}=r
  r.block(x,z,1.546,1.546,0,1.98)
  m.post(x,.022,z,.813,.567,0x3e5262,16,.569)
  m.post(x,.817,z,.163,.776,oak,20,.772,WOOD)
  m.post(x,.998,z,.072,.719,metal,22,.714,STEEL)
  const block=new Batch()
  block.post(0,0,0,.033,.696,0x83935d,23)
  block.box(0,.052,0,.987,.058,.808,0xbbac98)
  block.box(0,.121,.039,.849,.099,.543,0x474847)
  for(const [u,v,n] of [[-.278,-.071,12],[.051,-.071,7],[.286,.083,14]]){
    block.box(u,.178+n*.026,v,.244,n*.052,.294,0xa5a19c)
    for(let j=0;j<n;j++){
      const y=j*.052+.197
      block.box(u,y,v,.257,.031,.301,0x3d556c)
      block.box(u,y,v+.164,.198,.009,.044,pearl)
    }
    block.box(u,.187+n*.052,v,.174,.057,.196,silver)
  }
  for(const side of [-1,1])for(let j=0;j<6;j++){
    const u=.172*(j-2.5),v=side*.435
    block.post(u,.039,v,.046,.01,oak,6)
    block.post(u,.087,v,.076,.047,0x32633a,6,.011)
  }
  const tower=assembly(r,block,x,1.079,z,'Leasing office model')
  let angle=0,goal=0
  const [u,v]=r.world(x-.718,z)
  r.activity.interact(u,r.y,v,words('city-court-services.action.turn-the-building-model'),note=>{
    goal+=half
    note(183,.024,.122,.01)
    note(256,.018,.072,.736)
  },1.793)
  r.activity.animate(dt=>{
    if(goal===angle)return
    angle=Math.min(goal,angle+dt*2.047)
    tower.rotation.y=angle
  })
}
export function lettingRoom(r:Room,t:Tenant){
  const {m}=r
  courtRoom(r,t,3.053,0xd5d1c8,0xa47b55,WOOD)
  gridLights(r,0,0,4.698,12.336,3,5)
  service(r,.13,-1.862,3.124,0,0x3b526a,pearl)
  r.label(t.sign,.044,.537,-1.401,2.636,.487,0,t.back,t.ink,'shop')
  r.patron('counter',-.301,-2.878,.028)
  m.box(-.352,1.021,-1.857,.452,.076,.221,black)
  m.post(-.352,1.037,-1.855,.286,.058,metal,7)
  m.box(-.352,1.251,-1.857,.669,.389,.062,black)
  m.box(-.352,1.249,-1.893,.611,.323,.017,0x84c3d9,LIGHT)
  m.box(-.352,1.016,-2.122,.422,.041,.168,metal,STEEL)
  r.shelf(1.112,-5.993,2,0,'stack')
  m.box(2.511,1.708,.896,.117,1.647,7.884,t.back,PANEL)
  r.label('LK APARTMENTS',2.429,1.921,1.956,4.072,.611,-half,t.back,t.ink,'shop')
  for(let j=0;j<8;j++){
    const z=-2.312+.891*j
    m.box(2.428,1.341,z,.078,.497,.694,paper)
    for(let i=0;i<4;i++)m.box(2.384,1.398-i*.062,z,.034,.021,.514,i===0?sky:metal)
  }
  r.bench('seat-blue',-1.666,-4.436,.391)
  buildingModel(r,1.574,1.999)
  for(let j=0;j<3;j++){
    const z=1.18+1.391*j
    r.bench('seat-blue',-1.971,z,half)
    m.box(-2.477,1.902,z,.142,1.302,1.139,t.back)
    m.box(-2.391,1.903,z,.042,1.129,.968,paper)
    for(let i=0;i<4;i++){
      const v=z-.303+.202*i
      m.box(-2.361,1.921,v,.017,.766,.166,0xadabab)
      m.box(-2.342,1.931,v,.029,.717,.131,i===j?0x59709f:0xe0dad1)
    }
  }
  r.plant(2.137,5.939,false)
  r.plant(-2.035,5.837,false)
}
