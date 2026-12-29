// Run from the source root with Node 24. The proposed axes are for fit tests only.
import assert from 'node:assert/strict'
import {plan,ground,where,interior,navigation} from '../../../../tests/world.mjs'
import {storeys} from '../../../../src/levels.ts'
import {alWorld} from '../../../../src/arts-plan.ts'
import {porterPoint,porterLocal} from '../../../../src/porter-plan.ts'
import {load} from '../../wishlist.mjs'
import osm from '../spec-campus-indoor-route-network/ways.json' with {type:'json'}

const round=n=>Number(n.toFixed(3))
const codes=['ML','EV1','AL','TC','SCH','HH','NH','LIB']
const arts=osm.ways.filter(w=>w.area==='arts')
const points=id=>arts.find(w=>w.id===id).points
const rooms=new Map()
const record=(tag,value)=>console.log(tag,JSON.stringify(value))
record('consumers',load().filter(i=>i.deps.includes('south-campus-tunnels')).map(i=>i.id))
record('controls',arts.length)
for(const code of codes){
  const l=where(code),r=interior(l,code==='AL'?0:1)
  rooms.set(code,r)
  record(code,[l.b.id,storeys(l),round(r.y),r.elevators.map(e=>[round(e.x),round(e.z),e.stops])])
}
const existing=plan.layouts.flatMap(l=>l.joints??[])
const joins=existing.filter(j=>codes.includes(j.owner.b.ref)&&codes.includes(j.peer.b.ref))
const paths=plan.paths.filter(p=>p.ends.some(e=>codes.includes(e.owner.b.ref)))
record('inSetJoints and incident decks',[joins.length,paths.length])
for(const j of existing.filter(j=>j.owner.b.ref==='NH'||j.owner.b.ref==='EV2')){
  record('preserve',[j.owner.b.ref,j.level,j.peer.b.ref,j.to,...[j.x,j.y,j.z,j.w].map(round)])
}

const [k,ml]=points(187712346),[ev]=points(49785860)
const j=alWorld(27.4,4.51),[,,bend,turn]=points(368682714)
const [east,west]=points(368682710),[sch]=points(139814054)
const [hh]=points(383816289)
const bank=rooms.get('TC').elevators[0],dx=east[0]-west[0],dz=east[1]-west[1]
const t=((bank.x-west[0])*dx+(bank.z-west[1])*dz)/(dx*dx+dz*dz)
assert(t>0&&t<1)
const spur=[west[0]+t*dx,west[1]+t*dz]
const nh=rooms.get('NH').world(-189.73,229)
const axes={
  M:[ml,k], E:[k,ev], A:[k,alWorld(-.45,23.1),alWorld(27.4,23.1),bend,j],
  B:[j,alWorld(22.82,4.51)], T:[j,turn,points(187712344)[1],west],
  C:[west,spur,east], L:[spur,[bank.x,bank.z]], S:[east,sch],
  H:[...points(383816286),hh],
  N:[porterPoint(-24.087,-1.8),porterPoint(-28,-1.8),porterPoint(-53,-30.353),nh]
}
record('NH end in LIB',porterLocal(...nh).map(round))
record('J and TC spur',[j.map(round),spur.map(round)])

// This checks straight swept strips. Turn caps, excavation and slab cuts need
// the physical meshes. Plan.floor can return building floors or site grading.
record('fields',['axis','metres','raw minimum','finished plan minimum','plan minimum outside buildings','samples'])
for(const [key,line] of Object.entries(axes)){
  let length=0,raw=Infinity,floor=Infinity,outside=Infinity,samples=0
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],a=line[i][0]-x,b=line[i][1]-z
    const distance=Math.hypot(a,b),n=Math.ceil(distance/.10)
    length+=distance
    for(let m=0;m<=n;m++)for(let h=-14;h<=14;h++){
      const u=x+a*m/n-b*h*.10/distance,v=z+b*m/n+a*h*.10/distance
      const y=plan.floor(u,v)
      raw=Math.min(raw,ground.raw(u,v))
      floor=Math.min(floor,y)
      if(!plan.at(u,v)?.b.visit)outside=Math.min(outside,y)
      samples++
    }
  }
  record('strip',[key,round(length),round(raw),round(floor),isFinite(outside)?round(outside):null,samples])
  if(key==='N')assert.equal(round(length),46.051)
  if(key==='S')assert.equal(round(length),45.428)
}
// Compare section limits near two trial faces without changing the terrain.
for(const [code,station] of [['ML',31.1],['ML',32],['EV1',26.2]]){
  const r=rooms.get(code)
  let min=Infinity
  for(let i=0;i<=100;i++)for(let h=-14;h<=14;h++){
    const d=.08+i*.10,a=station+h*.10
    const p=code==='ML'?r.world(-30.216-d,a):r.world(a,-17.118-d)
    min=Math.min(min,plan.floor(...p))
  }
  record('face trial',[code,station,round(min),round(min-2.44)])
}
record('trial layout',[Object.keys(axes).length,Object.keys(axes).length*2])
for(const [code,rise] of [['TC',5.515-2.103],['SCH',4.935-2.103],['HH',6.015-1.113],['LIB',2.614+1.340],['NH',2.115+1.340]]){
  const steps=Math.ceil(rise/.175),flights=Math.ceil(steps/18)
  record('stair',[code,round(rise),steps,flights,round((steps-flights)*.28+(flights-1)*1.5)])
}

// The grid floods accessible centres from the first entrance or lift.
// A member of this component may still be in an office or behind a door.
const probes={
  ML:points(383913809),EV1:[...points(1216582208),...points(368776167).slice(0,4)],
  AL:[[16.4,4.4],[13,4.02],[7.7,4.02],[4.6,4.25],[3.25,4.28],[2.325,6.90]],
  TC:[west,east,[bank.x,bank.z]],SCH:points(187709344),HH:points(383816289),
  LIB:[[-23,-14],[-23,-1.8],[-13.707,-1.55]],NH:[[-198.85,229],[-190.4,229]]
}
for(const [code,list] of Object.entries(probes)){
  const r=rooms.get(code),grid=navigation(r,.137)
  record('grid',[code,grid.main,list.map(p=>{
    const uv=['AL','LIB','NH'].includes(code)?p:r.toRoom(p)
    return [...uv.map(round),grid.component(uv)]
  })])
}

// Existing approaches only, before any of the specified work.
const {walk}=await import('../../../../tests/routes.mjs')
for(const [code,line] of Object.entries({
  AL:probes.AL,
  EV1:[[28.85,-10.8],[28.85,4.9],[28.85,12.5]],
  SCH:[[13.877,20.526],[13.889,25.186],[13.85,28.5]],
  NH:[[-198.85,229],[-191,229]],
  LIB:[[-13.707,-1.55],[-23,-1.55]]
})){
  for(const path of [line,line.toReversed()]){
    const route=path.map(([u,v])=>[u,v,code,rooms.get(code).level])
    const {p}=walk(route)
    record('walk',[code,path.at(-1),round(p.y)])
  }
}
