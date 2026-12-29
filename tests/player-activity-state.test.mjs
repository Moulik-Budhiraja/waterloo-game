import '../src/things/player-activity-state/checks.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {createActivity} from '../src/things/player-activity-state/index.ts'
import {gesture,registerOwners,route} from '../src/things/player-activity-state/live.ts'

test('gesture movement policy gates gait and jump until the owner ends the gesture',()=>{
  const a=createActivity()
  registerOwners(a)
  const permissions=()=>['move','run','jump'].map(intent=>route(a,intent))
  for(const [owner,subtype,policy,expected] of [
    ['household','books','anchored',[false,false,false]],
    ['pets','lead','free',[true,true,false]],
    ['life','reading','cancel-on-move',[true,true,true]]
  ]){
    gesture(a,subtype,policy,owner)
    const action=a.read().action
    assert.equal(action?.subtype,subtype)
    assert.deepEqual(permissions(),expected,policy)
    // Routing lets the owner see cancellation input, not end the action itself.
    assert.equal(a.read().action,action)
    gesture(a,undefined,'free')
    assert.equal(a.read().action,undefined)
    assert.deepEqual(permissions(),[true,true,true],`after ${policy}`)
  }
})
