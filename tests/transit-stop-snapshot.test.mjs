import test from 'node:test'
import assert from 'node:assert/strict'
import {Calls} from '../src/things/navigation/transfers.ts'

for(const shifted of [false,true])test(`adjusting the displayed next stop ${shifted?'does not authorise arrival elsewhere':'preserves arrival at the scheduled stop'}`,()=>{
  const stop={x:40,z:25,support:'bus'}
  const calls=new Calls([stop],'coach-1','dispatch')
  const {owner,revision}=calls.current()
  assert.ok(calls.confirm(owner,revision,1,0,{...stop,x:20},'board'))
  const display=calls.current().next
  display.x+=5
  const pose=shifted?{...stop,x:45}:stop
  assert.equal(calls.confirm(owner,revision,2,0,pose,'arrive'),!shifted)
})

test('last stop snapshots stay independent during the trip and after completion',()=>{
  const stops=[{x:40,z:25,support:'bus'},{x:60,z:25,support:'bus'}]
  const calls=new Calls(stops,'coach-1','dispatch')
  const {owner,revision,last}=calls.current()
  assert.equal(last,undefined)
  assert.ok(calls.confirm(owner,revision,1,0,{...stops[0],x:20},'board'))
  for(const [index,stop] of stops.entries()){
    assert.ok(calls.confirm(owner,revision,index+2,index,stop,'arrive'))
    calls.current().last.z+=5
    const snapshot=calls.current()
    assert.deepEqual(snapshot.last,stop)
    assert.deepEqual(snapshot.next,stops[index+1])
    assert.equal(snapshot.done,index===stops.length-1)
  }
})
