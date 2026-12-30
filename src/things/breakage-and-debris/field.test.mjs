import {test} from 'node:test'
import {field} from './field.ts'
import {trials,verify} from './trials.mjs'
for(const {name,options,commands,ticks,fault} of trials)test(name,()=>{
 const f=field(options)
 try{
  commands.forEach(f.schedule)
  const error=fault&&f.fault(fault)
  const states=Object.fromEntries(ticks.map(t=>[t,f.advance(t)]))
  verify(name,{states,events:f.trace(),error})
 }finally{f.dispose()}
})

import assert from 'node:assert/strict'
import {launch} from './service.ts'
import {recipe} from './field.ts'
const stock=recipe().entries[4].released[0]
const parent={position:[0,0,0],velocity:[0,0,0],spin:[0,0,0],mode:'static'}
const hit={point:[0,0,0],reaction:[0,0,-8],episode:'impact',work:16}
test('reaction partition and rejected excess energy',()=>{
 for(const fraction of [0,.5,1]){
  const r=launch(parent,stock,'hard',{...hit,fraction})
  assert.equal(r.motion.velocity[2],-4*fraction||0)
  assert.equal(r.absorbed[2]+r.allocated[2],-8)
 }
 for(const bad of [{fraction:1.1},{fraction:NaN},{fraction:1,work:15}]){
  const r=launch(parent,stock,'hard',{...hit,...bad})
  assert.ok(r.fault);assert.equal(r.motion.velocity[2],0)
 }
})
test('spinning parent passes point velocity without rebilling impulse',()=>{
 const r=launch({...parent,mode:'awake',spin:[0,2,0],velocity:[1,2,0]},
  {...stock,offset:[.5,0,0]},'hard',{...hit,fraction:1})
 assert.deepEqual(r.motion.velocity,[1,2,-1])
 assert.deepEqual(r.motion.spin,[0,2,0])
})

import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {DamageModel} from '../damage-model/model.ts'
import {BreakageService} from './service.ts'
test('bad inventory rejected before masking, broken adoption stays quiet and disposal is inert',()=>{
 const solver=new PhysicsService(),model=new DamageModel(),service=new BreakageService(solver,model)
 const r=recipe(),events=[]
 const body=solver.registerBody({owner:'field',id:'original',mode:'static',parts:r.entries[0].parts,position:[0,0,0]})
 model.registerPart({key:r.key,source:r.source,owner:'field',kind:'fixture',profile:'wood',initial:0,removable:true})
 service.on('*',e=>events.push(e))
 const b={handle:body.handle,project(){},mask(){},draw(){},remove(){}}
 for(const edit of [p=>p.mass=3,p=>p.cut='',p=>p.parts=[],p=>p.offset=[NaN,0,0]]){
  const invalid=recipe()
  edit(invalid.entries[4].released[0])
  assert.throws(()=>service.register(invalid,b))
  assert.ok(solver.read(body.handle))
 }
 const registration=service.register(r,b)
 assert.equal(solver.states().length,0);assert.deepEqual(events,[])
 assert.equal(service.read(r.key).stage,'broken')
 registration.unregister();registration.unregister()
 assert.equal(service.read(r.key),undefined)
 service.dispose();service.dispose();model.stop();solver.dispose()
})
