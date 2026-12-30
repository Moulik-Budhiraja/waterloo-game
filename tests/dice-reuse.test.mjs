import test from 'node:test'
import assert from 'node:assert/strict'
import {Life} from '../src/life.ts'
import {where,site} from './world.mjs'
import {actions,approaches} from './activity.mjs'
import {floor,walk} from './routes.mjs'

test('PPX dice hide the roll prompt during each roll and offer the result immediately on settling',()=>{
  const ppx=1627741187,room=floor(where(ppx),1)
  const dice=actions(room).find(q=>q.label==='Roll dice')
  assert.ok(dice)
  const [x,z,yaw,pitch]=approaches(room,[dice])[0].positions[0]
  const {p,cam,scene}=walk([[x,z,ppx,1]],1)
  cam.place(yaw,pitch)
  cam.tick(0,p,scene.phys,true)
  const life=new Life(),crowd={selected:[]},notes=[]
  const sound={engine:{piano:f=>notes.push(f)}}
  const offer=()=>life.offer(p,cam,scene,site,crowd)
  const tick=dt=>{p.elapsed+=dt;room.activity.tick(dt,p)}

  assert.equal(offer()?.point,dice)
  for(let roll=1;roll<=2;roll++){
    life.act(p,cam,scene,site,crowd,sound)
    assert.equal(notes.length,roll*3)
    tick(.4)
    assert.notEqual(offer()?.point,dice)
    tick(.493)
    const result=offer()
    assert.equal(result?.point,dice)
    assert.match(result.label,/^Roll again \([1-6] \+ [1-6]\)$/)
  }
})
