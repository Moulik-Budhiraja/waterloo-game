import {Room} from './room.ts'
import {Batch,BOARD,GLASS,LIGHT,PAINT,SLATS,STEEL,STONE,TILE,WOOD,tint,type V} from './mesh.ts'
import {amber,half,ink,ivory,mahogany,oak,pi,red,silver,teal} from './furniture.ts'
import {clamp,local,random} from './geo.ts'
import {desk,hanging,studyCluster} from './library.ts'

function dinosaur(m:Batch){
  const bone=0xbca384,light=0xd1b892,dark=0x866444
  const limb=(a:V,b:V,r:number,e=r)=>{
    m.tube(a,b,r,e,bone,9,STONE)
    for(const [v,o,w] of [[a,b,r],[b,a,e]] as [V,V,number][])m.tube(v,[v[0]*.859+o[0]*.141,v[1]*.859+o[1]*.141,v[2]*.859+o[2]*.141],w*1.38,w*.91,light,8,STONE)
  }
  const curve=(pts:V[],r:number,tip:number)=>{
    for(let i=1;i<pts.length;i++)m.tube(pts[i-1],pts[i],r+(tip-r)*(i-1)/(pts.length-1),r+(tip-r)*i/(pts.length-1),bone,7,STONE)
  }
  const spine:V[]=[[-5.14,1.33,.36],[-4.15,1.4,.239],[-2.67,1.829,.114],[-1.39,2.296,.046],[-.219,2.524,0],[.76,2.622,0],[1.612,2.493,0],[2.014,2.681,0],[2.133,3.163,0],[2.434,3.453,0],[2.764,3.47,0]]
  const skeleton=new Array<V>()
  for(let i=1;i<spine.length;i++){
    const a=spine[i-1],b=spine[i],n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.129)
    for(let j=0;j<n;j++)skeleton.push(a.map((v,k)=>v+(b[k]-v)*j/n) as V)
  }
  for(let i=1;i<skeleton.length;i++){
    const a=skeleton[i-1],b=skeleton[i],f=clamp((a[0]+5.14)*.25,.15,1)
    const d=a[0]>1.86?.66*f:f
    m.tube(a,b,.116*d,.087*d,light,7,STONE)
    m.tube(a,[a[0]-.079*d,a[1]+d*.269,a[2]],.064*d,.026*d,bone,6,STONE)
    if(a[0]< -1.1)m.tube(a,[a[0]-.11*d,a[1]-d*.221,a[2]],.044*d,.014*d,light,6,STONE)
    for(const side of [-1,1])m.tube(a,[a[0]-.077*d,a[1]+.047*d,a[2]+side*.116*d],.059*d,.027*d,bone,5,STONE)
  }
  for(const side of [-1,1]){
    for(let i=0;i<15;i++){
      const t=i/14,x=-.084+1.954*t
      const radius=.369+.308*Math.sin(t*pi)
      const y=2.55+.072*Math.sin(t*pi)-.143*t*t
      const pts:V[]=[]
      for(let j=0;j<10;j++){
        const a=j*.263
        pts.push([x-.366*a*.5,y-.648*(1-Math.cos(a)),side*radius*Math.sin(a)])
      }
      curve(pts,.044,.017)
    }
    limb([-.701,2.384,.331*side],[.357,2.372,.417*side],.165,.086)
    limb([-.088,2.333,.39*side],[.48,1.51,.295*side],.064,.106)
    limb([-.184,2.279,.389*side],[-.819,1.818,.284*side],.093,.057)
    const hip:V=[-.18,2.211,.423*side],knee:V=[.264+side*.281,1.366,.471*side]
    const ankle:V=[-.351+side*.648,.621,.49*side],foot:V=[-.16+side*.634,.147,.502*side]
    limb(hip,knee,.129,.089);limb(knee,ankle,.078,.071)
    limb([knee[0]-.116,1.314,.513*side],[ankle[0]-.052,.658,.561*side],.037,.024)
    for(let j=-1;j<=1;j++){
      const base:V=[foot[0],foot[1],foot[2]+j*.075]
      limb(ankle,base,.031,.038)
      const u=foot[0],z=foot[2],k=j===0?.424:.339
      limb(base,[u+.201,.097,z+j*.139],.045,.042)
      limb([u+.201,.097,z+j*.139],[u+k,.071,z+j*.184],.039,.033)
      m.tube([u+k,.071,z+j*.184],[u+k+.111,.029,z+j*.195],.048,.007,dark,7)
    }
    limb([.753,2.333,side*.459],[1.696,1.972,.442*side],.071,.119)
    limb([1.661,2.017,side*.43],[1.394,1.578,side*.441],.051,.044)
    limb([1.394,1.578,side*.441],[1.719,1.542,side*.381],.029,.021)
    for(let j=0;j<2;j++)curve([[1.718,1.542,side*.38],[1.83+j*.046,1.481,side*(.344-.026*j)],[1.83+j*.047,1.369,side*.31]],.019,.005)
    // Open jaw, orbital and nasal fenestrae, paired tooth rows.
    const jawZ=side*.194
    const skull:V[]=[[2.474,3.432,jawZ],[2.62,3.722,jawZ],[2.95,3.731,jawZ],[3.239,3.628,jawZ],[3.627,3.55,jawZ*.65],[3.808,3.47,jawZ*.5],[3.759,3.35,jawZ*.5],[3.171,3.346,jawZ],[2.837,3.277,jawZ],[2.612,3.21,jawZ],[2.474,3.432,jawZ]]
    curve(skull,.094,.065)
    for(const [i,j] of [[1,9],[2,8],[3,7],[4,6]])limb(skull[i],skull[j],.044,.039)
    curve([[2.53,3.274,jawZ],[2.85,3.136,jawZ],[3.121,3.091,jawZ*.87],[3.657,3.041,jawZ*.53],[3.762,3.117,jawZ*.46]],.092,.037)
    for(let i=0;i<12;i++){
      const x=2.972+i*.065,z=jawZ*(1-i*.044)
      m.tube([x,3.337,z],[x-.024,3.175+.034*Math.sin(i*1.53),z],.026,.004,ivory,6)
      m.tube([x,3.071,z],[x-.012,3.141,z],.021,.004,ivory,6)
    }
  }
  for(const [x,y] of [[-3.89,1.427],[-.16,2.332],[1.56,2.265],[2.72,3.272]])m.post(x,0,0,y,.023,ink,7)
}
export function museum(r:Room){
  const x=-6.853,z=-6.81,a=-.18,m=r.m
  r.zone('Earth Sciences Museum',x,z,28.12,22.314)
  r.reserve(x,z,17.32,9.36,a)
  r.block(x,z,12.29,3.508,a,3.87)
  m.frame(x,0,z,a,()=>{
    m.box(0,.153,0,12.29,.303,3.508,ink,SLATS)
    m.box(0,.33,0,12.346,.058,3.532,0x90795f,STONE)
    m.frame(.386,.368,0,0,()=>dinosaur(m))
    r.label('Albertosaurus',1.495,.816,1.702,2.143,.393,0,ink,ivory,'plain','LATE CRETACEOUS    /    ALBERTA')
    m.box(1.495,.802,1.631,2.249,.493,.129,ink)
    for(const i of [-1,1]){
      for(let j=-4;j<=4;j++)m.post(j*1.491,.293,1.623*i,.543,.021,silver,7)
      m.box(0,.841,1.623*i,12.16,.052,.071,silver,STEEL)
    }
  })
  hanging(r,'EARTH SCIENCES MUSEUM',x,z-2.24,a,6.637,4.966,0x293f40,0xffd060)
  const rand=random(31686)
  for(let j=0;j<4;j++){
    const cx=7.337,cz=-16.712+j*4.056
    m.box(cx,.488,cz,2.739,.979,1.137,mahogany,WOOD)
    m.box(cx,.997,cz,2.801,.066,1.193,ivory,STONE)
    m.box(cx,1.923,cz,2.838,.122,1.221,ink)
    m.box(cx,1.847,cz,2.699,.03,.981,0xffe7ba,LIGHT)
    for(const s of [-1,1]){
      for(const t of [-1,1])m.post(cx+s*1.332,.979,cz+t*.553,.949,.021,ink,6)
      r.glass.face(cx,1.432,cz+s*.563,2.638,.898,silver)
      r.glass.face(cx+s*1.362,1.432,cz,1.11,.881,silver,0,half)
    }
    for(let k=0;k<48;k++){
      const x=cx-1.067+(k%3)*1.094+rand()*.26-.131,z=cz+rand()*.521-.219,y=1.237+rand()*.37
      m.tube([x,1.03,z],[x+.27*(rand()-.5),y,z+.076],.075,.045,[0x805f99,0x91b9ad,0xc8a859,0xcd895e][j],6,PAINT)
    }
    r.block(cx,cz,2.8,1.251,0,1.934)
    r.reserve(cx,cz,3.713,2.191)
    r.label(['Amethyst','Quartz','Pyrite','Calcite'][j],cx,.74,cz+.588,1.362,.282,0,ink,ivory)
  }
  desk(r,-12.376,9.09,5.144,pi,'Museum information')
  r.reserve(-12.376,9.09,6.016,4.575)
}
export function prototype(m:Batch){
  const gold=0xf2b11f
  m.box(0,.229,0,3.213,.163,.661,ink,PAINT)
  m.box(-.394,.402,0,1.627,.327,.92,0x283034,PAINT)
  for(const j of [-1,1]){
    m.box(-.048,.383,.503*j,1.711,.286,.188,gold,PAINT)
    m.box(-1.27,.688,j*.659,.764,.452,.055,ink)
    m.tube([-.773,.391,.292*j],[-.638,1.173,.123*j],.042,.04,ink,8)
    m.tube([-.638,1.173,.123*j],[.297,.487,.31*j],.042,.023,ink,8)
    for(const i of [-1,1]){
      const x=i===1?1.303:-1.193
      for(const k of [-1,1])m.tube([x+k*.39,.428,.243*j],[x,.331,.877*j],.028,.027,ink,6)
      const wheel=(v:number,d:number,rad:number,c:number)=>m.tube([x,.344,v*j],[x,.344,d*j],rad,rad,c,24)
      wheel(.666,1.018,.343,0x1c1c1a);wheel(1.018,1.032,.224,0x474947)
      wheel(1.03,1.036,.178,ink);wheel(1.039,1.052,.048,gold)
      for(let k=0;k<8;k++)m.tube([x,.344,1.036*j],[x+.158*Math.cos(k*pi/4),.344+.158*Math.sin(k*pi/4),1.037*j],.016,.015,silver,5)
    }
  }
  m.box(-1.343,.771,0,.489,.067,1.316,ink,PAINT)
  m.box(1.762,.183,0,.331,.055,1.786,ink)
  m.box(-.231,.606,0,.617,.211,.455,ink)
  m.quad([.314,.592,.364],[1.819,.281,.129],[1.819,.281,-.129],[.314,.592,-.364],gold,PAINT)
  m.quad([.314,.294,.364],[1.819,.19,.129],[1.819,.281,.129],[.314,.592,.364],gold,PAINT)
  m.quad([1.819,.19,-.129],[.314,.294,-.364],[.314,.592,-.364],[1.819,.281,-.129],gold,PAINT)
  m.tube([-.638,1.173,-.123],[-.638,1.173,.123],.04,.04,ink,8)
}
export function livingWall(r:Room,x:number,z:number,a:number,w:number,h:number) {
  const m=r.m
  m.frame(x,0,z,a,()=>{
    m.box(0,h/2,0,w,h,.492,0x37512e)
    const seed=random(185)
    for(let i=0;i<w*10;i++)for(let j=0;j<h*5;j++){
      const u=(i+.5)*.1-w/2,v=(j+.5)*.198
      const c=[0x8ea847,0x5b8a46,0x824544,0x4d8237,0x45692e,0x275141][Math.floor((2+1.92*Math.sin(u*.783+v)+seed()*2))]
      m.tri([u-.123,v+.124,.23],[u-.068+seed()*.123,v-.235,.523+seed()*.142],[u+.133,v+.126,.245],tint(c,.6+seed()*.84))
    }
    m.box(0,.227,.193,w+.296,.439,.921,0x887864,STONE)
    m.box(0,h+.046,.337,w+.16,.086,.399,ivory,STEEL)
    m.box(0,h-.015,.388,w-.18,.038,.259,0xfff6d7,LIGHT)
  })
  r.reserve(x,z,w+1.91,3.441,a);r.block(x,z,w+.38,.934,a,h)
}
