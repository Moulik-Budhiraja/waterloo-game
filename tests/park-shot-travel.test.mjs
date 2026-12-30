import test from 'node:test'
import assert from 'node:assert/strict'
import {phys,site} from './world.mjs'
import {Chase} from '../src/camera.ts'
import {local} from '../src/geo.ts'
import {Life} from '../src/life.ts'
import {plays} from '../src/park-games.ts'
import {Walker} from '../src/physics.ts'
import {landing} from '../src/travel.ts'
import {sandCourts} from '../src/west-volleyball-plan.ts'

const outdoor=plays()
for(const play of [outdoor.find(p=>p.kind==='baseball'),outdoor.find(p=>p.kind==='tennis'),sandCourts[0].plays[0]]){
  const {kind,origin,yaw,flight}=play
  test(`${kind}: map travel cannot restart a shot until first impact`,()=>{
    const pin=landing(phys,...local(...origin,yaw,0,-1.61))
    assert.equal(pin?.offset,0)
    const p=new Walker(),cam=new Chase(),life=new Life(),rooms={phys},crowd={selected:[]}
    const wait={forward:0,right:0,run:false,jump:false}
    function arrive(heading){
      p.teleport(pin.x,phys.height(pin.x,pin.z),pin.z,heading)
      cam.place(heading,.16);cam.tick(0,p,phys,true);site.tick(0,p)
    }
    function advance(frames){
      for(let i=0;i<frames;i++){
        life.step(1/60,p,wait,cam,phys);site.tick(1/60,p);cam.tick(1/60,p,phys)
      }
    }
    const offer=()=>life.offer(p,cam,rooms,site,crowd)?.point
    const act=()=>life.act(p,cam,rooms,site,crowd,{})
    arrive(yaw+Math.PI)
    const point=offer()
    assert.equal(point?.motion,kind==='volleyball'?'throw':'swing')
    assert.ok(Math.hypot(point.x-origin[0],point.z-origin[1])<.01)
    const ball=site.group.children.find(b=>b.name===kind+' ball'&&Math.hypot(b.position.x-point.x,b.position.z-point.z)<1.1)
    assert.ok(ball)
    act()
    const start=ball.position.clone()
    advance(63)
    const airborne=ball.position.clone()
    assert.ok(airborne.distanceTo(start)>8)
    life.reset();arrive(cam.yaw)
    assert.notEqual(offer(),point)
    act()
    point.run() // A callback captured before travel must also respect the flight.
    assert.ok(ball.position.distanceTo(airborne)<.001)
    const impactFrame=Math.ceil((.25+flight)*60)
    advance(impactFrame-1-63)
    assert.notEqual(offer(),point)
    advance(1)
    assert.equal(offer(),point)
    act()
    assert.ok(ball.position.distanceTo(start)<.001)
    assert.equal(life.motion,point.motion)
  })
}
