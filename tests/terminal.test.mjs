import {test} from 'node:test'
import assert from 'node:assert/strict'
import {phys,site,plan} from './world.mjs'
import {local} from '../src/geo.ts'
import {layovers,terminalRoofs,terminalStops,onboardBus} from '../src/terminal-plan.ts'
import {busway,stops,plazaGrade,returnStart,westCurb} from '../src/rail-line.ts'
import {busApproaches} from '../tools/survey/bus-approaches.mjs'
import {Walker} from '../src/physics.ts'
import {Life} from '../src/life.ts'
import {Chase} from '../src/camera.ts'

const points=[...new Set([...site.points.cells.values()].flat())]
const quiet={selected:[]}
const pos=(t,u,v)=>local(t.x,t.z,t.angle,u,v)

test('all platform waiting areas connect to both approaches, behind and in front of the shelters',()=>{
  assert.deepEqual(terminalStops.map(s=>s.code),[1260,1262,1223,1264,1078,102800])
  assert.equal(terminalRoofs.length,7)
  for(const r of terminalRoofs){
    const b=plan.data.blocks.find(b=>b.id===r.id)
    for(const p of b.p){
      const [u,v]=busway.uv(...p)
      assert.ok(Math.abs(Math.abs(v-r.v)-2.405)<.002&&Math.min(Math.abs(u-r.left),Math.abs(u-r.right))<.002)
    }
    assert.equal(b.h,r.high)
  }
  phys.walkY=0
  for(const s of stops){
    for(const d of [.68,1.036,5.737]){
      const v=s.edge-d*s.side
      let prev
      for(let u=s.left+.08;u<s.right;u+=.092){
        const [x,z]=busway.world(u,v)
        const y=phys.height(x,z)
        assert.ok(prev===undefined||Math.abs(y-prev)<.035)
        assert.ok(Math.abs(y-plazaGrade(u,v))<.02)
        assert.ok(!phys.blocked(x,y+.14,z,.301,1.56),'platform '+s.id+' '+[u,v])
        prev=y
      }
    }
  }
})

test('passengers walk and run from every open bus door to both ends of the aisle and back to the platform',()=>{
  let trials=0
  for(const t of layovers)for(const [index,d] of t.doors.entries())for(const run of [false,true])for(const fps of [30,60]){
    const p=new Walker(),cam=new Chase()
    const [sx,sz]=pos(t,d,2.27)
    phys.walkY=t.y+.118
    p.teleport(sx,phys.height(sx,sz),sz,t.angle)
    cam.place(t.angle,.131)
    const exit=t.doors[1-index]
    const route=t.go?
      [[d,.11],[4.736,.107],[4.736,-.824],[.966,-.824],[.966,0],[-5.02,0],[5.79,0],
       [.966,0],[.968,-.824],[4.766,-.824],[4.763,.109],[d,.113],[d,2.26]]:
      [[d,0],[-4.478,0],[4.937,0],[exit,0],[exit,2.26]]
    let high=0
    const dt=1/fps,rate=run?5.8:1.93
    for(const [u,v] of route){
      const [x,z]=pos(t,u,v)
      for(let n=0;;n++){
        const dx=x-p.x,dz=z-p.z,dist=Math.hypot(dx,dz),previous=p.y
        if(dist<.025&&p.speed<.19)break
        if(n>=800)assert.fail('Stuck on '+t.code+' approaching '+[u,v])
        const yaw=Math.atan2(-dx,-dz)
        const forward=dist<.015?0:Math.max(.05,Math.min(1,dist/(rate*.192)))
        p.tick(dt,{right:0,forward,run,jump:false},yaw,phys)
        if(dist>.035)cam.yaw=yaw
        cam.tick(dt,p,phys)
        assert.ok(Math.abs(p.y-previous)<dt*rate*.96+.009)
        assert.ok(!phys.blocked(p.x,p.y+.14,p.z,.298,1.56))
        high=Math.max(high,p.y-t.y)
      }
      assert.equal(onboardBus(p.x,p.z),v>1.3?undefined:t)
    }
    assert.ok(high>(t.go?2.1:.751))
    assert.ok(Math.abs(p.y-(t.y+.119))<.05)
    trials++
  }
  assert.equal(trials,28)
})

test('all 174 passenger seats, including window seats, and the four fare readers are accessible from the kerb',()=>{
  for(const t of layovers){
    const nodes=busApproaches(t,phys)
    const places=points.filter(q=>onboardBus(q.x,q.z)===t&&(q.seat!==undefined||q.label.startsWith('Tap')))
    const seen=new Set(),p=new Walker(),cam=new Chase()
    let readers=0
    for(const q of places){
      if(seen.has(q))continue
      const life=new Life()
      const n=nodes.find(k=>{
        if(Math.abs(q.y-k.y)>.09||Math.hypot(k.x-q.x,k.z-q.z)>q.radius)return false
        phys.walkY=k.y
        p.teleport(k.x,k.y,k.z,0)
        cam.place(Math.atan2(k.x-q.x,k.z-q.z),.215)
        return life.offer(p,cam,{phys},site,quiet)?.point===q
      })
      if(!n)continue
      const chimes=[],sound={engine:{piano(...tone){chimes.push(tone)}}}
      const act=()=>life.act(p,cam,{phys},site,quiet,sound)
      act()
      if(q.seat===undefined){
        readers++
        assert.equal(life.motion,'push')
        assert.equal(chimes.length,t.go?2:1)
        assert.ok(!phys.blocked(p.x,p.y+.14,p.z,.298,1.56))
        continue
      }
      assert.equal(life.seat.point,q)
      seen.add(q)
      for(const dir of ['left','right']){
        if(!life.seat)act()
        let a=q
        while(a[dir]){
          a=a[dir]
          for(let i=0;i<20;i++)life.step(1/60,p,{forward:0,right:dir==='left'?-1:1,jump:false},cam,phys)
          assert.equal(life.seat.point,a)
          assert.ok(Math.hypot(a.x-p.x,a.y-p.y,a.z-p.z)<.005)
          seen.add(a)
        }
        act()
        assert.ok(!life.seat&&Math.hypot(p.x-n.x,p.z-n.z)<.001)
        p.teleport(n.x,n.y,n.z,0)
        cam.place(Math.atan2(n.x-q.x,n.z-q.z),.215)
      }
    }
    assert.equal(readers,1)
    assert.equal(seen.size,t.go?81:31)
    assert.equal(seen.size+readers,places.length)
    for(const q of seen){
      phys.walkY=q.y
      p.teleport(q.x,q.y,q.z,q.seat+Math.PI)
      cam.place(p.heading,.147)
      cam.tick(0,p,phys,true,true)
      const camera=cam.camera.position
      assert.ok(camera.y<phys.roof(p.x,p.z,p.y)-.167)
      // The upper windows used to be inside an invisible canopy edge.
      if(t.go&&q.y-t.y>2)assert.ok(cam.arm>.55,'window on '+t.code+' at '+[q.x,q.z])
    }
  }
})

test('all 80 waiting seats are offered from connected platform positions, including inside heated rooms',()=>{
  let count=0
  for(const r of terminalRoofs){
    const nodes=[],step=.109,visited=new Set()
    function walk(i,j){
      const u=r.mid+i*step,v=r.v+j*step,key=i*100+j
      if(u<r.left||u>r.right||Math.abs(v-r.v)>2.43||visited.has(key))return
      visited.add(key)
      const [x,z]=busway.world(u,v),y=plazaGrade(u,v)
      if(!phys.blocked(x,y+.14,z,.301,1.56))nodes.push({i,j,x,y,z})
    }
    walk(0,r.side*21)
    for(const n of nodes){
      walk(n.i+1,n.j)
      walk(n.i-1,n.j)
      walk(n.i,n.j-1)
      walk(n.i,n.j+1)
    }
    const seats=points.filter(q=>{
      const [u,v]=busway.uv(q.x,q.z)
      return q.seat!==undefined&&u>r.left&&u<r.right&&Math.abs(v-r.v)<.21
    })
    assert.equal(seats.length,r.platform===4?20:10)
    const life=new Life(),cam=new Chase(),p=new Walker()
    for(const q of seats){
      const n=nodes.find(k=>{
        if(Math.hypot(k.x-q.x,k.z-q.z)>q.radius)return false
        phys.walkY=k.y
        p.teleport(k.x,k.y,k.z,0)
        cam.place(Math.atan2(k.x-q.x,k.z-q.z),.187)
        return life.offer(p,cam,{phys},site,quiet)?.point===q
      })
      assert.ok(n,'platform '+r.platform+' seat at '+busway.uv(q.x,q.z))
      count++
    }
  }
  assert.equal(count,80)
})

test('rendered platform 4 pier bases and capitals track the registered walk including withheld frames',async()=>{
  const {checkPiers}=await import('../tools/terminal-photos.mjs')
  const {registered,fit,held}=checkPiers()
  assert.equal(registered,91)
  assert.equal(fit.n,18)
  assert.equal(held.n,14)
  assert.ok(fit.rms<7.5&&held.rms<7.5&&held.max<13)
})

test('the angled west approach connects the first column to the path between the lamp and bin',()=>{
  let previous
  for(let u=returnStart+.01;u<stops[1].left+.17;u+=.045){
    const v=westCurb(u)+2.194-.746*Math.max(0,Math.min(1,(u+.336)/2.736)),[x,z]=busway.world(u,v)
    const y=phys.height(x,z)
    assert.ok(Math.abs(y-plazaGrade(u,v))<.016)
    assert.ok(!phys.blocked(x,y+.14,z,.49,1.56))
    if(previous!==undefined)assert.ok(Math.abs(y-previous)<.011)
    previous=y
  }
})
