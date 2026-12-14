import type {Room} from './room.ts'
import {local,random,type Pt} from './geo.ts'
import {Batch,CARPET,STEEL,PLASTER,BRICK,TILE,WOOD,STONE,SLATS,LIGHT,UPHOLSTERY,tint,type V} from './mesh.ts'
import {cup,half,pi,ivory,amber,silver,ink} from './furniture.ts'
import {hanging,desk} from './library.ts'
import {gymEquipment} from './fitness.ts'
import {athleticDesk} from './life-desk.ts'
import {onLanding} from './life-plates.ts'
import {lifeRise,pacLanding} from './life-rises.ts'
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
  m.frame(u,0,v,ea+half,()=>crag(m,6,11.728,[0,2.877,6.048,9.557,12.518],[.222,.133,.034,.766,.711],false))
  r.block(...east(-14.972,-44.779),11.689,1.544,ea+half,13.621)
  const [x2,z2]=east(-6.344,-45.277)
  m.frame(x2,0,z2,ea-half,()=>crag(m,4,8.069,[0,1.427,2.882,4.729],[.051,.175,1.126,1.267],true))
  r.block(...east(-7.132,-45.294),8.146,2.587,ea+half,4.706)
  for(const k of [-1,1]){
    for(const j of [-1,0,1]){
      const [x,z]=east(-10.147+2.095*k,-46.954+4.454*j)
      m.post(x,9.217,z,3.564,.021,metal,6)
      m.post(x,9.047,z,.192,.497,0xfff9dd,18,.497,LIGHT)
    }
  }
  r.divider(...east(-16.685,-44.266),11.821,ea+half,0xd7d7d5,NaN,false,4.958)
  r.divider(...east(-9.864,-38.469),12.764,ea+pi,wall,.739,true,4.966,'CLIMBING WALL')
  r.patron('browse',...east(-9.893,-49.693),ea-half+.097)
  r.patron('talk',...east(-11.043,-42.731),ea-.199)
}
const wall=0xdfded7
function entrance(r:Room){
  const {m}=r
  r.zone('PAC East entrance',...east(-15.042,-15.191),18.721,15.562,ea)
  onLanding(r,pacLanding,()=>{
    const a=ea+.807
    const point=east(-15.258,-20.381)
    kiosk(r,'Jugo Juice',...point,a,5.359,3.33,0x33383d,false,true)
    r.zone('Jugo Juice',...point,5.359,4.328,a)
    m.frame(point[0],0,point[1],a,()=>{
      for(const s of [-1,1]){
        const x=s*2.462
        m.box(x,1.539,1.528,.651,3.092,.784,0x242525,STEEL)
        for(let j=0;j<23;j++)m.box(x,.07+.139*j,1.529,.661,.008,.792,0x7e7973)
      }
      m.box(0,3.51,0,5.573,.932,3.862,0x242728,STEEL)
    })
    for(const s of [-1,1])r.block(...local(...point,a,s*2.462,1.532),.661,.791,a,3.111)
    r.patron('browse',...local(...point,a,.277,2.556),a+pi)
    // The gym is behind the full-height screen. The first foyer bay
    // continues right up to the wood end panel, clear of exercise equipment.
    const [x,z]=east(-2.749,-25.083)
    m.frame(x,0,z,ea,()=>{
      m.box(-.11,1.944,-.409,.22,3.888,.818,0xc69c69,WOOD)
      for(let j=0;j<5;j++)m.box(-.076,1.832,-.826-1.462*j,.169,3.664,.044,0xb6bbb8,STEEL)
      m.box(-.052,3.564,-3.798,.15,.661,5.979,0xc5a780,WOOD)
      m.box(-.074,.09,-3.607,.179,.192,7.214,metal,STEEL)
      m.box(-4.907,3.519,-.105,9.811,.716,.199,0xca9b68,WOOD)
      m.box(-4.907,.3,-.075,9.811,.588,.171,0xbc8a5c,WOOD)
      for(let j=0;j<9;j++){
        m.box(-.058-1.207*j,1.897,-.03,.088,2.815,.148,0x404248,STEEL)
      }
    })
    r.glass.face(...eastFace(-2.825,1.719,-28.811),5.971,3.32,0xc4c8be,0,ea+half)
    r.glass.face(...eastFace(-7.734,1.868,-25.133),9.544,2.606,0x879eab,0,ea)
    r.wall(east(-2.829,-32.042),east(-2.829,-25.13),.107,3.952)
    r.wall(east(-12.58,-25.114),east(-2.749,-25.114),.089,3.652)
    for(let k=0;k<3;k++){
      const z=-26.017-2.255*k
      m.box(...eastFace(-1.624,3.728,z),1.806,.038,.092,0xfff8ea,LIGHT,ea)
    }
  })
}
function eastFace(u:number,y:number,v:number):V{
  const [x,z]=east(u,v)
  return [x,y,z]
}
function fitness(r:Room){
  const {m,level,h}=r,ground=level===1
  r.zone('PAC Fitness Centre',...east(-15.533,-31.289),23.82,12.166,ea)
  const rows:[number,number,Parameters<typeof gymEquipment>[1],number][]=[]
  for(let j=0;j<4;j++){
    const z=-26.876-j*3.117
    rows.push([-5.319,z,ground?'weightRack':'treadmill',-half])
    if(!ground)rows.push([-7.184,z,'cycle',-half])
    else if(j!==1)rows.push([-8.061,z,'flatBench',half])
    rows.push([-12.897,z,ground?'cable':'treadmill',half])
    rows.push([-20.716,z,ground?'weightRack':'cycle',half])
    rows.push([-24.77,z-.411,ground?'handWeights':'cable',half])
  }
  for(const [u,v,name,a] of rows){
    const p=east(u,v),y=lifeRise(u,v,level)
    if(!r.fits(...p,2.701,2.112,ea,.161,false))continue
    if(ground&&Math.abs(y-pacLanding)>.069)continue
    onLanding(r,y,()=>{
      r.carpet(...p,2.708,2.265,0x515359,ea,UPHOLSTERY)
      gymEquipment(r,name,...p,ea+a)
    })
  }
  onLanding(r,pacLanding,()=>{
    for(const side of [-1,1])for(const j of [0,1]){
      const [x,z]=east(-17.396+side*3.553,-25.308-j*6.905)
      if(!r.fits(x,z,.771,.781,ea,.17,false))continue
      m.box(x,h*.5,z,.646,h,.646,0xe9e9e4,PLASTER,ea)
      m.box(x,.221,z,.697,.443,.698,0x454549,UPHOLSTERY,ea)
      r.block(x,z,.705,.705,ea,h)
    }
    for(let j=0;j<4;j++){
      const v=-25.591-j*3.418
      const p=east(-15.945,v)
      m.frame(p[0],0,p[1],ea,()=>{
        for(const s of [-1,1]){
          m.box(7.175*s,h-.272,0,8.524,.44,.286,0xd3d3ce,STEEL)
          m.box(7.174*s,h-.496,0,7.775,.061,.083,0xfff8e1,LIGHT)
        }
      })
    }
    if(ground){
      r.patron('browse',...east(-10.933,-27.187),ea+half)
    }else{
      const a=ea+half
      for(let j=0;j<4;j++)r.bench('seat-black',...east(-11.723,-4.32+j*1.027),ea)
      for(let j=0;j<6;j++)r.bench('seat-black',...east(-10.704+j*1.089,-26.137),ea)
      r.divider(...east(-10.123,-28.1),12.277,ea,0xd6d3c9,-3.241,true,h,'FITNESS CENTRE')
      hanging(r,'PAC   ↑',...east(-24.176,-13.951),a,3.229,3.182)
    }
  })
}
export function recreation(r:Room){
  if(r.ground){
    athleticDesk(r)
    entrance(r)
    onLanding(r,pacLanding,()=>climb(r))
  }
  fitness(r)
}
