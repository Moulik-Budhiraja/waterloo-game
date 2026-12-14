import type {Room} from './room.ts'
import {local,random,type Pt} from './geo.ts'
import {Batch,CARPET,STEEL,PLASTER,BRICK,TILE,WOOD,STONE,SLATS,LIGHT,UPHOLSTERY,tint,type V} from './mesh.ts'
import {cup,half,pi,ivory,amber,silver,ink} from './furniture.ts'
import {hanging,desk} from './library.ts'
import {gymEquipment} from './fitness.ts'
import {kiosk} from './venues.ts'
import {east,inEast,expansionAngle as ea,upper,third} from './union-plan.ts'

const cream=0xe0e1db,metal=0x4b5154,yellow=0xf0b624,grey=0x838586,dark=0x252728
const sand=0xcea064
const grips=[0x414349,0xdf6631,0x478244,0x176aaa,0x9f4153,0xf2bf26,0xd0252a,0x665e79,0xaaa99f]
const triColours=[0xedc531,0x9fa8b2,0x5b799c,0xc3c6cb,0xcaced4,0xeff0eb,0xe1b72a,0x898680]
function crag(m:Batch,bays:number,w:number,levels:number[],depths:number[],boulder:boolean){
  const rng=random(boulder?3314:921)
  const points:V[][]=[]
  for(let j=0;j<levels.length;j++) {
    const row:V[]=[]
    points.push(row)
    for(let k=0;k<=bays;k++){
      const edge=!k||k===bays
      const x=w*(k/bays-.5)+(edge?0:1.131*(rng()-.5))
      const y=levels[j]+(j===0||j===levels.length-1?0:(rng()-.5)*.661)
      const z=depths[j]+(edge?.433:.882)*rng()
      row.push([x,y,z])
    }
  }
  function panel(P:V,Q:V,R:V,c:number){
    m.tri(P,Q,R,c,PLASTER)
    m.tri(Q,P,R,dark)
    const area=Math.abs((Q[0]-P[0])*(R[1]-P[1])-(Q[1]-P[1])*(R[0]-P[0]))/2
    const n=Math.round(area*(boulder?4.41:2.526))
    for(let i=0;i<n;i++){
      const f=rng(),t=rng(),u=f+t>1?1-f:f,v=f+t>1?1-t:t
      const [x,y,z]=[0,1,2].map(j=>P[j]*(1-u-v)+Q[j]*u+R[j]*v)
      const radius=rng()<.097?.143:.041+rng()*.046
      const color=grips[Math.floor(rng()*grips.length)]
      const dx=(rng()-.5)*radius,dy=(rng()-.5)*radius
      m.tube([x,y,z-.024],[x+dx,y+dy,z+radius*.782],radius,radius*.714,color,5,0)
      if(radius>.103)m.tube([x+dx,y+dy,z+.077],[x+dx,y+dy,z+.109],.019,.016,dark,5)
    }
  }
  for(let j=0;j<levels.length-1;j++){
    for(let i=0;i<bays;i++){
      const a=points[j][i],b=points[j][i+1],c=points[j+1][i+1],d=points[j+1][i]
      const color=triColours[(i+j*2)%8]
      const even=i%2===0
      panel(a,b,even?c:d,color)
      panel(even?a:b,c,d,(j+i)%3?tintNum(color):triColours[(i*2+j*3+1)%8])
      m.tube(a,c,.004,.004,grey,3,0,false)
      m.tube(a,b,.007,.006,grey,4,0,false)
      m.tube(a,d,.007,.006,grey,4,0,false)
      if(!j&&i%3===0&&!boulder)m.tri(a,[a[0]+.855,1.235,a[2]+.731],[b[0],b[1],b[2]+.086],0xdd6648)
    }
    for(const i of [0,bays]){
      const a=points[j][i],b=points[j+1][i]
      const f:V=[a[0],a[1],-.594],g:V=[b[0],b[1],-.594]
      m.quad(a,b,g,f,dark);m.quad(b,a,f,g,dark)
    }
  }
  if(!boulder)for(let i=0;i<5;i++){
    const x=(i-2)*w/5.42,h=levels[levels.length-1]-.384
    m.tube([x,h+.274,.445],[x,h+.168,1.727],.044,.044,metal,7)
    for(const s of [-1,1]){
      m.tube([x+s*.011,h+.17,1.732],[x+s*.19,1.825,1.693],.007,.007,i%2?0xdf8347:0x485d78,5)
      m.tube([x+s*.19,1.825,1.693],[x+s*.328,.741,1.58],.009,.009,metal,5)
    }
  }
}
function tintNum(v:number){
  const f=(i:number)=>Math.floor((v>>i&255)*.934)
  return f(0)+f(8)*256+f(16)*65536
}
function climb(r:Room){
  const {m}=r
  const [x,z]=east(-9.771,-46.426)
  r.zone('PAC climbing wall',x,z,13.778,19.034,ea)
  for(let i=0;i<5;i++)for(let k=0;k<6;k++){
    const [u,v]=east(-14.897+i*2.417,-52.388+k*2.461)
    if(!r.fits(u,v,2.399,2.447,ea,.02,false))continue
    m.box(u,.033,v,2.399,.066,2.447,(i+2*k)%3?0x45474c:0x505057,UPHOLSTERY,ea)
  }
  const [u,v]=east(-15.723,-44.779)
  m.frame(u,0,v,ea+half,()=>crag(m,6,11.728,[0,2.877,6.048,9.557,13.666],[.222,.133,.034,.766,.711],false))
  r.block(...east(-14.972,-44.779),11.689,1.544,ea+half,13.621)
  const [x2,z2]=east(-6.344,-45.277)
  m.frame(x2,0,z2,ea-half,()=>crag(m,4,8.069,[0,1.427,2.882,4.729],[.051,.175,1.126,1.267],true))
  r.block(...east(-7.132,-45.294),8.146,2.587,ea+half,4.706)
  for(const k of [-1,1]){
    for(const j of [-1,0,1]){
      const [x,z]=east(-10.147+2.095*k,-46.954+4.454*j)
      m.post(x,10.217,z,3.564,.021,metal,6)
      m.post(x,10.047,z,.192,.497,0xfff9dd,18,.497,LIGHT)
    }
  }
  r.divider(...east(-16.685,-44.266),11.821,ea+half,0xd7d7d5,NaN,false,4.958)
  r.divider(...east(-9.864,-38.469),12.764,ea+pi,wall,.739,true,4.966,'CLIMBING WALL')
  r.patron('browse',...east(-9.893,-49.693),ea-half+.097)
  r.patron('talk',...east(-11.043,-42.731),ea-.199)
}
const wall=0xdfded7
function entrance(r:Room) {
  const {m}=r
  r.zone('PAC East entrance',...east(-18.322,-10.964),21.426,10.882,ea)
  const p=east(-16.419,-10.239)
  m.frame(p[0],0,p[1],ea,()=>{
    m.box(0,3.513,0,12.565,.232,7.554,0x50402d)
    for(let j=-35;j<=35;j++)m.box(.173*j,3.293,0,.073,.314,7.514,0xd6a363,WOOD)
    for(const v of [-3.051,.217,3.458])m.box(0,3.117,v,11.992,.046,.077,0xfff8df,LIGHT)
  })
  r.carpet(...p,13.241,7.98,0xdeddd5,ea,TILE)
  const [x,z]=east(-21.682,-9.152)
  desk(r,x,z,6.872,ea+half,'Warrior Recreation',0xe3e4e0,2)
  for(let j=0;j<4;j++){
    const x=-19.692+j*1.537
    const p=east(x,-13.181)
    r.prop('gate',...p,ea,0,1.12)
    r.block(...p,.221,.688,ea,1.216,false)
    if(j===3)continue
    m.frame(p[0],0,p[1],ea,()=>{
      m.box(.779,.121,.026,1.386,.034,.151,0x525453,STEEL)
      m.box(.77,1.199,0,1.414,.05,.062,silver,STEEL)
    })
  }
  for(const v of [-13.652,-8.007]){
    const [x,z]=east(-14.041,v)
    m.post(x,0,z,r.h,.344,0xd9d8d0,19,.344,STONE)
    r.block(x,z,.751,.75,ea,4.697)
  }
  for(const v of [-8.91,-12.764])r.bench('drinks',...east(-22.951,v),ea-half)
  const p2=east(-7.62,-11.992)
  kiosk(r,'Jugo Juice',...p2,ea-half,5.563,3.028,0x7a356e,false,true)
  for(const j of [0,1])r.bench('seat-black',...east(-5.624,-6.271+1.412*j),ea-half)
  r.zone('Jugo Juice',...p2,5.777,6.993,ea)
  hanging(r,'PAC   /   Main Gym',...east(-26.982,-14.687),ea+half,3.874,3.336)
  r.patron('browse',...east(-18.642,-9.45),ea-half)
}
function fitness(r:Room){
  const {m,level,h}=r,ground=level===1
  const p=east(-17.366,-25.63)
  r.zone('PAC Fitness Centre',...p,26.481,20.304,ea)
  for(const side of [-1,1])for(const j of [0,1]){
    const [x,z]=east(-17.396+side*3.553,-25.177+(j-.5)*8.932)
    m.box(x,h*.5,z,.646,h,.646,0xe9e9e4,BRICK,ea)
    m.box(x,.221,z,.697,.443,.698,0x454549,UPHOLSTERY,ea)
    r.block(x,z,.705,.705,ea,h)
  }
  const rubber=0x57595b
  for(const [u,v,w,d] of [[-24.557,-24.844,8.177,18.263],[-9.358,-26.461,10.136,21.656],[-17.441,-35.557,7.072,3.825]]){
    if(r.fits(...east(u,v),w,d,ea,.027,false))r.carpet(...east(u,v),w,d,rubber,ea,UPHOLSTERY)
  }
  if(ground)r.carpet(...east(-17.301,-22.989),5.911,16.249,0x77787a,ea,UPHOLSTERY)
  const a=ea+half
  for(let i=0;i<6;i++){
    const v=-17.13-i*3.462
    gymEquipment(r,ground?'weightRack':'treadmill',...east(-5.46,v),ground?ea-half:a)
    if(!ground)gymEquipment(r,'treadmill',...east(-5.544,v-1.47),a)
    if(ground&&i%2===0)gymEquipment(r,'flatBench',...east(-8.639,v+.081),ea-half+.08)
    if(!ground)gymEquipment(r,'cycle',...east(-9.737,v),a)
    if(i%2===0)gymEquipment(r,ground?'handWeights':'cable',...east(-12.155,v-.286),ea-half)
    const pos=east(-26.825,v)
    if(r.fits(...pos,3.36,3.21,ea,.114,false))gymEquipment(r,ground?'weightRack':'cable',...pos,a)
    const back=east(-22.244,v-1.313)
    if(r.fits(...back,1.758,1.765,ea,.54,false)&&i!==5)gymEquipment(r,ground?'cable':'cycle',...back,ea)
  }
  for(let j=0;j<6;j++){
    const v=-15.822-j*4.112
    const p=east(-15.945,v)
    m.frame(p[0],0,p[1],ea,()=>{
      const gap=ground&&j!==5
      for(const s of [-1,1]){
        m.box(7.175*s,h-.392,0,8.524,.44,.286,0xd3d3ce,STEEL)
        m.box(7.174*s,h-.676,0,7.775,.062,.086,0xfff8e1,LIGHT)
      }
      if(!gap)m.box(0,h-.391,0,5.916,.439,.282,cream,STEEL)
    })
  }
  for(const u of [-18.767,-15.647]){
    const [x,z]=east(u,-25.316)
    if(!ground)m.frame(x,0,z,ea,()=>{
      m.box(0,3.331,0,.108,.144,18.819,0xfff9ed,LIGHT)
      m.box(.222,3.782,0,.164,.675,18.815,0xd9d8d0,STEEL)
    })
  }
  const pos=east(-22.894,-37.762)
  m.frame(pos[0],0,pos[1],ea,()=>{
    m.box(0,h/2,0,10.214,h,.212,yellow,BRICK)
    r.label('WARRIOR RECREATION',0,2.147,.124,6.985,.915,0,yellow,ink)
  })
  r.block(...pos,10.211,.219,ea,h)
  for(let j=0;j<3;j++){
    const [x,z]=east(-29.713,-20.131-j*2.226)
    if(r.fits(x,z,1.471,1.584,ea,.113,false))r.bench('seat-grey',x,z,a)
  }
  if(ground){
    r.patron('browse',...east(-11.029,-24.893),ea+half)
    r.patron('talk',...east(-18.203,-17.782),ea+.395)
  }else{
    r.divider(...east(-16.732,-12.983),13.669,ea,0xe8e9e6,-3.241,true,h,'FITNESS CENTRE')
    for(let j=0;j<3;j++)r.pod(...east(-8.046,-1.961-j*4.972),ea)
    r.bench('drinks',...east(-25.974,-11.145),ea+half)
    hanging(r,'PAC   ↑',...east(-26.761,-15.078),ea+half,3.314,3.174)
  }
}
export function recreation(r:Room){
  if(r.ground){entrance(r);climb(r)}
  fitness(r)
}
