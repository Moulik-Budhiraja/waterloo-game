// Run from the repo root with Node 24. This inspects the unhosted generators,
// including reserved study patrons, before Room.render consumes their instances.
import {where,interior,navigation,venues} from '../../../../tests/world.mjs'
import {storeys} from '../../../../src/levels.ts'
import {porterPoint,porterLocal,porterGrade} from '../../../../src/porter-plan.ts'
import {porterSkin} from '../../../../src/porter-skin.ts'
import {Batch} from '../../../../src/mesh.ts'
import {plinth} from '../../../../src/arts-quad.ts'
import {Room} from '../../../../src/room.ts'
import {readFileSync} from 'node:fs'

const lib=where('LIB')
console.log('LIB instances',venues.filter(l=>l.b.ref==='LIB').length,'block',lib.b.id,'doors',lib.doors.map(d=>[d.x,d.z,d.w]))
console.log('Letters',porterPoint(plinth.x,plinth.z))
for(const near of [true,false]){
  const m=new Batch(),g=new Batch()
  porterSkin(m,g,lib,{poster:{sign(){}}},near)
  let top=-Infinity
  for(let i=1;i<m.positions.length;i+=3)top=Math.max(top,m.positions[i])
  console.log({near,solid:m.indices.length/3,glass:g.indices.length/3,top,relative:top-porterGrade})
}
const original=Room.prototype.block
let ranges=0
Room.prototype.block=function(x,z,w,d,a,h,...rest){
  if((h===2.235&&d>=.409&&d<=.593)||(d===.603&&[2.26,1.04].includes(h)))ranges++
  return original.call(this,x,z,w,d,a,h,...rest)
}
console.log('level Y ranges bays carrels tubs lowTables gates seats seatedPatrons blackChairs stairs')
for(const n of storeys(lib)){
  ranges=0
  const r=interior(lib,n),count=k=>r.items.entries.get(k)?.length??0
  const points=[...new Set([...r.activity.points.cells.values()].flat())]
  const seats=points.filter(p=>p.seat!==undefined).length
  const users=r.patrons.filter(p=>['study','seated'].includes(p.type)).length
  console.log(n,r.y,ranges,count('stack')+count('lowStack'),count('carrel'),count('seat-tub'),count('table-lounge'),count('gate'),seats,users,count('chair-black'),r.stairs.length)
  if(n===2)for(const p of points.filter(p=>p.product))console.log(p.product,r.toRoom([p.x,p.z]),p.radius)
  if(n===1||n===2){
    const nav=navigation(r,.137)
    console.log('main',nav.main,'lift',nav.lift)
    if(n===1)for(const u of [-23,-18,-13,-9,-4]){
      const zs=Array.from({length:45},(_,i)=>i-22).filter(v=>nav.component([u,v])===nav.main)
      console.log('west',u,zs.join(','))
    }
    else for(const p of [[0,3.2],[-1.51,10.75],[3.5,9.3],[6.468,8.2]])console.log('approach',p,nav.component(p))
  }
}
Room.prototype.block=original
const nh=interior(where('NH'),1),grid=navigation(nh,.137)
console.log('NH',nh.y,grid.main,'lift',grid.lift)
for(const u of [-191,-193,-196,-199,-201,-205]){
  const zs=Array.from({length:22},(_,i)=>i+223).filter(v=>grid.component([u,v])===grid.main)
  console.log('east',u,zs.join(','),porterLocal(...nh.world(u,229)))
}
const bookings=JSON.parse(readFileSync('tools/things/campus-room-registry/calendar.json'))
console.log('Group rooms',bookings.filter(q=>q.code==='LIB').map(q=>[q.label,q.max]))

// Original terrain only. Check built support and clearances separately at runtime.
const {ground}=await import('../../../../tests/world.mjs')
const path=[[-24.087,-1.8],[-28,-1.8],[-53,-30.353],porterLocal(...nh.world(-189.73,229))]
let length=0,minimum=Infinity,maximum=-Infinity
for(let i=1;i<path.length;i++){
  const [x,z]=path[i-1],dx=path[i][0]-x,dz=path[i][1]-z
  const distance=Math.hypot(dx,dz),steps=Math.ceil(distance/.1)
  length+=distance
  for(let j=0;j<=steps;j++)for(let k=-14;k<=14;k++){
    const p=porterPoint(x+dx*j/steps-dz*k*.1/distance,z+dz*j/steps+dx*k*.1/distance)
    const y=ground.raw(...p)
    minimum=Math.min(minimum,y)
    maximum=Math.max(maximum,y)
  }
}
console.log('Inferred tunnel',path,{length,minimum,maximum})
const lower=interior(where('NH'),0),below=navigation(lower,.137)
console.log('NH lower',lower.y,below.main,'lift',below.lift)
for(const u of [-191,-193,-196,-199,-201]){
  const zs=Array.from({length:22},(_,i)=>i+214).filter(v=>below.component([u,v])===below.main)
  console.log('lower east',u,zs.join(','))
}

// Find possible straight stair strips before adding any cuts. Report the
// borrowed, already-expanded grid, not a certified clear flight width.
for(const [room,label,u0,u1,v] of [
  [interior(lib,1),'LIB 1',-23.4,-13.707,-1.8],
  [nh,'NH 1',-199.27,-190.4,229],
  [lower,'NH 0',-199.27,-190.4,229]
]){
  const nav=room===nh?grid:room===lower?below:navigation(room,.137)
  const open=[]
  for(let j=-30;j<=30;j++){
    const z=v+j*.1
    let connected=true
    for(let x=u0;x<=u1;x+=.05)if(nav.component([x,z])!==nav.main){
      connected=false
      break
    }
    if(connected)open.push(+z.toFixed(1))
  }
  console.log('Across',label,u0,u1,open.join(','))
}
