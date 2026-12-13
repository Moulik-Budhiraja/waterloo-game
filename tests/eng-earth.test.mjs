import test from 'node:test'
import assert from 'node:assert/strict'
import {local} from '../src/geo.ts'
import {storeys} from '../src/levels.ts'
import {earthCores} from '../src/eng-earth-stairs.ts'
import {where,phys,plan,navigation} from './world.mjs'
import {approaches} from './activity.mjs'
import {walk,floor} from './routes.mjs'
import {walkFlights} from '../tools/survey/walk.mjs'
import {sightlines} from '../tools/survey/sight.mjs'
import {headroom} from '../tools/survey/clearance.mjs'

const l=where('EIT')
const room=n=>floor(l,n)
const route=(n,...points)=>points.map(p=>[...p,'EIT',n])
function both(path,level,exterior){
  walk(path,level,exterior)
  walk(path.slice().reverse(),level,exterior)
}

test('Three public entrances and the outside garden stair reach the correct museum levels',()=>{
  assert.deepEqual(storeys(l),[0,1,2,3,4,5])
  assert.equal(l.doors.length,1)
  assert.equal(l.outlets.length,3)
  const gates=[...l.doors,...l.outlets]
  for(const gate of gates){
    const n=gate.level??1,r=room(n),garden=gate.label==='ROOF GARDEN'
    const [x,z]=r.toRoom([gate.x,gate.z])
    const controls=n===1?[[-20.05,55.70]]:[[-47.844,120.18],[-48.4,109.4],[-50.197,108.227]]
    assert.ok(controls.some(([u,v])=>Math.hypot(u-x,v-z)<.031))
    for(const off of [-.183,0,.183]){
      const p=d=>r.toRoom(local(gate.x,gate.z,gate.yaw,off,d))
      const inside=p(garden?-.58:-2.281),outside=p(garden?1.852:3.718)
      if(!garden){
        const nav=navigation(r,.167)
        assert.equal(nav.component(inside,.163),nav.main)
      }
      both([[...inside,'EIT',n],outside],n,w=>{w.outdoor=phys.outdoor})
    }
  }
  both(route(1,[-20.079,56.15],[-20.611,61.744],[-20.621,67.584],[-21.046,73.733]))
})

test('Both atrium stairs, gallery descent, exterior flight and folded stairs have clear landings',()=>{
  const free=walkFlights('EIT')
  assert.ok(free.length>=12)
  assert.deepEqual(free.filter(t=>t.error),[])
  assert.deepEqual(headroom('EIT').hits,[])
  for(const {x,z,a,w,d,rest,s,top,first,well=0} of earthCores){
    for(let n=first;n<top;n++){
      for(const offset of [-.057,.057]){
        const p=(i,j,up=0)=>[...local(x,z,a,(w+well)*.5*i*s+offset,j),'EIT',n+up]
        both([p(-1,.648),p(-1,-d-rest*.54),p(1,-d-rest*.54,1),p(1,.668,1)])
      }
    }
  }
})

test('All plotted swivel chairs in 1015 face a visible screen, with an accessible apron below',()=>{
  const seats=plan.data.assembly['EIT-1'][3]
  assert.equal(seats.reduce((n,[chairs])=>n+chairs.length,0),155)
  const screen=sightlines('EIT').find(s=>s.owner==='EIT 1015')
  assert.equal(screen.seats,155)
  assert.equal(screen.rays,1395)
  assert.equal(screen.obscured,0)
  both(route(0,[-41.1,101.42],[-38.862,102.36],[-36.04,103.637],[-24.236,104.498],[-21.476,104.498],[-21.52,108.691]))
  const nav=navigation(room(1),.148)
  for(const door of [[-45.285,86.138],[-36.941,88.412]])assert.equal(nav.component(door,.167),nav.main)
})

test('The mine, roof garden, third floor CIM bridge, lifts and public service points join real circulation',()=>{
  both(route(1,[-70.69,109.48],[-49.21,109.48],[-48.134,108.719],[-48.129,106.337],[-37.72,106.337]))
  for(const level of storeys(l)){
    const r=room(level),nav=navigation(r,.168)
    const check=p=>assert.equal(nav.component(p,.207),nav.main,'EIT '+level+' '+p)
    for(const shaft of r.elevators)check(r.toRoom([shaft.x,shaft.z]))
    for(const c of earthCores)if(level>=c.first&&level<=c.top)
      for(const s of [-1,1])check(local(c.x,c.z,c.a,((c.w+(c.well??0))*.5*s),.646))
    for(const {point,positions} of approaches(r))assert.ok(positions.length,level+' '+point.label)
    if(level===1)for(const p of [[-55,109.4],[-68,109.4],[-24.918,113.77],[-28,113.9]])check(p)
    if(level===3)for(const p of [[-36.5,106.1],[-40,99.3],[-50.19,99.87],[1.47,91.66],[-4.318,91.661]])check(p)
    if(level===4)for(const p of [[-60,113.02],[-54,113.1],[-23.78,113.4]])check(p)
  }
})
