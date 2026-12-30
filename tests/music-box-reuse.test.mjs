import test from 'node:test'
import assert from 'node:assert/strict'
import {Life} from '../src/life.ts'
import {lesterId} from '../src/city-lester-plan.ts'
import {where,site} from './world.mjs'
import {actions,approaches} from './activity.mjs'
import {floor,walk} from './routes.mjs'

test('WEVE music box ignores busy attempts without delaying the next tune',()=>{
  const id=lesterId(114),room=floor(where(id),1)
  const box=actions(room).find(q=>q.label==='Wind the music box')
  assert.ok(box)
  const [x,z,yaw,pitch]=approaches(room,[box])[0].positions[0]
  const {p,cam,scene}=walk([[x,z,id,1]],1)
  cam.place(yaw,pitch)
  cam.tick(0,p,scene.phys,true)
  const life=new Life(),crowd={selected:[]},notes=[]
  const sound={engine:{piano:(f,volume,duration,delay)=>notes.push([f,volume,duration,delay])}}
  const offer=()=>life.offer(p,cam,scene,site,crowd)?.point
  const wind=()=>life.act(p,cam,scene,site,crowd,sound)
  const tick=dt=>{p.elapsed+=dt;room.activity.tick(dt,p)}

  assert.equal(offer(),box)
  wind()
  assert.equal(notes.length,12)
  const delay=life.delay
  tick(2.6)
  assert.notEqual(offer(),box)
  wind()
  box.run(()=>assert.fail('busy callback scheduled another note'))
  assert.equal(life.delay,delay)
  assert.equal(notes.length,12)
  tick(1.036)
  assert.notEqual(offer(),box)
  tick(.014)
  assert.equal(offer(),box)
  wind()
  assert.equal(notes.length,24)
  assert.deepEqual(notes.slice(12),notes.slice(0,12))
})
