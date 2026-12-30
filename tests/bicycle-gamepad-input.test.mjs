import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {createActivity} from '../src/things/player-activity-state/index.ts'
import {registerOwners} from '../src/things/player-activity-state/live.ts'

// Only the DOM constructor needs the HUD. Keep tick and rider permissions live.
const inputURL=new URL('../src/input.ts',import.meta.url).href
const hooks=registerHooks({resolve(specifier,context,next){
  if(context.parentURL===inputURL&&specifier==='./hud.ts')return {shortCircuit:true,url:'data:text/javascript,export function el(){}'}
  return next(specifier,context)
}})
const {Controls}=await import(inputURL).finally(()=>hooks.deregister())

function ride({pad=[0,0],touch,keys=[],suspended=false}){
  const activity=createActivity()
  registerOwners(activity)
  activity.sync('transport',{support:{role:'rider',id:'cycle-0'}})
  const controls=Object.assign(Object.create(Controls.prototype),{
    activity,input:{},keys:new Set(keys),suspended,pad:()=>pad,
    touching:!!touch,stickX:touch?.[0]??0,stickY:touch?.[1]??0
  })
  assert.ok(controls.permits('move'))
  return controls.tick(1/60,{arrows(){}})
}

for(const [right,forward] of [[.3,.4],[-.3,-.4]]){
  test(`normalized gamepad axes reach bicycle steering and ${forward>0?'pedal':'brake'}`,()=>{
    const input=ride({pad:[right,forward]})
    assert.equal(input.source,'pad')
    assert.deepEqual([input.right,input.forward],[right,forward])
    assert.deepEqual(input.bicycle,{pedal:Math.max(0,forward),brake:Math.max(0,-forward),steer:right})
  })
}

test('touch takes priority over the pad and keyboard controls work independently',()=>{
  assert.deepEqual(ride({touch:[.3,.4],pad:[-.3,-.4]}).bicycle,{pedal:.4,brake:0,steer:.3})
  assert.deepEqual(ride({keys:['KeyS','KeyA']}).bicycle,{pedal:0,brake:1,steer:-1})
})

test('keyboard and pad combine per direction without cancelling pedal against brake',()=>{
  const pad=[.25,.5]
  assert.deepEqual(ride({pad,keys:['KeyS','KeyA']}).bicycle,{pedal:.5,brake:1,steer:-.75})
  assert.deepEqual(ride({pad,keys:['KeyW','KeyD']}).bicycle,{pedal:1,brake:0,steer:1})
})

test('a suspended rider receives neither bicycle levels nor fallback movement',()=>{
  const input=ride({pad:[.3,.4],keys:['KeyW'],suspended:true})
  assert.equal(input.bicycle,undefined)
  assert.deepEqual([input.right,input.forward],[0,0])
})
