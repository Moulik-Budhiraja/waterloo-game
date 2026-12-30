import test from 'node:test'
import assert from 'node:assert/strict'
import {Euler,Vector3} from 'three'
import {Chase} from '../src/camera.ts'
import {local,wrap} from '../src/geo.ts'
import {Life} from '../src/life.ts'
import {bounceAt,bowlRelease,cricketActions,cricketBall,cricketRadius,deliveryGrip,driveContact,
  driveGrip,end,finishAt,netLength,netW,practiceNet,stumpsAt,wicket} from '../src/park-cricket-plan.ts'
import {Walker} from '../src/physics.ts'
import {landing} from '../src/travel.ts'
import {ground,phys,site} from './world.mjs'

const at=(x,z)=>phys.height(x,z)
const free=([x,z])=>!phys.wet(x,z)&&!phys.blocked(x,at(x,z)+.148,z,.3,1.651)
const near=(a,b,d=.0001)=>assert.ok(Math.abs(a-b)<d,a+' expected '+b)
test('the strip falls with the measured playing field and both practice gates admit a player',()=>{
  // Independent 2018 laser medians along the axis, in local metres.
  for(const [s,y] of [[-24,-1.22],[-16,-1.37],[-8,-1.47],[0,-1.56],[8,-1.67],[16,-1.74],[24,-1.79]]){
    const p=wicket(0,s)
    near(ground.at(...p),y,.056)
    near(at(...p)-ground.at(...p),.037)
  }
  for(const side of [-1,1]){
    const u=side*netW*.25
    for(let v=netLength*.5+1.66;v> -9.48;v-=.122){
      assert.ok(free(practiceNet(u,v)))
      if(v<11.876){
        assert.ok(!free(practiceNet(0,v)))
        assert.ok(!free(practiceNet(2*u,v)))
      }
    }
    assert.ok(!free(practiceNet(u,-netLength*.5)))
  }
})
const frame=(q,t)=>{
  const [x,y,z]=cricketBall(q,t,at)
  const [u,v]=local(0,0,-q.yaw-Math.PI,x-q.p[0],z-q.p[1])
  return new Vector3(u,y-at(...q.p),v)
}
test('the delivery leaves the raised hand and the drive strikes the front face of the willow',()=>{
  for(const q of cricketActions){
    if(q.motion==='drive'){
      const hand=driveGrip(driveContact)
      const p=frame(q,driveContact)
      // Verify the contact in the visible blade frame without using the
      // contact-point helper that produces the trajectory.
      const v=p.sub(new Vector3(hand.x,hand.y,hand.z))
      const rot=new Euler(hand.pitch,0,hand.roll,'ZXY')
      const front=new Vector3(0,0,-1).applyEuler(rot)
      near(front.dot(v),cricketRadius+.022)
      near(new Vector3(0,-1,0).applyEuler(rot).dot(v),.724)
      assert.ok(frame(q,driveContact+.025).z<frame(q,driveContact).z-.22)
    }else{
      const p=frame(q,bowlRelease),hand=new Vector3(...deliveryGrip(bowlRelease))
      assert.ok(p.y>2&&p.z<hand.z)
      near(p.distanceTo(hand),.111,.014)
      const [x,y,z]=cricketBall(q,bounceAt,at)
      near(y,at(x,z)+cricketRadius)
      const [a,b,c]=cricketBall(q,stumpsAt,at)
      const endPoint=local(...q.center,q.yaw,0,end)
      near(Math.hypot(a-endPoint[0],c-endPoint[1]),0)
      assert.ok(b-at(a,c)>.22&&b-at(a,c)<.72)
    }
    for(let t=.133;t<finishAt(q);t+=.017){
      const [x,h,z]=cricketBall(q,t,at)
      assert.ok(h>=at(x,z)+cricketRadius-.001)
    }
  }
})
test('four cricket approaches work, a bowling hit knocks off both bails and all four stations reset',()=>{
  const bails=site.group.children.filter(q=>q.name==='Cricket bail')
  const balls=site.group.children.filter(q=>q.name==='Cricket ball')
  const home=bails.map(m=>m.position.clone())
  assert.equal(bails.length,8)
  assert.equal(balls.length,4)
  const p=new Walker(),life=new Life(),cam=new Chase()
  for(const [i,q] of cricketActions.entries()){
    const yaw=q.yaw+Math.PI,[x,z]=local(...q.p,q.yaw,0,-1.734)
    assert.ok(free([x,z])&&free(q.p))
    life.reset()
    p.teleport(x,at(x,z),z,yaw);cam.place(yaw,.123);cam.tick(0,p,phys,true)
    life.act(p,cam,{phys},site,{selected:[]},{})
    assert.equal(life.motion,q.motion)
    near(wrap(p.heading-yaw),0)
    near(p.y,at(...q.p))
    for(const aspect of [.48,1.78]){
      cam.camera.aspect=aspect
      cam.tick(.08,p,phys,true)
      assert.ok(cam.arm>2.45)
    }
    const t=q.motion==='drive'?driveContact:stumpsAt
    site.tick(t,p)
    assert.equal(balls.filter(m=>m.visible).length,1)
    assert.ok(balls[i].visible)
    near(balls[i].position.distanceTo(new Vector3(...cricketBall(q,t,at))),0)
    site.tick(.872,p)
    const moving=bails.filter((m,k)=>m.position.distanceTo(home[k])>.37)
    assert.equal(moving.length,q.motion==='drive'?0:2)
    site.tick(5,p)
    assert.ok(!balls.some(m=>m.visible))
    assert.ok(bails.every((m,k)=>m.position.distanceTo(home[k])<.001))
  }
})

test('travel to the same cricket pin cannot restart a live ball or reset the bails early',()=>{
  const balls=site.group.children.filter(m=>m.name==='Cricket ball')
  const bails=site.group.children.filter(m=>m.name==='Cricket bail')
  const home=bails.map(m=>m.position.clone())
  const rooms={phys},crowd={selected:[]},wait={forward:0,right:0,run:false,jump:false}
  for(const [i,q] of cricketActions.entries()){
    const pin=landing(phys,...local(...q.p,q.yaw,0,-1.734))
    assert.equal(pin?.offset,0)
    const life=new Life(),cam=new Chase(),p=new Walker(),ball=balls[i]
    function arrive(yaw){
      p.teleport(pin.x,at(pin.x,pin.z),pin.z,yaw)
      cam.place(yaw,.16);cam.tick(0,p,phys,true);site.tick(0,p)
    }
    function advance(frames){
      for(let n=0;n<frames;n++){
        life.step(1/60,p,wait,cam,phys);site.tick(1/60,p);cam.tick(1/60,p,phys)
      }
    }
    const offer=()=>life.offer(p,cam,rooms,site,crowd)?.point
    const act=()=>life.act(p,cam,rooms,site,crowd,{})
    arrive(q.yaw+Math.PI)
    const point=offer()
    assert.equal(point?.motion,q.motion)
    act();advance(120)
    assert.ok(ball.visible)
    const position=ball.position.clone()
    life.reset();arrive(cam.yaw)
    assert.notEqual(offer(),point)
    act();assert.notEqual(life.motion,q.motion)
    point.run(()=>assert.fail('busy station scheduled another sound'))
    assert.ok(ball.visible)
    near(ball.position.distanceTo(position),0)
    if(q.motion==='deliver')assert.equal(bails.filter((m,k)=>m.position.distanceTo(home[k])>.37).length,2)
    advance(Math.ceil(finishAt(q)*60)-121)
    assert.notEqual(offer(),point)
    advance(1)
    assert.ok(!ball.visible)
    assert.ok(bails.every((m,k)=>m.position.distanceTo(home[k])<.001))
    assert.equal(offer(),point)
    act();assert.equal(life.motion,q.motion)
    advance(15);assert.ok(ball.visible)
    site.tick(finishAt(q),p)
  }
})
