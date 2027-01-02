import {test} from 'node:test'
import assert from 'node:assert/strict'
import {walk,floor,SimulatedRooms} from './routes.mjs'
import {plan,where,labels,phys,venues,interior} from './world.mjs'
import {Physics,Walker} from '../src/physics.ts'
import {Chase} from '../src/camera.ts'
import {surveys,builtDesks} from '../tools/survey/desk-lines.mjs'
import {publicUse} from '../tools/survey/public-use.mjs'
import {neighbouringSeats} from '../tools/survey/seat-spacing.mjs'
import {storeys} from '../src/levels.ts'

function both(key,level,route){
  const path=route.map(([x,z])=>[x,z,key,level])
  walk(path)
  walk(path.toReversed())
}

test('desk surfaces agree with rows independently picked in the QNC tour',()=>{
  const backWallDistances={'1501':[.875,1.725,2.55,3.55],'1506':[2.425,3.775,5.05],
    '1507':[1.7,3.175,4.475],'2501':[1.975,4.075,5.95]}
  for(const s of surveys.filter(q=>q.ref==='QNC')){
    const room=floor(where(s.ref),s.level),desks=builtDesks(room,s)
    const measured=backWallDistances[s.id]
    assert.equal(desks.length,measured.length)
    for(const [j,d] of desks.entries())assert.ok(Math.abs(d-measured[j])<.098,s.id+' row '+j+' at '+d)
  }
})

test('each QNC teaching aisle reaches its corridor in both directions',()=>{
  both('QNC',1,[[22.59,15.15],[22.59,12.54],[22.11,12.54],[22.11,7.56]])
  both('QNC',1,[[28.05,15.15],[28.05,12.75],[27.40,12.75],[27.40,7.85]])
  both('QNC',1,[[10.62,-6.52],[10.62,-4.47],[11.119,-4.47],[11.119,1.49]])
  both('QNC',2,[[16.95,-6.828],[16.95,-4.354],[11.186,-4.354]])
})

test('the reader can cross the old vestibule line on LIB 3 and call the elevator at the door',()=>{
  both('LIB',3,[[.066,-19.566],[.066,-21.717]])
  const w=new Physics(plan),s=new SimulatedRooms(w,labels),p=new Walker(),cam=new Chase()
  w.outdoor=phys.outdoor
  const r=floor(where('LIB'),6)
  s.enter(r)
  const at=(u,v)=>{
    const [x,z]=r.world(u,v)
    p.teleport(x,w.height(x,z),z,0)
  }
  at(-2.637,.65)
  assert.equal(s.liftAvailable(p),false)
  at(-4.571,.65)
  assert.equal(s.liftAvailable(p),true)
  for(const n of [7,8,9,10,3,2,1,6]){
    s.choose(n,p,cam)
    assert.equal(s.active.level,n)
    assert.ok(s.liftAvailable(p))
  }
})

test('the widened back landing in UTD 105 connects both ends to the stairs',()=>{
  for(const x of [31.498,33.55])both('UTD',2,[[32.524,10.07],[32.524,8.264],[x,8.264],[x,6.88]])
})

test('all public seats and controls have a usable approach and space for their occupants',()=>{
  let seats=0,actions=0
  const misses=[],overlaps=[]
  for(const l of venues)for(const n of storeys(l)){
    const r=interior(l,n),result=publicUse(r,.18,1)
    seats+=result.seats
    actions+=result.actions
    if(result.misses.length)misses.push(result)
    const {close}=neighbouringSeats(r,.44)
    if(close.length)overlaps.push({name:result.name,floor:n,close})
  }
  assert.deepEqual(misses,[])
  assert.deepEqual(overlaps,[])
  assert.ok(seats>28000&&actions>4000)
})
