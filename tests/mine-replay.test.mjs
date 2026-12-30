import test from 'node:test'
import assert from 'node:assert/strict'
import {Life} from '../src/life.ts'
import {Walker} from '../src/physics.ts'
import {where,site,interior,phys,labels} from './world.mjs'
import {actions,approaches} from './activity.mjs'
import {floor,walk,SimulatedRooms} from './routes.mjs'

test('EIT mine speaker blocks overlapping playback until its indicator goes out',()=>{
  const room=floor(where('EIT'),1)
  const speaker=actions(room).find(q=>q.label==='Hear the mine')
  assert.ok(speaker)
  const [x,z,yaw,pitch]=approaches(room,[speaker])[0].positions[0]
  const {p,cam,scene}=walk([[x,z,'EIT',1]],1)
  cam.place(yaw,pitch)
  cam.tick(0,p,scene.phys,true)
  const life=new Life(),crowd={selected:[]},notes=[]
  const sound={engine:{piano:(f,volume,duration,delay)=>notes.push([f,volume,duration,delay])}}
  const offer=()=>life.offer(p,cam,scene,site,crowd)?.point
  const play=()=>life.act(p,cam,scene,site,crowd,sound)
  const still={forward:0,right:0,run:false,jump:false}
  function tick(dt){
    life.step(dt,p,still,cam,scene.phys)
    room.activity.tick(dt,p)
    cam.tick(dt,p,scene.phys)
  }

  assert.equal(offer(),speaker)
  play()
  const light=room.group.getObjectByName('Ore gallery speaker')
  assert.equal(notes.length,24)
  for(let i=0;i<150;i++)tick(1/60)
  assert.ok(light.visible)
  assert.notEqual(offer(),speaker)
  play()
  speaker.run(()=>assert.fail('busy speaker scheduled another note'))
  assert.equal(notes.length,24)

  for(let i=0;i<78;i++)tick(1/60)
  tick(.01)
  assert.equal(light.visible,false)
  assert.equal(offer(),speaker)
  play()
  assert.ok(light.visible)
  assert.equal(notes.length,48)
  assert.deepEqual(notes.slice(24),notes.slice(0,24))
})

test('EIT speaker counts gameplay time away from the gallery on the first tick back',()=>{
  const room=interior(where('EIT'),1),p=new Walker()
  const scene=new SimulatedRooms(Object.create(phys),labels)
  scene.live.set(room.l,room)
  scene.enter(room)
  const speaker=actions(room).find(q=>q.label==='Hear the mine')
  p.teleport(speaker.x,speaker.y,speaker.z,room.yaw)
  scene.animate(0,p)
  const notes=[],note=f=>notes.push(f)
  speaker.run(note)
  const light=room.group.getObjectByName('Ore gallery speaker')
  p.elapsed+=.5
  scene.animate(.5,p)
  function away(seconds){
    scene.enter()
    p.elapsed+=seconds
    scene.enter(room)
    scene.animate(0,p)
  }
  away(2)
  assert.ok(light.visible)
  assert.equal(speaker.available(),false)
  speaker.run(note)
  assert.equal(notes.length,24)
  away(5)
  assert.equal(light.visible,false)
  assert.equal(speaker.available(),true)
  speaker.run(note)
  assert.equal(notes.length,48)
})
