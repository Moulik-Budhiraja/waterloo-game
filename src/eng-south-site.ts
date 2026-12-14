import {dcYaw} from './davis-plan.ts'
import {earthOrigin,earthWorld,eastSection} from './eng-east-plan.ts'
import {apron,plazaFlight,courtFlight,loungeFlights,terrace,pergola,lowTerrace,pollock,driveGrade,roundLanding} from './eng-south-plan.ts'
import {portalPiers,pollockSculpture} from './eng-pollock-court.ts'
import {half,pi,ivory} from './furniture.ts'
import {local,random,type Pt} from './geo.ts'
import {BRICK,PAINT,SOIL,STEEL,STONE,WOOD,type Batch,type V} from './mesh.ts'
import type {CampusProps} from './site.ts'

const slab=0xd3cfc6,brick=0xb8a593,steel=0x3e3931,wood=0x836347
type Place=[number,number,number,number]
const benches:Place[]=[
  [119.771,terrace,275.084,-half],[117.024,terrace,277.545,pi],
  [113.034,pergola,270.73,half],[113.034,pergola,266.614,half],
  [119.864,terrace,264.352,0],[124.028,terrace,264.377,0]
]
const guards=[
  [112.327,263.984,116.041,263.984,pergola],
  [112.302,263.984,112.302,273.989,pergola],
  [112.302,273.989,115.828,273.989,terrace],
  [117.637,263.831,128.413,263.831,terrace]
]
const posts:Pt[]=[[112.626,264.416],[115.681,264.416],[112.626,273.258],[115.681,273.258]]
function bench(m:Batch){
  const color=0xb47a4f
  for(const s of [-1,1]){
    m.box(s*.723,.246,-.174,.052,.478,.071,steel,STEEL)
    m.box(s*.723,.196,.201,.052,.372,.049,steel,STEEL)
    m.box(s*.721,.357,0,.079,.073,.518,steel,STEEL)
    const a=.234
    let from:V=[s*.841,.42,-.174]
    for(let i=1;i<=8;i++){
      const v=i*pi/8,to:V=[s*.841,.42+.243*Math.sin(v),.059-a*Math.cos(v)]
      m.tube(from,to,.029,.029,0x735034,8,STEEL)
      from=to
    }
  }
  for(let j=0;j<7;j++){
    m.box(0,.43,-.197+j*.074,1.67,.056,.062,color,WOOD)
    m.box(0,.508+j*.072,-.236-j*.013,1.661,.053,.044,color,WOOD)
  }
  for(const s of [-1,1])m.tube([s*.723,.329,-.212],[s*.723,.966,-.311],.029,.026,steel,8,STEEL)
}

function stair(m:Batch,f:number[]){
  const [l,u,t,b,h,y,n]=f,w=u-l,d=(b-t)/n
  for(let j=0;j<n;j++){
    const top=h+(y-h)*(j+.5)/n,z=t+(j+.5)*d
    m.box((l+u)/2,(top+y)/2-.122,z,w,top-y+.257,d+.003,slab,STONE)
    m.box((l+u)/2,top+.005,z+.456*d,w,.017,.049,0x958f83,STONE)
  }
}
function patios(m:Batch){
  const tile=(l:number,t:number,u:number,v:number,y:number,h=.431)=>{
    m.box((l+u)*.5,y-h/2-.008,(t+v)*.5,u-l,h,v-t,slab,STONE)
  }
  tile(141.061,287.063,145.947,288.351,pollock.base)
  tile(141.061,289.53,145.947,290.279,driveGrade,.202)
  stair(m,plazaFlight)
  for(const x of [141.228,141.594]){
    m.tube([x,2.934,288.16],[x,2.436,289.684],.029,.029,0xb3b4ad,9,STEEL)
    for(const [z,y] of [[288.173,2.042],[289.691,1.519]])m.post(x,y,z,.917,.031,0xb3b4ad,8,.029,STEEL)
  }
  tile(112.314,264.023,116.032,273.916,pergola,.643)
  tile(117.57,263.816,120.991,275.345,terrace,.599)
  tile(120.979,263.816,129.46,268.97,terrace,.676)
  tile(129.46,266.121,131.05,268.705,terrace,.982)
  tile(132.565,266.121,135.336,268.705,pollock.base)
  m.frame(0,0,0,half,()=>stair(m,[-courtFlight[1],-courtFlight[0],...courtFlight.slice(2)]))
  tile(120.986,268.961,124.676,269.751,terrace,.667)
  tile(114.067,273.891,117.57,275.357,terrace)
  tile(114.067,275.174,130.229,278.325,terrace,.638)
  tile(124.264,274.011,128.873,275.189,terrace)
  for(let j=0;j<5;j++){
    const x=116.017+.3098*j,h=pergola+(j+.5)*(terrace-pergola)/5
    tile(x,264.021,x+.319,273.913,h)
  }
  stair(m,loungeFlights[0])
  tile(117.477,279.285,127.399,281.92,lowTerrace,.91)
  for(const [j,profile] of apron.entries()){
    const [left,t]=profile[0],y=lowTerrace-(j+.5)*(lowTerrace-driveGrade)/5
    const row:Pt[]=[[left,278.379],[left,t],[124.39,t],...profile.slice(1)]
    m.slab([...row,[127.371,280.048],[127.371,278.378]],y,slab,STONE)
    for(let i=1;i<row.length;i++){
      const [x,z]=row[i-1],[u,v]=row[i],w=Math.hypot(u-x,v-z),a=Math.atan2(z-v,u-x)
      m.box((x+u)/2,y-.139,(z+v)/2,w+.021,.271,.084,0xc6bfb1,STONE,a)
      m.box((x+u)/2,y-.019,(z+v)/2,w+.036,.042,.132,slab,STONE,a)
    }
  }
  const q=roundLanding
  m.post(q.x,1.406,q.z,q.y-1.408,q.r,0xc3beb4,36,q.r,STONE)
  m.post(q.x,q.y-.071,q.z,.071,q.r+.037,0xd7cdbd,36,q.r+.021,STONE)
  let point:V|undefined
  for(let j=0;j<=36;j++){
    const [x,z]=roundEdge(j)
    m.post(x,q.y,z,.974,.021,0xb8bab8,7,.021,STEEL)
    const p:V=[x,q.y+.958,z]
    if(point){
      m.tube(point,p,.033,.033,0xb8bab8,7,STEEL,false)
      m.tube([point[0],q.y+.122,point[2]],[x,q.y+.122,z],.026,.026,0xb8bab8,7,STEEL,false)
    }
    point=p
  }
  for(const [x,z,u,v,h] of guards){
    const a=Math.atan2(z-v,u-x),d=Math.hypot(u-x,v-z)
    m.box((x+u)/2,h-.213,(z+v)/2,d+.091,1.784,.257,brick,BRICK,a)
    m.box((x+u)/2,h+.664,(z+v)/2,d+.115,.079,.297,slab,STONE,a)
    for(let k=0;k<d;k+=.613)m.box(x+Math.cos(a)*k,h+.303,z-Math.sin(a)*k,.112,.036,.265,0x6a5746,PAINT,a)
  }
  // Timber pergola on the lower part of the terrace.
  for(const [x,z] of posts)m.box(x,pergola+1.429,z,.164,2.879,.183,wood,WOOD)
  for(const x of [112.612,115.677])m.box(x,pergola+2.761,268.821,.268,.242,9.656,wood,WOOD)
  for(let i=0;i<13;i++)m.box(114.124,pergola+2.921,264.072+i*.787,4.445,.184,.132,wood,WOOD)
  for(const [x,y,z,a] of benches)m.frame(x,y,z,a,()=>bench(m))
  // Masonry planter recessed in the corner of the upper patio.
  m.box(117.154,2.917,277.799,2.114,1.324,1.191,brick,BRICK)
  m.box(117.152,3.577,277.793,1.805,.128,.852,0x564638,SOIL)
  const seed=random(1337)
  for(let i=0;i<45;i++){
    const x=116.319+seed()*1.679,z=277.481+seed()*.669
    m.tube([x,3.608,z],[x+seed()*.24-.12,3.707+seed()*.267,z+seed()*.22-.11],.033,.059,i%4===0?0x9a6336:0x647844,6,SOIL)
  }
  for(const [x,z,d,a] of rail)m.frame(x,0,z,a,()=>{
    const count=Math.round(d/.204)
    m.box(0,2.29,0,d+.035,2.306,.263,brick,BRICK)
    m.box(0,3.474,0,d+.154,.108,.323,steel,STEEL)
    for(let i=0;i<=count;i++)m.box(d*(i/count-.5),3.893,0,.039,.749,.046,steel,STEEL)
    for(const y of [3.534,4.264])m.box(0,y,0,d+.047,.047,.056,steel,STEEL)
  })
  m.box(112.732,2.449,276.076,2.741,2.296,4.539,brick,BRICK)
  m.box(112.731,3.608,276.098,2.778,.094,4.644,slab,STONE)
  m.frame(112.859,1.514,278.391,0,()=>{
    m.box(0,1.01,0,1.904,2.032,.194,steel,STEEL)
    for(const k of [-1,1]){
      m.box(.452*k,.977,.104,.89,1.987,.047,0x534e47,STEEL)
      m.box(.083*k,.997,.147,.07,.154,.032,0xbeb8ad,STEEL)
      m.tube([.085*k,.94,.192],[.085*k,1.053,.192],.02,.02,0xbfbfb4,7,STEEL)
    }
  })
  pollockSculpture(m)
}

const rail=[[113.952,276.132,4.317,-half],[116.056,278.28,4.205,0]]
function roundEdge(j:number):Pt{
  const {x,z,r}=roundLanding,t=pi*(j/36-.5)*1.11
  return [x+(r-.071)*Math.sin(t),z+(r-.071)*Math.cos(t)]
}
export function pollockSite(site:CampusProps){
  const cp=site.plan.layouts.find(l=>l.b.ref==='CPH')
  if(!cp||!eastSection(cp.b))return
  site.add(...earthWorld(125,277),m=>m.frame(earthOrigin[0],0,earthOrigin[1],dcYaw,()=>{
    patios(m)
    site.gfx.poster.sign(m,'CARL A. POLLOCK HALL',120.788,6.437,272.204,2.086,.354,-half,0xf4efe0,0x393936)
    site.gfx.poster.sign(m,'CPH',145.034,3.747,287.204,.674,.284,0,steel,ivory)
  }))
  const box=(x:number,z:number,w:number,d:number,a:number,y:number,h:number)=>
    site.physics.outdoor.box(...earthWorld(x,z),w,d,a+dcYaw,y-.071,h+.071,h>1.17)
  for(const [x,z,u,v,h] of guards)box((x+u)/2,(z+v)/2,Math.hypot(x-u,z-v),.247,Math.atan2(z-v,u-x),h-.839,1.545)
  for(const [x,z] of posts)box(x,z,.172,.173,0,pergola,2.801)
  box(141.41,288.936,.482,1.677,0,1.474,1.512)
  box(117.155,277.803,2.109,1.192,0,1.931,1.846)
  box(112.73,276.089,2.747,4.631,0,1.313,2.421)
  for(const [x,z,d,a] of rail)box(x,z,d,.276,a,1.447,2.847)
  for(let i=0;i<12;i++){
    const [x,z]=roundEdge(i*3),[u,v]=roundEdge((i+1)*3)
    box((x+u)/2,(z+v)/2,Math.hypot(x-u,z-v),.108,Math.atan2(z-v,u-x),1.489,1.788)
  }
  for(const [x,z,u,v] of portalPiers)box((x+u)/2,(z+v)/2,u-x,v-z,0,1.309,11.144)
  box(132.287,299.31,1.541,1.759,0,1.49,4.055)
  for(const [x,y,z,a] of benches){
    box(x,z,1.712,.593,a,y,.929)
    for(const side of [-1,1]){
      const [X,Z]=earthWorld(...local(x,z,a,side*.39,.07))
      site.seat(X,y,Z,a+dcYaw)
    }
  }
}
