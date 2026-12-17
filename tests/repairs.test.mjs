import test from 'node:test'
import assert from 'node:assert/strict'
import {plan,labels,where} from './world.mjs'
import {Room} from '../src/room.ts'
import {buildInterior} from '../src/interiors.ts'
import {actions} from './activity.mjs'
import {evacuation,shop,Repairs,incident} from '../src/repairs.ts'
import {CityState} from '../src/city-state.ts'

function room(phase,fitted=false){
  const r=new Room(where(shop),plan,labels,1)
  r.repair=phase;r.fitted=fitted
  buildInterior(r)
  return r
}
test('Lester part barriers and four seat actions track the rebuild',()=>{
  for(const phase of [undefined,'alarm','fire','secured','offer','helper','inspection','open']){
    const r=room(phase),broken=['fire','secured'].includes(phase)
    function hit(u,v,h){
      const [x,z]=r.world(u,v)
      return r.barriers.blocked(x,r.y+h,z,.025,.03)
    }
    assert.equal(hit(0,-4.487,1.94),phase!=='fire',phase)
    assert.ok(hit(-1,-4.487,1.94))
    assert.equal(hit(-1.303,-1.147,1.3),!broken,phase)
    assert.equal(hit(.704,.63,.18),phase!=='offer'&&phase!=='helper',phase)
    const seats=actions(r).filter(q=>q.seat!==undefined&&Math.hypot(q.x-502.6725,q.z+635.4164)<.85)
    assert.equal(seats.length,!phase||phase==='inspection'||phase==='open'?4:0)
  }
})
test('both residents pass through the door and clear the damaged furniture',()=>{
  const r=room('fire')
  for(const i of [0,1]){
    for(let t=0;t<12;t+=.025){
      const {pos:[x,z]}=evacuation(i,t)
      assert.ok(!r.barriers.blocked(x,r.y+.17,z,.29,1.65),[i,t,r.toRoom([x,z])].join(' '))
    }
    assert.equal(evacuation(i,12).walking,false)
  }
})
test('a saved job pays at most once, including contractor fallback',()=>{
  for(const helper of [true,false]){
    let save
    const store={getItem:()=>save,setItem:(_,s)=>save=s}
    const state=new CityState(store)
    state.data.lester=incident()
    const city={state,p:{x:0,z:0},life:{},crowd:{}},rooms={live:new Map(),phys:{}}
    const repairs=new Repairs(city,rooms)
    repairs.tick(12);repairs.tick(7)
    assert.equal(repairs.job.phase,'offer')
    repairs.assign(helper)
    city.state=new CityState(store)
    if(helper){repairs.finish();assert.equal(city.state.data.cash,45);repairs.job.step=3;repairs.finish()}
    else repairs.tick(13)
    repairs.finish()
    assert.equal(repairs.job.budget,0)
    assert.equal(repairs.job.phase,'inspection')
    repairs.tick(6)
    assert.equal(repairs.job.phase,'open')
    assert.ok(city.state.purchase('bowl'))
    assert.equal(new CityState(store).data.cash,helper?63:33)
  }
})

test('an empty kit slot and no conflicting job are required, and the door lets people out',()=>{
  const state=new CityState(),p={x:0,z:0},rooms={live:new Map(),phys:{}}
  const city={state,p,life:{},drive:{},otherDuty:()=>false,crowd:{encounters:{}}}
  const repairs=new Repairs(city,rooms),r=room('fire')
  state.data.lester=incident()
  rooms.active=r
  repairs.access()
  assert.equal(rooms.phys.closure,undefined)
  rooms.active=undefined
  repairs.access()
  const [x,z]=r.world(1.92159,4.91)
  const out=rooms.phys.closure.adjust(x,12.92,z,.3,1.56)
  assert.ok(r.toRoom(out)[1]>5.45)
  assert.ok(repairs.available())
  state.data.work={kind:'message'}
  assert.ok(!repairs.available())
  delete state.data.work
  state.purchase('tea')
  assert.ok(!repairs.available())
  assert.equal(state.data.item.type,'tea')
})
