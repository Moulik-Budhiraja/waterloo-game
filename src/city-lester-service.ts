import {label as words} from './things/localized-text-system/city.ts'
import {Batch,BOARD,LIGHT,PANEL,SLATS,STEEL,STONE,TILE,WOOD} from './mesh.ts'
import {half,pi,ink,ivory,silver} from './furniture.ts'
import {shopShell,gridLights,white,black} from './shoproom.ts'
import {service} from './foodrow.ts'
import {assembly,order} from './city-counter.ts'
import {stock} from './shops-market.ts'
import {local} from './geo.ts'
import type {Room} from './room.ts'
import type {Tenant} from './shops-plan.ts'

const sage=0x387258,pearl=0xf5ece1,oak=0xc99861,navy=0x193347,gold=0xca9947
function wait(r:Room,x:number,z:number,yaw:number,n:number){
  for(let i=0;i<n;i++){
    const [u,v]=local(x,z,yaw,0.973*(i-(n-1)/2),0)
    r.prop('seat-blue',u,v,yaw)
    r.block(u,v,.759,.739,yaw,.749,false)
  }
}

function bottles(m:Batch,x:number,y:number,z:number,n:number){
  for(let i=0;i<n;i++){
    const u=x+.153*(i-(n-1)*.5)
    m.post(u,y,z,.183,.057,i%3?white:sage,8)
    m.post(u,y+.181,z,.036,.052,i%2?gold:ink,8,.04,STEEL)
    m.box(u,y+.103,z+.057,.078,.053,.008,i%2?0xdba780:0x81998d)
  }
}
function roomDoors(r:Room,x:number,z:number,n:number,spacing:number,trim:number){
  for(let i=0;i<n;i++){
    const u=x+spacing*(i-(n-1)/2)
    r.m.box(u,1.172,z+.111,1.238,2.34,.113,trim,BOARD)
    r.m.box(u,1.122,z+.17,1.127,2.242,.037,0xb1997d,WOOD)
    r.m.box(u+.411,1.026,z+.218,.152,.035,.059,silver,STEEL)
    r.label(String(i+1),u,1.743,z+.202,.251,.19,0,trim,ivory)
  }
}
function reception(r:Room,t:Tenant,x:number,z:number,w:number,finish:number){
  const {m}=r
  service(r,x,z,w,0,finish,pearl)
  m.box(x-.41,1.008,z,.433,.047,.244,ink)
  m.box(x-.41,1.162,z,.076,.302,.072,ink)
  m.box(x-.41,1.292,z,.586,.364,.065,ink)
  m.face(x-.41,1.292,z-.036,.534,.294,0xbac9d3,LIGHT,pi)
  m.box(x-.41,1.006,z-.242,.379,.034,.114,ink)
  r.patron('counter',x-.437,z-.941,.08)
  r.label(t.sign,x,.551,z+.471,Math.min(w-.24,2.013),.441,0,t.back,t.ink,'shop')
}

// Model public reception and waiting spaces, with service-room doors
// at their back walls. Their positions beyond the glass are inferred.
function spa(r:Room,t:Tenant){
  const {m}=r
  shopShell(r,3.131,-2.226,0xe4d3bc,TILE,0xeee4d5,pearl)
  gridLights(r,0,1.798,9.286,7.277,5,4,0xffeed8)
  roomDoors(r,.214,-2.221,3,2.983,0x7c5f4c)
  reception(r,t,-.571,.833,4.151,0x916d57)
  for(let i=0;i<34;i++)m.box(-2.576+.121*i,.464,1.24,.036,.596,.043,0xae8869)
  wait(r,-4.288,1.791,half,4)
  wait(r,.826,6.107,pi,4)
  r.plant(-1.744,6.075,true,1.568)
  r.plant(2.955,6.137,true,.926)
  for(let j=0;j<2;j++){
    const x=2.089+j*1.625
    service(r,x,-1.565,1.515,0,pearl,white)
    for(let k=0;k<4;k++){
      const y=1.154+.375*k
      m.box(x,y,-1.949,1.517,.056,.286,oak,WOOD)
      bottles(m,x,y+.027,-1.951,8)
    }
  }
  const x=4.409,z=2.281
  service(r,x,z,3.741,-half,0xaf8767,ivory)
  m.box(x+.307,1.863,z,.107,1.704,2.953,gold,STEEL)
  m.box(x+.226,1.853,z,.061,1.508,2.826,0x92a8ad,STEEL)
  for(const a of [z-.881,z+.802])bottles(m,x,1.003,a,3)
  const bulbs=new Batch()
  for(const s of [-1,1])for(let j=0;j<5;j++){
    const y=1.2+j*.322,v=s*1.417
    m.box(x+.098,y,z+v,.117,.127,.136,ivory)
    bulbs.box(0,y,v,.147,.141,.144,0xfff2ce)
  }
  const lamps=assembly(r,bulbs,x+.065,0,z,'Vanity lights')
  lamps.visible=false
  const [u,v]=r.world(x-.552,z)
  r.activity.interact(u,r.y,v,words('city-lester-service.action.switch-the-mirror-lights'),note=>{
    lamps.visible=!lamps.visible
    note(lamps.visible?720:467,.035,.074,0)
  },1.94)
  r.zone('Reception',0,2.076,9.68,8.437)
}

function truwell(r:Room,t:Tenant){
  const {m}=r
  shopShell(r,3.207,-2.872,0xd5d7ce,TILE,0xf4f4ef,0xe5e8e5)
  gridLights(r,0,1.357,6.63,8.329,3,4,0xfafcfa,1)
  roomDoors(r,.286,-2.871,2,3.406,sage)
  reception(r,t,-.589,.204,4.883,0x9cc0aa)
  wait(r,-2.976,3.694,half,4)
  wait(r,2.991,3.182,-half,5)
  r.plant(-2.643,5.786,true,1.164)
  r.label('RECEPTION',-.602,2.417,-2.753,2.12,.336,0,sage,white)
  service(r,2.771,-2.203,1.003,0,sage,silver)
  for(const s of [-1,1]){
    const x=2.754+s*.149
    m.post(x,.994,-2.241,.278,.079,ivory,9)
    m.post(x,1.276,-2.241,.076,.041,sage,8)
  }
  // The screen and ticket dispenser advance together when used.
  const x=1.126,z=.296
  m.box(x,1.209,z,.404,.433,.403,sage,PANEL)
  m.box(x,1.27,z+.208,.281,.052,.036,black)
  m.box(x,1.847,z,.556,.668,.074,black)
  m.box(x,1.562,z,.069,.424,.056,ink)
  m.box(x,1.04,z+.209,.167,.071,.027,0xecd14d)
  const masks=[63,6,91,79,102,109,125,7,127,111]
  const segments=[[0,.209], [.144,.105],[.144,-.105],[0,-.209],[-.144,-.105],[-.144,.105],[0,0]]
  const strokes=segments.map(([u,v])=>{
    const piece=new Batch()
    piece.box(0,0,0,u===0?.245:.044,u===0?.048:.167,.038,0xa1e5a3)
    return assembly(r,piece,x+u,1.847+v,z+.05,'Queue number')
  })
  const ticket=new Batch()
  ticket.box(0,0,0,.209,.016,.176,white)
  const stub=assembly(r,ticket,x,1.264,z+.153,'Ticket')
  let count=0,age=2
  const update=()=>strokes.forEach((s,i)=>s.visible=!!(masks[count]&(1<<i)))
  update()
  const [u,v]=r.world(x,z+.443)
  r.activity.interact(u,r.y,v,words('city-lester-service.action.take-a-number'),note=>{
    if(age<.584)return
    count=(count+1)%10;age=0;update()
    note(808,.041,.133,.037)
    note(1211,.027,.213,.197)
  },2.051)
  r.activity.animate(dt=>{
    age=Math.min(2,age+dt)
    stub.position.z=z+.079+Math.min(1,age*3.082)*.234
    stub.visible=age<1.43
  })
  r.zone('Waiting room',0,2.996,6.88,6.017)
}

function phone(m:Batch,x:number,y:number,z:number,col:number){
  m.box(x,y,z,.139,.286,.026,black)
  m.box(x,y,z+.016,.119,.248,.008,col)
  m.box(x,y+.118,z+.022,.045,.013,.007,black)
  for(let i=0;i<3;i++)for(let j=0;j<2;j++)m.box(x+.034*(i-1),y-.063+j*.039,z+.023,.024,.024,.006,[ivory,0xf5ae51,sage][i])
}

function wireless(r:Room,t:Tenant){
  const {m}=r
  shopShell(r,3.194,-5.837,0x9b836d,WOOD,0xe8f0ef,0xf5f3ee)
  gridLights(r,0,.836,6.584,12.141,4,6,0xf9fafb)
  reception(r,t,.472,-3.142,5.571,navy)
  r.label('REPAIRS',-.127,2.274,-5.706,2.736,.489,0,navy,ivory)
  for(let j=0;j<6;j++)phone(m,-1.434+j*.512,1.149,-3.071,j%2?sage:0x477ab4)
  // Slatted phone-case racks face each other above the two glass counters.
  for(const s of [-1,1]){
    const x=s*3.034
    service(r,x,1.966,8.577,-s*half,navy,silver)
    m.frame(x,0,1.966,-s*half,()=>{
      m.box(0,1.806,-.307,8.619,1.743,.083,ivory,SLATS)
      for(let k=0;k<4;k++){
        const y=1.261+k*.367
        m.box(0,y-.158,-.216,8.631,.021,.229,white)
        for(let i=0;i<23;i++){
          const u=(i-11)*.366
          m.box(u,y,-.149,.179,.269,.041,[0xe5bd8b,0x486481,0x95666c,ink,sage,white][(i+3*k)%6])
          m.box(u-.052,y+.079,-.117,.054,.081,.029,black)
        }
      }
      r.glass.face(...m.world(0,1.411,.341),8.567,.824,0xa7b7bc,0,-s*half)
      m.box(0,1.831,.137,8.641,.045,.476,silver,STEEL)
      for(let i=0;i<7;i++)phone(m,(i-3)*1.145,1.154,.187,i%3===0?navy:0x519fa6)
    })
  }
  service(r,.67,2.191,1.668,0,0xd1cbc4,pearl)
  m.box(.668,1.013,2.141,.321,.058,.32,ink)
  const device=new Batch()
  phone(device,0,0,0,0x277db0)
  const demo=assembly(r,device,.672,1.18,2.219,'Ringing phone')
  let age=1.65
  const [u,v]=r.world(.661,2.661)
  r.activity.interact(u,r.y,v,words('city-lester-service.action.try-the-demo-ringtone'),note=>{
    if(age<1.37)return
    age=0
    for(let k=0;k<3;k++)for(const [j,hz] of [880,1318.5,1046.5].entries())note(hz,.029,.142,k*.477+j*.092)
  },1.938)
  r.activity.animate(dt=>{
    if(age>=1.65)return
    age=Math.min(1.65,age+dt)
    demo.rotation.z=age%.477<.312?.082*Math.sin(73*age):0
    if(age>=1.65)demo.rotation.z=0
  })
  wait(r,-.37,6.818,pi,2)
  r.zone(t.name,.068,1.755,6.984,9.488)
}

function weve(r:Room,t:Tenant){
  const {m}=r,blush=0xb76856,linen=0xece5d4
  shopShell(r,3.751,-6.958,0xd4b383,WOOD,linen,0xece5d8)
  gridLights(r,0,.071,5.89,14.134,4,7,0xfff0ca)
  service(r,.026,-4.875,5.437,0,0xca996b,linen)
  order(r,1.649,-4.886)
  r.label(t.sign,-.168,2.127,-6.837,2.457,.689,0,t.back,t.ink,'shop')
  const colors=[blush,pearl,0x45675a,navy,0xd9b765]
  // Ceramic tableware, candles, games and stationery. The shallow
  // wall units leave a path around each freestanding gift table.
  for(const s of [-1,1]){
    const x=s*2.984
    m.frame(x,0,1.185,-s*half,()=>{
      m.box(0,1.166,-.219,10.945,2.329,.063,linen,PANEL)
      for(let i=-3;i<=3;i++)m.box(i*1.792,1.103,0,.042,2.217,.453,oak)
      for(let k=0;k<4;k++){
        const y=.281+k*.49
        m.box(0,y,0,10.818,.059,.487,oak,WOOD)
        for(let j=0;j<24;j++){
          const u=(j-11.5)*.443,c=colors[(k+j)%5]
          if(s>0){
            m.post(u,y+.031,0,.241,.106,c,9,.141)
            m.post(u,y+.274,0,.007,.119,0x56483c,9)
            m.box(u+.129,y+.146,0,.122,.117,.05,c)
          }else{
            m.box(u,y+.202,0,.331,.341,.326,c)
            m.box(u,y+.207,.167,.219,.103,.014,white)
            m.box(u,y+.241,.177,.156,.027,.011,ink)
          }
        }
      }
    })
    r.block(x,1.185,.498,10.811,0,2.376)
  }
  for(const [i,z] of [-2.018,1.197,4.987].entries()){
    const x=i%2===1?-.451:.321
    m.box(x,.836,z,2.271,.081,1.353,oak,WOOD)
    r.block(x,z,2.267,1.358,0,.874,false)
    for(const s of [-1,1]){
      for(const o of [-1,1])m.box(x+s*.945,.394,z+o*.497,.097,.793,.111,oak,WOOD)
      for(let j=-2;j<=2;j++){
        if(i===1&&j===0)continue
        const u=x+j*.394
        m.box(u,.995,z+s*.335,.334,.237,.343,colors[(j+3+i)%5])
        m.box(u,1.118,z+s*.335,.349,.047,.361,pearl)
        m.box(u,1.15,z+s*.335,.042,.019,.359,blush)
      }
    }
    r.lamp(x,z,0xffe9ba,.247,2.671)
  }
  const x=-.451,z=1.549
  m.post(x,.891,z,.142,.254,0x825434,16,.251,WOOD)
  const brass=new Batch()
  brass.post(0,0,0,.059,.231,gold,16)
  brass.post(0,.048,0,.447,.028,gold,8)
  brass.post(0,.486,0,.161,.277,blush,12,.023)
  for(let i=0;i<4;i++){
    const u=.176*Math.sin(half*i),v=.176*Math.cos(half*i)
    brass.post(u,.06,v,.454,.013,gold,6)
    brass.box(u,.214+(i%2)*.046,v,.139,.069,.054,ivory,0,half*i)
  }
  const spinner=assembly(r,brass,x,1.03,z,'Carousel music box')
  let age=5
  const [a,b]=r.world(x,z+.404)
  const available=()=>age>=3.637
  const wind=r.activity.interact(a,r.y,b,words('city-lester-service.action.wind-the-music-box'),note=>{
    if(!available())return
    age=0
    for(const [j,f] of [659,988,1318,1175,988,880,740,988,1109,880,740,659].entries())note(f,.019,.51,.278*j)
  },2.339)
  wind.available=available
  r.activity.animate(dt=>{
    if(age>=4.418)return
    age+=dt
    spinner.rotation.y+=dt*2.804*Math.min(1,Math.max(0,4.418-age))
  })
  r.plant(-2.698,7.306,true,1.487)
  r.zone('Home and gifts',0,1.719,6.406,11.987)
}

function market(r:Room,t:Tenant,african:boolean){
  const {m}=r
  const [left,back,right,front]=r.bounds,h=african?3.473:3.228
  const end=back+.514
  shopShell(r,h,end,african?0xe5ddca:0xd0d0c8,TILE,0xf2ece1,0xe7e5de)
  gridLights(r,0,.111,right*2-.881,front*2-1.573,4,african?7:5,0xf9f7ee,1)
  stock(r,.021,end+.674,0,right*2-.564,2.292,'cold')
  stock(r,left+.48,-1.477,half,front*2-6.263,2.211,african?'grocery':'snacks')
  stock(r,right-.589,-1.247,-half,front*2-6.862,2.216,african?'grocery':'cold')
  for(const s of [-1,1]){
    const x=s*1.151
    stock(r,x,-1.363,half,front*2-8.547,1.636,s<0?'snacks':'grocery',true)
    const sign=african?s<0?'Snacks':'Rice  •  Grains':s<0?'Snacks':'Pantry'
    const z=front-5.739
    m.box(x,2.637,z,1.537,.349,.06,african?sage:navy)
    r.label(sign,x,2.636,z+.037,1.488,.316,0,african?sage:navy,ivory)
    for(const side of [-1,1])m.post(x+.556*side,2.751,z,h-2.753,.012,silver,6)
  }
  const z=front-3.591
  service(r,right-1.267,z,2.169,0,african?sage:navy,0xd5c4a3)
  order(r,right-1.343,z)
  r.label(t.sign,right-1.271,.537,z+.419,1.975,.475,0,t.back,t.ink,'shop')
  r.counter(african?words('city-lester-service.counter.pick-up-chin-chin'):words('city-lester-service.counter.grab-a-snack'),right-1.335,z+.526,'snack')
  const u=left+.642,v=front-1.825
  stock(r,u,v,half,2.974,2.143,'cold')
  r.counter(african?words('city-lester-service.counter.get-a-malt-drink'):words('city-lester-service.counter.get-a-cold-drink'),u+.531,v,'drink')
  if(african){
    m.box(.272,.348,z+.183,1.424,.69,.941,oak,BOARD)
    m.box(.272,.711,z+.183,1.56,.109,1.039,0x805536,WOOD)
    r.block(.272,z+.183,1.551,1.04,0,.919,false)
    for(let i=0;i<5;i++)for(let j=0;j<6;j++){
      const x=-.33+j*.231+.022*Math.sin(1+j+i),y=.766+.067*Math.sin(i*pi/5),w=z-.212+i*.197
      m.post(x,y,w,.154,.099,[0xb3ae33,0xd3bf46,0xb74f29][(j+3*i)%3],8,.071)
      m.box(x,y+.154,w,.029,.051,.037,sage)
    }
  }else{
    service(r,.185,z+.117,1.136,0,white,silver)
    for(let j=0;j<3;j++){
      const x=-.17+j*.345
      m.post(x,.985,z+.119,.607,.134,j%2?0xc15245:0x408898,12)
      m.post(x,1.593,z+.119,.123,.137,black,12)
      m.box(x,1.412,z+.292,.055,.088,.124,ink)
    }
  }
  r.label(t.sign,right-.154,2.13,z+.611,2.543,.714,-half,t.back,t.ink,'shop')
  r.zone(t.name,0,.239,right*2-.484,front*2-1.283)
}
export function lesterService(r:Room,t:Tenant,n:number){
  if(n===101)spa(r,t)
  if(n===103)wireless(r,t)
  if(n===109)truwell(r,t)
  if(n===114)weve(r,t)
  if(n===113||n===115)market(r,t,n===115)
}
