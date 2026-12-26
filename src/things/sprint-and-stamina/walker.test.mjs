import test from 'node:test'
import assert from 'node:assert/strict'
import {Walker} from '../../physics.ts'
import {phys} from '../../../tests/world.mjs'
import {Reserve} from './account.ts'

test('Silver Lake stroke drive ignores drift, dead zone, reversal and dive arc, preserving input',()=>{
  const p=new Walker(),r=new Reserve(1),yaw=3.74279
  p.teleport(1075.7175,phys.height(1075.7175,397.1314),397.1314,yaw)
  let tick=0,last
  p.effort={gated:()=>r.read().gate,resolve(mode,duration,drive,metres,dive){
    last={mode,duration,drive,metres,dive}
    assert(r.commit({generation:1,tick:++tick,...last}))
  }}
  function move(n,forward,run,jump=false){
    const input={forward,right:0,run,jump}
    for(let i=0;i<n;i++)p.tick(1/120,input,yaw,phys)
    assert.equal(input.run,run)
  }
  move(276,1,false)
  assert(p.swimming&&last.drive>0)
  assert(Math.abs(r.read().current-(100-tick*4/120))<1e-8)
  const before=r.read().current
  move(120,1,true)
  assert(Math.abs(r.read().current-before+10)<1e-8)
  move(1,-1,true);assert.equal(last.drive,0)
  move(1,.1,true);assert.equal(last.drive,0)
  move(1,1,true,true);assert(last.dive>0);assert.equal(last.drive,0)
  move(125,0,false);assert.equal(last.drive,0)
  r.reset(5)
  move(60,1,true);assert.equal(r.read().current,0)
  move(60,1,true);assert.equal(last.mode,'normal');assert(p.swimming)
})

test('legacy mantle commits only the supported portion of its last interval',()=>{
  const p=new Walker()
  p.mantle={start:p.elapsed,x:0,y:0,z:0,tx:1,ty:1,tz:0}
  let total=0
  p.effort={gated:()=>false,resolve(mode,dt,drive){assert.equal(mode,'mantle');total+=drive}}
  for(let i=0;i<63;i++)p.tick(1/120,{right:0,forward:0,run:false,jump:false},0,phys)
  assert(!p.mantle&&p.grounded)
  assert(Math.abs(total-.52)<1e-9)
})
