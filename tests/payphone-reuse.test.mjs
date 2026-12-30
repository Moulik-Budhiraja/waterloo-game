import test from 'node:test'
import assert from 'node:assert/strict'
import {Life} from '../src/life.ts'
import {where,site} from './world.mjs'
import {actions,approaches} from './activity.mjs'
import {floor,walk} from './routes.mjs'

test('Physics payphone stays unavailable until the receiver returns, then accepts a second call',()=>{
  const room=floor(where('PHY'),1)
  const phone=actions(room).find(q=>q.label==='Try the payphone')
  assert.ok(phone)
  const [x,z,yaw,pitch]=approaches(room,[phone])[0].positions[0]
  const {p,cam,scene}=walk([[x,z,'PHY',1]])
  cam.place(yaw,pitch)
  cam.tick(0,p,scene.phys,true)
  const life=new Life(),crowd={selected:[]},tones=[]
  const sound={engine:{piano:f=>tones.push(f)}}
  const offer=()=>life.offer(p,cam,scene,site,crowd)?.point
  const call=()=>life.act(p,cam,scene,site,crowd,sound)
  const tick=dt=>{p.elapsed+=dt;room.activity.tick(dt,p)}

  assert.equal(offer(),phone)
  call()
  assert.equal(tones.length,11)
  tick(1.6) // The normal action cooldown has expired, but the receiver is still busy.
  assert.notEqual(offer(),phone)
  tick(1.19)
  assert.notEqual(offer(),phone)
  tick(.02)
  assert.equal(offer(),phone)
  call()
  assert.equal(tones.length,22)
  assert.deepEqual(tones.slice(11),tones.slice(0,11))
})
