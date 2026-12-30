import test from 'node:test'
import assert from 'node:assert/strict'
import {segment,hitTime,legacy} from '../src/things/player-controller/drive.ts'

for(const vx of [-.01,.01])test(`wall hit while walking along it, initially moving ${vx>0?'away':'inward'}`,()=>{
  // Flat ground, wall normal +X. Steering changes only the normal velocity.
  const normal={x:1,z:0},start={x:vx,z:-1.5},want={x:-.8,z:-1.5}
  const {duration,end,move}=segment(start,want,legacy.walk,legacy.walk,1/120)
  assert.equal(end.z,start.z)
  assert.ok(end.x<0&&move.x<0)
  const acceleration=(end.x-start.x)/duration
  for(const gap of [.00005,-move.x*1e-10,0]){
    const fraction=gap/-move.x
    assert.ok(fraction>=0&&fraction<1)
    const t=hitTime(start,end,normal,fraction)*duration
    const remaining=gap+start.x*t+.5*acceleration*t*t
    assert.ok(Math.abs(remaining)<1e-12,`hit at ${t} s leaves ${remaining} m to wall`)
    // At zero gap the outward walker must first turn and return to the wall.
    assert.ok(start.x+acceleration*t<0)
  }
})

test('normal hit times for acceleration, braking, steady and negligible speeds',()=>{
  const hit=(a,b,f)=>hitTime({x:a,z:0},{x:b,z:0},{x:1,z:0},f)
  assert.equal(hit(0,-1,.25),.5)
  assert.equal(hit(-1,0,.75),.5)
  assert.equal(hit(-1,-1,.25),.25)
  assert.equal(hit(-1e-15,-2e-15,.25),.25)
})
