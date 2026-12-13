// North is to the left in the published CANCOM floor plans. The two buildings
// share a coordinate frame, level elevations, an atrium wall and real doorways.
import type {Room} from './room.ts'
import {flight,guard,stopAtEnd} from './stairs.ts'
import {local,boxRing,random,type Pt,type Ring} from './geo.ts'
import {Batch,GLASS,LIGHT,TILE,PANEL,CARPET,PAINT,PLASTER,STONE,STEEL,SLATS,WOOD,UPHOLSTERY,TERMINAL,tint,type V} from './mesh.ts'
import {pi,half,ivory,ink,amber,silver,oak,red,book,cup} from './furniture.ts'

const smoke=0x414549,iron=0x282d30,metal=0xb3b9ba,paper=0xe5e4e0,raw=0xb6b4b2,charcoal=0x35383e
const scarlet=0xcf2334,carmine=0xb91d2b,cream=0xeae8df,led=0xfff7dc
const liftHeight=(n:number)=>n===1?0:4.48+4.43*(n-2)
export const floorY=(r:Room,n:number)=>liftHeight(n)-liftHeight(r.level)
export function longLight(r:Room,x:number,z:number,l:number,y=r.h-.143,a=0){
  const b=r.m
  b.box(x,y,z,l,.094,.154,0x767978,STEEL,a)
  b.box(x,y-.054,z,l-.05,.03,.11,led,LIGHT,a)
}
export function screen(r:Room,x:number,z:number,w:number,a=0,h=r.h,y=0,slab=.062){
  const m=r.m,panels=Math.max(1,Math.round(w/1.548))
  const pw=w/panels
  m.frame(x,y,z,a,()=>{
    for(const height of [slab*.5,h-.071])m.box(0,height,0,w,height<.4?slab:.142,.12,smoke,STEEL)
    for(let i=0;i<=panels;i++)m.box(i*pw-w*.5,h*.5,0,.031,h,.069,0x778287,STEEL)
    m.box(0,1.247,0,w,.038,.037,0xdfe5e4)
    for(let i=0;i<panels;i++)m.box((i+.5)*pw-w*.5,1.309,0,pw*.91,.014,.027,0xe4ebe9)
  })
  r.glass.face(x,y+h*.5,z,w,h,0xc2dce2,0,a)
  if(Math.abs(y)<.08)r.wall(local(x,z,a,-w*.5,0),local(x,z,a,w*.5,0),.053,h)
}
const bridgeL=-1.51,bridgeR=4.02
type Turn={floor:number,at:number,sign:number,z0:number,z1:number}
const turns:Turn[]=[
  {floor:2,at:-5.755,sign:-1,z0:29.228,z1:31.091},
  {floor:3,at:bridgeR,sign:1,z0:31.091,z1:29.228},
  {floor:4,at:bridgeL,sign:-1,z0:31.091,z1:29.228},
  {floor:5,at:bridgeR,sign:1,z0:31.091,z1:29.228},
  {floor:6,at:bridgeR,sign:1,z0:26.079,z1:24.234}
]
function turningStair(r:Room,turn:Turn){
  const {m}=r,{floor,at,sign,z0,z1}=turn
  const y=floorY(r,floor),w=1.667,h=2.215,run=3.942,depth=2.019
  const X=at+run*sign,M=X+sign*depth*.5,Z=(z0+z1)/2
  const d=Math.abs(z0-z1)+w,far=X+sign*depth,side=Math.sign(z1-z0)
  flight(r,{from:[at,z0],to:[X,z0],width:w,lower:floor,y,rise:h,landing:0,steps:7,level:floor})
  flight(r,{from:[X,z1],to:[at,z1],width:w,lower:floor,y:y+h,rise:h,landing:0,steps:7,level:floor+1})
  m.box(M,y+h-.178,Z,depth,.358,d,scarlet,PAINT)
  m.box(M,y+h-.02,Z,depth-.068,.047,d-.134,0xa09e9d,TILE)
  m.box(M,y+h-.366,Z,depth-.285,.023,d-.41,led,LIGHT)
  m.box(far,y+h+.441,Z,.146,1.379,d+.239,scarlet,PAINT)
  m.box(far-sign*.156,y+h+.942,Z,.034,.037,d-.14,silver,STEEL)
  for(const j of [-1,1]){
    m.box(M,y+h+.444,Z+j*d/2,depth+.046,1.384,.155,scarlet,PAINT)
    m.box(M-sign*.029,y+h+.933,Z+j*(d/2-.153),depth-.112,.045,.049,silver,STEEL)
    m.box(M,y+h+.476,Z+j*(d/2+.074),.017,1.316,.021,0xa81822)
  }
  if(r.level!==floor&&r.level!==floor+1)return
  const abs=r.y+y+h
  const wall=(a:Pt,b:Pt,high=1.24)=>{
    r.barriers.line(r.world(...a),r.world(...b),.086,abs-.28,abs+high,true,r.l)
    r.marks.push([...r.world(...a),...r.world(...b),high])
  }
  wall([far,Z-d/2],[far,Z+d/2])
  for(const j of [-1,1])wall([far,Z+j*d/2],[X,Z+j*d/2])
  // The landing switches the detailed floor behind the player as they turn.
  // Keep the whole platform level, including each end beyond the handrail.
  r.stairs.push({bottom:r.world(M,Z-side*d/2),top:r.world(M,Z+side*d/2),width:depth+.003,lower:floor,y:abs,rise:0,landing:0})
  // Approaching the wrong flight at the switchback is prevented by the centre divider.
  const gap=Z+(r.level===floor?1:-1)*side
  wall([X,gap-.786],[X,gap+.786],1.19)
}
// These are actual cantilevers. At the back of the project rooms the
// glazing sits 1.6 m beyond the main atrium edge. Their flat roofs can
// also be seen from the levels immediately above.
export function pods(n:number):Pt[]{
  if(n<3||n>5)return []
  const bays:Pt[]=[[-32.126,-24.046],[-23.349,-15.244],[-14.543,-6.457]]
  if(n===4)bays.push([10.395,18.484],[19.19,23.062])
  return bays
}
function podFronts(r:Room,f:number,y:number,h:number){
  const {m}=r,t=22.11,back=23.69,border=0x292d32
  for(const [lo,hi] of pods(f)){
    const x=(lo+hi)*.5,w=hi-lo,z=(t+back)*.5,d=back-t
    m.box(x,y-.197,z,w,.39,d+.21,border,PAINT)
    m.horizontal(x,y+.006,z,w-.045,d,0x807b75,CARPET)
    m.box(x,y+h-.146,z,w,.283,d+.219,border,PAINT)
    m.box(x,y+.47,back,w,.952,.256,border,PAINT)
    m.box(x,y+h-.631,back,w,1.254,.246,border,PAINT)
    for(const X of [lo+.105,hi-.102]){
      m.box(X,y+h*.5,z,.209,h,d+.203,border,PAINT)
      m.box(X,y+h*.5,z-.129,.221,h-.381,d-.244,0xc0c1bf,PLASTER)
      if(f===r.level)r.wall([X,t-.18],[X,back],.103)
    }
    const count=Math.round(w/1.975)
    for(let j=1;j<count;j++)m.box(lo+j*w/count,y+h*.5,back,.062,h,.163,0x181b20,STEEL)
    r.glass.face(x,y+h*.5-.131,back,w,h-1.626,0x879aa4,0,0)
    if(f===r.level){
      r.wall([lo,back],[hi,back],.128)
      longLight(r,x,z-.403,w-.642,r.h-.322)
    }else{
      m.box(x,y+1.85,t-2.078,w,h,.122,0xb9b9b3,PLASTER)
      for(let j=0;j<count;j++){
        const a=lo+(j+.5)*w/count
        m.box(a,y+.71,z-.587,1.411,.081,.791,oak,WOOD)
        m.box(a,y+.914,z+.03,.433,.593,.154,0x45484c,PAINT)
      }
    }
  }
}
// The lit west wall spans the two-storey entrance. The lower quiet
// classroom and the RoboHub face it through a continuous concrete frame.
function lightWall(r:Room,base:number){
  const {m}=r,x=-19.581,z=32.724,w=27.109,d=w/7
  // The illuminated wall spans two occupied floors. Include the board
  // projecting toward the hall in the clearance on both sides.
  if(r.level<=2){
    r.wall([x-w/2,z],[x+w/2,z],.102,8.645+base)
    r.wall([x-13.54,z-.164],[x-8.968,z-.164],.118,8.58+base)
  }
  m.frame(x,base,z,pi,()=>{
    m.box(0,4.326,0,w,8.645,.139,0x969691,PAINT)
    for(let j=0;j<7;j++)for(let i=0;i<4;i++){
      const X=(j-3)*d,y=1.093+i*2.146,pale=(i+j)%2===0
      m.box(X,y,.069,d-.014,2.129,.039,pale?0xf0eddb:0xb7b9b7,pale?LIGHT:GLASS)
      if(!pale)m.tri([X-d*.498,y-1.062,.092],[X+d*.498,y-1.062,.092],[X+d*.498,y+1.062,.092],0xc8c9c4)
    }
    // Timber honour wall just inside the University Avenue doors.
    m.box(11.295,4.309,.147,4.683,8.583,.126,0x9e7252,WOOD)
    for(let i=0;i<28;i++)m.box(9.017+i*.166,4.31,.218,.009,8.57,.013,0x886040,WOOD)
    m.box(11.297,1.421,.235,4.697,.96,.059,0x4b5058,PAINT)
    r.label('WATERLOO ENGINEERING',11.284,1.433,.277,3.721,.433,0,0x454956,ivory)
    for(let i=0;i<4;i++)for(let j=0;j<11;j++){
      const X=9.647+i*1.058
      for(let k=0;k<3;k++)m.box(X,2.487+j*.392-k*.065,.233,.711-.041*((j+k*5+i)%7),.026,.034,0xe1d8c4)
    }
    m.box(0,8.663,-.847,w,.562,2.094,0x25282b,PAINT)
    m.box(0,8.419,.119,w,.087,.111,0x181a1d)
  })
  if(r.level===1){
    screen(r,-28.116,22.19,8.247)
    m.box(-28.132,4.032,22.237,8.448,.496,.518,raw,STONE)
    m.box(-28.132,.082,22.211,8.387,.157,.239,raw,STONE)
    for(const x of [-32.52,-23.704,-14.903,-6.109]){
      m.box(x,2.194,22.199,.705,4.428,.721,raw,STONE)
      r.block(x,22.199,.697,.729,0,4.437)
    }
    r.zone('Engineering 7 Atrium',-24.017,27.847,20.711,10.481)
    r.patron('talk',-24.887,30.013,.376)
    r.patron('talk',-24.424,31.118,pi+.523)
    r.patron('browse',-11.706,23.506,pi)
  }
  for(let i=0;i<4;i++){
    m.box(-19.17,base+4.468+i*1.377,21.902,26.619,.052,.112,0x505153,STEEL)
    for(let j=0;j<16;j++){
      const x=-31.625+j*1.657
      if(!i){
        m.box(x,base+8.307,22.656,.134,.212,.143,ink)
        m.box(x,base+8.201,22.692,.079,.017,.084,led,LIGHT)
      }
    }
  }
  // Low rectangular benches alternate red and charcoal cushions. The
  // illuminated wall sits beyond the first run and its wide half-landing.
  for(const [x,z,paint] of [[-14.815,26.323,0x51585a],[-8.826,31.801,scarlet]]){
    m.frame(x,base,z,0,()=>{
      for(const i of [-1,1])for(const j of [-1,1])m.box(i*.981,.169,j*.311,.049,.327,.048,silver,STEEL)
      m.box(0,.298,0,2.246,.107,.784,ink,STEEL)
      m.box(0,.407,0,2.314,.181,.828,paint,UPHOLSTERY)
      m.box(0,.607,.193,2.298,.379,.222,paint,UPHOLSTERY)
    })
    if(r.level===1){
      r.block(x,z,2.305,.861,0,.784,false)
      for(const s of [-.74,0,.74])r.seat(x+s,z-.149,pi)
    }
  }
}
export function redStairs(r:Room){
  const {m,level}=r,base=floorY(r,1)
  const north=-32.83,south=24.91,east=22.18,west=34.48,cx=(north+south)/2,cz=(east+west)/2
  const l=south-north,d=west-east,edge=0x303135
  lightWall(r,base)
  const roof=base+32.313
  // Angled, north-facing roof lights from the longitudinal section.
  for(let i=0;i<8;i++){
    const x=north+i*l/8,dx=l/8,h=2.11
    m.quad([x,roof,east],[x+dx,roof+h,east],[x+dx,roof+h,west],[x,roof,west],0xf5f3eb,PANEL)
    m.quad([x,roof,east],[x,roof,west],[x,roof+h,west],[x,roof+h,east],0xc8deec,LIGHT)
    m.box(x,roof-.151,cz,.211,.423,d+.11,cream,STEEL)
    for(let j=0;j<4;j++)m.box(x,roof+h*.5,east+.059+j*d/3,.051,h,.086,smoke)
    for(const z of [east,west])m.box(x+dx/2,roof+.645,z,dx,3.341,.21,0xcfd7d9,STEEL)
  }
  // Room walls at upper storeys are seen from across the void.
  for(let f=1;f<=7;f++){
    const y=floorY(r,f),rise=f===7?4.661:f===1?4.48:4.43
    const left=north,right=f===2?-5.755:south
    const span=right-left,mid=(left+right)/2
    if(f===1){
      if(level>1){
        floorPattern(r,y)
        m.box(cx,y+1.943,east-.077,l,3.938,.122,0x6b757d,GLASS)
        m.box(cx,y+2.182,west+.15,l,4.436,.087,0xd9d7cf,PLASTER)
        m.box(north-.058,y+2.187,cz,.128,4.465,d,0x647581,GLASS)
        m.box(south+.073,y+2.187,cz,.128,4.465,d,0x737978,GLASS)
        m.box((south-5.755)*.5,y+4.368,cz,south+5.59,.233,d,0xd4d2cf,STEEL)
      }
      continue
    }
    for(const side of [-1,1]){
      const x=side===1?right:left
      m.box(x+side*.054,y-.253,cz,.246,.526,d+.19,0x6f7779,STEEL)
      if(side<0||f!==2)guard(r,x,y,cz,d,half)
      else {
        guard(r,x,y,25.199,6.038,half)
        guard(r,x,y,33.279,2.402,half)
      }
      if(f!==level){
        m.box(x+side*1.213,y-.116,cz,2.427,.212,d,0xa6a9a7,TILE)
        m.box(x+side*2.423,y+rise*.5,cz,.13,rise,d,0x5d6569,GLASS)
        longLight(r,x+side*1.216,cz,7.53,y+rise-.621,half)
      }
    }
    if(f===2&&level!==2){
      m.box((south-5.755)*.5,y-.131,cz,south+5.59,.266,d,0xb2b5b3,TILE)
      for(const z of [east,west])m.box((south-5.755)*.5,y+2.222,z,south+5.59,4.521,.168,0x747e83,GLASS)
      m.box(south,y+2.222,cz,.134,4.49,d,0x8b98a0,GLASS)
    }
    podFronts(r,f,y,rise)
    // Wrap each end of the bridge with dark spandrels and luminous project rooms.
    for(const [z,side] of [[east,-1],[west,1]]){
      m.box(mid,y-.282,z,span,.565,.268,f===2&&side<0?raw:edge,f===2?STONE:PAINT)
      let parts=f===2?[[left,right]]:f===7&&side===1?[[left,right]]:[[left,bridgeL],[bridgeR,right]]
      if(side<0)for(const [x,u] of pods(f)){
        parts=parts.flatMap(([a,b])=>x>=b||u<=a?[[a,b]]:[[a,x],[u,b]].filter(([i,j])=>j-i>.018))
      }
      for(const [lo,hi] of parts) {
        const size=hi-lo,X=(hi+lo)*.5
        const count=Math.max(1,Math.round(size/1.59))
        if(f===level){
          if(side<0&&!(f===2&&X< -6.04))screen(r,X,z+side*.103,size,0,Math.min(rise,r.h))
        }
        else{
          m.box(X,y+.242,z+side*2.39,size,.493,4.676,0x9da09a,TILE)
          m.box(X,y+rise*.524,z+side*4.675,size,rise,.149,0x8c8680,PLASTER)
          for(let j=0;j<count;j++){
            const a=lo+(j+.5)*size/count
            if(j%4===1)longLight(r,a,z+side*2.143,3.13,y+rise-.691)
            if(j%3===1){
              m.box(a,y+.88,z+side*1.08,1.638,.721,.789,0xa19480,WOOD)
              m.box(a,y+1.431,z+side*1.053,.63,.39,.14,ink)
              m.box(a,y+1.437,z+side*.984,.576,.353,.051,0xc7b4a0,LIGHT)
              if(j%2===0)m.box(a+.72,y+1.45,z+side*2.11,.829,1.923,.228,smoke)
            }
          }
          r.glass.face(X,y+rise*.5,z+side*.343,size,rise,0xaabbc8,0,0)
        }
        if(f===2&&side===-1){
          for(let j=0;j<5;j++)m.box(lo+j*size/4,y+1.824,z,.426,4.813,.476,raw,STONE)
        }else{
          m.box(X,y+.59,z,size,1.201,.327,edge,PAINT)
          m.box(X,y+rise-.651,z,size,1.32,.322,edge,PAINT)
          for(let j=0;j<=count;j++) {
            const a=lo+j*size/count
            m.box(a,y+.637,z-side*.171,.019,1.289,.018,0x18191a)
            m.box(a,y+rise-.633,z-side*.171,.019,1.265,.018,0x18191a)
            if(j%4===0||j===count)m.box(a,y+rise*.51,z,.294,rise,.37,edge,PAINT)
          }
          if((f+side)%3===0)m.box(lo+size*.417,y+rise*.514,z,size*.165,rise*.562,.336,edge,PAINT)
        }
      }
      if(f!==level&&f>2&&!(f===7&&side>0))m.box((bridgeL+bridgeR)/2,y+rise*.5,z+side*1.22,bridgeR-bridgeL,rise,.138,0x606b71,GLASS)
    }
    if(f<3)continue
    const end=f===7?27.145:west
    const center=(end+east)/2,spanZ=end-east
    m.box((bridgeL+bridgeR)*.5,y-.322,center,bridgeR-bridgeL,.657,spanZ+.094,0xb0b7b7,STEEL)
    m.box((bridgeL+bridgeR)*.5,y-.669,center,bridgeR-bridgeL-.338,.04,spanZ-.283,0xe7ebf1,LIGHT)
    m.horizontal((bridgeL+bridgeR)*.5,y+.012,center,bridgeR-bridgeL,spanZ+.12,0xafaead,TILE)
    if(f===7)guard(r,(bridgeL+bridgeR)*.5,y,end,bridgeR-bridgeL)
    for(const [x,side] of [[bridgeL,-1],[bridgeR,1]]){
      const list:number[]=[]
      for(const tr of turns){
        if(tr.sign!==side)continue
        const z=tr.floor===f?tr.z0:tr.floor+1===f?tr.z1:0
        if(z)list.push(z)
      }
      let prev=east
      for(const z of list.sort((a,b)=>a-b)){
        if(z-0.8335-prev>.03)guard(r,x,y,(z-0.8335+prev)/2,z-0.8335-prev,half)
        prev=z+0.8335
      }
      if(end-prev>.036)guard(r,x,y,(end+prev)/2,end-prev,half)
    }
    if(f===3){
      const a=-5.755,b=bridgeL
      m.box((a+b)/2,y-.162,31.091,b-a,.339,1.711,scarlet,PAINT)
      for(const sign of [-1,1])guard(r,(a+b)/2,y,31.091+sign*0.834,b-a,0,scarlet,.144)
    }
  }
  entranceFlight(r,base)
  for(const t of turns)turningStair(r,t)
  if(level===1){
    stopAtEnd(r,[-5.755,31.154],1.882,half)

  }
}
export function floorPattern(r:Room,y:number){
  const m=r.m
  // The entry floor has large inlaid letters, a rectilinear grey pattern and
  // small, contrasting inset tiles. Preserve the grid right across the hall.
  m.horizontal(-4.056,y+.005,28.325,61.868,12.151,0xb0adab,41)
  const letters:number[][][]=[
    [[0,0,.257,1],[.257,1,.5,.381],[.5,.381,.73,1],[.73,1,1,0]],
    [[0,1,.494,0],[.494,0,1,1],[.2,.617,.8,.617]],
    [[0,0,1,0],[.5,0,.5,1]],
    [[0,1,0,0],[0,0,1,0],[0,.492,.74,.492],[0,1,1,1]],
    [[0,1,0,0],[0,0,.776,0],[.776,0,1,.14],[1,.14,1,.421],[1,.421,.792,.547],[.792,.547,0,.547],[.498,.547,1,1]],
    [[0,0,0,1],[0,1,1,1]],
    [[0,.114,0,.884],[0,.884,.181,1],[.181,1,.819,1],[.819,1,1,.884],[1,.884,1,.114],[1,.114,.819,0],[.819,0,.181,0],[.181,0,0,.114]]
  ]
  letters.push(letters[6])
  let x=-30.121
  for(const [i,form] of letters.entries()){
    const w=i===0?3.121:2.153
    for(const [x0,z0,x1,z1] of form){
      const a=(x1-x0)*w,b=(z1-z0)*2.683,d=Math.hypot(a,b)
      m.horizontal(x+(x0+x1)*w*.5,y+.0093,26.389+(z0+z1)*1.342,d+.261,.37,0xbcb9b4,TILE,Math.atan2(-b,a))
    }
    x+=w+.571
  }
}
// The first stair has 16 treads, a 3.33 m landing and another 10 treads.
// The turn to level 3 runs back alongside it, 1.93 m to the right.
function entranceFlight(r:Room,base:number){
  const z=31.154,w=1.822,u=-12.108,v=-8.781,h=4.48*16/26
  const m=r.m
  flight(r,{from:[-16.97,z],to:[u,z],width:w,lower:1,y:base,rise:h,edge:scarlet,steps:8,landing:0,level:1})
  flight(r,{from:[v,z],to:[-5.755,z],width:w,lower:1,y:base+h,rise:4.48-h,edge:scarlet,steps:5,landing:0,level:2})
  // The first flight is boxed to the floor. Only the landing and
  // upper run overhang the bench behind.
  for(const sign of [-1,1]){
    const edge=z+sign*(w*.5+.027)
    m.quad([-16.968,base,edge],[u,base,edge],[u,base+h+.071,edge],[-16.968,base+.071,edge],scarlet,PAINT)
    for(let j=1;j<4;j++){
      const height=h*j/4
      m.box(-16.97+j*1.2154,base+height*.5,edge+sign*.007,.014,height,.027,carmine)
    }
  }
  m.box(u-.041,base+h*.5,z,.077,h,w,scarlet,PAINT)
  if(r.level===1)r.wall([u,z-w*.5],[u,z+w*.5],.044,h-.117)
  m.box((u+v)*.5,base+h-.17,z,v-u+.03,.336,w,scarlet,PAINT)
  m.box((u+v)*.5,base+h-.018,z,v-u,.035,w-.066,raw,TILE)
  for(const s of [-1,1]){
    m.box((u+v)*.5,base+h+.49,z+s*w*.5,v-u+.04,1.28,.133,scarlet,PAINT)
    m.box((u+v)*.5,base+h+.924,z+s*(w*.5-.129),v-u,.042,.044,silver,STEEL)
    if(r.level<=2)r.barriers.line(r.world(u,z+s*w*.5),r.world(v,z+s*w*.5),.072,r.y+base+h-.217,r.y+base+h+1.115,true,r.l)
  }
  if(r.level<=2)r.stairs.push({bottom:r.world(u-.004,z),top:r.world(v+.004,z),width:w,lower:1,y:r.y+base+h,rise:0,landing:0})
}

// Stair E is a stack of four parallel straight flights. Every landing
// opens onto the same return gallery, along the right of the well.
export function blackStairs(r:Room){
  if(r.level<2)return
  const {m,level}=r,x=-.701,top=44.81,bottom=54.028
  const left=-5.825,right=1.552,front=42.107,rear=56.876
  for(let f=2;f<=6;f++){
    const y=floorY(r,f)
    if(f!==level){
      for(const z of [front-1.179,rear+1.179])m.box(-.769,y-.196,z,10.338,.382,2.36,raw,STONE)
      m.box(2.815,y-.214,49.49,2.545,.42,14.833,raw,STONE)
      m.box(4.108,y+2.054,49.49,.156,4.493,14.833,0x8e9697,GLASS)
      longLight(r,2.798,49.39,11.047,y+3.776,half)
    }
    if(f>2){
      for(const X of [left,right]){
        m.box(X,y-.23,49.49,.208,.455,rear-front,raw,STONE)
        guard(r,X,y,49.49,rear-front,half)
      }
      for(const z of [front,rear]){
        const u=z===rear&&f===6?right:x-.94
        if(u>left)guard(r,(left+u)*.5,y,z,u-left)
        if(u<right)guard(r,(x+.94+right)*.5,y,z,right-x-.94)
      }
      for(const [a,b] of [[front,top],[bottom,rear]]){
        m.box(x,y-.156,(a+b)*.5,2.125,.317,b-a+.023,0xb0aeae,TILE)
        for(const s of [-1,1])guard(r,x+s*.981,y,(a+b)*.5,b-a,half)
      }
    }
    if(f<6){
      flight(r,{from:[x,bottom],to:[x,top],width:1.771,lower:f,y,rise:4.43,edge:0x2b2b2e,brushed:true,landing:2.54,steps:13})
    }
  }
  if(level===2)stopAtEnd(r,[x,top],1.892,0)
  const y=floorY(r,6)+4.115
  m.box((left+right)*.5,y,49.49,right-left,.122,rear-front,paper)
  for(const X of [-4.472,-2.612,-.721,.712])longLight(r,X,49.49,12.945,y-.19,half)
}
