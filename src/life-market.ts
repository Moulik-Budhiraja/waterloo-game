import {local,type Pt} from './geo.ts'
import {innerLeaves} from './life-entrance.ts'
import {BOARD,BRICK,CARPET,LIGHT,PANEL,PLASTER,STEEL,STONE,TILE,WOOD} from './mesh.ts'
import {cup,half,ink,ivory,pi,silver} from './furniture.ts'
import {east,expansionAngle as ea,third} from './union-plan.ts'
import {serveHere} from './service.ts'
import type {Room} from './room.ts'

const dark=0x252628,black=0x252426,grey=0x656361,white=0xf0eeea,oak=0xc49b6d,orange=0xe59752,slate=0x393b40
const ceiling=2.606,foodCourt=3.223
const spot=(x:number,z:number)=>east(x,z)
type Stall=[string,Pt,Pt,number,string[]]
const stalls:Stall[]=[
  ['Teriyaki Experience',[-9.004,19.744],[-9.892,11.037],0x271e20,['Chicken|Teriyaki beef|Shrimp','Soba|Udon noodles|Rice']],
  ['Subway',[-8.393,25.292],[-8.947,19.873],0x12653b,['Steak & cheese|Meatball|Veggie','Italian B.M.T.|Turkey|Tuna']],
  ['Pizza Pizza',[-13.224,26.551],[-8.491,25.692],0xe16628,['Pepperoni|Cheese|Deluxe','Wings|Fries|Garlic dip']],
  ['Quesada',[-16.233,27.865],[-13.437,26.799],0xa12125,['Burritos|Tacos|Guacamole','Burrito bowls|Quesadillas|Nachos']],
  ['Masala',[-19.101,29.437],[-16.273,27.897],0x942625,['Masala dosa|Chaat|Samosas','Biryani|Paneer|Chicken']],
  ['Shawarma Hub',[-23.778,32.509],[-19.537,29.662],0x251d21,['Chicken|Beef|Falafel','Wraps|Bowls|Salads']],
  ['Smokehouse',[-34.471,36.576],[-29.389,36.245],0x4b3030,['Chef & the Farmer|Brisket|Burger','Loaded fries|Poutine|Chicken']]
]
// First two counters run longitudinally, the others radiate from the
// curved gallery. Endpoints mark the public edge of the counter.
function stall(r:Room,[name,p,q,color,menu]:Stall,i:number){
  const {m}=r,a=Math.atan2(p[1]-q[1],q[0]-p[0]),w=Math.hypot(p[0]-q[0],p[1]-q[1])
  const x=(p[0]+q[0])/2,z=(p[1]+q[1])/2,h=i<2?ceiling:foodCourt
  const here=(u:number,v:number)=>east(...local(x,z,a,u,v)),yaw=ea+a
  const till=-w*.31
  r.zone(name,...here(0,.576),w,2.286,yaw)
  serveHere(r,name,...here(till,-.019),yaw,.122)
  r.block(...here(0,-1.355),w,2.771,yaw,1.187,false)
  r.block(...here(0,-2.627),w+.151,.243,yaw,3.84)
  r.prop('register',...here(till,-.426),yaw,.981)
  if(i!==4)r.patron('counter',...here(till,-1.156),yaw-.072)
  m.frame(x,0,z,a,()=>{
    m.box(0,h*.5,-2.697,w+.44,h,.232,0x60534a,TILE)
    m.box(0,.473,-2.28,w,.961,.711,0x8e8e87,STEEL)
    m.box(0,.955,-2.284,w+.044,.063,.734,silver,STEEL)
    const n=Math.max(2,Math.round(w/1.359))
    for(let k=0;k<n;k++){
      const ww=(w-.346)/n,mx=ww*(k+.5-n/2)
      m.box(mx,h-1.032,-2.101,ww-.124,.677,.658,0xb4b4ad,STEEL)
      m.box(mx,h-1.047,-1.769,ww-.279,.398,.027,0x2c2c2a)
      m.box(mx,h-1.236,-1.71,ww-.229,.032,.081,silver,STEEL)
      m.box(mx,h-.432,-2.162,ww-.024,.729,.135,ink)
      for(let j=0;j<2;j++)r.label(menu[(k+j)%2],mx,h-.263-j*.328,-2.089,ww-.096,.276,0,k%2?0x253c49:0x343135,ivory,'menu')
    }
    m.box(0,.438,-.385,w,.868,.696,i===6?0x775741:white,i===6?WOOD:PANEL)
    m.box(0,.054,-.381,w,.108,.736,slate,STEEL)
    m.box(0,.833,-.032,w,.101,.042,i===1?0x277452:white)
    m.box(0,.927,-.375,w+.051,.099,.799,i===6?black:white,STONE)
    const width=.604*w
    m.box(.126*w,1.019,-.443,width,.128,.474,silver,STEEL)
    const count=Math.round(width/.315)
    for(let k=0;k<count;k++){
      const u=.126*w+width*((k+.5)/count-.5)
      m.box(u,1.092,-.443,width/count-.037,.05,.391,[0x82a750,0xc67446,0xccab62,0x9ba95e,0xbd533d][k%5])
    }
    for(const s of [-1,1])m.box(.126*w+s*width/2,1.234,-.226,.031,.506,.041,grey,STEEL)
    m.box(.126*w,1.501,-.253,width+.091,.055,.328,silver,STEEL)
    m.box(.126*w,1.468,-.259,width,.025,.207,0xffe9c0,LIGHT)
    r.glass.face(...m.world(.126*w,1.244,-.205),width,.513,0xa6bdbe,0,yaw)
    const sign=Math.min(3.363,w*.84)
    if(i===1){
      // The canopy and illuminated sign stand proud of the sandwich case.
      m.box(0,h-.201,.671,w-.334,.419,1.801,0x12633c,PLASTER)
      m.box(0,h-.409,.613,w-.297,.037,1.715,white,PANEL)
      m.box(-.08,h-.218,1.567,1.857,.398,.142,0x125a34)
      r.label('SUB',-.485,h-.218,1.641,.917,.487,0,0x125a34,0xffbd17)
      r.label('WAY',.296,h-.218,1.641,.943,.487,0,0x125a34,0xffffff)
      for(let j=0;j<3;j++)m.post(-1.976+1.967*j,h-.458,.851,.047,.077,0xffdcaa,10,.077,LIGHT)
    }else{
      m.box(0,h-.239,-.408,sign+.067,.454,.143,color)
      r.label(name,0,h-.239,-.332,sign,.426,0,color,white,'shop')
    }
    m.box(0,h+.451,-1.264,w+.239,.921,3.443,i===6?oak:white,i===6?WOOD:PANEL)
    m.box(0,h-.023,-1.046,w-.18,.048,.069,0xfff3dc,LIGHT)
    for(const s of [-1,1]){
      const u=s*(w/2-.081)
      m.box(u,h/2,i===1?-2.133:-1.281,.149,h,i===1?1.054:2.772,black,TILE)
      if(i!==1)m.box(u,h/2,.117,.17,h,.046,black,TILE)
    }
    for(let j=0;j<2;j++)cup(m,w*.464,.978+.08*j,-.279)
  })
}
function orangeColumn(r:Room,x:number,z:number,w:number,d:number,a:number){
  const {m}=r
  m.frame(x,0,z,a,()=>{
    m.box(0,ceiling/2,0,w,ceiling,d,orange,PLASTER)
    for(const side of [-1,1]){
      m.frame(0,0,side*d*.5,side>0?0:pi,()=>{
        for(let j=0;j<5;j++){
          const t=j*.094+.207,dx=Math.min(.119*(5-j)/3,.155,w*.42)
          for(const s of [-1,1])m.tube([0,t-.077,.004],[dx*s,t+.041,.004],.009,.009,white,5)
        }
        m.box(0,.296,.006,.017,.558,.013,white)
      })
    }
    m.frame(.5*w+.003,0,0,half,()=>{
      for(const [i,c] of [...'BRUBAKERS'].entries())r.label(c,0,2.371-i*.232,.002,.189,.231,0,orange,black)
    })
  })
  r.block(...spot(x,z),w,d,ea+a,ceiling)
}
function corridor(r:Room){
  const {m}=r
  // The low acoustic tile ceiling terminates by the glass vestibule.
  m.box(-3.349,ceiling+.059,21.908,6.704,.118,24.774,white,PANEL)
  for(let i=0;i<12;i++){
    const z=10.159+2.122*i
    m.box(-3.32,ceiling-.024,z,4.667,.041,.071,0xfff9e8,LIGHT)
  }
  for(let i=0;i<4;i++)m.box(-5.913+i*1.359,ceiling-.003,21.908,.012,.006,24.774,0x8d8880)
  orangeColumn(r,-6.175,19.094,.434,.602,.101)
  orangeColumn(r,-6.471,26.485,1.13,.532,.089)
  m.box(-6.681,ceiling/2,26.183,.034,ceiling,.098,ink,STEEL)
  const z=30.683
  for(const v of [28.842,32.524]){
    m.box(-1.196,ceiling/2,v,2.45,ceiling,.136,0x262932,PANEL)
    m.box(-1.196,1.079,v,2.455,.021,.154,black,STEEL)
    m.box(-2.341,1.284,v,.113,2.358,.144,grey,STEEL)
    r.wall(spot(-2.415,v),spot(0,v),.068,ceiling)
  }
  for(const a of [-1,1]){
    const v=z+1.479*a
    r.glass.face(...m.world(-2.39,1.156,v),.82,2.272,0x859794,0,ea-half)
    r.wall(spot(-2.39,z+1.064*a),spot(-2.39,z+1.884*a),.043,2.276)
    for(const h of [.08,1.042,2.259])m.box(-2.39,h,v,.078,.069,.834,black,STEEL)
    for(const dz of [1.055,1.854])m.box(-2.39,1.184,z+a*dz,.089,2.386,.092,black,STEEL)
  }
  m.box(-2.391,2.436,z,.121,.34,3.711,black)
  r.label('EXIT',-2.459,2.433,z,.478,.232,-half,0x27765c,white)
  r.label('↑    Food Court',-2.011,1.711,28.763,.632,.279,pi,slate,ivory)
  m.horizontal(-2.161,.018,z,4.216,3.46,0x56534f,CARPET)
  for(const v of [14.018,26.237,32.587]){
    m.box(-3.638,2.468,v,.463,.228,.079,0x297560,PLASTER)
    r.label('EXIT',-3.638,2.468,v-.042,.445,.199,pi,0x20634e,ivory)
  }
}
function pickup(r:Room){
  const {m}=r
  const x=-26.748,z=34.579,a=.584
  m.frame(x,0,z,a,()=>{
    m.box(0,1.631,-.484,5.743,3.262,.486,oak,BOARD)
    m.box(0,.428,0,3.786,.856,.792,white,PANEL)
    m.box(0,.891,0,3.869,.076,.823,0x303030,STONE)
    m.box(0,.045,0,3.824,.097,.806,black,STEEL)
    for(let j=-2;j<=2;j++){
      const u=j*.744
      m.box(u,.477,.403,.732,.739,.024,white,PANEL)
      m.box(u+.274,.743,.429,.096,.026,.043,grey,STEEL)
      m.box(u,1.496,-.206,.563,.647,.052,silver,STEEL)
      r.label('PICK UP   '+(j+3),u,1.516,-.177,.54,.156,0,white,black)
    }
    m.box(0,2.289,-.156,3.886,.662,.142,white,PANEL)
    r.label('BRUBAKERS',0,2.292,-.079,3.643,.635,0,white,black,'shop')
    m.box(1.323,1.172,-.042,.711,.476,.309,black,STEEL)
    r.label('MOBILE ORDERS',1.328,1.214,.122,.608,.184,0,black,white)
    for(let j=0;j<4;j++)m.box(-.881,1.003+.091*j,.04,.613,.094,.401,black)
  })
  r.block(...spot(x,z),5.689,1.187,ea+a,3.251)
}
function marketPosts(r:Room){
  const {m}=r
  const columns:Pt[]=[[-19.289,29.641],[-24.409,33.594],[-32.016,36.527],[-35.483,40.262],
    [-28.361,38.702],[-30.834,44.679],[-31.657,51.09],[-37.672,45.382],[-15.351,36.472],[-21.527,42.651]]
  for(const [i,[x,z]] of columns.entries()){
    const full=i===4||i===5||i===6||i===8||i===9
    const h=full?third-.248:i===3?3.296:4.173
    m.post(x,-.016,z,h+.016,.304,full||i===3?0xb9b7af:i===1?white:orange,20,.304,PLASTER)
    if(full){
      for(let j=0;j<4;j++)m.post(x,.144+j*1.826,z,.011,.307,0x9a9994,18,.307,STONE)
    }
    r.barriers.circle(...r.world(...spot(x,z)),.308,r.y-.071,h+.076,true)
  }
  m.frame(-24.409,0,33.594,.966,()=>{
    m.box(0,2.044,.257,.451,3.787,.101,white)
    r.label('PICK UP',0,2.748,.311,.373,.127,0,white,black)
    r.label('HERE',0,2.522,.311,.379,.191,0,white,black)
    m.box(0,2.174,.311,.344,.423,.025,0xeab847)
    r.label('MOBILE',0,1.816,.311,.369,.131,0,white,black)
    r.label('ORDERS',0,1.656,.311,.369,.131,0,white,black)
  })
  m.frame(-35.483,0,40.262,1.847,()=>{
    m.box(0,1.671,.256,.434,1.059,.129,black)
    for(const [j,q] of ['Campus Dentist','Pharmacy','Study Lounge','Bike Centre','WUSA Thrift','Turnkey Desk','Great Hall'].entries()){
      r.label(q,-.011,2.109-j*.133,.326,.388,.084,0,black,white)
    }
  })
  // Suspend lamps and cross-beams over the open crescent. The east
  // half is covered by the low roof above the dining tables.
  for(const [i,j] of [[4,5],[5,6],[6,7],[4,9],[8,9],[5,9]]){
    const [x,z]=columns[i],[u,v]=columns[j],a=Math.atan2(z-v,u-x)
    const d=Math.hypot(u-x,v-z)
    m.box((x+u)/2,7.636,(z+v)/2,d,.41,.322,0xc3bfb6,PLASTER,a)
    for(const k of [.29,.713]){
      const X=x+(u-x)*k,Z=z+(v-z)*k
      m.post(X,6.704,Z,.798,.028,grey,6)
      m.post(X,6.59,Z,.161,.128,silver,8,.08,STEEL)
      m.post(X,6.407,Z,.194,.149,0xfff7df,10,.126,LIGHT)
    }
  }
}
function queue(r:Room,path:Pt[]){
  const {m}=r
  for(const [k,[x,z]] of path.entries()){
    m.post(x,0,z,.048,.171,black,12,.116,STEEL)
    m.post(x,.039,z,.924,.026,black,7,.026,STEEL)
    m.post(x,.927,z,.124,.043,black,9,.043,STEEL)
    if(k===0)continue
    const [u,v]=path[k-1]
    m.box((x+u)/2,.976,(z+v)/2,Math.hypot(x-u,z-v),.056,.017,black,0,Math.atan2(z-v,u-x))
    r.wall(spot(x,z),spot(u,v),.039,1.042,false)
  }
}
// The rear of the food court looks into the terrace between the older
// SLC and PAC. This short air lock follows the original campus grid.
function courtEntrance(r:Room){
  const {m}=r
  const center=-24.772,door=-12.966,west=-26.634,east=-22.893
  const high=2.717
  const wall=(x:number,z:number,w:number,d:number,c:number,k=BRICK)=>{
    m.box(x,high/2,z,w,high,d,c,k)
    r.block(x,z,w,d,0,high)
    m.box(x,.077,z,w+.011,.151,d+.021,0x544a40,STEEL)
  }
  m.box(center,high+.06,-14.311,3.817,.134,5.948,white,PANEL)
  wall(west,-14.147,.186,6.278,0x97705a)
  wall(east,-14.147,.186,6.278,0x926047)
  wall(-28.758,-11.144,4.301,.173,0x90634b)
  wall(-21.469,-11.144,2.912,.173,0xd5963e,PLASTER)
  m.box(-29.991,1.202,-11.037,.923,2.407,.102,0xe2dfcc,STEEL)
  m.box(-30.283,1.108,-10.961,.194,.046,.066,black,STEEL)
  m.box(-28.384,1.438,-10.961,.561,.856,.193,0x902a22,STEEL)
  m.box(-28.384,1.447,-10.855,.405,.615,.041,0x873331,STEEL)
  r.label('FIRE',-28.384,1.746,-10.828,.341,.162,0,0x8f2c27,white)
  m.box(-27.399,1.237,-11.042,1.032,2.428,.099,0xe3dfce,STEEL)
  m.box(-27.713,1.112,-10.965,.186,.057,.063,black,STEEL)
  m.box(center-.58,2.781,-8.854,11.867,.157,4.771,white,PANEL)
  for(let i=0;i<4;i++)for(let j=0;j<2;j++){
    const x=-29.547+i*2.519,z=-10.473+2.33*j
    m.post(x,2.664,z,.052,.085,0xffe8b4,10,.087,LIGHT)
  }
  for(const s of [-1,1]){
    const gutter=center+s*1.366
    r.wall([center+s*.904,door],[center+s*1.878,door],.067,high)
    r.glass.face(gutter,1.112,door,.884,1.919,0xb8c7be)
    for(const x of [.894,1.783])m.box(center+s*x,1.356,door,.082,high,.122,dark,STEEL)
    for(const y of [.105,.981,2.132])m.box(gutter,y,door,.886,.08,.127,dark,STEEL)
    m.post(center+1.123*s,2.622,-14.833,.112,.132,0xfff4d9,12,.127,LIGHT)
  }
  m.box(center,2.12,door,3.573,.086,.123,dark,STEEL)
  r.glass.face(center,2.411,door,3.528,.481,0xa39f88)
  m.box(center,2.658,door,3.532,.12,.128,dark,STEEL)
  m.box(center,2.444,door+.037,.562,.249,.191,0x6e3625)
  r.label('EXIT',center,2.444,door+.138,.471,.223,0,0x772721,0xffb881)
  m.horizontal(center,.023,-14.516,3.552,5.114,0x474644,CARPET)
  innerLeaves(r,center,door,0,-half,'Food court inner door')
  const names=['PAPER','RECYCLING','ORGANICS','GARBAGE']
  for(let j=0;j<3;j++)m.post(-27.824-j*1.214,2.585,-10.693,.083,.094,0xffecac,10,.084,LIGHT)
  m.box(-21.645,1.954,-11.027,1.527,1.032,.084,0x66833c)
  r.label('Fresh print 0',-21.645,1.954,-10.981,1.5,1.008,0,ivory,ink,'art')
  for(let i=0;i<4;i++){
    const x=-22.378+.477*i,c=[0x52678b,0x4d6686,0x477145,0x2e3434][i]
    m.box(x,.534,-10.641,.466,1.069,.697,0x2e2d2b,STEEL)
    m.box(x,1.131,-10.878,.472,.174,.25,c)
    m.box(x,1.145,-10.622,.274,.076,.207,0x18191a)
    r.label(names[i],x,.917,-10.285,.422,.11,0,0x2e2d2b,ivory)
  }
  r.block(-21.661,-10.641,1.899,.736,0,1.207)
}

export function lifeMarket(r:Room){
  courtEntrance(r)
  const {m}=r
  r.zone('Brubakers Food Court',...spot(-16.417,28.727),23.685,11.339,ea+.441)
  const [x,z]=east(0,0)
  m.frame(x,0,z,ea,()=>{
    stalls.forEach((s,i)=>stall(r,s,i))
    corridor(r)
    pickup(r)
    marketPosts(r)
    queue(r,[[-6.306,17.443],[-6.546,19.048],[-6.645,20.681]])
    queue(r,[[-6.143,22.348],[-6.287,23.883],[-6.472,25.457]])
    queue(r,[[-16.913,29.912],[-18.423,30.726],[-19.763,31.528]])
    queue(r,[[-20.541,32.453],[-21.185,32.989],[-22.276,33.727]])
  })
}
