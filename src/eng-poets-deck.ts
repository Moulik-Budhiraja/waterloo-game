import {inRing,type Pt,type Ring} from './geo.ts'
import {half,ink,ivory,pi,silver} from './furniture.ts'
import {BRICK,LIGHT,PAINT,PLASTER,STEEL,STONE,TILE,WOOD,type Batch,type V} from './mesh.ts'
import {lounge,pollock} from './eng-south-plan.ts'
import {flight} from './stairs.ts'
import {swingDoors} from './room-door.ts'
import type {Room} from './room.ts'
import type {Edge} from './layout.ts'

// The laser catches the balcony at 5.20 m and the parapet at 6.27 m.
// Thirteen risers connect this lower mezzanine to POETS. It sits a
// further three treads below the second-storey room on the east side.
const slab=5.198,top=slab-pollock.base,drop=top-pollock.stops[1]
const iron=0x393636,walnut=0x70472d,stone=0xd5cbb9
const second=pollock.outline(2)
const start=second.findIndex(([x])=>x===130.174)
const end=second.findIndex(([x,z])=>x===139.606&&z>287)
const curve=second.slice(start+1,end)
const drumEnd=curve.findIndex(([x])=>x===132.018)
const ledge:Ring=[[135.218,274.953],[135.218,279.326],[138.616,279.326],
  [138.616,280.968],[139.418,280.968],[139.418,287.299]]
const lower:Ring=[...curve,...ledge.slice(2).reverse(),[135.178,279.326],
  [135.178,278.427],[133.626,278.427],[133.626,279.073],[132.017,279.073],
  [132.017,278.103],[130.887,276.982]]
const lip:Ring=[[130.172,276.872],[130.887,276.982],[132.017,278.103],[132.017,279.073],[133.626,279.073]]
const southStudy=(x:number,z:number)=>x>127.41&&x<139.669&&z>276.733&&z<287.483&&inRing(x,z,lower)
export const upperFloor:Ring=[...second.slice(0,start+1),...ledge,...second.slice(end)]
export const upperLid:Ring=[...second.slice(0,start+1),...curve.slice(0,drumEnd),
  [135.503,280.962],[135.503,287.299],...second.slice(end)]
export const besideLoft=(x:number,z:number)=>x>=127.36&&x<139.491&&z>279.263&&z<287.405||
  x>=127.445&&x<=135.925&&z>276.488&&z<=279.263
export function loungeHead(x:number,z:number,n:number){
  if(n===2&&x<135.448&&x>=131.872&&z>=281&&z<287.302)return 13
  if(n!==1||x<127.485||x>139.493||z<274.704||z>287.297)return
  if(southStudy(x,z))return top-.233
  if(x<135.243&&z<279.28)return 6.814
}
function edge(r:Room,p:Pt,q:Pt,low:number,h:number,depth=.119,c=stone,k=PLASTER){
  const {m}=r,w=Math.hypot(p[0]-q[0],p[1]-q[1]),a=Math.atan2(p[1]-q[1],q[0]-p[0])
  m.box((p[0]+q[0])*.5,low+h/2,(p[1]+q[1])*.5,w+.012,h,depth,c,k,a)
  if(low<=drop+.78)r.barriers.line(r.world(...p),r.world(...q),depth/2,r.y+low-.23,r.y+low+h,true,r.l)
}
function woodRail(r:Room,p:Pt,q:Pt){
  edge(r,p,q,drop-.236,1.336,.153,0x8e5136,WOOD)
  edge(r,p,q,drop+1.069,.082,.204,walnut,WOOD)
}
// Preserve the actual cutout of the balcony, including the little
// return behind the rain screen to the south.
export function balconyFace(m:Batch,e:Edge,n:number){
  if(n!==2)return false
  const {x,z,yaw:a,length:w}=e
  if(x<131.99||x>135.136||z<=281||z>=287.215)return false
  m.box(x,slab+.511,z,w+.018,1.039,.294,0xb3a382,BRICK,a)
  m.box(x,slab+1.054,z,w+.047,.078,.332,0xa49e91,STONE,a)
  return true
}
function loftFurniture(r:Room){
  const {m}=r
  // A wall counter follows the inside of the round study bay.
  const curve=(t:number,radius:number,y:number):V=>[129.617-radius*Math.cos(t),drop+y,278.917+radius*Math.sin(t)]
  for(let j=0;j<24;j++){
    const a=1.401*(j/12-1),b=a+1.401/12
    m.quad(curve(a,1.844,.777),curve(b,1.844,.777),curve(b,1.217,.777),curve(a,1.217,.777),0x95634a,WOOD,undefined,[0,1,0])
    m.quad(curve(a,1.217,.723),curve(a,1.217,.777),curve(b,1.217,.777),curve(b,1.217,.723),walnut,WOOD)
    m.quad(curve(a,1.765,.319),curve(a,1.765,.747),curve(b,1.765,.747),curve(b,1.765,.319),0x60412e,WOOD)
  }
  for(const [i,angle]of [-1.046,-.349,.349,1.046].entries()){
    const p=(distance:number):Pt=>[129.617-distance*Math.cos(angle),278.917+distance*Math.sin(angle)]
    const a=pi+half+angle
    const [x,z]=p(1.654)
    m.box(x,drop+.36,z,.049,.718,.185,iron,STEEL,a)
    r.block(...p(1.523),1.072,.553,a,drop+.781)
    r.prop('chair-grey',...p(.831),a,drop,.87)
    r.seat(...p(.831),a,drop)
    if(i%2)r.prop('laptop',...p(1.497),a,drop+.779,.74)
  }
}
export function mezzanine(r:Room){
  const {level:n,m}=r
  if(n>2)return
  const from:Pt=[134.343,275.423],to:Pt=[134.343,278.443]
  flight(r,{from,to,width:1.106,lower:1,y:lounge-(n===1?0:pollock.stops[1]),
    rise:top-lounge,steps:7,firstSteps:6,landing:0,edge:iron,brushed:true,openRail:walnut,draw:n===1})
  if(n===1){
    m.slab(lower,top-.234,0xd6cdbb,PLASTER,[],true)
    for(const [x,z]of [[130.052,279.227],[133.811,284.224],[137.68,283.861]]){
      m.box(x,top-.282,z,1.248,.053,.174,ivory,STEEL)
      m.box(x,top-.318,z,1.189,.037,.119,0xfffcf5,LIGHT)
    }
    const ext:Ring=[[130.061,276.935],[130.061,277.102],[130.914,277.102],
      [131.936,278.19],[131.936,279.041],[133.704,279.041],[133.704,276.935]]
    m.slab(ext,lounge,0x755646,TILE)
    const p:Pt=[130.828,277.044],q:Pt=[132.005,278.212]
    r.wall(p,q,.085,top-.224)
    m.box(131.422,1.473,277.632,1.697,2.948,.153,stone,PLASTER,-.785)
    m.box(131.416,1.821,277.515,.931,2.024,.111,0x715242,WOOD,-.785)
    m.box(131.452,1.812,277.468,.781,1.891,.083,0x543b2c,WOOD,-.785)
    m.box(131.721,1.834,277.655,.132,.036,.117,silver,STEEL,-.785)
    m.box(134.752,lounge/2,275.239,2.419,lounge,.427,0x755646,TILE)
    m.box(135.507,lounge/2,277.429,.944,lounge,4.198,0x755646,TILE)
    m.box(134.334,(top+lounge)/2,278.504,1.258,top-lounge,.083,stone,PLASTER)
    r.wall([134.932,278.504],[133.706,278.504],.056,top)
    return
  }
  r.decks.push((x,z)=>southStudy(x,z)?drop:undefined)
  m.slab(lower,drop,0x8f765f,WOOD)
  m.horizontal(134.264,drop+.006,283.546,4.492,5.081,0xcdc6b8,TILE)
  r.zone('POETS • Upstairs study',131.846,279.078,8.065,4.134)
  r.zone('POETS • Upstairs study',137.932,283.251,3.157,7.709)
  r.zone('POETS • Balcony',134.268,283.774,4.426,5.883)
  for(let i=1;i<lip.length;i++)woodRail(r,lip[i-1],lip[i])
  edge(r,[133.626,277.974],[133.626,279.073],drop-.251,4.431)
  edge(r,[135.089,278.427],[135.089,279.329],drop-.241,4.267)
  edge(r,[135.09,279.313],[138.684,279.313],drop-.231,4.265)
  edge(r,[138.611,279.317],[138.611,280.973],drop-.229,4.303)
  edge(r,[138.612,280.957],[139.427,280.957],drop-.231,4.161)
  edge(r,[135.796,279.299],[135.796,279.591],drop-.222,4.241)
  edge(r,[135.796,280.633],[135.796,280.971],drop-.22,4.241)
  edge(r,[135.796,279.536],[135.796,280.672],drop+2.233,1.949)
  swingDoors(r,135.796,280.11,half,1.029,{name:'POETS',base:drop,hinge:-1,style:'glass',swing:1})
  edge(r,[135.796,280.964],[136.527,280.964],drop-.22,4.231)
  edge(r,[136.509,281.008],[136.509,281.645],drop-.22,4.224)
  edge(r,[136.509,281.645],[136.509,282.616],drop+2.283,1.909)
  swingDoors(r,136.509,282.137,-half,.991,{style:'glass',swing:1,hinge:1,base:drop,name:'Balcony'})
  edge(r,[136.509,282.62],[136.509,287.283],drop-.172,.732,.153,0xb8967c,BRICK)
  edge(r,[136.509,282.62],[136.509,287.283],drop+2.762,1.366)
  for(const z of [282.634,283.798,284.954,286.118,287.276]){
    m.box(136.51,drop+1.683,z,.138,2.24,.068,iron,STEEL)
    if(z<287)r.glass.face(136.51,drop+1.673,z+.586,1.188,2.221,0x81aeb6,0,half)
  }
  // Solid north side of the balcony and the lowered return along
  // 1337B. Both meet the study floor below the normal second storey.
  edge(r,[129.64,280.966],[135.874,280.966],drop-.215,4.456,.236)
  edge(r,[132.008,281.077],[135.774,281.077],drop-.141,4.296,.12,0xc5b49f,BRICK)
  edge(r,[139.432,280.958],[139.432,287.223],drop-.222,4.369,.202)
  edge(r,[136.566,287.142],[139.491,287.142],drop-.216,1.758,.19)
  m.box(139.306,drop+.083,284.276,.049,.166,6.035,iron,STEEL)
  m.box(135.859,drop-.089,282.092,1.346,.156,1.069,stone,TILE)
  loftFurniture(r)
  windowTables(r)
}

function windowTables(r:Room){
  const {m}=r
  // The study room faces west through the long window. Leave a clear
  // route opposite its door and between this counter and the glazing.
  const x=139.092,z=284.382
  m.box(x,drop+.733,z,.639,.058,4.54,0xc9a37d,WOOD)
  m.box(x-.302,drop+.691,z,.043,.049,4.528,walnut,WOOD)
  r.block(x,z,.613,4.514,0,drop+.786)
  for(const u of [-2.184,-.794,.795,2.184]){
    m.box(x,drop+.36,z+u,.562,.719,.037,0x453e37,STEEL)
    m.box(x,drop+.017,z+u,.576,.036,.083,silver,STEEL)
  }
  for(let j=0;j<4;j++){
    const Z=282.636+j*1.155,X=x-.754
    r.prop('chair-grey',X,Z,half,drop,.949)
    r.seat(X,Z,half,drop)
    m.box(x+.273,drop+.966,Z,.04,.134,.206,stone,PLASTER)
    for(const u of [-.06,.06])m.box(x+.249,drop+.971,Z+u,.013,.039,.025,ink,STEEL)
    if(j===2)r.prop('laptop',x-.006,Z,half,drop+.764,.756)
  }
  for(const [x,z]of [[133.373,282.364],[133.373,284.969]]){
    const y=drop+.009
    m.post(x,y,z,.061,.246,iron,16,.246,STEEL)
    m.post(x,y,z,.704,.061,iron,12,.048,STEEL)
    m.post(x,y+.703,z,.038,.387,0x80756c,24,.387,STEEL)
    m.post(x,y+.745,z,.02,.368,0xb8b0a4,24,.368,PAINT)
    r.block(x,z,.667,.659,0,y+.768)
    for(const s of [-1,1]){
      const Z=z+.716*s,a=s===1?pi:0
      r.prop('chair-grey',x,Z,a,y,.961)
      r.seat(x,Z,a,y)
    }
  }
  for(let i=0;i<3;i++){
    const z=282.598+1.69*i
    m.box(137.943,3.412,z,.652,.057,.158,ivory,STEEL)
    m.box(137.943,3.377,z,.595,.021,.12,0xfffbf1,LIGHT)
  }
}
