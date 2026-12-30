import test from 'node:test'
import assert from 'node:assert/strict'
import {Life} from '../src/life.ts'
import {where,site} from './world.mjs'
import {actions,approaches} from './activity.mjs'
import {floor,walk} from './routes.mjs'

test('Mel’s Diner jukebox is offered again as soon as its tune ends',()=>{
  const diner=553610427,room=floor(where(diner),1)
  const jukebox=actions(room).find(q=>q.label==='Play the jukebox')
  assert.ok(jukebox)
  const [x,z,yaw,pitch]=approaches(room,[jukebox])[0].positions[0]
  const {p,cam,scene}=walk([[x,z,diner,1]],1)
  cam.place(yaw,pitch)
  cam.tick(0,p,scene.phys,true)
  const life=new Life(),crowd={selected:[]},notes=[]
  const sound={engine:{piano:(f,volume,duration,delay)=>notes.push([f,volume,duration,delay])}}
  const offer=()=>life.offer(p,cam,scene,site,crowd)?.point
  const play=()=>life.act(p,cam,scene,site,crowd,sound)
  const tick=dt=>{p.elapsed+=dt;room.activity.tick(dt,p)}

  assert.equal(offer(),jukebox)
  play()
  assert.equal(notes.length,36)
  tick(4.9)
  assert.notEqual(offer(),jukebox)
  tick(.25)
  assert.equal(offer(),jukebox)
  play()
  assert.equal(notes.length,72)
  assert.deepEqual(notes.slice(36),notes.slice(0,36))
})
