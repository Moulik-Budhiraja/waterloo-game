import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {work,initial} from '../../../src/things/tools-and-yard-equipment/work.ts'
import {custody,stageInventory} from '../../../src/things/tools-and-yard-equipment/custody.ts'
import {condition,rollingClear} from '../../../src/things/tools-and-yard-equipment/physical.ts'
import {furniture} from '../../../src/things/furniture-asset-contract/index.ts'
import {createInventory} from '../../../src/things/inventory-and-ownership/index.ts'
import {DamageModel} from '../../../src/things/damage-model/model.ts'
import {roomFor} from '../../../src/things/tools-and-yard-equipment/index.ts'
function definition(model){
  const {asset,extension:data}=JSON.parse(readFileSync('public/assets/things/tools-and-yard-equipment/'+model+'/manifest.json'))
  return {asset,data}
}
function trial(model,extra={}){
  const s=initial(),events=[],clock=work(model,s,{valid:()=>undefined,clear:()=>true,fit:()=>true,target:()=>'test',
    grass:()=>90,apply:()=>true,preview:()=>undefined,commit:()=>true,checkpoint(){},publish:e=>events.push(e),...extra},true)
  return {...clock,events}
}
test('release wins a tie, leaving the patch resets the nine samples',()=>{
  for(const [end,count] of [[149,0],[150,0],[151,1],[200,1],[201,2],[550,8],[551,9]]){
    const c=trial('drill')
    c.input(0,'primary',true);c.input(end,'primary',false)
    assert.equal(c.inspect().streak,count)
    assert.equal(c.state.results.length,+(count===9))
    c.advanceTo(end+150);assert(!c.inspect().action)
  }
  let target='screw'
  const c=trial('drill',{target:()=>target})
  c.input(100,'primary',true);c.advanceTo(500);target=undefined;c.advanceTo(550)
  target='screw';c.advanceTo(999);assert(!c.state.results.length)
  c.advanceTo(1500);assert.equal(c.state.results.length,1)
})
test('contact gates include actual fit, revision and authority',()=>{
  for(const fault of [{fit:()=>false},{apply:()=>false}]){
    const c=trial('hammer',fault)
    c.input(100,'primary',true);c.advanceTo(900)
    assert.deepEqual(c.events.at(-1).type,'cancel');assert.equal(c.state.results.length,0)
  }
})
test('continuous cut, reverse, turn, stationary and support',()=>{
  for(const [model,length,count,turn] of [['push',.81,160,.648],['rider',1.5,660,.75]]){
    const c=trial(model)
    c.input(100,'primary',true);c.input(250,'W',true);c.input(1250,'W',false);c.advanceTo(1450)
    assert(Math.abs(c.state.z+length)<1e-9);assert.equal(Object.keys(c.state.cells).length,count)
    c.stick(-1,1);c.advanceTo(2450);assert(Math.abs(c.state.yaw+turn/2)<1e-9)
    assert.equal(Object.keys(c.state.cells).length,count)
    c.stick(1,1);c.advanceTo(3450);assert(Math.abs(c.state.yaw-turn/2)<1e-9)
  }
  const d=definition('push')
  for(const [k,limit] of [['edge',.238],['wall',.3845]]){
    const c=trial('push',{clear:p=>rollingClear(d,p,{[k]:.78})})
    c.stick(1,0);c.advanceTo(1000)
    assert(c.inspect().blocked);assert(c.state.z>=limit-.78&&c.state.z<limit-.779)
  }
})
test('damage and restoration keep the registered grip',()=>{
  for(const model of ['drill','chainsaw']){
    const damage=new DamageModel(),api=furniture(new AbortController().signal,{inventory:createInventory(),damage})
    const d=definition(model)
    const binding=api.bind(api.define(d.asset,d.data).definition,{provider:'test',key:model,revision:1,owner:'G',
      place:{city:'Waterloo',level:0,anchor:'garage',room:'yard',xyz:[0,0,0],q:[0,0,0,1]}},
      {room:()=>roomFor({}),ready:()=>true,clear:()=>true,dismount(){}})
    const part=condition(damage,binding.keys.grip)
    for(const cp of [1,0,100]){part.set(cp);assert.equal(part.read().cp,cp)}
    binding.release();api.clear()
  }
})
test('same rack transfer survives restart, unauthorized hold is distinct from take',()=>{
  const f={},d=definition('drill')
  let inv=stageInventory(d,true,f)
  const c=custody(()=>inv,'drill',f)
  assert.equal(c.preview('E'),false);f.aim='tub'
  assert(c.commit(c.preview('E')));assert.equal(c.read('rack').gross,10500)
  assert.equal(c.read('tub').gross,3200);assert(c.commit(c.preview('T')))
  assert(c.revoke());f.aim='drill';assert.equal(c.preview('E'),false)
  f.take=true;const q=c.preview('E');assert(c.commit(q))
  inv=createInventory(JSON.parse(JSON.stringify(inv.save())))
  assert.equal(inv.commit(q).status,'duplicate');assert.equal(c.read('drill').owner,'R')
  assert.equal(c.read('drill').thefts.length,1);assert.equal(c.read('tub').gross,1400)
})
test('stand to pan and back, mass and blocked receiving stand',()=>{
  for(const parcel of [40000,40001]){
    const f={parcel},inv=stageInventory(definition('barrow'),false,f),c=custody(()=>inv,'barrow',f)
    if(parcel>40000){assert.equal(c.preview('primary'),false);continue}
    assert(c.commit(c.preview('primary')));assert.equal(c.read('barrow').gross,52500)
    f.blocked=true;assert.equal(c.preview('primary'),false);f.blocked=false
    assert(c.commit(c.preview('primary')));assert.equal(c.read('barrow').gross,12500)
  }
})

import {equipment,accepts} from '../../../src/things/tools-and-yard-equipment/live.ts'
import {createResolver} from '../../../src/things/interaction-arbitration/index.ts'
import {createActivity} from '../../../src/things/player-activity-state/index.ts'

test('ordinary primary arbitration reserves the actor and persists a single result',()=>{
  const activity=createActivity(),resolver=createResolver(activity),cleanup=[]
  const inventory=stageInventory(definition('hammer'),false,{})
  const id=custody(()=>inventory,'hammer',{}).read('hammer').id
  const live=equipment({get:key=>key==='player-activity-state'?activity:resolver,sound:{},onCleanup:f=>cleanup.push(f),checkpoint(){}},inventory)
  const events=[]
  live.service.on(e=>events.push(e))
  live.service.bind({id,model:'hammer',point:()=>({x:0,y:1,z:-.6}),project(){},
    offers:()=>[{slot:'primary',intent:'use',verb:'swing',label:'Hammer',kind:'tool',self:id,generation:1,revision:1,context:{}}],
    clear:()=>true,valid:()=>undefined,target:()=>'nail',grass:()=>90,fit:()=>true,apply:()=>true,preview:()=>undefined})
  const view={width:960,height:540,actor:'player',item:id,time:0,device:'keyboard'}
  assert.equal(resolver.present(view).primary?.verb,'swing')
  const edge=down=>resolver.input({slot:'primary',control:'Mouse0',device:'keyboard',down})
  edge(true);assert(activity.read().action);edge(false)
  assert(!live.service.begin(id,'R','primary'))
  live.update(.2);assert.equal(events.filter(e=>e.type==='change').length,1)
  live.update(.6);assert(!activity.read().action)
  assert(accepts(live.save()));assert.deepEqual(live.save()[0].state.results,['nail'])
  for(const release of cleanup.reverse())release()
  assert.equal(resolver.registered,0)
})
