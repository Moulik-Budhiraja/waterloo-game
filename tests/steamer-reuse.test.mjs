import test from 'node:test'
import assert from 'node:assert/strict'
import {Life} from '../src/life.ts'
import {ye} from '../src/city-court-plan.ts'
import {where,site} from './world.mjs'
import {actions,approaches} from './activity.mjs'
import {floor,walk} from './routes.mjs'

test('Ye House steamer rejects busy attempts without delaying the next lift',()=>{
  const room=floor(where(ye),1)
  const lid=actions(room).find(q=>q.label==='Lift the steamer lid')
  assert.ok(lid)
  const [x,z,yaw,pitch]=approaches(room,[lid])[0].positions[0]
  const {p,cam,scene}=walk([[x,z,ye,1]],1)
  cam.place(yaw,pitch)
  cam.tick(0,p,scene.phys,true)
  const life=new Life(),crowd={selected:[]},notes=[]
  const sound={engine:{piano:(f,volume,duration,delay)=>notes.push([f,volume,duration,delay])}}
  const offer=()=>life.offer(p,cam,scene,site,crowd)?.point
  const lift=()=>life.act(p,cam,scene,site,crowd,sound)
  const tick=dt=>{p.elapsed+=dt;room.activity.tick(dt,p)}

  assert.equal(offer(),lid)
  lift()
  assert.equal(notes.length,2)
  const delay=life.delay
  tick(1.6)
  assert.notEqual(offer(),lid)
  lift()
  lid.run(()=>assert.fail('busy lid scheduled another note'))
  assert.equal(life.delay,delay)
  assert.equal(notes.length,2)
  tick(.331)
  assert.notEqual(offer(),lid)
  tick(.019)
  assert.equal(offer(),lid)
  lift()
  assert.equal(notes.length,4)
  assert.deepEqual(notes.slice(2),notes.slice(0,2))
})
