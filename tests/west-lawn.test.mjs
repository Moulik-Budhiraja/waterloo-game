import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {Chase} from '../src/camera.ts'
import {Districts} from '../src/districts.ts'
import {random} from '../src/geo.ts'
import {Life} from '../src/life.ts'
import {Batch} from '../src/mesh.ts'
import {Walker} from '../src/physics.ts'
import {cueRelease,lanes,shuffle,shuffleBase} from '../src/west-lawn-plan.ts'
import {cueStroke,shuffleCue} from '../src/west-lawn-cue.ts'
import {stance} from '../src/west-lawn-game.ts'
import {bocceScore,discRadius,discScore,LawnEnd} from '../src/west-lawn-rules.ts'
import {vPoint,vLocal} from '../src/west-luther-plan.ts'
import {approaches,seats} from '../tools/survey/seat-check.mjs'
import {plotPoint} from '../src/west-plot-plan.ts'
import {ground,data,plan,phys,site} from './world.mjs'

test('both pairs of surveyed lanes stand just clear of the lawn, with no trunk or post in play',()=>{
  const districts=new Districts(plan,[])
  for(const lane of lanes){
    const {id,kind,w,d,y,x,z}=lane
    assert.equal(districts.title(x,z),'Luther Village · '+(kind==='bocce'?'Bocce ':'Shuffleboard ')+id)
    for(let i=0;i<=17;i++)for(let j=0;j<=70;j++){
      const p=lane.point(w*(i/17-.5)*.999,d*(j+.002)/70.004)
      const gap=y-ground.at(...p)
      assert.ok(gap>.017&&gap<.093,p+' turf drop '+gap)
      assert.ok(Math.abs(phys.height(...p)-y)<.001)
      assert.ok(!phys.blocked(p[0],y+.035,p[1],.285,1.81))
    }
  }
})

test('the figure eight shares its gate, crossover and Sunshine Centre connection in both directions',()=>{
  const path=(u,v)=>data.streets.find(s=>s.type==='foot'&&Math.hypot(s.p[0][0]-u,s.p[0][1]-v)<.035).p
  const loop=path(...vPoint(-43.491,127.936)),link=path(...vPoint(-1.934,72.214))
  const matches=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<.005
  assert.ok(loop.length>110&&link.length>44&&matches(loop[0],loop.at(-1)))
  assert.equal(loop.filter(a=>matches(a,vPoint(-18.516,128.093))).length,2)
  assert.ok(loop.some(a=>matches(a,link.at(-1))))
  assert.ok(data.streets.some(s=>s.type==='foot'&&s.p!==loop&&s.p.some(a=>matches(a,loop[0]))))
  for(const route of [link,loop])for(const points of [route,route.toReversed()]){
    const p=new Walker(),[u,v]=points[0]
    p.teleport(u,phys.height(u,v),v,0)
    for(const [x,z] of points.slice(1)){
      const gap=()=>Math.hypot(p.x-x,p.z-z)
      for(let i=0;i<71&&gap()>.162;i++){
        const y=p.y
        p.tick(1/60,{forward:1,right:0,run:true,jump:false},Math.atan2(p.x-x,p.z-z),phys)
        assert.ok(Math.abs(p.y-y)<.084)
      }
      assert.ok(gap()<=.162,'Obstruction at '+[p.x,p.z]+' to '+[x,z])
    }
  }
})

test('both gates to the allotments remain open and players can use the picnic and shelter seats',()=>{
  const nearby=seats.filter(p=>{
    const [u,v]=vLocal(p.x,p.z)
    return u> -53&&u< -6&&v>=78&&v<=122
  })
  assert.equal(nearby.length,28)
  for(const q of approaches(nearby))assert.ok(q.approach,'Seat at '+[q.x,q.z])
  const paths=[
    [[-28.429,3.375],[-20.26,-.43],[14.81,-.44],[24.31,-7.027]],
    [[-30.219,-21.935],[-20.26,-.43]]
  ]
  for(const line of paths)for(const a of [line,line.toReversed()]){
    const p=new Walker(),[u,v]=plotPoint(...a[0])
    p.teleport(u,phys.height(u,v),v,0)
    for(const q of a.slice(1)){
      const [x,z]=plotPoint(...q),gap=()=>Math.hypot(x-p.x,z-p.z)
      for(let i=0;i<880&&gap()>.164;i++)
        p.tick(1/60,{forward:1,right:0,jump:false,run:true},Math.atan2(p.x-x,p.z-z),phys)
      assert.ok(gap()<=.164,'Gate blocked at '+vLocal(p.x,p.z))
    }
  }
})

test('both cue tips touch the back of the sliding disc without penetrating the court',()=>{
  const m=new Batch()
  shuffleCue(m)
  for(let i=0;i<=40;i++){
    const t=.18+(cueRelease-.18)*i/40,q=cueStroke(t),co=Math.cos(q.pitch),si=Math.sin(q.pitch)
    const gaps=[1,1]
    for(let j=0;j<m.positions.length;j+=3){
      const [x,y,z]=m.positions.slice(j,j+3)
      const h=q.y+co*y-si*z,v=-q.z-si*y-co*z
      assert.ok(h>.001&&v<q.disc)
      if(h<.042){
        const k=+(x>0)
        gaps[k]=Math.min(gaps[k],Math.hypot(x,q.disc-v)-discRadius)
      }
    }
    assert.ok(gaps.every(d=>d>=-.001&&d<.002))
  }
  const v=(cueStroke(cueRelease+.0005).disc-cueStroke(cueRelease-.0005).disc)*1000
  assert.ok(v>6&&v<6.4)
})

test('shuffleboard excludes discs on a line and bocce counts only balls closer than the opponent',()=>{
  const a=shuffleBase,h=shuffle.pitch
  for(const sign of [-1,1]){
    assert.equal(discScore(sign*.34,a-shuffle.off*.5),-10)
    assert.equal(discScore(sign*.34,a+h*.5),7)
    assert.equal(discScore(sign*.21,a+h*1.5),8)
    for(const z of [a,a+h,a+2*h])assert.equal(discScore(sign*.185,z+.09),0)
  }
  assert.equal(discScore(0,a+h*2.29),10)
  assert.equal(discScore(0,a+h*2.79),0)
  assert.equal(discScore(.022,a+h*1.47),0)
  const set=[[-1,0],[0,.16],[0,.292],[1,-.34],[0,.432]].map(([side,x])=>({side,x,z:16}))
  assert.deepEqual(bocceScore(set),[2,0])
  set[0].x=-.26
  assert.deepEqual(bocceScore(set),[0,1])
})

test('alternating deliveries settle identically on fast and slow frames, including contacts and discs leaving play',()=>{
  const rng=random(562)
  let contacts=0,out=0
  for(let n=0;n<27;n++)for(const lane of lanes){
    const a=new LawnEnd(lane),b=new LawnEnd(lane)
    while(!a.complete){
      const turn=rng()>.115?(rng()-.5)*.95:(rng()-.5)*4.6
      const target=a.team?a.opponent():a.aim(turn,rng()*.964-.284)
      a.send(target);b.send(target)
      for(let i=0;i<192&&a.rolling;i++)if(a.advance(.047)>.035)contacts++
      for(let i=0;i<865&&b.rolling;i++)b.advance(.011)
      assert.ok(!a.rolling&&!b.rolling)
      assert.deepEqual(a.pieces,b.pieces)
      const live=a.pieces.filter(q=>!q.out)
      if(a.pieces.at(-1).out)out++
      for(const [i,q] of live.entries()){
        assert.ok(Math.abs(q.x)+q.r<=lane.w*.5+.001&&q.z+q.r<lane.d+.001&&q.z>q.r-.001)
        for(const t of live.slice(i+1))assert.ok(Math.hypot(q.x-t.x,q.z-t.z)>q.r+t.r-.001)
      }
    }
    assert.ok(a.complete&&b.complete&&a.shots===8)
    assert.deepEqual(a.score(),b.score())
  }
  assert.ok(contacts>135&&out>9)
})

test('all eight ends support delivery, opponent reply, scoring, replay and a return to the walking camera',()=>{
  for(const lane of lanes)for(const side of [1,-1]){
    const g=new LawnEnd(lane),{u,v}=stance(g,0),a=lane.a+(side===1?Math.PI:0)
    const [x,z]=lane.point(u,v-.872,side)
    const p=new Walker(),life=new Life(),cam=new Chase(),rooms={phys},crowd={selected:[]}
    const input={forward:0,right:0,jump:false,run:false}
    const offer=()=>life.offer(p,cam,rooms,site,crowd)
    const press=()=>life.act(p,cam,rooms,site,crowd,{})
    const step=(dt=.05)=>{
      life.step(dt,p,input,cam,phys)
      site.tick(dt,p)
      cam.tick(dt,p,phys)
      return offer()
    }
    p.teleport(x,phys.height(x,z),z,a)
    cam.camera.aspect=side===1?16/9:393/852
    cam.camera.updateProjectionMatrix()
    cam.place(a,.205)
    cam.tick(.01,p,phys,true)
    const point=offer().point
    assert.equal(point.label,g.bocce?'Roll a bocce ball':'Play shuffleboard')
    for(let j=1;j<=4;j++){
      press()
      assert.equal(life.motion,g.bocce?'curl':'shuffle')
      assert.ok(!point.lawn.ready())
      let next
      for(let i=0;i<253&&!next;i++)next=step()
      assert.equal(next?.point,point)
      assert.ok(cam.lawn&&!cam.lawn.free())
      if(j===4){assert.match(next.label,/^(Won|Draw|Lost) .*Replay$/);break}
      assert.ok(next.label.includes((j+1)+'/4'))
      cam.yaw=a+[0,-.304,.292,.005][j]
      cam.pitch=[0,.318,.062,.178][j]
      for(let i=0;i<16;i++)step()
      const title=(g.bocce?'Bocce ':'Shuffleboard ')+lane.id
      const aim=site.group.getObjectByName(title).getObjectByName('Aim')
      const at=aim.getWorldPosition(new Vector3()).project(cam.camera)
      assert.ok(aim.visible&&Math.abs(at.x)<.94&&Math.abs(at.y)<.76&&Math.abs(at.z)<1,'Aim outside view '+at.toArray())
    }
    press()
    for(let i=0;i<12;i++)step()
    assert.ok(!point.lawn.ready())
    input.right=1
    for(let i=0;i<66;i++)step()
    assert.equal(cam.lawn,undefined)
    const normal=new Chase()
    normal.camera.aspect=cam.camera.aspect
    normal.place(cam.yaw,cam.pitch)
    normal.tick(0,p,phys,true)
    assert.ok(Math.abs(cam.camera.fov-normal.camera.fov)<.055)
    assert.ok(cam.camera.position.distanceTo(normal.camera.position)<.19)
    p.teleport(598,0,710,0)
    site.tick(.05,p)
    assert.ok(point.lawn.ready())
  }
})
