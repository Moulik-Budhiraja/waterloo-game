import {callButtons,calls} from './things/reach-and-press/surfaces.ts'
import {parts} from './things/reach-and-press/fit.ts'
import type {Room} from './room.ts'
import {local,clamp,distSq,type Pt} from './geo.ts'
import {ink,pi,ivory,silver} from './furniture.ts'
import {LIGHT,STEEL,TILE,PLASTER,PAINT,type V} from './mesh.ts'
import {flight} from './stairs.ts'
import {tunnelDrop} from './eng-two-plan.ts'

const cream=0xe5ddd0,green=0x335d58,base=0x514d48

// The west lift reverses its doors at 1823. The large public lift near
// 1831 serves the main floors and never opens on the Coutts passage.
function accessLift(r:Room){
  const {m}=r,n=r.level,x=10.719,z=n?218.998:221.301,yaw=n?pi:0
  const p=r.world(...local(x,z,yaw,0,.703))
  const e={x:p[0],z:p[1],angle:r.yaw+yaw,stops:[0,1],name:'Coutts passage',home:1}
  r.elevators.push(e)
  r.lift??=e
  m.frame(x,0,z,yaw,()=>{
    m.box(0,1.145,0,1.277,2.275,.113,ink)
    for(const s of [-1,1]){
      m.box(s*.288,1.085,.067,.562,2.172,.028,silver,STEEL)
      m.box(s*.608,1.126,.092,.072,2.251,.094,0x656864,STEEL)
    }
    m.box(0,2.228,.097,1.246,.122,.091,0x6b7273,STEEL)
    m.box(0,2.368,.082,.633,.189,.079,green)
    r.label('LIFT 2',0,2.368,.124,.516,.134,0,green,ivory)
    m.box(.771,1.118,.027,.113,.253,.117,ink)
    m.face(.771,1.131,.087,.052,.037,0xffd989,LIGHT)
  })
  const h=n?r.h:2.687
  if(n){
    m.box(x,h/2,219.029,1.796,h,.095,cream,PLASTER)
    m.box(x,h/2,221.299,1.796,h,.108,cream,PLASTER)
  }else{
    m.box(x,h/2,221.247,1.796,h,.095,cream,PLASTER)
    m.box(x,h/2,218.993,1.796,h,.108,cream,PLASTER)
  }
  m.box(9.827,h/2,220.132,.101,h,2.371,cream,PLASTER)
  r.block(x,220.132,1.797,2.33,0,h)
  // Press 12 mm left of centre on the lower pad to clear the tunnel side wall.
  callButtons(r,e,x,z,yaw,n===0?.759:.771,.087,[1.131],.052,.037)
  const button=parts.get(calls.get(e)![0])!
  if(n===0)button.ignoreExteriorPlan=true
  if(n===1){
    // The upper pad projects 56 mm from its jamb, just beyond automatic detection.
    const [u,v]=r.world(x-.771,220.132-2.33/2)
    const jamb=r.barriers.grid.at(u,v)?.find(w=>w.partition?.w===1.797&&w.partition.d===2.33&&distSq(u,v,w.a,w.b)<1e-12)
    if(jamb)button.terminal=jamb
  }
  r.zone('Coutts passage',x,n?217.76:222.946,1.757,2.241)
}

// This is a connection through a short underpass, not a basement floor
// across all of E2. Only the lift and stairwell interrupt the slab above.
export function toCoutts(r:Room){
  const {level:n}=r
  if(n>1)return
  if(n===0){
    r.h=2.559
    r.headroom=(x,z)=>z<224.083?4.7:2.559+rise(z)
  }
  accessLift(r)
  flight(r,{from:[8.746,221.074],to:[8.746,219.024],width:1.774,lower:0,y:n?-tunnelDrop:0,
    rise:tunnelDrop,landing:0,brushed:true,steps:5,edge:0x747975,draw:!n})
  if(n===1)return
  underpass(r)
}

const rise=(z:number)=>.91*clamp((z-224.224)/15.793,0,1)
function underpass(r:Room){
  const {m,outer:P}=r
  r.decks.push((x,z)=>rise(z))
  const vertex=([x,z]:Pt,h=0):V=>[x,h+rise(z),z]
  const panel=(a:Pt,b:Pt,lo:number,hi:number,c:number,kind:number,d=.004)=>{
    const yaw=Math.atan2(a[1]-b[1],b[0]-a[0])
    const p=(p:Pt,h:number)=>vertex(local(...p,yaw,0,-d),h)
    m.quad(p(b,lo),p(a,lo),p(a,hi),p(b,hi),c,kind)
  }
  for(let i=0;i<P.length;i++){
    if(i===3)continue
    const a=P[i],b=P[(i+1)%P.length],h=i===0||i===6||i===7?5.111:2.725
    r.wall(a,b,.083,h)
    panel(a,b,.013,h,cream,PLASTER)
    panel(a,b,0,.127,base,PAINT,.009)
    panel(a,b,.827,.876,green,PAINT,.013)
    if(i<1||i>5)continue
    const yaw=Math.atan2(a[1]-b[1],b[0]-a[0]),len=Math.hypot(b[0]-a[0],b[1]-a[1])
    const hand=(f:number)=>vertex(local(...a,yaw,len*f,-.122),.939)
    m.tube(hand(.002),hand(.998),.031,.031,silver,8,STEEL)
    const mounts=Math.ceil(len/1.8)
    for(let j=0;j<mounts;j++){
      const v=(j+.5)/mounts
      m.tube(hand(v),vertex(local(...a,yaw,len*v,0),.843),.019,.019,ink,6,STEEL)
    }
  }
  const band=(a:Pt,b:Pt,c:Pt,d:Pt,soffit=true)=>{
    m.quad(vertex(a),vertex(b),vertex(c),vertex(d),0xbab7af,TILE)
    if(soffit)m.quad(vertex(d,2.551),vertex(c,2.551),vertex(b,2.551),vertex(a,2.551),0xe6e3db,PLASTER)
  }
  band(P[0],P[1],P[6],P[7],false)
  const a:Pt=[7.771,224.019],b:Pt=[11.636,224.019]
  m.quad(vertex(b,2.551),vertex(P[6],2.551),vertex(P[1],2.551),vertex(a,2.551),0xe6e3db,PLASTER)
  band(P[1],P[2],P[5],P[6])
  band(P[2],P[3],P[4],P[5])
  for(const [x,z,a] of [[9.499,224.765,.423],[7.504,227.692,.554],[5.951,230.902,0],[5.951,234.416,0],[5.931,237.922,0]]){
    const y=rise(z)+2.492
    m.box(x,y,z,1.327,.127,.313,0x8e908b,STEEL,a)
    m.box(x,y-.067,z,1.249,.048,.266,0xfff0d2,LIGHT,a)
  }
  for(const [x,z,a,s] of [[5.929,238.881,pi,'RCH'],[5.923,230.421,0,'ENGINEERING 2']] as const){
    m.box(x,rise(z)+2.282,z,1.697,.321,.08,green)
    r.label(s,x,rise(z)+2.288,z+Math.cos(a)*.043,1.559,.252,a,green,ivory)
  }
  r.zone('Coutts passage',7.661,231.698,8.032,16.801)
}
