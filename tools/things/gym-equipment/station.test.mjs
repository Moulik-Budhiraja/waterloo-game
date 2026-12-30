import test from 'node:test'
import assert from 'node:assert/strict'
import {Station,tracks,motion,stride,approach} from '../../../src/things/gym-equipment/station.ts'

const events=(s,name)=>s.history.filter(e=>e.event===name).map(e=>e.time)
const start=(k,actor='player')=>{const s=new Station(k);assert.ok(s.begin(actor));return s}
test('approach and clearance boundaries',()=>{
  assert.deepEqual([0,384,385,1770,1771].map(approach),[300,300,301,1383,Infinity])
  for(const gap of [-3,-2,5,6]){
    const s=start('bike')
    s.gap=gap;s.advanceTo(750)
    assert.equal(s.phase,gap>=-2&&gap<=5?'work':'idle')
    if(s.phase==='idle')assert.deepEqual(events(s,'vacated'),[650])
  }
})
for(const [i,k] of Object.keys(tracks).entries())test(k+' markers and interruption',()=>{
  const s=start(k),S=[750,750,750,750,2290,2590,1150,750,1150,1277,600][i]
  assert.equal(s.begin('resident'),false)
  s.advanceTo(S-1);assert.equal(s.phase,'entry')
  s.advanceTo(S);assert.deepEqual(events(s,'commit'),[S])
  assert.deepEqual(events(s,'contact'),[[550,550,550,550,1590,550,450,550,450,1277,300][i]])
  if(k==='punching-bag')return
  const end=S+[1800,1000,1000,2500,1500,1500,1500,1500,1500,1000][i]
  s.advanceTo(end-1);assert.equal(s.cycles,0)
  s.advanceTo(end+1);s.end();s.advanceTo(end+5000)
  assert.equal(s.cycles,1);assert.equal(s.phase,'idle')
  assert.equal(events(s,'finish').length,1)
})
test('cardio drive, lead-in, power loss before load and retry',()=>{
  for(const [i,t] of [0,250,500,750,1000].entries()){
    assert.deepEqual(motion('bike',t).pedal.map(Math.round),[[155,50],[320,215],[485,50],[320,-115],[155,50]][i])
    assert.deepEqual(motion('elliptical',t).tray.map(v=>Math.round(v)||0),[[270,-250],[360,0],[270,250],[180,0],[270,-250]][i])
  }
  assert.deepEqual([0,450,900].map(t=>motion('treadmill',t).belt),[0,270,1080])
  assert.deepEqual([0,150,300].map(t=>stride(t).z),[-360,0,360])
  assert.equal(motion('rower',700).seat,480)
  assert.ok(Math.abs(motion('rower',1000).handle-375)<1)
  const s=start('treadmill')
  s.advanceTo(549);s.power=false;s.advanceTo(900);s.power=true;s.advanceTo(1000)
  assert.ok(s.begin('player'));s.advanceTo(1750);assert.deepEqual(events(s,'commit'),[1750])
})
test('blocked stack freezes and returns unloaded',()=>{
  const s=start('cable-machine');s.stackStop=90;s.advanceTo(1600)
  assert.deepEqual(events(s,'blocked'),[1100]);assert.equal(motion(s.kind,s.elapsed).stack,90)
  s.stackStop=Infinity;s.advanceTo(2400);assert.equal(s.cycles,0);assert.equal(s.phase,'idle')
})
test('unroll and bag hit or miss without a queued punch',()=>{
  const m=new Station('mat');m.rolled=true;m.begin('player');m.advanceTo(1150)
  assert.deepEqual(events(m,'contact'),[450]);assert.equal(m.phase,'idle');assert.equal(m.rolled,false)
  for(const offset of [0,50]){
    const s=start('punching-bag');s.sleeveOffset=offset;s.advanceTo(599);assert.equal(s.punch(),false)
    s.advanceTo(700);s.punch();s.advanceTo(1040)
    assert.deepEqual(events(s,offset?'miss':'hit'),[840]);assert.deepEqual(events(s,'recovery'),[960])
    assert.equal(s.angle,offset?0:12);assert.equal(s.cycles,offset?0:1)
    s.advanceTo(1840);assert.equal(s.angle,0)
  }
})
test('resident owns the bike through departure, then reset and cancel',()=>{
  const s=start('bike','resident');s.advanceTo(1);assert.equal(s.begin('player'),false)
  s.advanceTo(1751);s.end();s.advanceTo(2101);assert.equal(s.phase,'reset')
  assert.equal(s.begin('player'),false);s.advanceTo(3000);assert.deepEqual(events(s,'reset'),[2901])
  s.begin('player');s.advanceTo(3549);s.end();assert.deepEqual(events(s,'contact'),[550])
})
test('missing and broken cradles with no commit',()=>{
  const s=new Station('dumbbell-rack');s.empty=true;assert.equal(s.begin('player'),false)
  s.empty=false;s.begin('player');s.advanceTo(1149);s.support=false;s.advanceTo(1150)
  assert.deepEqual(events(s,'commit'),[]);assert.equal(s.phase,'idle')
})

import {bind} from '../../../src/things/gym-equipment/binding.ts'
import {furniture} from '../../../src/things/furniture-asset-contract/index.ts'
import {createInventory} from '../../../src/things/inventory-and-ownership/index.ts'
import {DamageModel} from '../../../src/things/damage-model/model.ts'
for(const k of Object.keys(tracks))test(k+' Furniture reservation and original custody',()=>{
  const inventory=createInventory(),damage=new DamageModel()
  const api=furniture(new AbortController().signal,{inventory,damage})
  const place={city:'Waterloo',room:'CIF',level:1,xyz:[0,0,0],q:[0,0,0,1],anchor:'bay',support:'floor'}
  const h=bind(api,inventory,k,{key:k,provider:'gym/'+k,revision:1,place,owner:'venue',permitted:['player','resident']},
    {room:()=>({instance:k,support:{id:'floor',ancestors:[],pose:{center:[0,0,0],rotation:[0,0,0,1]},gap:p=>p[1]},
      connected:true,obstacles:[],route:()=>true,required:[]}),perform:()=>true,dismount:()=>{}})
  const id=h.handle.id
  const evidence={profile:'adult',minute:720,level:true,reach:true,clear:true,stance:true}
  const point=api.points(id,'player','use',evidence).find(p=>p.id==='exercise')
  assert.equal(point.reason,'ready')
  const {token}=api.reserve({id,actor:'player',producer:'gym-equipment',operation:'entry',target:'exercise',expected:point.expected},evidence)
  assert.ok(token)
  assert.ok(api.contact(token,{...evidence,confirmed:true,target:'exercise',actor:'player'}).ok)
  if(k==='dumbbell-rack')assert.equal(inventory.get(id).gross,169000)
  assert.ok(h.ready())
  const ids=h.children()
  assert.ok(h.transfer('player','hold'))
  for(const id of ids)assert.equal(inventory.get(id).holder,'player')
  assert.ok(h.transfer('player','return'))
  assert.ok(h.ready())
  for(const id of ids)assert.equal(inventory.get(id).owner,'venue')
  h.handle.release();api.clear()
})

import {dropWeight} from '../../../src/things/gym-equipment/recovery.ts'
import {PhysicsService} from '../../../src/things/physics-and-ragdoll/service.ts'
test('blocked cradle, gravity, inventory restore and authorized return',()=>{
  const k='dumbbell-rack',p={key:k,provider:'gym/'+k,revision:1,owner:'venue',permitted:['player','resident'],
    place:{city:'Waterloo',room:'CIF',level:1,xyz:[0,0,0],q:[0,0,0,1],anchor:'bay',support:'floor'}}
  const setup=data=>{
    const inventory=createInventory(data),damage=new DamageModel()
    const api=furniture(new AbortController().signal,{inventory,damage})
    const h=bind(api,inventory,k,p,{room:()=>({instance:k,support:{id:'floor',ancestors:[],pose:{center:[0,0,0],rotation:[0,0,0,1]},gap:p=>p[1]},
      connected:true,obstacles:[],route:()=>true,required:[]}),perform:()=>true,dismount:()=>{}})
    return {inventory,api,h}
  }
  const {inventory,api,h}=setup()
  const solver=new PhysicsService()
  const floor=solver.registerBody({owner:'fixture',id:'floor',position:[0,-.1,0],mode:'static',parts:[{id:'floor',shape:{kind:'box',half:[3,.1,3]}}]})
  assert.ok(floor.ok)
  assert.ok(h.transfer('player','hold'))
  const [id]=h.children(),drop=dropWeight(solver,inventory,p,id,'player',{position:[.25,.95,.76]})
  assert.ok(drop)
  solver.advance(4)
  assert.ok(drop.sample().settled)
  assert.equal(inventory.get(id).holder,null)
  assert.equal(inventory.contents(h.handle.id).length,20)
  const save=inventory.save()
  drop.remove();solver.dispose();api.clear()
  const again=setup(save)
  assert.deepEqual(again.h.children(),[id])
  assert.equal(again.h.ready(),false)
  assert.ok(again.h.transfer('player','return'))
  assert.equal(again.inventory.contents(again.h.handle.id).length,21)
  assert.equal(again.inventory.get(id).owner,'venue')
  again.api.clear()
})

import {loader} from '../../../src/things/gym-equipment/loading.ts'
test('failed sibling, unload, restart, delayed success and delayed failure',async()=>{
  const deferred=new Map(),released=[],controller=new AbortController()
  const l=loader(name=>{const d=Promise.withResolvers();deferred.set(name,d);return d.promise},item=>released.push(item),controller.signal)
  const old=l.acquire('bay','old',()=>true),bad=l.acquire('bay2','bad',()=>true)
  deferred.get('bad').reject(Error('sibling failed'))
  await assert.rejects(bad,/sibling failed/)
  l.clear()
  const failed=l.acquire('bay','late',()=>true),fresh=l.acquire('bay','fresh',()=>true)
  deferred.get('late').reject(Error('stale failure'))
  await assert.rejects(failed,/stale failure/)
  assert.equal(l.count(),1)
  deferred.get('fresh').resolve('new')
  assert.equal((await fresh).resource,'new')
  deferred.get('old').resolve('previous')
  assert.equal(await old,undefined)
  assert.deepEqual(released,['previous'])
  assert.equal(l.count(),0)
})

test('non-marker stack impact stops without crossing the obstruction',()=>{
  for(const height of [3,45,149,180]){
    const s=start('cable-machine')
    s.stackStop=height
    s.advanceTo(2200)
    assert.equal(s.phase,'blocked')
    assert.ok(Math.abs(motion(s.kind,s.elapsed).stack-height)<1e-8)
    s.stackStop=Infinity
    s.advanceTo(2600)
    assert.ok(motion(s.kind,s.elapsed).stack<height)
    s.advanceTo(3000)
    assert.equal(s.phase,'idle')
  }
})
test('a blocked exit retains ownership until the route reopens',()=>{
  const s=start('bike','resident')
  s.advanceTo(1751);s.obstructed=true;s.end();s.advanceTo(3000)
  assert.equal(s.begin('player'),false)
  s.obstructed=false;s.advanceTo(3000)
  assert.deepEqual(events(s,'vacated'),[3000])
  s.advanceTo(3800)
  assert.equal(s.begin('player'),true)
})
import {runningFoot} from '../../../src/things/gym-equipment/station.ts'
test('loaded shoe displacement integrates belt velocity during acceleration',()=>{
  assert.equal(runningFoot(0,false).z,889)
  for(const right of [true,false])for(let t=1;t<2700;t++){
    const a=runningFoot(t-1,right),b=runningFoot(t,right)
    if(!a.loaded||!b.loaded)continue
    const travel=motion('treadmill',t).belt-motion('treadmill',t-1).belt
    assert.ok(Math.abs(b.z-a.z-travel)<1e-8)
  }
})
