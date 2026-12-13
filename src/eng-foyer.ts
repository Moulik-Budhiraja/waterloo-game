import type {Room} from './room.ts'
import {local} from './geo.ts'
import {Batch,GLASS,LIGHT,PANEL,PAINT,PLASTER,STONE,STEEL,WOOD,TERMINAL,tint,type V} from './mesh.ts'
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

  cabinet(r,9.416,26.345,2.164)
  cabinet(r,10.077,27.887,2.216,half)
  cabinet(r,18.413,25.901,8.287)
  for(let j=0;j<8;j++){
    const x=14.957+j*.549
    m.post(x,.922,25.996,.466,.158,0x282729,10,.149,STEEL)
    m.post(x,1.021,25.996,.246,.161,j%3===0?0x7b4b32:0x383030,10,.168)
    m.post(x,1.368,25.996,.028,.169,silver,10,.157,STEEL)
    m.box(x,.943,26.228,.214,.061,.203,smoke)
    m.box(x,1.228,26.153,.052,.141,.091,silver,STEEL)
    m.box(x,1.267,26.159,.056,.069,.117,j===3?scarlet:iron)
  }
  r.counter('Pour an Engineering C&D coffee',16.12,26.439,'coffee')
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
  r.counter('Order a snack',20.893,29.193,'snack')
  r.patron('talk',22.224,29.849,-half)
  r.label('Engineering C&D',21.302,2.663,29.583,2.067,.328,-half,iron,paper)

  // Dark coffered ceiling over the red chairs outside the store.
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
    for(const side of [-1,1])for(const u of [-.381,.381]){
      if(accessible&&i===0&&side===1&&u<0)continue
      const p=X+u,q=z+side*.609,a=side===1?pi:0
      r.prop('chair-grey',p,q,a,0,1,name)
      const use=r.rnd()
      if(use<.086)r.patron('study',p,q,a)
      else r.seat(p,q,a)
      if(use<.076)r.prop('laptop',p,z+side*.155,a,.764,.774)
    }
  }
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
