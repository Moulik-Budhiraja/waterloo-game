import {label as words,relabel} from './things/localized-text-system/city.ts'
import {Group,MeshBasicMaterial,MeshPhongMaterial} from 'three'
import {flight} from './stairs.ts'
import {Batch,STEEL,WOOD,STONE,LIGHT,TILE,type V} from './mesh.ts'
import {domeCentre,roofLift,roofExit} from './eng-physics-plan.ts'
import {clamp,random,type Pt} from './geo.ts'
import {pi,half,ink,ivory} from './furniture.ts'
import type {Room} from './room.ts'

const Y=roofLift,[X,Z]=domeCentre
const slate=0x534e49,aluminum=0xadb4b6,navy=0x242f50
const iron=0x23272f,cedar=0x84502e
const stairX=-27.225,deckY=.14
function fence(r:Room,a:Pt,b:Pt,y=Y){
  const {m}=r,w=Math.hypot(a[0]-b[0],a[1]-b[1]),n=Math.ceil(w/.155)
  const p=(t:number,h:number):V=>[a[0]*(1-t)+b[0]*t,y+h,a[1]*(1-t)+b[1]*t]
  for(const h of [.114,1.084])m.tube(p(0,h),p(1,h),.049,.049,cedar,5,WOOD)
  for(let j=0;j<=n;j++){
    const t=j/n,rad=j%7===0||j===n?.05:.018
    m.tube(p(t,.013),p(t,1.09),rad,rad,cedar,4,WOOD)
  }
  r.barriers.line(r.world(...a),r.world(...b),.059,r.y+y-.157,r.y+y+1.094,true,r.l)
}

// The telescope is above 402 on a raised concrete drum. Two surfaces
// overlap at the same map coordinates, one on each side of the roof.
function deck(r:Room){
  const m=r.m
  const level=(x:number,u:number,z:number,v:number,y:number)=>{
    r.stairs.push({bottom:r.world(x,(z+v)/2),top:r.world(u,(z+v)/2),lower:4,level:4,
      rise:0,landing:0,width:v-z,y:r.y+y})
  }
  level(-30.214,-26.44,198.775,206.835,0)
  // The west edge of the drum also covers room 404. Keep that
  // portion of the hallway under the dome on the fourth floor,
  // stopping at the north landing of the return stair in 401.
  level(-31.188,-30.199,198.775,202.746,0)
  level(-31.188,-26.44,198.775,203.46,Y)
  level(-30.214,-26.44,203.448,206.835,Y)
  const z0=210.326,z1=206.832
  flight(r,{from:[stairX,z0],to:[stairX,z1],width:1.237,y:deckY,rise:Y-deckY,
    lower:4,level:4,steps:9,landing:0,brushed:true,timber:true,edge:cedar})
  m.box(-28.232,.07,209.492,3.743,.137,5.354,0x9d9791,STONE)
  const [exit,z]=roofExit
  for(const s of [-1,1]){
    m.box(exit+s*.518,1.193,z,.053,2.384,.263,aluminum,STEEL)
  }
  m.box(exit,2.37,z,.984,.059,.263,aluminum,STEEL)
  m.box(exit,2.634,z-.177,1.581,.335,.101,navy,STEEL)
  r.label('Observatory',exit,2.638,z-.234,1.681,.282,pi,navy,ivory)
  r.decks.push((x,v)=>v>z&&x> -30.12&&x< -26.34?deckY*clamp((v-z)/1.03,0,1):undefined)
  for(let j=0;j<6;j++)m.box(exit,.009+j*.022,z+.093+j*.172,1.088,.021,.184,slate,STEEL)
  fence(r,[-30.049,206.817],[-30.049,212.09],deckY)
  fence(r,[-30.049,212.09],[-26.411,212.09],deckY)
  fence(r,[-26.411,212.09],[-26.411,206.83],deckY)
  const rail:Pt[]=[[-29.647,203.16],[-29.647,206.726],[-27.957,206.726]]
  for(let i=1;i<rail.length;i++)fence(r,rail[i-1],rail[i])
  fence(r,[-28.053,203.174],[-28.053,204.983])
  fence(r,[-28.053,204.983],[-26.49,204.983])
  fence(r,[-26.49,204.983],[-26.49,206.767])
  m.box(-28.07,Y-.075,205.862,3.126,.132,1.763,cedar,WOOD)
  m.box(X,Y-.075,204.007,1.572,.132,2.018,cedar,WOOD)
  for(let j=0;j<11;j++)m.box(-28.058,Y-.003,205.058+j*.16,3.111,.017,.154,0xaa7954,WOOD)
  for(let j=0;j<13;j++)m.box(X,Y-.003,203.015+.155*j,1.53,.017,.15,0xaa7954,WOOD)
}

function inside(r:Room){
  const m=r.m
  const n=44,k=9
  const p=(i:number,j:number):V=>{
    const a=(i-.5)*2*pi/n,b=half*j/k
    return [X+Math.sin(a)*2.039*Math.cos(b),Y+2.462+2.038*Math.sin(b),Z+Math.cos(a)*2.039*Math.cos(b)]
  }
  m.post(X,Y-.147,Z,.144,2.061,0x635851,40,2.061,TILE)
  for(let i=0;i<n;i++){
    const a=p(i,0),b=p(i+1,0)
    const lower:V=[a[0],Y,a[2]],upper:V=[b[0],Y,b[2]]
    if(Math.min(i,n-i)>2){
      m.quad(upper,lower,a,b,i%2?0x79483c:0x765049,WOOD)
      m.tube(lower,a,.016,.016,0x46312e,5,STEEL)
      r.barriers.line(r.world(a[0],a[2]),r.world(b[0],b[2]),.068,r.y+Y-.21,r.y+Y+3.813,true,r.l)
    }
    m.tube(a,b,.061,.061,iron,5,STEEL)
    for(let j=0;j<k;j++){
      const u=p(i,j),v=p(i+1,j),t=p(i+1,j+1),w=p(i,j+1)
      if(Math.abs((u[0]+v[0])/2-X)<.481&&u[2]<=Z)continue
      m.quad(v,u,w,t,Math.cos(i*pi/22)>.18?0xa55e42:0x754266,STEEL)
      if(i%2===0)m.tube(u,w,.025,.025,0x492e29,5,STEEL)
    }
  }
  for(const s of [-1,1]){
    m.box(X+s*.767,Y+1.09,Z+1.978,.063,2.181,.301,aluminum,STEEL)
    m.box(X+s*.95,Y+1.746,Z-1.722,.264,.074,.177,s<0?0xe9483b:0x5451d1,LIGHT)
  }
  m.box(X,Y+2.33,Z+1.955,1.583,.236,.315,slate,STEEL)
  r.zone('Gustav Bakos Observatory',X,Z,4.315,4.316)
}

// A small auxiliary monitor shows the object being tracked. Build the
// disk, rings and belts in the same coordinate frame as the instrument.
function objectImage(index:number){
  const m=new Batch(),rnd=random(2043+index)
  for(let i=0;i<66;i++){
    const x=rnd()*.903-.451,z=rnd()*.49-.245
    if(Math.hypot(x,z)>.206)m.face(x,z,0,.004,.004,0xbdc5cd)
  }
  const ring=(r:number,w:number,c:number,from:number,to:number)=>{
    const p=(i:number,r:number):V=>{
      const x=r*Math.cos(i*pi/38),y=.246*r*Math.sin(i*pi/38)
      return [x*.958+y*.29,y*.958-x*.29,.012]
    }
    for(let i=from;i<to;i++)m.quad(p(i,r),p(i+1,r),p(i+1,r+w),p(i,r+w),c)
  }
  if(index===1)ring(.177,.082,0xdcc498,0,38)
  const disc=(x:number,y:number,z:number,w:number,d:number,c:number,steps=44)=>{
    const p=(i:number):V=>[x+w*Math.cos(pi*i*2/steps),y+d*Math.sin(pi*i*2/steps),z]
    for(let i=0;i<steps;i++)m.tri([x,y,z],p(i),p(i+1),c)
  }
  if(index===0){
    disc(0,0,.016,.196,.187,0xe6cdb0)
    for(let i=-8;i<=8;i++){
      const v=.02*i,w=Math.sqrt(1-(v/.187)**2)*.187
      m.face(0,v,.019,2*w,.007+(i%3===0?.006:0),Math.abs(i)===3?0x995d46:0xd3ae84)
    }
    disc(.067,-.064,.021,.046,.021,0xb26548,20)
    for(const [x,y] of [[-.351,-.03],[-.257,-.024],[.237,.023],[.396,.047]])disc(x,y,.023,.007,.007,ivory,7)
  }else if(index===1){
    disc(0,0,.014,.135,.124,0xe5c392)
    for(let i=0;i<4;i++)m.face(0,.026*i,.018,.196,.006,0xb78159)
    ring(.171,.038,0xb58a5b,38,76)
    ring(.211,.049,0xf4ddbb,38,76)
  }else{
    disc(0,0,.016,.19,.19,0xdcdbd5)
    for(let i=0;i<43;i++){
      const a=rnd()*6.28,r=.158*Math.sqrt(rnd()),w=(.006+rnd()*.026)
      disc(Math.cos(a)*r,Math.sin(a)*r,.019+i*.0001,w,w*.731,i%3?0xb3b3b3:0xa4a09a,11)
    }
  }
  return m
}

export function observatory(r:Room){
  deck(r)
  inside(r)
  const {m}=r
  // The twelve-inch tube rotates on two trunnions above the angled fork.
  m.post(X,Y,Z,.102,.337,iron,18,.305,STEEL)
  m.post(X,Y+.102,Z,.873,.221,slate,18,.176,STEEL)
  for(let j=0;j<6;j++){
    const a=j*pi/3
    m.post(X+.273*Math.cos(a),Y+.103,Z+.273*Math.sin(a),.053,.029,aluminum,6,.029,STEEL)
  }
  m.tube([X,Y+.827,Z],[X,Y+1.114,Z-.215],.177,.154,iron,16,STEEL)
  const fork=new Batch(),tube=new Batch()
  fork.tube([-.251,-.416,-.154],[.251,-.416,-.154],.097,.097,navy,14,STEEL)
  for(const s of [-1,1]){
    fork.tube([.248*s,-.416,-.154],[.246*s,0,0],.081,.075,navy,10,STEEL)
    fork.tube([.174*s,0,0],[.314*s,0,0],.116,.116,iron,18,STEEL)
    fork.tube([.319*s,0,0],[.345*s,0,0],.064,.064,aluminum,14,STEEL)
  }
  tube.tube([0,0,.246],[0,0,-.537],.19,.188,navy,30,STEEL)
  for(const z of [.198,-.128,-.519])tube.tube([0,0,z],[0,0,z+.046],.201,.201,iron,28,STEEL)
  tube.tube([0,0,-.546],[0,0,-.566],.173,.174,0x1a2b49,30,STEEL)
  tube.tube([0,0,.246],[0,0,.362],.114,.092,iron,19,STEEL)
  tube.tube([0,0,.339],[0,0,.501],.041,.041,aluminum,17,STEEL)
  tube.tube([0,0,.48],[0,0,.543],.058,.053,ink,13,STEEL)
  tube.tube([-.164,.135,.211],[-.164,.135,-.162],.058,.051,0x292e3d,13,STEEL)
  const material=new MeshPhongMaterial({vertexColors:true,specular:0x9c9ca0,shininess:41})
  const head=new Group(),instrument=tube.mesh(material)
  head.add(fork.mesh(material),instrument)
  head.position.set(X,Y+1.514,Z-.093)
  r.group.add(head)
  const monitor=new MeshBasicMaterial({vertexColors:true})
  const panelX=X-1.218,panelZ=Z-.668
  m.post(panelX,Y,panelZ,1.603,.031,iron,7)
  m.box(panelX,Y+1.698,panelZ,1.017,.602,.081,iron,STEEL,.681)
  m.face(panelX+.027,Y+1.696,panelZ+.034,.959,.546,0x11182a,0,.681)
  const pictures=[0,1,2].map(i=>{
    const mesh=objectImage(i).mesh(monitor,false)
    mesh.position.set(panelX+.036,Y+1.698,panelZ+.046)
    mesh.rotation.y=.681
    mesh.visible=false
    r.group.add(mesh)
    return mesh
  })
  r.cleanup.push(()=>{material.dispose();monitor.dispose()})
  const protectedPart=(x:number,z:number,w:number,d:number,a:number,h:number)=>{
    r.barriers.box(...r.world(x,z),w,d,r.yaw+a,r.y+Y-.09,h+.09,true,r.l)
  }
  protectedPart(panelX,panelZ,1.073,.164,.681,2.011)
  protectedPart(X,Z,.603,.771,0,1.744)
  const [u,v]=r.world(X,Z+.542)
  const objects=['Jupiter','Saturn','the Moon']
  let index=0,target=.341,azimuth=0
  instrument.rotation.x=target
  const point=r.activity.interact(u,r.y+Y,v,words('eng-observatory.action.track-jupiter'),note=>{
    target=[.463,.732,.578][index];azimuth=[.226,-.146,.064][index]
    pictures.forEach((pic,j)=>pic.visible=j===index)
    index=(index+1)%objects.length
    relabel(point,words((['eng-observatory.action.track-jupiter','eng-observatory.action.saturn','eng-observatory.action.moon'] as const)[index]))
    note(216,.026,.111,0)
    note(304,.022,.08,.12)
  },1.742)
  r.activity.animate(dt=>{
    head.rotation.y+=(azimuth-head.rotation.y)*(1-Math.exp(-dt*3.342))
    instrument.rotation.x+=(target-instrument.rotation.x)*(1-Math.exp(-dt*3.5))
  })
}
