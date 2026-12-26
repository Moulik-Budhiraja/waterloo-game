import test from 'node:test'
import assert from 'node:assert/strict'
import {Walker} from '../src/physics.ts'
import {Body,dt} from '../src/things/physics-and-ragdoll/body.ts'
import {PhysicsService} from '../src/things/physics-and-ragdoll/service.ts'
import {PlayerController} from '../src/things/player-controller/controller.ts'
import {TraversalService} from '../src/things/traversal-markup/service.ts'
import {fixture,search} from '../src/things/traversal-markup/diagnostic.ts'

function add(s,owner,id,x,mode='awake'){
  const body=s.registerBody({owner,id,mode,gravity:false,position:[x,0,0],
    parts:[{id:'shell',shape:{kind:'sphere',radius:.2}}]})
  assert.ok(body.ok,body.reason)
  return body
}

test('owner selection keeps sorted frozen snapshots and skips unrelated bodies',t=>{
  const s=new PhysicsService()
  const first=add(s,'doors','b',3)
  add(s,'rig/Head','actor',2)
  add(s,'doors','a',1)
  add(s,'animals','dog',0)
  const all=s.states(),calls=t.mock.method(Body.prototype,'snapshot')
  const doors=s.states('doors')
  assert.deepEqual(doors,all.filter(b=>b.owner==='doors'))
  assert.equal(calls.mock.callCount(),2)
  assert.ok(Object.isFrozen(doors)&&Object.isFrozen(doors[0])&&Object.isFrozen(doors[0].position))
  assert.equal(s.read(doors[0]),null)
  assert.deepEqual(s.states(['doors','animals','doors']),all.filter(b=>b.owner!=='rig/Head'))
  assert.deepEqual(s.states([]),[])
  assert.deepEqual(s.states('missing'),[])
  assert.equal(calls.mock.callCount(),5)
  assert.ok(first.remove().ok)
  const replacement=add(s,'doors','b',4)
  assert.equal(s.states('doors')[1].generation,replacement.handle.generation)
  assert.equal(doors[1].generation,first.handle.generation)
  assert.equal(doors[1].position[0],3)
  s.dispose()
})

test('tick and full-state listeners share delivery order and a single immutable start state',()=>{
  const s=new PhysicsService(),events=[]
  const {handle}=add(s,'items','ball',0)
  let shared
  s.beforeStep((unused,tick)=>{
    assert.equal(unused,undefined)
    assert.ok(s.notifying)
    assert.ok(s.impulseAt(handle,[0,0,0],[1,0,0]).ok)
    events.push('command '+tick)
    cancel()
  },'tick')
  s.beforeStep((states,tick)=>{
    shared=states
    assert.ok(Object.isFrozen(states))
    assert.equal(states[0].velocity[0],tick-1)
    events.push('state '+tick)
  })
  const cancel=s.beforeStep(()=>assert.fail('cancelled listener'),'tick')
  s.beforeStep((_,tick)=>events.push('clock '+tick),'tick')
  s.beforeStep(states=>assert.equal(states,shared))
  s.advance(2*dt,(states,tick)=>{
    assert.notEqual(states,shared)
    assert.equal(states[0].velocity[0],tick)
    events.push('solved '+tick)
  })
  assert.deepEqual(events,['command 1','state 1','clock 1','solved 1','command 2','state 2','clock 2','solved 2'])
  s.dispose()
})

test('controller and traversal use the same body modes with and without full start snapshots',t=>{
  const calls=t.mock.method(Body.prototype,'snapshot')
  for(const legacy of [false,true]){
    const s=new PhysicsService()
    if(legacy){
      const register=s.beforeStep.bind(s)
      s.beforeStep=fn=>register(fn)
      s.someBody=()=>assert.fail('legacy callback already supplied state')
    }
    const c=new PlayerController(new Walker(),{bodies:s},s,()=>{})
    const traversal=new TraversalService(s)
    add(s,'doors','panel',0,'static')
    add(s,'triggers','entry',1,'sensor')
    add(s,'rig/Hips','actor',2)
    calls.mock.resetCalls()
    s.advance(dt)
    assert.equal(c.dynamic,false)
    const driven=add(s,'doors','sliding',3,'driven')
    s.advance(dt)
    assert.equal(c.dynamic,true)
    driven.remove()
    s.advance(dt)
    assert.equal(c.dynamic,false)
    assert.equal(calls.mock.callCount(),legacy?10:0)
    traversal.stop();c.dispose();s.dispose()
  }
})

test('a traversal binding reads pose and velocity together and still follows a moving body',t=>{
  const s=new PhysicsService(),traversal=new TraversalService(s)
  const platform=add(s,'platforms','lift',0,'driven')
  traversal.bind({...fixture(),body:platform.handle})
  const read=t.mock.method(s,'read')
  s.advance(dt)
  assert.equal(read.mock.callCount(),2)
  const before=traversal.query(search).marks[0]
  assert.ok(s.drive(platform.handle,{position:[0,0,0]},{position:[.04,0,0]},dt*3).ok)
  s.advance(dt)
  const after=traversal.query(search).marks[0]
  assert.ok(Math.abs(after.edge[0][0]-before.edge[0][0]-.02)<1e-9)
  assert.ok(Math.abs(after.velocity[0]-.02/dt)<1e-9)
  platform.remove()
  assert.equal(traversal.query(search).marks.length,0)
  traversal.stop();s.dispose()
})
