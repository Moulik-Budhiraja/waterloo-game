import {BRICK,LIGHT,PLASTER,ROOF,SLATS,STEEL,STONE,WOOD,type Batch,type V as Vertex} from './mesh.ts'
import {segments,type Pt,type Ring} from './geo.ts'
import {U,V,plate} from './city-gallery-plan.ts'
import type {Envelope} from './city-gallery-shell.ts'

const brick=0xa9563e,iron=0x373736,concrete=0xbfb8a9,cap=0x928d83
const fall=(v:number)=>6.578+(v<=695?.00638:.00525)*Math.abs(v-695)
const west:Ring=[
  [1192,840],[1192,547],[1158,547],[1158,366],[1521,366],[1521,399],
  [1958,399],[1787,502],[1918,720],[2079,626],[2079,495],[2023,399],
  [2407,399],[2407,366],[3158,366],[3158,546],[3126,546],[3126,771],
  [3033,771],[3044,818],[2966,818],[2966,858],[2820,858],[2820,905],[1192,905]
]
const cylinder:Ring=Array.from({length:32},(_,i)=>[2308+117*Math.cos(i*Math.PI/16),772+117*Math.sin(i*Math.PI/16)])

// The pitched gallery ceiling falls into a steel valley girder. Split
// the roof on each change of slope and on every light-well vertex so the
// glazed drum and the open, off-axis courtyard cut right through it.
function planes(m:Batch){
  const edges=[...segments(west,true),...segments(cylinder,true)]
  const rows=[...new Set([695,...west.concat(cylinder).map(p=>p[1])])].sort((a,b)=>a-b)
  for(let i=1;i<rows.length;i++){
    const a=rows[i-1],b=rows[i],mid=(a+b)/2
    if(b-a<.0001)continue
    const slices=edges.filter(([[,v],[,w]])=>Math.min(v,w)<=mid&&Math.max(v,w)>mid)
      .map(([[x,y],[u,v]])=>(z:number)=>U(x+(u-x)*(z-y)/(v-y)))
      .sort((l,r)=>l(mid)-r(mid))
    for(let j=0;j+1<slices.length;j+=2){
      const l=slices[j],r=slices[j+1]
      for(const top of [true,false]){
        const dy=top?0:-.223
        const p:Vertex=[l(a),fall(a)+dy,V(a)],q:Vertex=[r(a),fall(a)+dy,V(a)]
        const s:Vertex=[l(b),fall(b)+dy,V(b)],t:Vertex=[r(b),fall(b)+dy,V(b)]
        const c=top?0xbdbbb2:0xb8885b,k=top?ROOF:WOOD
        if(r(b)-l(b)<.0001)top?m.tri(p,s,q,c,k):m.tri(p,q,s,c,k)
        else if(r(a)-l(a)<.0001)top?m.tri(s,t,p,c,k):m.tri(s,p,t,c,k)
        else top?m.quad(s,t,q,p,c,k):m.quad(p,q,t,s,c,k)
      }
    }
  }
}

function westBays(e:Envelope){
  const {m}=e
  // Free-standing brick piers frame the west windows. Window heads end
  // at the low spandrel, with no balcony cut into the high gallery wall.
  for(const [start,end,count] of [[1158,1521,3],[2407,3158,6]]){
    const pitch=(end-start)/count
    e.wall([start,366],[end,366],.416)
    e.wall([start,366],[end,366],8.725,3.217)
    for(let j=0;j<count;j++){
      const a=start+pitch*j,b=a+pitch
      e.bay([b-8,366],[a+8,366],.416,3.217,2,[2.792])
      for(const x of j===count-1?[a,b]:[a]){
        m.box(U(x),1.607,V(382),.391,3.318,.948,brick,BRICK)
        m.box(U(x),1.607,V(396),.393,3.319,.227,concrete,STONE)
      }
      m.box(U((a+b)/2),3.24,V(360),pitch*.027708,.122,.61,cap,STEEL)
    }
    m.box(U((start+end)/2),8.78,V(366),(end-start)*.027708+.303,.092,.413,cap,STEEL)
  }
  for(const [a,b] of [[1521,1958],[2023,2407]])e.wall([a,399],[b,399],8.557)
  for(const x of [1521,2407])e.wall([x,366],[x,399],8.666)
  for(const [u,v,x,end] of [[1158,547,1192,840],[3158,546,3126,771]]){
    e.wall([u,366],[u,v],8.736)
    e.wall([u,v],[x,v],8.736)
    e.wall([x,v],[x,end],8.6)
    e.wall([x,end],[x,end+65],8.6)
    for(const z of [v+36,v+82,v+128])m.box(U(x),7.83,V(z),.315,.743,.069,0x66453c,STEEL)
  }
  e.wall([1192,840],[1297,840],7.557)
  e.wall([1297,840],[1297,905],7.557)
  e.wall([2966,858],[2820,858],7.557)
  e.wall([2966,858],[2966,817],7.557)
  e.wall([2966,817],[3044,817],7.557)
}

function court(e:Envelope){
  const {m}=e
  const p=west.slice(6,12)
  for(const [i,[a,b]] of [...segments(p)].entries()){
    const top=i===1||i===2?8.64:9.114
    e.span(a,b,w=>{
      m.box(0,-.532,0,w+.016,1.538,.251,concrete,STONE)
      m.box(0,(top+3.03)/2,0,w+.018,top-3.03,.284,0xc4bdad,STONE)
      if(i===1||i===3){
        for(const sign of [-1,1])m.box(sign*(w*.25+.298),1.492,0,w*.5-.569,3.059,.244,0xd0c6b8,STONE)
        m.box(0,1.471,0,1.188,3.123,.133,0x7f553b,WOOD)
        m.face(0,1.54,.073,.627,1.912,0x42595a)
        m.box(.443,1.125,.109,.045,.524,.069,iron,STEEL)
      }
      for(let j=0;j<=Math.round(w/1.768);j++){
        const u=w*(j/Math.round(w/1.768)-.5)
        m.box(u,8.792,-.183,.106,2.419,.197,0x9a8c72,WOOD)
      }
      if(i===0||i===2)for(let j=0;j<12;j++)
        m.box(0,6.067+j*.192,-.306,w-.225,.081,.203,0x987956,WOOD)
    })
    if(i!==1&&i!==3)e.bay(a,b,.184,3.083,Math.max(1,Math.round(Math.hypot(a[0]-b[0],a[1]-b[1])/54)),[2.398])
  }
  m.slab(plate(p),-.032,0xb4a697,STONE)
  e.wall(p[0],p.at(-1)!,2.67,-1.61,0x745f46,SLATS,.119)
  for(const x of [1909,1986]){
    m.box(U(x),.161,V(558),1.139,.327,1.642,concrete,STONE)
    m.post(U(x),.35,V(558),.296,.277,0x997451,12,.468)
  }
}

function tower(e:Envelope){
  const {m}=e
  const low=7.32,high=12.28
  const front:Ring=[[3079,957],[3140,957],[3140,982],[3322,982],[3322,939],[3159,771],[3126,771],[3012,718]]
  const tower:Ring=[[3012,718],[3067,662],[3276,879],[3197,957],[3079,957]]
  m.slab(plate(front),low,cap,ROOF)
  e.wall([3126,771],[3159,771],low)
  e.wall([3159,771],[3322,939],low)
  e.wall([3322,939],[3322,982],low,-1.687,0x53392f,SLATS)
  e.wall([3140,957],[3140,982],low,-1.238,concrete,STONE)
  e.wall([3140,982],[3322,982],.315,-1.659,concrete,STONE)
  e.bay([3140,982],[3322,982],.282,low,2,[2.002,3.726,5.512],0x945329)
  for(const x of [3140,3198,3322])m.box(U(x),3.793,V(984),.179,7.211,.394,0x945329,WOOD)
  m.box(U(3231),low+.068,V(983),5.447,.136,.521,concrete,STEEL)
  m.box(U(3083),6.17,V(959),.237,12.344,.298,concrete,STONE)
  e.wall([3079,957],[3140,957],high,-1.338,concrete,STONE)
  e.wall([3140,957],[3197,957],high,low,0xaeb7b9,SLATS)
  e.wall([3197,957],[3276,879],high,low,0xaeb7b9,SLATS)
  e.wall([3276,879],[3067,662],high,low-.008,concrete,STONE)
  e.wall([3067,662],[3012,718],high,6.452,concrete,STONE)
  e.wall([3012,718],[3079,957],high,6.452,concrete,STONE)
  e.wall([3040,817],[3079,957],6.534,-1.318,concrete,STONE)
  e.wall([3012,718],[3040,817],6.59,.06,concrete,STONE)
  e.wall([3189,957],[3197,957],high,low,concrete,STONE,.351)
  m.slab(plate(tower),high-.067,0xb3b0a7,ROOF)
  m.slab(plate(tower),high-.185,0xdedbd0,PLASTER,[],true)
  if(e.near){
    m.box(U(3231),low-.048,V(983),5.397,.049,.446,iron,STEEL)
    for(const x of [3086,3136,3195])for(const y of [2.81,5.65,8.5,11.35])
      m.post(U(x),y,V(963),.051,.079,0x79736d,12,.079,STEEL)
    for(let z=693;z<863;z+=21)
      m.box(U(3067+(z-662)*209/217),10.047,V(z),.094,4.51,.357,concrete,STONE,-.804)
  }
}

function drum(e:Envelope){
  const {m}=e
  const cx=U(2308),cz=V(772),r=3.326
  // Openings face the main entrance and the Shantz hall. There is no
  // solid cylinder filling the centre. The light box continues above.
  for(let i=0;i<48;i++){
    const a=(i+.5)*Math.PI/24,x=cx+r*Math.sin(a),z=cz+r*Math.cos(a)
    if(!(i>=16&&i<=21||i>=43&&i<=47)){
      m.box(x,3.57,z,.451,7.146,.193,0xd3cbbd,STONE,a)
    }else m.box(x,5.276,z,.451,3.726,.193,0xd3cbbd,STONE,a)
    m.box(x,8.01,z,.446,1.826,.186,0xaaa69b,STEEL,a)
    m.box(x,8.965,z,.461,.095,.262,cap,STEEL,a)
    if(i%3===0)m.box(x,8.336,z,.064,1.117,.218,0x716b64,STEEL,a)
  }
  m.post(cx,8.849,cz,.087,3.283,0xc1c1b5,48,3.283,ROOF)
  m.post(cx,8.754,cz,.079,3.192,0xefe2cd,48,3.192,LIGHT)
  m.box(U(2326),1.597,V(676),2.099,3.197,.145,0xd3cbbd,STONE)
  m.box(U(2304),1.598,V(877),.155,3.197,.804,0xd3cbbd,STONE)
  m.box(cx,8.897,V(892),4.827,.115,1.369,cap,STEEL)
  e.bay([2225,914],[2391,914],7.358,8.801,5,[],bronze,true)
}

// Three long strips of roof lights run over the stair and office
// spine. The wider middle lantern wraps the far side of the round hall.
function rooflights(e:Envelope){
  const {m,near}=e
  for(const [a,b,z] of [[1193,2190,822],[2425,2820,822],[2820,2966,818]]){
    const v=b>2820?857:905
    m.box(U((a+b)/2),7.937,V((z+v)/2),U(b)-U(a),1.245,V(v)-V(z),0xaba598,STONE)
    m.box(U((a+b)/2),8.558,V((z+v)/2),U(b)-U(a),.093,V(v)-V(z),0xb8b4a9,ROOF)
  }
  for(const [a,b,d,n] of [[1334,1678,1.384,10],[1948,2193,1.384,7],[2524,2736,1.384,6],[2191,2372,3.682,5]]){
    const u=U((a+b)/2),v=V(d>3?914:876),w=U(b)-U(a)
    m.box(u,8.513,v,w+.126,.257,d+.105,0x969693,STEEL)
    m.box(u,8.697,v,w,.187,d,0x779293,STEEL)
    for(let i=0;i<=n;i++)m.box(U(a)+w*i/n,8.818,v,.069,.093,d+.084,0xb9b9b1,STEEL)
    for(const j of d>3?[-1,0,1]:[-1,1])m.box(u,8.817,v+d*j/2,w+.128,.092,.069,concrete,STEEL)
  }
  // Four exhaust fans and a short run of square-section ductwork on
  // the low side of the roof, independently visible in both spring flights.
  const plant=U(1338),z=V(686)
  m.box(plant,7.362,z,2.942,1.773,2.732,0xa3a5a1,SLATS)
  m.box(plant,8.265,z,3.015,.093,2.801,0xaeb3b0,STEEL)
  for(const k of [-1,1])for(const i of [-1,1]){
    const x=plant+k*.684,v=z+i*.653
    m.post(x,8.293,v,.116,.53,0x444c4e,14,.53,STEEL)
    m.post(x,8.41,v,.063,.091,concrete,11,.093,STEEL)
    if(near)for(let j=0;j<6;j++)m.box(x,8.406,v,.996,.014,.031,0x909490,STEEL,j*Math.PI/6)
  }
  m.box(U(1452),7.421,z,3.474,.986,1.418,cap,STEEL)
  for(const x of [1314,1361,1443,1487]){
    m.box(U(x),7.724,V(792),.199,.183,4.321,0xa8aaa6,STEEL)
    m.post(U(x),7.392,V(846),.716,.099,cap,7,.099,STEEL)
  }
  const fin:Ring=[[2983,645],[3017,633],[3067,662],[3012,718]]
  for(const [a,b] of segments(fin,true))e.wall(a,b,11.819,6.512,concrete,STONE,.149)
  m.slab(plate(fin),11.819,0xbabbb4,ROOF)
}

const bronze=0x514238
export function exhibitionHalls(e:Envelope){
  planes(e.m)
  westBays(e)
  court(e)
  tower(e)
  drum(e)
  rooflights(e)
}
