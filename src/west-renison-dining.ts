import {tableGroup} from './things/restaurant-seating/groups.ts'
import {BRICK,LIGHT,STEEL,WOOD,type Batch,type V} from './mesh.ts'
import {cream,half,iron,pi} from './west-shell.ts'
import {cup} from './furniture.ts'
import {partition} from './west-college.ts'
import {panelLights,notice} from './west-furnish.ts'
import type {Room} from './room.ts'

const walnut=0x744628,brass=0xc3a464,maple=0xd69c57,lime=0xb1bd63,beige=0xd7ccba
const floor=0xb27246
function refectory(r:Room,x:number,z:number,n:number,pitch=.644){
  const finishGroup=tableGroup(r,'refectory',x,z,0,.851,n*pitch+.105,.777)
  const m=r.m,d=n*pitch+.105
  m.box(x,.742,z,.851,.07,d,maple,WOOD)
  m.box(x,.661,z,.802,.127,d-.093,0xb37940,WOOD)
  r.block(x,z,.852,d,0,.772,false)
  for(const side of [-1,1]){
    for(const k of [-1,1])m.box(x+.362*side,.341,z+k*(d*.5-.1),.079,.684,.073,0xc99154,WOOD)
    for(let j=0;j<n;j++){
      const v=z+(j-(n-1)/2)*pitch,u=x+.683*side,yaw=-half*side
      r.prop('chair-renison',u,v,yaw,.011)
      r.block(u,v,.457,.431,yaw,.922,false)
      if(r.rnd()<.156){
        r.patron('dining',u,v,yaw)
        m.post(x+.302*side,.777,v,.016,.134,cream,10,.147)
        m.post(x+.302*side,.793,v,.037,.113,j%2===0?0x749348:0xb87239,8,.084)
        cup(m,x+.197*side,.778,v+.186*side)
      }else r.seat(u,v,yaw)
    }
  }
  m.box(x,.867,z,.155,.176,.097,0xc9c6b6,STEEL)
  m.box(x,.961,z,.116,.031,.014,cream)
  finishGroup()
}

function pendant(m:Batch,x:number,z:number){
  m.post(x,3.839,z,2.31,.009,iron,6)
  m.post(x,2.624,z,1.267,.157,0xfff0d8,8,.157,LIGHT)
  for(const y of [2.668,3.279,3.843])m.post(x,y,z,.039,.201,0x634c3a,8,.201,STEEL)
  for(const j of [-1,1])for(const k of [-1,1])
    m.box(x+j*.126,3.238,z+k*.126,.019,1.427,.021,iron)
}

function shield(m:Batch,u:number,y:number,j:number){
  const colour=[0x444b60,0x7a3930,0xd7b971,0x3e655a,0x8e7644,0x555e68,0x305255][j%7]
  for(const k of [0,1]){
    const s=k?.102:.124,v=.138+.004*k,c=k?colour:brass
    m.face(u,y,v,s*2,s*1.336,c)
    m.tri([u-s,y-s*.65,v],[u,y-s*1.47,v],[u+s,y-s*.65,v],c)
  }
  m.face(u,y-.027,.148,.136,.023,cream)
  m.face(u,y-.041,.149,.019,.144,cream)
}

// Vertical flags draped on angled brass poles, set above the shields
// and the two separate openings to the servery.
function banner(m:Batch,x:number,i:number){
  const red=0xbd2336,blue=0x33436c,green=0x396043,white=0xf4eadc,yellow=0xe5bb51
  const palette=[[red,white,red],[blue,white,red],[red,yellow,red],[green,white,green],[white,red,blue],[red,white,blue],[blue,yellow,green]][i]
  m.tube([x,4.421,.113],[x,5.952,1.735],.019,.023,brass,7,STEEL)
  m.post(x,5.924,1.734,.076,.045,brass,7)
  const p=(u:number,v:number):V=>[x+.163*Math.sin(u*9+v*.75+i),4.989+u*.876-v*1.384,.747+u*.881-.163*v]
  for(let j=0;j<9;j++)for(let k=0;k<4;k++){
    const a=p(j/9,k/4),b=p((j+1)/9,k/4),c=p((j+1)/9,(k+1)/4),d=p(j/9,(k+1)/4)
    const col=palette[Math.floor(j/3)]
    m.quad(a,b,c,d,col)
    m.quad(a,d,c,b,col)
  }
}
function gallery(r:Room){
  const {m}=r
  const length=17.886,z=17.196
  for(const [a,b] of [[8.253,10.143],[12.247,14.628],[16.687,26.139]])
    partition(r,[-16.132,a],[-16.132,b],walnut,WOOD)
  m.frame(-16.132,0,z,half,()=>{
    m.box(0,4.322,0,length,3.814,.161,walnut,WOOD)
    for(let i=0;i<19;i++){
      const u=(i-9)*length/19
      const gaps=[.509,2.568,4.949,7.053]
      const open=u>gaps[0]&&u<gaps[1]||u>gaps[2]&&u<gaps[3]
      for(const h of [3.331,4.243])shield(m,u,h,i+Math.floor(h))
      if(!open){
        m.box(u,.166,.102,length/19,.202,.052,0x583723,WOOD)
        m.box(u,.848,.105,.032,1.568,.037,0x9d714e,WOOD)
      }
      m.box(u+.463,3.928,.097,.028,3.321,.061,0xa07150,WOOD)
    }
    for(let j=0;j<4;j++)m.box(0,2.431+j*.823,.101,length,.042,.054,0xa4724c,WOOD)
    for(let j=0;j<7;j++)banner(m,-5.876+j*1.854,j)
    for(const [u,v,label] of [[.509,2.568,'CAFETERIA'],[4.949,7.053,'EXIT']] as const){
      const c=(u+v)/2
      m.box(c,2.401,.029,v-u+.054,.133,.278,lime)
      for(const x of [u,v])m.box(x,1.173,.031,.116,2.351,.274,lime)
      r.label(label,c,2.677,.141,1.148,.213,0,0xcab99b,iron)
    }
  })
  // Close the upper section on the west side above the kitchen service door.
  partition(r,[-16.132,2.879],[-16.132,8.253],beige)
  m.box(-16.128,4.47,5.564,.181,3.459,5.374,beige)
  notice(r,-16.009,5.981,2.449,half,'Renison Food Services')
}

function entrance(r:Room,z:number,title:string,north=false){
  const m=r.m
  const x=-7.254,w=2.493
  const left=x-w/2,right=x+w/2
  partition(r,[-16.132,z],[left,z],beige)
  partition(r,[right,z],[-3.108,z],beige)
  m.box(x,2.59,z,w,.537,.176,beige)
  m.box(x,2.317,z,w+.117,.177,.208,lime)
  for(const u of [left,right])m.box(u,1.12,z,.122,2.246,.231,lime)
  for(const k of [-1,1])r.label(north||k>0?title:'THE LINK',x,2.633,z+k*.103,1.869,.246,k<0?pi:0,0x415a44)
}

export function renDining(r:Room){
  const {m}=r
  r.zone('Great Hall extension',.614,12.051,7.129,13.644)
  r.zone('Great Hall',-9.601,12.581,13.028,19.608)
  m.horizontal(-9.632,.009,12.631,13.05,19.486,floor,WOOD)
  m.horizontal(.464,.009,12.036,7.354,13.791,floor,WOOD)
  entrance(r,2.867,'GREAT HALL',true)
  entrance(r,22.512,'GREAT HALL')
  gallery(r)
  // The original hall seats 200 at full occupancy. Shorter sections
  // against the west wall leave both servery doors and cross aisles clear.
  for(const x of [-14.102,-11.084,-8.066,-5.048]){
    refectory(r,x,6.797,10,.615)
    if(x===-14.102){
      refectory(r,x,13.415,3,.568)
      refectory(r,x,19.339,8,.581)
    }else{
      refectory(r,x,13.137,7,.576)
      const ten=x===-11.084
      refectory(r,x,19.033,ten?10:9,ten?.555:.616)
    }
  }
  for(const x of [-1.154,2.026])for(const z of [7.611,11.956,16.362])refectory(r,x,z,3)
  for(const z of [5.904,10.733,15.331,19.756]){
    m.box(-10.796,6.064,z,9.583,.214,.141,walnut,WOOD)
    for(const x of [-13.999,-10.896,-7.803])pendant(m,x,z)
  }
  for(const z of [5.165,9.836,14.478,18.974])r.column(-3.043,z,beige,.352)
  panelLights(r,-4.681,12.584,1,6,0,3.213)
  panelLights(r,.531,12.051,2,4,3.24,3.271)
}

export function galleryRail(r:Room){
  const {m}=r,x=-6.087,a=3.143,b=22.331
  r.wall([x,a],[x,b],.058,1.168)
  for(const y of [.093,1.062,1.148])m.box(x,y,(a+b)/2,.067,.059,b-a,lime,STEEL)
  for(let i=0;i<=128;i++)m.box(x,.571,a+i*(b-a)/128,i%8===0?.061:.029,1.142,.031,lime,STEEL)
  m.box(x,-.087,(a+b)/2,.158,.191,b-a,beige,BRICK)
}
