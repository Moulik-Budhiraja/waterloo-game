import {test} from 'node:test'
import {grid} from './grid.ts'
import {trials,verify} from './fight.mjs'
for(const {name,options,ticks} of trials.filter(t=>t.name!=='long'))test('grid '+name,()=>{
 const f=grid(options)
 try{
  const states=Object.fromEntries(ticks.map(t=>[t,f.advance(t)]))
  verify(name,{states,audit:name==='consumers'?f.inspect():undefined})
 }finally{f.dispose()}
})

import assert from 'node:assert/strict'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {DamageModel} from '../damage-model/model.ts'
import {BreakageService} from './service.ts'
import {recipe} from './field.ts'
import {accepts} from './aftermath.ts'

test('compaction waits for the missing crew completion and protects replay after reload',()=>{
 const physics=new PhysicsService(),damage=new DamageModel()
 let service=new BreakageService(physics,damage)
 const clear=n=>service.clear('crew/'+n,[{id:'absent',revision:1}],'crew')
 clear(1);clear(3)
 assert.equal(service.cost().receipts,2)
 clear(2)
 const saved=service.save()
 assert.ok(accepts(saved))
 assert.equal(saved.receipts.length,1)
 assert.deepEqual(saved.cursors,[['crew',3]])
 service.dispose();service=new BreakageService(physics,damage,saved)
 assert.equal(clear(1).status,'rejected')
 assert.deepEqual(clear(3),saved.receipts[0][2])
 for(let n=4;n<=100;n++)clear(n)
 assert.equal(service.cost().receipts,1)
 service.dispose();damage.stop();physics.dispose()
})

test('interrupted debris write needs matching durable owner journal and restores only once',()=>{
 const physics=new PhysicsService(),damage=new DamageModel(),r=recipe()
 damage.registerPart({key:r.key,owner:'field',source:r.source,profile:'wood',kind:'fixture',removable:true})
 damage.bindOwner('field')
 const bind=()=>({handle:physics.registerBody({owner:'field',id:'parent',mode:'static',
  position:[0,2,0],parts:r.entries[0].parts}).handle,project(){},mask(){},draw(){},remove(){}})
 let service=new BreakageService(physics,damage)
 service.register(r,bind())
 damage.applyBatch([{target:r.key,actor:'test',producer:'field',serial:1,event:'failure',incident:'one',
  revision:0,cause:'tool',dose:100,zone:'torso',time:0,point:[0,2,0],normal:[0,1,0]}])
 const journal=service.save().parts[0]
 service.dispose()
 service=new BreakageService(physics,damage)
 const binding=bind()
 assert.throws(()=>service.register(r,{...binding,recover:()=>({...journal,receipt:'other'})}))
 let calls=0
 const recover=()=>{calls++;return journal}
 service.register(r,{...binding,recover})
 assert.equal(service.cost().awake,1)
 const saved=service.save()
 service.dispose();service=new BreakageService(physics,damage,saved)
 service.register(r,{...bind(),recover})
 assert.equal(calls,1)
 assert.equal(service.cost().awake,1)
 service.dispose();damage.stop();physics.dispose()
})

import {verifyDetail} from './fight.mjs'
test('two levels of channel drift fail detail comparison',()=>{
 assert.throws(()=>verifyDetail({rgb:2,alpha:0,residual:0}))
})

test('a chip in flight keeps its cloud and odd sampling does not skip a scheduled wake',()=>{
 const f=grid({grid:63,blast:true})
 try{
  assert.equal(f.advance(17).clouds.length,63)
  f.advance(131)
  assert.equal(f.advance(133).wakes,1)
 }finally{f.dispose()}
})

test('interleaved blast producers keep independent cursors across reload',()=>{
 const physics=new PhysicsService(),damage=new DamageModel(),r=recipe()
 damage.registerPart({key:r.key,owner:'field',source:r.source,profile:'wood',kind:'fixture',removable:true})
 damage.bindOwner('field')
 function start(saved){
  const service=new BreakageService(physics,damage,saved)
  service.register(r,{handle:physics.registerBody({owner:'field',id:'parent',mode:'static',
   position:[0,2,0],parts:r.entries[0].parts}).handle,project(){},mask(){},draw(){},remove(){}})
  return service
 }
 let service=start()
 try{
  damage.applyBatch([{target:r.key,actor:'test',producer:'field',serial:1,event:'failure',incident:'one',
   revision:0,cause:'tool',dose:100,zone:'torso',time:0,point:[0,2,0],normal:[0,1,0]}])
  const id=service.cost().active[0]
  const pulse=episode=>service.submitImpulse(id,episode,[0,2,0],[0,.01,0]).status
  for(let i=1;i<=100;i++)assert.equal(pulse('a/'+i),'accepted')
  assert.equal(pulse('b/1'),'accepted')
  const saved=service.save()
  assert.ok(accepts(saved))
  assert.deepEqual(saved.parts[0].stock[0].episodes,['a/100','b/1'])
  service.dispose();service=start(saved)
  assert.equal(pulse('a/99'),'rejected')
  assert.equal(pulse('a/100'),'rejected')
  assert.equal(pulse('b/1'),'rejected')
  assert.equal(pulse('b/2'),'accepted')
 }finally{service.dispose();damage.stop();physics.dispose()}
})

test('obstructed stock survives restart without an airborne copy and drains once clear',()=>{
 const physics=new PhysicsService(),damage=new DamageModel(),r=recipe()
 r.entries[4].released[0].offset=[2,0,0]
 damage.registerPart({key:r.key,owner:'field',source:r.source,profile:'wood',kind:'fixture',removable:true})
 damage.bindOwner('field')
 const fixed=(id,x)=>physics.registerBody({owner:'field',id,mode:'static',position:[x,2,0],parts:r.entries[0].parts}).handle
 const obstacle=fixed('obstruction',2)
 const bind=()=>({handle:fixed('parent',0),project(){},mask(){},draw(){},remove(){}})
 let service=new BreakageService(physics,damage)
 try{
  service.register(r,bind())
  damage.applyBatch([{target:r.key,actor:'test',producer:'field',serial:1,event:'failure',incident:'one',
   revision:0,cause:'tool',dose:100,zone:'torso',time:0,point:[0,2,0],normal:[0,1,0]}])
  assert.match(service.cost().obstructions[0],/obstruction/)
  const saved=service.save()
  assert.ok(accepts(saved))
  service.dispose();service=new BreakageService(physics,damage,saved)
  service.register(r,bind())
  physics.advance(2/120)
  assert.equal(service.cost().pending,1)
  assert.equal(service.read(r.key).pieces.length,0)
  physics.remove(obstacle);physics.advance(2/120)
  assert.equal(service.cost().pending,0)
  assert.deepEqual(service.cost().active,[saved.parts[0].stock[0].id])
 }finally{service.dispose();damage.stop();physics.dispose()}
})
