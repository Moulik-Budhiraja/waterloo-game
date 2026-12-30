import {label as words} from './things/localized-text-system/city.ts'
import type {Room} from './room.ts'
import {local} from './geo.ts'
import {Batch,GLASS,TILE,LIGHT,PANEL,PAINT,PLASTER,STONE,STEEL,WOOD,TERMINAL,UPHOLSTERY,tint,type V} from './mesh.ts'
import {pi,half,ivory,ink,silver,oak,cup} from './furniture.ts'
import {prototype} from './exhibits.ts'
import {longLight,screen,floorY} from './eng-atrium.ts'
import {projection} from './theatre.ts'

const smoke=0x414549,iron=0x282d30,metal=0xb3b9ba,paper=0xe5e4e0,raw=0xb6b4b2
const scarlet=0xcf2334

function robotArm(m:Batch,x:number,y:number,z:number,a:number,s=1){
  const orange=0xde5223
  m.frame(x,y,z,a,()=>{
    m.post(0,0,0,.176*s,.187*s,iron,12,.156*s,STEEL)
    m.post(0,.164*s,0,.248*s,.154*s,orange,12,.123*s,PAINT)
    const points:V[]=[[0,.37,0],[-.221,.882,0],[.357,1.086,0],[.551,.89,0],[.56,.73,0]]
    const p=points.map(q=>q.map(v=>v*s) as V)
    for(let i=0;i<p.length-1;i++){
      const [u,t,v]=p[i],rad=s*(.112-.017*i)
      m.tube(p[i],p[i+1],rad,rad*.736,i===3?iron:orange,9,PAINT)
      m.tube([u,t,v-.124*s],[u,t,v+.131*s],rad*1.2,rad*1.2,smoke,10,STEEL)
      m.tube([u,t,v+.132*s],[u,t,v+.151*s],rad*.75,rad*.75,orange,10,PAINT)
      const dest=p[i+1]
      m.tube([u,t+.118*s,v-.131*s],[dest[0],dest[1]+.118*s,dest[2]-.131*s],.019*s,.019*s,ink,6)
    }
    for(const j of [-1,1])m.box(s*(.56+j*.048),.684*s,0,.012*s,.154*s,.051*s,metal,STEEL)
  })
}
function rover(m:Batch,x:number,y:number,z:number,a:number,high=false){
  m.frame(x,y,z,a,()=>{
    if(high){
      m.box(0,.187,0,.614,.249,.754,0xe1aa1d,PAINT)
      m.box(0,.296,0,.596,.162,.814,iron)
      for(const s of [-1,1]){
        for(const i of [-1,1])m.tube([s*.251,.127,i*.269],[s*.371,.127,i*.269],.137,.137,ink,10)
        m.tube([s*.253,.32,.179],[s*.25,.809,-.035],.026,.026,iron,7)
      }
      m.box(0,.832,-.054,.565,.048,.446,smoke,STEEL)
      m.post(0,.868,-.059,.157,.126,ink,12)
      m.post(0,.973,-.059,.058,.119,0x283e4a,12,.119,GLASS)
    }else{
      m.post(0,.028,0,.119,.244,0x262625,14)
      m.post(0,.155,0,.045,.229,0x6e7676,14)
      m.post(.092,.183,.03,.129,.102,0x252627,12)
      for(const s of [-1,1]){
        m.post(-.126,.165,s*.139,.178,.02,ink,6)
        m.post(-.126,.336,s*.139,.027,.039,0xdaddd9,6)
      }
    }
  })
}
export function roboHub(r:Room){
  const {m}=r
  const y=floorY(r,1),cx=-11.476,cz=17.222,w=11.026,d=9.730
  r.zone('Waterloo RoboHub',cx,21.26,w+2.617,5.67)
  if(r.level===2)m.horizontal(cx,y+.003,cz,w,d,0xd6d4cd,35)
  for(const i of [-1,1]){
    const x=cx+i*w*.5
    screen(r,x,cz,d,half,r.h)
    if(r.level===1)screen(r,x,cz,d,half,4.154,4.48)
    else screen(r,x,cz,d,half,4.351,y)
    for(let j=0;j<4;j++){
      const z=cz+(j-1.5)*d/4
      m.box(x-i*.17,y+7.41,z,.224,.122,.146,iron)
      m.box(x-i*.288,y+7.41,z,.043,.084,.077,0x8c927e,GLASS)
    }
  }
  screen(r,cx,cz+d*.5,w,0,r.h)
  if(r.level===1)screen(r,cx,cz+d*.5,w,0,4.328,4.323)
  else screen(r,cx,cz+d*.5,w,0,4.372,y)
  r.wall([-16.989,12.357],[-5.963,12.357],.062)
  m.box(cx,y+4.24,12.357,w,8.48,.192,0xd3d2ca,PLASTER)
  m.box(cx,y+8.547,cz,w,.098,d,0x353e47)
  for(let i=0;i<6;i++)for(let j=0;j<6;j++){
    const x=cx+(i-2.5)*w/6,z=cz+(j-2.5)*d/6
    m.box(x,y+8.48,z,w/6-.071,.031,d/6-.08,0xe9ebef,LIGHT)
    if(i%2&&j%2)m.post(x,y+8.295,z,.203,.106,smoke,8)
  }
  for(const z of [12.626,21.794])m.box(cx,y+7.026,z,w-.132,.149,.294,0x879597,STEEL)
  m.box(-13.782,y+6.792,cz,.468,.252,d-.29,0x707273,STEEL)
  for(const s of [-1,1]){
    const x=cx+s*2.948
    m.box(x,y+.798,14.083,3.682,.078,1.127,oak,WOOD)
    for(const u of [-1,1])for(const v of [-1,1])m.box(x+u*1.657,y+.384,14.083+v*.43,.066,.773,.064,ink)
    m.box(x,y+2.56,12.53,2.741,1.609,.139,ink)
    m.face(x,y+2.54,12.611,2.632,1.475,0x2f6e9f,TERMINAL,0,[0,0,1,1])
    robotArm(m,x+s*.6,y+.851,14.122,s*.86)
  }
  m.box(cx,y+.015,19.144,2,.013,3,0x939696,STEEL)
  for(let j=0;j<5;j++)m.box(cx+(j-2)*.466,y+.027,19.144,.011,.004,3.011,iron)
  rover(m,cx-3.091,y,20.366,-.886,true)
  rover(m,cx+2.409,y,18.881,.313,true)
  rover(m,cx+.36,y+.024,19.922,.512)
  rover(m,cx-1.737,y,16.872,-1.093)
  rover(m,cx+3.161,y,20.848,.489)
  robotArm(m,cx-3.292,y,17.185,.3,2.03)
  // Humanoid research platform with a violet torso and white arm covers.
  m.frame(cx+.721,y,16.95,-.406,()=>{
    m.box(0,.966,0,.421,.434,.278,0x523264,PAINT)
    m.box(0,1.253,0,.132,.136,.138,ink)
    m.post(0,1.31,0,.185,.125,0xe8e6e0,12,.096,PAINT)
    m.box(0,1.405,.084,.177,.077,.122,0x242731)
    for(const j of [-1,1]){
      const s=j*.118
      m.box(s,.067,.055,.158,.117,.351,iron)
      m.tube([s,.096,0],[s,.753,0],.066,.082,ivory,8)
      m.box(s,.412,.056,.152,.133,.153,ink)
      m.tube([j*.236,1.072,0],[j*.32,.872,.051],.081,.058,ivory,9)
      m.tube([j*.32,.872,.051],[j*.285,.762,.275],.077,.044,ivory,9)
      m.box(j*.291,.746,.277,.091,.09,.127,ink)
    }
  })
  r.label('ROBOHUB',cx,y+2.514,22.172,2.404,.395,0,0x3c4043,ivory)
}
function roundSeats(r:Room,x:number,z:number,n=3,withTable=true){
  const b=r.m,a=r.rnd()*pi
  if(withTable){
    b.post(x,.011,z,.04,.29,smoke,13)
    b.post(x,.033,z,.731,.045,silver,8,.045,STEEL)
    b.post(x,.713,z,.055,.589,0xa5a5a5,17,.592,35)
    b.post(x,.754,z,.014,.572,0xc7c4bf,17,.572,35)
    if(r.rnd()<.54)cup(b,x+.261,.773,z-.184)
    if(r.rnd()<.17)r.prop('laptop',x,z,a,.774)
  }
  for(let j=0;j<n;j++){
    const ang=a+j*2*pi/n
    const [u,v]=local(x,z,ang,0,-.763)
    r.prop('chair-red',u,v,ang)
  }
  r.barriers.circle(...r.world(x,z),.885,r.y-.13,r.y+.91,false)
}
function cabinet(r:Room,x:number,z:number,w:number,a=0,front=0x3d4041){
  const {m}=r
  m.frame(x,0,z,a,()=>{
    m.box(0,.421,0,w-.084,.851,.738,front,PAINT)
    m.box(0,.873,0,w,.083,.816,0xbab9ad,35)
    const n=Math.ceil(w/.82)
    for(let j=0;j<n;j++){
      const u=w*((j+.5)/n-.5)
      m.box(u,.447,.387,w/n-.051,.708,.037,tint(front,.815+.3*r.rnd()))
      m.box(u,.704,.426,.208,.034,.036,silver,STEEL)
    }
  })
  r.block(x,z,w,.76,a,.99)
}

export function coffee(r:Room){
  const {m,h}=r
  r.zone('Engineering C&D',15.55,28.73,14.89,7.31)
  // E7-01, 1416. The entrance is the wide gap on 1849. Working
  // counters, the storage bank and service doors enclose the other sides.
  screen(r,18.464,25.393,9.005)
  screen(r,23.001,27.402,3.906,half)
  r.label('Engineering C&D',12.418,2.877,25.266,3.842,.595,pi,iron,paper)
  m.box(12.399,h*.5+1.35,25.398,3.208,h-2.692,.249,iron,PAINT)
  m.box(15.61,h-.312,29.104,14.656,.598,7.1,0xf1f0eb,PLASTER)
  for(let i=0;i<5;i++)longLight(r,9.37+i*2.842,29.067,5.931,h-.681,half)

  // The black plinth and frameless corner are visible from the atrium in
  // the architects' photo of the C&D. The service side opens into 1416.
  for(const [x,z,w,a] of [[8.173,27.867,4.907,-half],[9.504,25.409,2.733,pi]]){
    m.box(x,.514,z,w,1.029,.127,ink,PAINT,a)
    m.box(x,.062,z,w,.128,.152,silver,STEEL,a)
    m.box(x,(h+2.793)/2,z,w,h-2.793,.188,paper,PLASTER,a)
    m.box(x,2.769,z,w,.053,.119,iron,STEEL,a)
    r.glass.face(x,1.882,z,w,1.733,0xced5d5,0,a)
    for(const s of [-.5,.5]){
      const [X,Z]=local(x,z,a,s*w,0)
      m.box(X,1.89,Z,.029,1.746,.061,silver,STEEL,a)
    }
    r.wall(local(x,z,a,-w/2,0),local(x,z,a,w/2,0),.067)
  }
  cabinet(r,9.554,25.871,2.604)
  cabinet(r,10.484,27.601,2.678,half)
  cabinet(r,18.723,25.871,8.906)
  m.box(16.527,.917,25.887,.529,.018,.55,smoke,STEEL)
  m.box(16.527,.924,25.887,.472,.014,.521,silver,STEEL)
  m.post(16.527,.918,25.625,.288,.022,silver,7,.022,STEEL)
  m.box(16.527,1.195,25.741,.042,.041,.257,silver,STEEL)
  for(let j=0;j<7;j++){
    const z=26.442+j*.379
    m.post(10.478,.922,z,.466,.151,0x282729,10,.149,STEEL)
    m.post(10.478,1.021,z,.246,.159,j%3===0?0x7b4b32:0x383030,10,.167)
    m.post(10.478,1.368,z,.028,.169,silver,10,.157,STEEL)
    m.box(10.704,.943,z,.201,.061,.214,smoke)
    m.box(10.653,1.218,z,.089,.141,.052,silver,STEEL)
    m.box(10.659,1.267,z,.118,.069,.056,j===3?scarlet:iron)
  }
  r.counter(words('eng-foyer.counter.pour-an-engineering-c-d-coffee'),10.961,27.493,'coffee')
  m.box(10.035,1.209,30.303,3.115,2.416,.173,paper,PLASTER)
  r.wall([8.216,30.304],[11.595,30.304],.086)
  // Refrigerated and dry goods along the back. Leave the two stock rooms
  // closed and put the order hand-off on the public face of the till.
  for(let i=0;i<4;i++)r.bench(i%2?'drinks':'vend',12.776+i*1.144,32.053,pi)
  r.shelf(19.1,32.074,4,pi,'market')
  m.box(16.6,h*.5,32.56,9.98,h,.134,paper,PLASTER)
  r.wall([11.61,32.569],[21.649,32.569],.065)
  r.wall([21.661,28.632],[21.661,31.798],.078)
  m.box(21.341,.516,29.497,.794,1.031,1.963,0x30333a,PAINT)
  m.box(21.341,1.038,29.497,.852,.082,2.016,paper,35)
  m.box(22.225,.516,28.905,1.622,1.031,.768,0x30333a,PAINT)
  m.box(22.225,1.038,28.905,1.578,.082,.851,paper,35)
  r.block(21.341,29.497,.817,2.037,0,1.327)
  r.block(22.238,29.003,1.617,.911,0,1.327)
  r.prop('register',21.321,29.248,-half,1.083)
  r.counter(words('eng-foyer.counter.order-a-snack'),20.893,29.193,'snack')
  r.patron('talk',22.224,29.849,-half)
  r.label('Engineering C&D',21.302,2.663,29.583,2.067,.328,-half,iron,paper)

  // Dark coffered ceiling over the red chairs outside the store.
  m.box(13.771,h-.125,23.896,21.029,.234,3.083,iron)
  for(const z of [22.807,24.481])longLight(r,13.771,z,20.928,h-.248)
  for(const x of [4.375,10.036,18.833]){
    m.box(x,h*.5,22.291,.716,h,.714,raw,STONE)
    m.box(x,h*.5,30.331,.715,h,.353,raw,STONE)
  }
  for(const x of [5.975,8.508,20.619,22.784]){
    r.bench('sofa-grey',x,22.825,0)
    for(const s of [-1,1])m.box(x+s*.462,.709,22.578,.863,.304,.158,0xb33b39,UPHOLSTERY)
  }
  m.box(1.23,h-.115,29.877,13.131,.204,9.103,iron)
  for(let j=0;j<8;j++){
    const x=-4.511+j*1.632
    m.box(x,h-.214,29.877,.118,.193,9.011,0x17191a)
    for(const k of [-1,1])longLight(r,x,29.892+k*2.037,3.165,h-.337,half)
  }
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)roundSeats(r,-1.679+i*3.824,26.804+j*2.973,(i+j)%2?3:4)
  for(const x of [-4.171,3.051])r.prop('bin',x,33.923)
}

// The IDEAS Clinic's furnished booking layouts give the exact table counts,
// separate and combined setups, accessible places and portable podiums.
// https://uwaterloo.ca/engineering-ideas-clinic/ideas-clinic-space-booking
function workIsland(r:Room,name:string,x:number,z:number,n:number,accessible=false){
  const {m}=r,pitch=1.524
  const span=n*pitch-.059
  r.wall([x-span/2+.24,z],[x+span/2-.24,z],.471,1.011,false)
  for(let i=0;i<n;i++){
    const X=x+(i-(n-1)*.5)*pitch
    m.box(X,.734,z,pitch-.009,.053,.762,0xd4cdbc,35)
    m.box(X,.691,z,pitch-.013,.051,.713,smoke,STEEL)
    for(const u of [-.623,.623]){
      m.box(X+u,.349,z,.068,.691,.072,silver,STEEL)
      m.box(X+u,.064,z,.068,.049,.602,silver,STEEL)
      for(const v of [-.228,.228])m.box(X+u,.023,z+v,.067,.054,.046,smoke)
    }
  }
  for(const side of [-1,1])r.row(()=>{
    for(let i=0;i<n;i++)for(const u of [-.381,.381]){
      if(accessible&&i===(r.level===1?0:n-1)&&side===1&&u<0)continue
      const p=x+(i-(n-1)*.5)*pitch+u,q=z+side*.609,a=side===1?pi:0
      r.prop('chair-grey',p,q,a,0,1,name)
      const use=r.rnd()
      if(use<.086)r.patron('study',p,q,a)
      else r.seat(p,q,a)
      if(use<.076)r.prop('laptop',p,z+side*.155,a,.764,.774)
    }
  })
}
function mobilePodium(r:Room,id:string,x:number,z:number,wall:number){
  const {m}=r,a=x>wall?half:-half
  m.frame(x,0,z,a,()=>{
    m.box(0,.495,0,1.966,.918,.721,smoke,PAINT)
    m.box(0,.963,0,2.036,.064,.819,0xbe9d78,WOOD)
    m.box(0,.541,.365,1.913,.684,.011,iron,PAINT)
    for(const u of [-.826,.826])for(const v of [-.263,.263])m.box(u,.034,v,.087,.068,.059,ink)
    r.label('IDEAS Clinic',0,.542,.379,1.102,.209,0,iron,ivory)
  })
  r.block(x,z,2.032,.842,a,1.211)
  r.prop('display',...local(x,z,a,-.284,.143),a+pi,1,.898)
  projection(r,wall,z,a,4.171,2.456,2.104,'',local(x,z,a,.535,-.438))
  r.screens[r.screens.length-1].owner='E7 '+id
}
export function ideas(r:Room){
  const {m,h}=r,first=r.level===1
  const spaces=r.plan.data.assembly?.['PSE-'+r.level]?.[4]||[]
  for(const {layout,id,doors,box:[l,t,u,v]} of spaces){
    if(layout!=='IDEAS')continue
    const name='E7 '+id
    r.zone(name,(l+u)*.5,(t+v)*.5,u-l,v-t)
    for(const [x,z,a] of doors){
      const [p,q]=local(x,z,a*half,0,.181)
      r.label(id,p,2.587,q,.979,.314,a*half,smoke,paper)
    }
    for(let x=l+1.3;x<u-1;x+=2.765)for(let z=t+2;z<v-1;z+=3.431){
      longLight(r,x,z,2.938,h-.513,half)
      for(const j of [-1,1])m.box(x,h-.235,z+j*1.281,.026,.481,.026,silver)
    }
  }
  if(first){
    for(let i=0;i<5;i++){
      const z=[1.839,4.478,7.292,10.22,13.132][i]
      workIsland(r,'E7 1427',19.12,z,3,i===4)
      workIsland(r,'E7 1427',25.64,z,4)
      workIsland(r,'E7 1427',32.324,z,3)
      workIsland(r,'E7 1437',40.044,1.839+2.642*i,3,i===4)
    }
    mobilePodium(r,'1427',15.638,10.653,14.884)
    mobilePodium(r,'1437',43.839,7.941,45.467)
    cabinet(r,32.061,.465,7.361)
    cabinet(r,40.491,.465,7.354)
    cabinet(r,29.732,17.839,10.81,pi)
    cabinet(r,13.729,18.703,4.543,half)
    // The short marked bays in 1437 correspond to the water and sand pits
    // under the removable floor. Their perimeter trim sits flush with it.
    for(let i=0;i<2;i++){
      const x=39.93+i*2.368
      m.horizontal(x,.011,18.88,1.271,2.577,0x625e5c,STEEL)
      for(let j=0;j<4;j++)m.horizontal(x,.015,17.929+j*.635,1.236,.621,0xa4a3a1,STEEL)
    }
    for(const x of [38.23,41.261,44.269])for(const z of [14.519,16.477,17.826]){
      m.horizontal(x,.013,z,.641,.643,0x727574,STEEL)
      m.horizontal(x,.019,z,.58,.581,0xc0bcba,STEEL)
      m.post(x,.019,z,.015,.067,ink,8)
    }
  }else{
    for(let i=0;i<5;i++){
      const z=[2.731,5.36,7.864,10.256,12.561][i]
      workIsland(r,'E7 2409',i===2?18.656:17.881,z,i===2?2:3)
      workIsland(r,'E7 2409',23.382,z,3,i===4)
    }
    mobilePodium(r,'2409',15.725,7.724,14.903)
    for(let j=0;j<3;j++)r.prop('bin',21.293+j*.849,14.621,pi)
  }
}

// E5 1817 is a public corridor. Large sectional glass doors keep the team
// bays visible from there and from the upper gallery without walking in.
// https://uwaterloo.ca/sedra-student-design-centre/facilities
function workBay(r:Room,x:number,z:number,side:number,y:number,n:number){
  const {m}=r,a=side===1?0:pi
  const width=5.864
  m.frame(x,y,z,a,()=>{
    m.box(.47,.261,0,4.073,.521,.108,0x7c8287,STEEL)
    for(let j=1;j<=6;j++)m.box(.47,j*.524,0,4.081,.037,.114,0x919da1,STEEL)
    for(let i=0;i<=4;i++)m.box(-1.556+i*1.017,1.821,0,.044,2.655,.106,0x9da5a9,STEEL)
    for(const s of [-1,1])m.box(.47+s*2.086,1.736,0,.099,3.424,.177,smoke,STEEL)
    m.box(.47,3.638,0,4.206,.942,.234,metal,STEEL)
    m.box(-2.101,3.179,0,.995,1.901,.177,0x4c5155,PAINT)
    if(r.level!==1){
      m.box(-2.137,1.142,0,.898,2.296,.069,0x474c4e,PAINT)
      m.box(-2.111,1.599,.043,.697,.929,.061,0x233740,GLASS)
    }
    m.box(0,4.202,0,width,.444,.571,raw,STONE)
    m.box(0,3.776,.258,1.243,.711,.104,ink)
    m.box(0,3.776,.323,1.152,.639,.041,n%2?0x243846:0x1c242b)
    m.box(0,4.167,.256,.054,.697,.064,ink)
    // Team workstands and storage visible behind the shutter.
    for(const s of [-1,1])m.box(s*2.735,2.03,-3.386,.178,4.065,6.623,0xb9b9b3,PLASTER)
    m.box(0,2.046,-6.688,width,4.163,.192,0xbabdbd,PLASTER)
    m.box(0,3.954,-3.326,width,.191,6.561,0xb3b1af,PANEL)
    m.box(-2.081,3.731,-3.413,.174,.084,4.997,0xf6f2eb,LIGHT)
    m.box(0,.442,-5.801,4.625,.857,.832,smoke,STEEL)
    for(let i=0;i<5;i++)m.box(0,.13+i*.145,-5.395,4.513,.037,.069,metal,STEEL)
    m.box(0,.891,-5.801,4.702,.099,.874,oak,WOOD)
    if(n%2===1)robotArm(m,-.296,.952,-5.773,.173)
    else rover(m,-.271,.949,-5.827,.261)
    m.frame(.199,.029,-2.999,.145+half,()=>prototype(m))
  })
  r.glass.face(x+side*.47,y+1.831,z,4.071,2.579,0x79868d,0,a)
  if(r.level===1)r.wall([x-width*.5,z],[x+width*.5,z],.078,4.27)
}
function prototypeCar(m:Batch,x:number,y:number,z:number,a:number,c:number){
  m.frame(x,y+.164,z,a,()=>{
    m.box(0,.102,0,3.42,.151,1.349,iron)
    m.box(-.118,.286,0,3.944,.18,1.56,c,PAINT)
    m.tube([-1.286,.466,-.11],[.844,.465,-.11],.492,.147,c,18,PAINT)
    m.tube([-.621,.682,0],[.392,.678,0],.361,.146,0x1a232b,18,GLASS)
    for(const sx of [-1.225,1.205])for(const s of [-1,1]){
      m.tube([sx,.117,.626*s],[sx,.117,.754*s],.294,.291,ink,10)
      m.tube([sx,.117,.758*s],[sx,.117,.769*s],.189,.188,silver,9)
    }
  })
}
export function garage(r:Room){
  const {m}=r,main=r.level===1,y=floorY(r,1)
  const x=-23.608,z=56.812,w=35.278,d=14.443
  if(!main){
    m.horizontal(x,y+.006,z,w,d,0x888686,35)
    m.box(-6.19,y+2.106,z,.187,4.377,d,0xc6beba,PLASTER)
    m.box(-41.29,y+2.106,52.97,.146,4.377,6.809,0x7d8987,GLASS)
  }else{
    r.zone('Sedra Student Design Centre',x,z,w,d)
    m.horizontal(x,.007,z,w,d,0x888686,35)
    m.box(x,6.671,49.518,w,4.412,.109,0x75858e,GLASS)
    m.box(-6.128,6.671,z,.104,4.412,d,0x70838a,GLASS)
    m.box(-41.315,6.671,z,.113,4.412,d,0x738892,GLASS)
    m.box(-12.692,6.583,47.128,7.875,3.661,.216,0xbc3130,PAINT)
    m.box(-26.595,6.583,47.128,20.417,3.661,.218,0x687676,GLASS)
    m.box(x,4.353,48.431,w,.247,2.429,0xa6a29e,TILE)
    m.box(-5.021,4.353,z,2.388,.247,d,0xaaa9a6,TILE)
    // Adjoining machine and prototyping spaces have continuous glass
    // fronts. They are separate from the two circulation galleries.
    screen(r,14.913,58.404,4.358)
    screen(r,12.149,39.979,9.09,half)
    screen(r,11.013,42.211,2.315)
    screen(r,23.563,42.581,1.95)
    screen(r,27.402,55.629,8.865,half)
    screen(r,27.391,46.056,6.029,half)
    screen(r,14.411,42.407,4.951)
    r.label('Sedra Student Design Centre',-6.634,2.906,51.762,3.042,.317,-half,iron,paper)
  }
  // The floor stripes are aligned to the column grid, with finer wheel
  // tracks down each of the six bays.
  for(let j=0;j<6;j++){
    const X=-41.29+(j+.5)*5.866
    m.horizontal(X,y+.012,52.998,5.327,6.262,0xc1bdb8,35)
    if(j>2)m.horizontal(X,y+.012,60.18,5.327,7.302,0xc8c2bc,35)
    for(const s of [-1,1])m.horizontal(X+s*.946,y+.017,53.109,.159,6.379,0x4a4947,35)
    if(j)workBay(r,X,49.624,1,y,j)
    if(j<=2)workBay(r,X,56.421,-1,y,7+j)
  }
  if(main)workBay(r,-44.225,56.421,-1,0,6)
  m.box(x,y+8.539,z,w,.178,d,0xcfcdca,PANEL)
  m.box(-14.868,y+4.293,64.137,17.676,8.618,.168,0x79919b,GLASS)
  for(const Z of [49.448,56.619,63.454])for(let j=0;j<=6;j++){
    if(j===5&&Z===56.619)continue
    const X=-41.29+5.866*j
    m.box(X,y+4.244,Z,.602,8.51,.605,raw,STONE)
    if(j<6&&Z===49.448)m.box(X+2.933,y+4.226,Z,5.866,.441,.498,raw,STONE)
    if(main)r.block(X,Z,.605,.607,0,5)
  }
  for(let j=0;j<5;j++){
    const Z=50.904+j*2.959,dia=j===2?.179:.082
    m.tube([-41.366,y+7.527,Z],[-6.253,y+7.527,Z],dia,dia,metal,10,STEEL)
    for(let k=0;k<4;k++)longLight(r,-36.743+k*8.707,Z,8.58,y+6.972)
  }
  for(const [X,Z,a,c] of [[-9.537,59.461,1.447,0xedeada],[-15.713,60.925,1.731,0x152330]]){
    prototypeCar(m,X,y,Z,a,c)
    if(main)r.block(X,Z,4.009,1.714,a,1.51)
  }
  for(const X of [-16.975,-14.451]){
    m.box(X,y+1.762,60.674,.215,3.508,.246,0x13356a,STEEL)
    m.box(X,y+.097,60.674,.416,.178,.511,iron)
    if(main)r.block(X,60.674,.312,.341,0,3.512)
  }
  if(!main){
    screen(r,-41.467,58.047,11.776,half)
    screen(r,-23.608,49.603,w)
    screen(r,-6.124,53.462,6.878,half)
    // Directory kiosk on the west side of the gallery.
    m.box(-5.179,.054,51.637,.686,.077,1.103,smoke,STEEL)
    m.box(-5.179,.536,51.637,.431,.987,.808,ivory)
    m.box(-5.179,1.134,51.637,.328,.337,1.333,ink)
    r.label('Sedra Student Design Centre',-5.006,1.147,51.637,1.213,.282,half,ivory,iron)
    r.block(-5.142,51.637,.665,1.283,0,1.327)
    r.prop('bin',-5.145,56.729)
  }
}
