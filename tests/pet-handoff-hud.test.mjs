import test from 'node:test'
import assert from 'node:assert/strict'
import {advance,command,household,interrupt,leadBlocksTravel} from '../src/care.ts'
import {PetWalk} from '../src/pet-walk.ts'

for(const interrupted of [false,true])test(`leash HUD stays on passing through initial and ${interrupted?'interrupted':'completed'} return release`,()=>{
  const s=household(),dist=[0,2,4,6,8,10,12]
  const walk=Object.assign(Object.create(PetWalk.prototype),{
    s,crowd:{dogs:{}},near:()=>true,at:()=>({phase:0})
  })
  const hud=()=>walk.statusText({}).key
  const act=key=>assert.ok(command(s,key,s.revision),key)
  const step=(dt,forward=false)=>advance(s,dt,dist,forward,false)
  function release(phase,after){
    assert.equal(s.phase,phase)
    assert.ok(s.release>0)
    assert.equal(hud(),'pet.hud.pass')
    step(.5)
    assert.equal(leadBlocksTravel(s),true)
    assert.equal(hud(),'pet.hud.pass')
    step(.1)
    assert.equal(s.release,0)
    assert.equal(hud(),after)
  }
  for(const key of ['talk','offer','promise','take'])act(key)
  step(1.6)
  release('walking','pet.hud.walk')
  act('check');step(4,true);act('bag')
  if(interrupted)interrupt(s)
  else step(30,true)
  step(5)
  release(interrupted?'covered':'returned',interrupted?'pet.hud.studytime':'pet.hud.returned')
  assert.equal(leadBlocksTravel(s),false)
})
