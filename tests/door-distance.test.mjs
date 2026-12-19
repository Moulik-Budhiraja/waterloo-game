import assert from 'node:assert/strict'
import test from 'node:test'
import {DoubleSide,MeshLambertMaterial,Raycaster,Vector3} from 'three'
import {Architecture} from '../src/buildings.ts'
import {Walker} from '../src/physics.ts'
import {local} from '../src/geo.ts'
import {plan,venues,where} from './world.mjs'

const architecture=()=>new Architecture(plan,{walls:new MeshLambertMaterial({side:DoubleSide}),poster:{sign(){}}})
test('Every entrance has panes when the interior streams out and moving leaves on the approach',()=>{
  const arch=architecture(),p=new Walker(),ray=new Raycaster(),unloaded=()=>false
  let count=0
  for(const l of venues){
    const item=arch.make(l,true)
    if(!item.panels.length)continue
    arch.live.set(l,item)
    p.teleport(l.b.x+901,0,l.b.z-831,0)
    arch.doors(p,.31,unloaded)
    assert.ok(item.bank.visible)
    item.bank.updateMatrixWorld(true)
    for(const d of item.panels){
      const tag=[l.b.ref||l.b.id,d.center].join(' ')
      const at=(u,v)=>local(...d.center,d.yaw,u,v)
      for(const u of [-.386,.361])for(const side of [-1,1]){
        const [x,z]=at(u*d.width,.16*side-(d.telescoping?.153:0))
        ray.set(new Vector3(x,d.y+1.49,z),new Vector3(-side*Math.sin(d.yaw),0,-side*Math.cos(d.yaw)))
        ray.far=.22
        assert.ok(ray.intersectObject(item.bank,true).length,'Missing leaf at '+tag)
      }
      p.teleport(d.center[0],d.y+5.01,d.center[1],d.yaw)
      arch.doors(p,.35,()=>true)
      assert.ok(!item.bank.visible)
      assert.equal(d.open,0,tag)
      assert.ok(d.parts.every(t=>t.visible&&Math.abs(t.position.y-d.y)<.001&&Math.hypot(t.position.x-d.center[0],t.position.z-d.center[1])<d.width*.421),tag)
      p.teleport(d.center[0],d.y,d.center[1],d.yaw)
      arch.doors(p,.35,unloaded)
      assert.ok(!item.bank.visible&&d.parts.every(t=>t.visible))
      assert.equal(d.open,1)
      p.teleport(d.center[0]+500,d.y,d.center[1]-500,d.yaw)
      arch.doors(p,.35,unloaded)
      assert.ok(item.bank.visible&&d.parts.every(t=>!t.visible))
      count++
    }
    arch.live.clear()
  }
  assert.ok(count>=140,String(count))
})
test('A new closed door at zero ground height is placed at its actual opening',()=>{
  const l=where('E5'),arch=architecture(),p=new Walker(),item=arch.make(l,true)
  const d=item.panels[0]
  d.y=0
  arch.live.set(l,item)
  p.teleport(0,20,0,0)
  arch.doors(p,.25,()=>true)
  assert.equal(d.open,0)
  assert.ok(d.parts.every(t=>Math.hypot(t.position.x-d.center[0],t.position.z-d.center[1])<d.width*.41))
})
