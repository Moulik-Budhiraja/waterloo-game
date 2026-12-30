import test from 'node:test'
import assert from 'node:assert/strict'
import {Look} from '../src/things/third-person-camera/look.ts'

test('placing the camera mid-turn clears smoothing and unfinished key input on both axes',()=>{
  const look=new Look()
  // Two 144 Hz frames complete one 120 Hz sample and leave a partial interval.
  for(let i=0;i<2;i++)look.advance(1/144,1,-1)
  assert.ok(look.yaw.command>look.a&&look.a>0)
  assert.ok(look.pitch.command<look.b&&look.b<0)

  const yaw=-1.2,pitch=.35
  look.reset(yaw,pitch)
  const stationary=()=>assert.deepEqual([look.a,look.b,look.yaw.command,look.pitch.command],[yaw,pitch,yaw,pitch])
  stationary()
  look.advance(1/144,0,0)
  stationary()
  look.advance(.2,0,0)
  stationary()

  look.advance(1/60,-1,1)
  assert.ok(look.a<yaw&&look.b>pitch)
  const target=[look.yaw.command,look.pitch.command]
  look.advance(.2,0,0)
  assert.deepEqual([look.a,look.b],target)
})
