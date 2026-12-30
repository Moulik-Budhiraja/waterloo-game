import test from 'node:test'
import assert from 'node:assert/strict'
import {Life} from '../src/life.ts'
import {where,site} from './world.mjs'
import {actions,approaches} from './activity.mjs'
import {floor,walk} from './routes.mjs'

test('RSH free throws cannot restart a returning ball and resume when it arrives',()=>{
  const room=floor(where('RSH'),1)
  const throws=actions(room).filter(q=>q.label==='Shoot a free throw')
  const balls=room.group.children.filter(b=>b.name==='basketball ball')
  assert.equal(throws.length,2)
  for(const {point,centre,positions} of approaches(room,throws,.226)){
    const ball=balls.find(b=>Math.hypot(b.position.x-centre[0],b.position.z-centre[1])<.5)
    const start=ball.position.clone()
    const [x,z,yaw,pitch]=positions[0]
    const {p,cam,scene}=walk([[x,z,'RSH',1]],1)
    cam.place(yaw,pitch)
    cam.tick(0,p,scene.phys,true)
    const life=new Life(),crowd={selected:[]}
    const offer=()=>life.offer(p,cam,scene,site,crowd)?.point
    const shoot=()=>life.act(p,cam,scene,site,crowd,{})
    function advance(frames){
      for(let i=0;i<frames;i++){
        life.step(1/60,p,{forward:0,right:0,run:false,jump:false},cam,scene.phys)
        room.activity.tick(1/60,p)
        cam.tick(1/60,p,scene.phys)
      }
    }
    assert.equal(offer(),point)
    shoot()
    assert.equal(life.motion,'throw')
    advance(132) // 2.2 seconds: normal cooldown over, ball still returning.
    const returning=ball.position.clone()
    assert.ok(returning.distanceTo(start)>1)
    assert.notEqual(offer(),point)
    shoot()
    assert.equal(life.motion,undefined)
    assert.ok(ball.position.equals(returning))
    advance(145) // First frame strictly past 4.6 seconds.
    assert.ok(ball.position.distanceTo(start)<.001)
    assert.equal(offer(),point)
    shoot()
    assert.equal(life.motion,'throw')
    advance(15)
    assert.ok(Math.abs(ball.position.y-1.901)<.001)
  }
})
