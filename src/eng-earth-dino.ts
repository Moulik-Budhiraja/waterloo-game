import {local,random,type Pt} from './geo.ts'
import {half,pi,ink,ivory} from './furniture.ts'
import {type Batch,type V,BRICK,CARPET,LIGHT,STEEL,STONE,WOOD,tint} from './mesh.ts'
import type {Room} from './room.ts'
import {galleryCase,specimen} from './eng-earth-cases.ts'
import {plaque,soffit} from './eng-earth-foyer.ts'

const hide=0x905737,bone=0xb07a51,light=0xca8957,iron=0x5d5b53,rail=0xb1a58b,walnut=0x773e29
const mix=(a:V,b:V,t:number):V=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),a[2]+t*(b[2]-a[2])]

function skull(m:Batch){
  // Premaxilla, nasal bridge, flared cheek, open lower jaw and the
  // fenestrae behind the orbit. The cast looks slightly to the right.
  for(const s of [-1,1]){
    const p=(x:number,y:number,z:number):V=>[x,y,s*z]
    const edge=(a:V,b:V,r:number,t=r,c=bone)=>m.tube(a,b,r,t,c,6)
    const hinge=p(-.035,-.232,.179),neck=p(-.164,.011,.171)
    const ridge=p(.052,.094,.222),brow=p(.172,.056,.184)
    const nostril=p(.647,-.044,.104),point=p(.693,-.173,.101),teeth=p(.443,-.172,.149)
    const eye=p(.063,-.082,.206),bridge=p(.256,-.091,.167),cheek=p(.113,-.19,.188)
    edge(neck,ridge,.102,.069);edge(ridge,brow,.065,.052,light)
    edge(brow,nostril,.064,.055);edge(nostril,point,.066,.052)
    edge(point,teeth,.062,.049);edge(teeth,cheek,.048,.047)
    edge(hinge,cheek,.061);edge(hinge,neck,.049);edge(neck,eye,.035)
    edge(ridge,eye,.028);edge(brow,bridge,.042);edge(eye,cheek,.029)
    edge(bridge,cheek,.031);edge(bridge,p(.36,-.17,.151),.04,.029)
    edge(p(.465,-.032,.141),teeth,.029);edge(p(.531,-.059,.137),point,.025)
    const chin=p(.599,-.422,.079),angle=p(.281,-.387,.153)
    edge(hinge,angle,.061,.045);edge(angle,chin,.045,.031)
    edge(hinge,p(.107,-.272,.156),.051,.026)
    edge(p(.107,-.272,.156),p(.372,-.39,.13),.027)
    for(let j=0;j<13;j++){
      const t=j/13,h=.041+Math.sin(t*pi)*.044
      const u=mix(point,cheek,t),v=mix(chin,hinge,t*.766)
      edge(p(u[0],u[1]-.022,Math.abs(u[2])),p(u[0]-.017,u[1]-.022-h,Math.abs(u[2])),.022,.004,0xe3c28b)
      edge(p(v[0],v[1],Math.abs(v[2])),p(v[0]-.008,v[1]+h*.87,Math.abs(v[2])),.019,.003,0xd9ac76)
    }
  }
  for(const [x,y,w,t] of [[-.114,.01,.335,.075],[.147,.066,.361,.06],[.637,-.067,.219,.061],[.606,-.42,.151,.037],[.698,-.173,.182,.052]])
    m.tube([x,y,-w/2],[x,y,w/2],t,t,bone,6)
}

function albertosaurus(m:Batch){
  // Centre of the pelvis is the origin in this frame. Consecutive
  // vertebrae track a bent tail, arched thorax, neck and skull.
  const line:V[]=[[-4.291,.23,.133],[-3.412,.478,.141],[-2.608,.862,.137],[-1.736,1.471,.106],
    [-.917,1.953,.043],[0,2.221,0],[.57,2.377,0],[1.141,2.386,.026],[1.653,2.429,.051],
    [1.948,2.635,.119],[2.291,2.731,.186]]
  const body=(t:number)=>{
    const i=Math.min(Math.floor(t),line.length-2)
    return mix(line[i],line[i+1],t-i)
  }
  for(let i=0;i<66;i++){
    const t=i*10/66,p=body(t),q=body(t+.166),v=mix(p,q,.39)
    const [x,y,z]=v,s=.011+.058*Math.min(1,.027+t*.207)*(t>8?.748:1)
    m.tube(p,q,s*.86,s,hide,6)
    m.post(x,y-s*.825,z,s*1.688,s*1.249,bone,6,s*1.134)
    m.tube([x,y+.035,z],[x-s*.716,y+s*2.66,z],s*.621,s*.292,light,5)
    if(t>2.338&&t<8.945)m.tube([x,y,z-s*1.893],[x,y,z+s*1.893],s*.373,s*.373,bone,5)
    if(t<4.431)m.tube([x,y,z],[x-s*.708,y-s*2.285,z],s*.448,s*.217,hide,5)
  }
  for(const s of [-1,1]){
    for(let i=0;i<16;i++){
      const t=(i+.5)/16,k=Math.sin(pi*t)
      const [x,y,z]=body(5.382+t*2.52)
      const a:V=[x,y,z+s*.072],b:V=[x-.101,y-.062,z+s*(.17+.206*k)]
      const c:V=[x-.216,y-.236-.169*k,z+s*(.204+.211*k)]
      const d:V=[x-.159,y-.382-.354*k,z+s*(.134+.066*k)]
      m.tube(a,b,.032,.029,bone,6)
      m.tube(b,c,.027,.021,light,6)
      m.tube(c,d,.021,.012,bone,5)
    }
    // Paired ilia, femora and tibiae. The toe joints are offset on the
    // two sides, matching the forward weight of the mounted animal.
    const hip:V=[0,2.037,s*.207],knee:V=[.423+s*.204,1.443,s*.273]
    const ankle:V=[-.142+s*.31,.778,s*.321],foot:V=[.132+s*.464,.156,s*.369]
    m.tube([-.584,2.154,s*.171],[.388,2.217,s*.191],.102,.121,bone,7)
    m.tube([.297,2.211,s*.218],hip,.106,.16,light,7)
    m.tube(hip,[-.395,1.524,s*.222],.091,.045,hide,6)
    m.tube(hip,[.336,1.562,s*.182],.078,.04,bone,6)
    for(const [a,b,w] of [[hip,knee,.091],[knee,ankle,.074],[ankle,foot,.058]] as [V,V,number][]){
      m.tube(a,mix(a,b,.64),w*1.39,w*.694,bone,7)
      m.tube(mix(a,b,.533),b,w*.695,w*1.277,light,7)
    }
    m.tube([knee[0],knee[1],knee[2]+s*.073],[ankle[0],ankle[1],ankle[2]+s*.087],.036,.022,hide,6)
    for(const j of [-1,0,1]){
      const tip:V=[foot[0]+.383-.088*Math.abs(j),.095,foot[2]+j*.133]
      m.tube(foot,tip,.044,.035,light,6)
      m.tube(tip,[tip[0]+.092,.043,tip[2]+j*.039],.04,.004,hide,6)
    }
    // Short forearms with two fingers per hand.
    const shoulder:V=[1.524,2.124,.05+s*.317],elbow:V=[1.388,1.785,.05+s*.368]
    const wrist:V=[1.65,1.702,.05+s*.317]
    m.tube([1.299,2.339,.05+s*.216],shoulder,.075,.047,bone,6)
    m.tube(shoulder,elbow,.057,.035,light,6)
    m.tube(elbow,wrist,.038,.028,bone,6)
    for(let j=0;j<2;j++)m.tube(wrist,[1.786,1.593-j*.076,wrist[2]+j*.021],.022,.007,light,5)
  }
  m.frame(2.298,2.703,.167,-.236,()=>skull(m))
  for(const t of [2,5,8]){
    const [x,y,z]=line[t]
    m.post(x,0,z,y,.021,iron,6)
  }
}

function tether(r:Room,path:Pt[],height=.85){
  const {m}=r
  for(const [i,[x,z]] of path.entries()){
    m.post(x,.03,z,height,.022,rail,7,.021,STEEL)
    m.post(x,.021,z,.037,.134,iron,8,.121,STEEL)
    if(!i)continue
    const [u,v]=path[i-1]
    const mid:V=[(x+u)/2,height-.072,(z+v)/2]
    m.tube([x,height,z],mid,.022,.022,iron,6)
    m.tube(mid,[u,height,v],.022,.022,iron,6)
    r.wall([x,z],[u,v],.064,height+.167,false)
  }
}

export function dinoPit(r:Room){
  const {m}=r,rnd=random(1018)
  r.zone('Dino Pit',-33.355,79.894,8.81,10.297)
  m.box(-37.203,1.953,77.458,.213,3.917,5.113,0x736f65,BRICK)
  m.box(-36.967,3.012,81.849,.179,1.731,3.724,0x746d66,BRICK)
  m.box(-36.967,.406,81.849,.203,.806,3.724,0xbfb9ac,STONE)
  r.glass.face(-36.89,1.514,81.849,3.704,1.432,0x8da6ab,0,half)
  r.wall([-37.147,74.861],[-36.872,83.719],.201,3.761)
  // The return window looks onto a low alcove.
  m.box(-37.574,.412,81.936,.452,.743,2.43,0x37383a)
  m.box(-37.893,1.263,81.795,.075,1.479,2.644,0x75644d,WOOD)
  m.box(-35.921,1.771,83.644,2.172,3.548,.183,0x999587,STONE,-.261)
  r.block(-35.921,83.644,2.172,.183,-.261,3.524)
  const pit:Pt[]=[[-36.974,75.084],[-36.931,83.441],[-34.933,83.913],[-33.75,81.074],[-32.706,79.613],[-31.859,75.875]]
  m.slab(pit,.024,0xd0bda5,CARPET)
  m.slab(pit,3.49,0x252326,STONE,[],true)
  // The cast faces the glass return at the south end of the pit.
  m.frame(-35.547,.037,79.829,-1.397,()=>albertosaurus(m))
  for(let i=0;i<33;i++){
    const w=.041+rnd()*.311
    specimen(m,rnd,-36.691+rnd()*2.172,.019,75.71+rnd()*6.65,w,w*.716,w*1.28,
      [0x96745f,0xb19272,0x908778][i%3],5)
  }
  tether(r,[[-36.697,83.272],[-35.033,83.661],[-34.144,81.669],[-33.718,79.745],[-32.926,77.663],[-32.363,76.323]])
  r.block(-35.576,79.474,2.813,6.843,-.106,.583,false)
  for(const x of [-36.494,-34.916]){
    m.box(x,3.437,79.047,.052,.084,7.524,ink,STEEL)
    for(const z of [76.2,78.466,80.732,82.746]){
      m.tube([x,3.39,z],[x-.059,3.249,z],.058,.098,ink,9,STEEL)
      m.post(x-.059,3.23,z,.029,.084,0xffdda3,9,.074,LIGHT)
    }
  }
  for(let i=0;i<3;i++){
    const x=-32.084+i*.289,z=77.918+i*.07
    m.box(x,.061+i*.082,z,.323,.083+i*.163,4.63,0x46413b,CARPET,-.18)
    m.box(x-.096,.111+i*.163,z,.038,.024,4.633,0xbbb69e,STEEL,-.18)
  }
  m.box(-31.405,.514,77.965,.32,1.023,4.317,walnut,WOOD,-.18)
  r.block(-31.779,77.931,1.015,4.438,-.18,1.071)
  m.box(-31.354,1.017,77.942,.563,.093,4.129,0xeedeb9,WOOD,-.18)
  for(let i=0;i<6;i++){
    const [x,z]=local(-31.405,77.965,-.18,.084,(i-2.5)*.591)
    specimen(m,rnd,x,1.068,z,.213,.32,.329,0x656157)
  }
  m.box(-32.764,.545,80.559,.168,1.091,1.483,walnut,WOOD,-.366)
  plaque(r,'Albertosaurus',-32.674,.672,80.591,1.241,.65,half-.366)
  r.block(-32.764,80.559,.17,1.494,-.366,1.107)
  galleryCase(r,-27.944,75.451,.872,-half,1018)
  galleryCase(r,-28.387,82.088,2.222,-half-.176,1019)
  m.box(-29.678,1.632,75.232,2.582,1.846,.161,walnut,WOOD)
  plaque(r,'Plates of time',-29.678,1.632,75.323,2.412,1.675)
  soffit(r,-29.836,79.736,4.027,9.531,3.488,2,5)
}
