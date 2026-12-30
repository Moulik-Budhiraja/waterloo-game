import test from 'node:test'
import assert from 'node:assert/strict'
import {phys,site} from './world.mjs'
import {local} from '../src/geo.ts'
import {Life} from '../src/life.ts'
import {Chase} from '../src/camera.ts'
import {Walker} from '../src/physics.ts'
import {plays} from '../src/park-games.ts'

test('short and long soccer penalties can only restart after their own ball returns',()=>{
  const penalties=plays().filter(q=>q.kind==='football')
  assert.equal(penalties.length,6)
  for(const {origin,yaw} of penalties){
    const ball=site.group.children.find(q=>q.name==='football ball'&&
      Math.hypot(origin[0]-q.position.x,origin[1]-q.position.z)<1.4)
    assert.ok(ball)
    const start=ball.position.clone()
    const life=new Life(),cam=new Chase(),p=new Walker(),rooms={phys},crowd={selected:[]}
    const [x,z]=local(...origin,yaw,0,-1.61)
    p.teleport(x,phys.height(x,z),z,yaw+Math.PI)
    cam.place(yaw+Math.PI,.128)
    cam.tick(0,p,phys,true)
    const offer=()=>life.offer(p,cam,rooms,site,crowd)?.point
    const kick=()=>life.act(p,cam,rooms,site,crowd,{})
    function advance(frames){
      for(let i=0;i<frames;i++){
        life.step(1/60,p,{forward:0,right:0,run:false,jump:false},cam,phys)
        site.tick(1/60,p)
        cam.tick(1/60,p,phys)
      }
    }
    const point=offer()
    assert.equal(point?.motion,'kick')
    kick()
    assert.equal(life.motion,'kick')
    advance(132) // 2.2 seconds, after the ordinary action cooldown.
    const returning=ball.position.clone()
    assert.ok(returning.distanceTo(start)>5)
    assert.notEqual(offer(),point)
    kick()
    assert.equal(life.motion,undefined)
    assert.ok(ball.position.equals(returning))
    advance(211) // First frame strictly past 5.7 seconds.
    assert.ok(ball.position.distanceTo(start)<.001)
    assert.equal(offer(),point)
    kick()
    assert.equal(life.motion,'kick')
    advance(30)
    assert.ok(ball.position.distanceTo(start)>1)
  }
})
