import test from 'node:test'
import assert from 'node:assert/strict'
import {plan,labels,where} from './world.mjs'
import {Room} from '../src/room.ts'
import {buildInterior} from '../src/interiors.ts'
import {actions} from './activity.mjs'
import {evacuation,shop,clerk,Repairs,incident} from '../src/repairs.ts'
import {english,fixed} from '../src/things/localized-text-system/screen.ts'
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

for(const step of [1,3])test(`facing away at Lester step ${step} keeps the localized direction without doing work or claiming pay`,()=>{
  const state=new CityState(),r=room('helper',step===3),notices=[]
  state.data.lester={...incident(),phase:'helper',kit:'helper',step}
  state.money={post:()=>assert.fail('unexpected payment')}
  const before=structuredClone(state.data)
  const city={state,p:{x:501.3462,y:r.y,z:-634.7029,grounded:true},cam:{yaw:2},life:{visible:()=>true},
    drive:{},crowd:{selected:[]},notify:q=>notices.push(q),elapse:()=>assert.fail('unexpected work')}
  const repairs=new Repairs(city,{active:r,live:new Map(),phys:{}})
  const face=fixed('interaction.repairs.face')
  assert.equal(repairs.prompt(),english(face))
  assert.equal(repairs.act(),true)
  assert.deepEqual(notices,[face])
  assert.deepEqual(state.data,before)
})

for(const retry of ['table','clerk'])test(`refused Lester wage survives reload and can be claimed once at the ${retry}`,()=>{
  let saved=null,checkpoint
  const store={getItem:()=>saved,setItem:(_,text)=>{saved=text}}
  const state=new CityState(store),r=room('helper',true),rooms={active:r,live:new Map(),phys:{}}
  const p={x:501.3462,y:r.y,z:-634.7029,grounded:true},notices=[],elapsed=[],posts=[]
  const city={state,p,cam:{yaw:-1.077},life:{visible:()=>true},drive:{},otherDuty:()=>false,
    crowd:{selected:[],encounters:{active:new Map()}},near:()=>true,notify:q=>notices.push(typeof q==='string'?q:english(q)),
    elapse:(minutes,reason)=>{elapsed.push([minutes,reason]);return true}}
  const wallet={flush:()=>true,post(reason,cents,party){
    posts.push([cents,party])
    if(posts.length===1)return false
    city.state.data.cash+=cents/100
    checkpoint=structuredClone(city.state.data)
    return true
  }}
  state.money=wallet
  const job=state.data.lester={...incident(),phase:'helper',kit:'helper',step:2}
  const memory=state.remember(clerk)
  memory.trust=2
  const repairs=new Repairs(city,rooms)
  assert.equal(repairs.act(),true)
  assert.equal(state.data.lester,job)
  assert.deepEqual(job,{...incident(),phase:'helper',kit:'helper',step:3})
  assert.equal(state.data.people[clerk],memory)
  assert.deepEqual([state.data.cash,state.data.jobs,memory.trust],[45,0,2])
  assert.deepEqual(posts,[[3000,'Lester']])
  assert.equal(notices.length,1)
  assert.match(notices[0],/Payment failed/)
  assert.equal(state.data.history.length,0)
  city.state=new CityState(store)
  city.state.money=wallet
  assert.deepEqual(repairs.job,job)
  repairs.assign(false)
  assert.equal(repairs.job.kit,'helper')
  assert.equal(repairs.prompt(),'Retry $30 payment')
  if(retry==='clerk'){
    rooms.active=undefined
    city.crowd.selected=[{id:clerk,x:p.x,z:p.z-1}]
    city.cam.yaw=0
    assert.equal(repairs.prompt(),'Retry $30 payment')
  }
  assert.equal(repairs.act(),true)
  repairs.act();repairs.finish()
  assert.deepEqual(elapsed,[[20,'repair']])
  assert.deepEqual(posts,[[3000,'Lester'],[3000,'Lester']])
  for(const d of [checkpoint,city.state.data,new CityState(store).data]){
    assert.deepEqual([d.cash,d.jobs,d.people[clerk].trust],[75,1,3])
    assert.deepEqual(d.lester,{...incident(),phase:'inspection',step:3,kit:'installed',budget:0,paid:true})
  }
  assert.equal(city.state.data.history.length,1)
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
