import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {local} from '../src/geo.ts'
import {Physics,Walker} from '../src/physics.ts'
import {Chase} from '../src/camera.ts'
import {Life} from '../src/life.ts'
import {storeys} from '../src/levels.ts'
import {liftCallAvailable} from '../src/room.ts'
import {calls} from '../src/things/reach-and-press/surfaces.ts'
import {physicsCores} from '../src/eng-physics-stairs.ts'
import {where,phys,plan,labels,site} from './world.mjs'
import {approaches,actions} from './activity.mjs'
import {walk,floor,SimulatedRooms} from './routes.mjs'
import {walkFlights,walkReturns} from '../tools/survey/walk.mjs'
import {sightlines,shell,geometry} from '../tools/survey/sight.mjs'
import {headroom} from '../tools/survey/clearance.mjs'
import {deckSteps} from '../tools/survey/deck-steps.mjs'

const l=where('PHY')
const room=n=>floor(l,n)
const route=(ref,n,...points)=>points.map(p=>[...p,ref,n])
const P=(n,...points)=>route('PHY',n,...points)
const E=(n,...points)=>route('EIT',n,...points)
function both(path,start,outdoors){
  walk(path,start,outdoors)
  walk(path.slice().reverse(),start,outdoors)
}

test('All five Physics entries meet the surveyed landings and the lobby leads to the lecture rooms',()=>{
  assert.deepEqual(storeys(l),[1,2,3,4])
  assert.equal(l.doors.length,5)
  for(const gate of l.doors){
    for(const offset of [-.16,0,.16]){
      const p=d=>room(1).toRoom(local(gate.x,gate.z,gate.yaw,offset,d))
      both([[...p(-1.241),'PHY',1],p(2.84)],1,w=>{w.outdoor=phys.outdoor})
    }
  }
  both(P(1,[-17.52,153.25],[-18.7,154.061],[-23.563,154.06],[-25.731,153.169],[-28.6,153.16]))
  both([[-14.14,222.965],...P(1,[-24.77,222.965],[-25.45,219.344],[-28.594,219.344])],1,w=>{w.outdoor=phys.outdoor})
  both(P(1,[-49.596,202.66],[-49.596,195.143],[-58.8,195.143],[-67.58,195.143],[-70.834,195.621]))
  both(P(1,[-49.698,198.307],[-52.636,198.307]))
  both(P(1,[-83.938,201.731],[-82.271,201.731],[-81.743,202.232],[-80.311,202.232]))
})

test('Both courtyard returns have a ceiling above the paired Physics doors',()=>{
  const trace=geometry(shell(room(1)))
  for(const [x,z] of [[-15.493,223.247],[-6.953,224.112]]){
    const hit=trace(new Vector3(x,5.04,z),new Vector3(x,12,z))
    assert.ok(hit&&Math.abs(hit.p.y-6.953)<.134)
  }
  for(const [x,z,y] of [[-3.221,206.285,18.94],[-28.12,185.899,18.15],[-33.791,165.114,18.91],
    [-9.207,217.26,16.048],[-5.117,198.164,16.099]]){
    const hit=trace(new Vector3(x,26,z),new Vector3(x,8,z))
    assert.ok(hit&&Math.abs(hit.p.y-y)<.176,[x,z,hit?.p.y,y].join(' '))
  }
})

test('The four payphones can be reached and the receiver returns to its cradle between uses',()=>{
  for(const ref of ['PHY','E2','E3','DWE']){
    const r=floor(where(ref),1)
    const matches=actions(r).filter(q=>q.label==='Try the payphone')
    assert.equal(matches.length,1,ref)
    assert.ok(approaches(r,matches)[0].positions.length,ref)
    const receiver=r.group.getObjectByName('Payphone receiver'),origin=receiver.position.clone()
    const player=new Walker(),tones=[]
    for(let i=1;i<=2;i++){
      matches[0].run((...a)=>tones.push(a))
      r.activity.tick(.467,player)
      assert.ok(receiver.position.distanceTo(origin)>.374)
      matches[0].run((...a)=>tones.push(a))
      assert.equal(tones.length,i*11)
      r.activity.tick(2.484,player)
      assert.ok(receiver.position.distanceTo(origin)<.001)
    }
  }
})

test('Stairs in the main hall and annex, two triple flights and the rooftop walk are traversable',()=>{
  const flights=[...walkFlights('PHY'),...walkReturns('PHY')]
  assert.ok(flights.length>=6)
  assert.deepEqual(flights.filter(t=>t.error),[])
  const report=headroom('PHY');assert.ok(report.lines>=31);assert.deepEqual(report.hits,[])
  for(const c of physicsCores)for(let n=c.first??1;n<c.top;n++){
    const p=(i,v,up=0)=>[...local(c.x,c.z,c.a,(c.w+c.well)*.5*c.s*i,v),'PHY',n+up]
    both([p(-1,.543),p(-1,-c.d-.523),p(1,-c.d-.523,1),p(1,.554,1)])
  }
  for(const n of [2,3]){
    both(P(n,[-28.6,219.31],[-23.821,219.31],[-23.821,221.972],[-18.145,221.972],[-18.11,222.857],
      [-14.127,222.857],[-14.128,215.038],[-7.579,215.038],[-7.22,190.233]))
  }
  for(const [z,s] of [[182.033,1],[205.211,-1]]){
    const x=-31.274,w=.595,a=z-s*.531,b=z+s*1.947
    both([...P(3,[x-w,a],[x-w,b],[x+w,b]),...P(4,[x+w,a],[x-w,a],[x-w,b],[x+1.68,b])])
  }
  // The rooftop walk returns over the fourth-floor hall. Start and end
  // under the roof so the first step is unambiguous in both directions.
  const tour=P(4,[-28.761,201.619],[-28.743,211.148],[-27.224,211.149],
    [-27.224,205.809],[-28.835,205.801],[-28.835,202.071])
  walk([...tour,...tour.slice(0,-1).reverse()])
  const r=room(4),life=new Life(),crowd={selected:[]}
  const inside=walk(P(4,[-31.754,202.132],[-30.684,202.132],[-28.835,202.071]))
  assert.ok(Math.abs(inside.p.y-r.y)<.02)
  assert.ok(!life.offer(inside.p,inside.cam,inside.scene,site,crowd)?.point?.label?.startsWith('Track '))
  assert.deepEqual(deckSteps(r,{area:[-32.41,198.46,-26.38,206.94],step:.053}).hits,[])
  const {p,cam,scene}=walk(tour)
  const point=actions(r).find(a=>a.label==='Track Jupiter')
  assert.ok(Math.abs(p.y-point.y)<.02)
  cam.place(Math.atan2(p.x-point.x,p.z-point.z),0)
  for(const title of ['Track Saturn','Track the Moon','Track Jupiter']){
    assert.equal(life.offer(p,cam,scene,site,crowd)?.point,point)
    life.act(p,cam,scene,site,crowd,{})
    assert.equal(point.label,title)
    p.elapsed+=2
  }
})

test('Museum call buttons include the higher Physics landing above EIT 3',()=>{
  function buttons(r){
    const lift=r.elevators.find(l=>l.peer),points=calls.get(lift)
    return points.map((_,i)=>liftCallAvailable(r,lift,i,points.length))
  }
  const eit=where('EIT'),top=floor(eit,3)
  assert.ok(room(3).y>top.y)
  assert.deepEqual(buttons(top),[true,true,true,true],'down and up at both panels')
  assert.deepEqual(buttons(floor(eit,0)),[false,true],'basement only calls up')
  assert.deepEqual(buttons(room(3)),[true],'single Physics button remains available')
})

test('The museum car serves seven landings and the three staggered public routes meet Physics',()=>{
  both([...E(2,[-39.488,113.433],[-36.02,113.433]),...P(1,[-28.576,113.433],[-28.576,120.231])])
  both([...E(2,[-38.868,111.443],[-34.162,111.443]),...P(2,[-34.162,113.455],[-28.587,113.455],[-28.587,119])])
  both([...E(3,[-28.694,111.443],[-24.058,111.443]),...P(3,[-24.058,113.465],[-28.581,113.465],[-28.581,119])])
  const world=new Physics(plan),scene=new SimulatedRooms(world,labels),p=new Walker(),chase=new Chase()
  const car=room(1).elevators.find(l=>l.peer)
  scene.enter(room(1))
  p.teleport(car.x,room(1).y,car.z,0)
  for(const [name,level] of [['EIT',0],['PHY',3],['EIT',2],['PHY',2],['EIT',3],['EIT',1],['PHY',1]]){
    scene.choose(level,p,chase,scene.active.l.b.ref!==name)
    assert.equal(scene.active.l.b.ref,name)
    assert.equal(scene.active.level,level)
    assert.ok(scene.liftAvailable(p))
    assert.ok(!world.blocked(p.x,p.y+.157,p.z))
  }
})

test('All 300 Physics seats see their own display, all lecterns and lobby amenities can be used',()=>{
  const sizes={'PHY 145':109,'PHY 150':63,'PHY 313':80}
  const screens=sightlines('PHY')
  assert.equal(screens.length,11)
  assert.equal(screens.filter(s=>s.owner.startsWith('PHY 235 ')).length,8)
  assert.equal(screens.reduce((sum,s)=>sum+s.seats,0),300)
  for(const s of screens){
    assert.equal(s.seats,s.owner.startsWith('PHY 235 ')?6:sizes[s.owner])
    assert.equal(s.obscured,0)
  }
  const offers=[]
  for(const n of [1,2,3,4])for(const {point,positions} of approaches(room(n))){
    assert.ok(positions.length,point.label+' unreachable')
    offers.push(point)
  }
  assert.equal(offers.filter(q=>q.label==='Start presentation').length,11)
  for(const q of ['Get a drink','Get a snack','Fill water bottle'])assert.ok(offers.some(p=>p.label===q))
  const dome=offers.find(q=>q.label==='Track Jupiter')
  for(const title of ['Track Saturn','Track the Moon','Track Jupiter']){
    dome.run(()=>{})
    assert.equal(dome.label,title)
  }
  const seats=actions(room(1)).filter(q=>q.seat!==undefined&&
    !['PHY 145','PHY 150'].includes(room(1).at(q.x,q.z)))
  const pods=actions(room(2)).filter(q=>q.seat!==undefined&&room(2).at(q.x,q.z)==='PHY 235')
  assert.ok(pods.length>=40)
  for(const {positions,centre} of approaches(room(2),pods))assert.ok(positions.length,'pod seat '+centre)
  both(P(2,[-28.591,177.971],[-34.393,177.971],[-34.393,186.539],[-28.591,186.539]))
  assert.ok(seats.length>=67)
  for(const {positions,centre} of approaches(room(1),seats))assert.ok(positions.length,'seat '+centre)
})

test('The chase camera clears both sides of all three connections to the museum',()=>{
  const world=new Physics(plan),scene=new SimulatedRooms(world,labels),p=new Walker(),cam=new Chase()
  const failures=[]
  for(const [level,to,u,v] of [[1,2,-34.743,113.473],[2,2,-34.015,113.592],[3,3,-24.058,113.465]]){
    const r=room(level),peer=floor(where('EIT'),to)
    scene.enter(r)
    scene.load(peer.l,to)
    const [x,z]=r.world(u,v)
    const trace=geometry([peer])
    for(const aspect of [1.65,.483]){
      cam.camera.aspect=aspect
      for(let k=0;k<16;k++){
        const yaw=r.yaw+k*Math.PI/8
        p.teleport(x,r.y,z,yaw)
        cam.place(yaw,.086)
        cam.tick(0,p,world,true)
        const eye=cam.camera.position,[a,b]=r.toRoom([eye.x,eye.z])
        const ray=trace(new Vector3(a,eye.y,b),new Vector3(u,p.y+1.374,v),.04)
        if(ray)failures.push([level,k,aspect,ray.triangle.mid.toArray()])
      }
    }
  }
  assert.deepEqual(failures,[])
})

test('Physics south landing rises continuously even when the room scan lags a step',()=>{
  const world=new Physics(plan),scene=new SimulatedRooms(world,labels),lobby=room(1)
  for(const u of [-50.94,-49.631,-48.35])for(const dir of [-1,1]){
    let last
    for(let i=-10;i<=30;i++){
      const v=203.21+(dir===1?i:20-i)*.05
      scene.enter(v-dir*.1<203.21?lobby:undefined)
      const p=lobby.world(u,v),y=world.height(...p)
      if(last!==undefined)assert.ok(Math.abs(y-last)<.0014,`step at ${u}, ${v}`)
      assert.ok(Math.abs(y-(v<=203.21?lobby.y:plan.floor(...p)))<.0001)
      last=y
    }
  }
})

test('Physics lobby return leaves the full south approach clear',()=>{
  const lobby=room(1)
  for(const u of [-50.65,-49.631,-48.65])for(let i=0;i<=20;i++){
    const v=202.5+i*.05,[x,z]=lobby.world(u,v)
    assert.equal(lobby.barriers.blocked(x,lobby.y+.14,z,.3,1.56),false,`blocked at ${u}, ${v}`)
  }
})

test('Physics south sill meets the walking floor across both door leaves',async()=>{
  const {Architecture}=await import('../src/buildings.ts')
  const {Box3,MeshBasicMaterial,Raycaster}=await import('three')
  const arch=new Architecture(plan,{walls:new MeshBasicMaterial(),poster:{sign(){}}})
  for(const near of [true,false]){
    const item=arch.make(l,near),{group}=item
    group.updateMatrixWorld(true)
    for(const u of [-50.8,-50.65,-49.631,-48.65,-48.45])for(let i=0;i<32;i++){
      const v=203.05+i*.0125
      const [x,z]=room(1).world(u,v),y=phys.height(x,z)
      const ray=new Raycaster(new Vector3(x,y+.15,z),new Vector3(0,-1,0),0,.25)
      const top=ray.intersectObject(group,true)[0]?.point.y
      assert.ok(Math.abs(top-y)<.003,`sill at ${u}, ${v} differs by ${(top-y)*1000} mm`)
    }
    // The south pair slides along the sill. Include the lower rail, which
    // projects below the nominal origin of the panel.
    const door=item.panels.find(d=>d.width===3.267)
    const [x,z]=door.center,y=phys.height(x,z)
    const ray=new Raycaster(new Vector3(x,y+.15,z),new Vector3(0,-1,0),0,.25)
    const sill=ray.intersectObject(group,true)[0].point.y
    for(let i=0;i<=10;i++){
      arch.moveDoor(door,item,{x,y,z},i?1/39:0,true)
      for(const part of door.parts){
        const gap=new Box3().setFromObject(part,true).min.y-sill
        assert.ok(gap>0&&gap<.01,`panel clearance ${gap*1000} mm at ${door.open}`)
      }
    }
    group.traverse(o=>o.geometry?.dispose())
  }
})

test('the Physics west arm stays paved past the asphalt path to the bench',async()=>{
  const {createCanvas,loadImage}=await import('@napi-rs/canvas')
  const {readFile}=await import('node:fs/promises')
  const tile=await loadImage(await readFile(new URL('../public/assets/land/0_-1.png',import.meta.url)))
  const g=createCanvas(tile.width,tile.height).getContext('2d')
  g.drawImage(tile,0,0)
  const mask=(x,z)=>Array.from(g.getImageData(2+Math.floor(x*6),2+Math.floor((z+256)*6),1,1).data.slice(0,3))
  // Either side of the mapped lawn edge, including the two shoulders of the path.
  for(const z of [-37.7,-37.2,-36.7,-36.5]){
    const x=25.13-(z+35.62)*3.48/7.79
    assert.deepEqual(mask(x+.25,z),[0,255,0],'pavers at '+z)
    assert.deepEqual(mask(x-.3,z),[255,0,0],'asphalt at '+z)
  }
  for(const u of [-60,-59,-58.1,-57,-56]){
    const v=220.53-(u+58.13)*.83
    assert.equal(plan.terrain.surface(...room(1).world(u,v)),4,'pavers at '+u)
  }
  for(const p of [[25,-37.45],[21.91,-38.36],[17.56,-40.57]])
    assert.equal(plan.terrain.surface(...p),5,'asphalt at '+p)
})

test('Physics glass and front beam stay above the chase lens on entry',()=>{
  const p=new Walker(),cam=new Chase(),lobby=room(1)
  for(const aspect of [1.6,.52])for(const u of [-50.5,-49.631,-48.7])for(const pitch of [.31,.42])for(const v of [203.28,205.03]){
    const [x,z]=lobby.world(u,v)
    p.teleport(x,phys.height(x,z),z,l.yaw)
    cam.camera.aspect=aspect
    cam.place(l.doors[0].yaw,pitch)
    cam.tick(0,p,phys,true)
    const eye=cam.camera.position
    assert.ok(eye.y<5.835-.1&&eye.y>p.y+1.5,'below the canopy')
    assert.ok(Math.hypot(eye.x-x,eye.z-z)>1.5,'retain a third-person view')
  }
})

test('Physics west door stays level across the sill and grades to the drawn walk',async()=>{
  const world=new Physics(plan),scene=new SimulatedRooms(world,labels),lobby=room(1)
  for(const v of [201.57,201.73,201.89])for(const dir of [-1,1]){
    let last
    for(let i=-10;i<=55;i++){
      const out=(dir===1?i:45-i)*.05
      scene.enter(out-dir*.1<0?lobby:undefined)
      const p=lobby.world(-84.51-out,v),y=world.height(...p)
      if(last!==undefined)assert.ok(Math.abs(last-y)<.0036,'step at '+out)
      if(out<.5)assert.ok(Math.abs(y-lobby.y)<.0001,'level at '+out)
      if(out>0)assert.ok(Math.abs(y-plan.terrain.at(...p))<.0001,'terrain at '+out)
      last=y
    }
  }
  const {Architecture}=await import('../src/buildings.ts')
  const {Box3,MeshBasicMaterial,Raycaster}=await import('three')
  const arch=new Architecture(plan,{walls:new MeshBasicMaterial(),poster:{sign(){}}})
  for(const near of [true,false]){
    const item=arch.make(l,near),door=item.panels.find(d=>d.center[0]<0)
    item.group.updateMatrixWorld(true)
    const [x,z]=door.center,y=phys.height(x,z)
    const ray=new Raycaster(new Vector3(x,y+.15,z),new Vector3(0,-1,0),0,.25)
    const sill=ray.intersectObject(item.group,true)[0].point.y
    assert.ok(Math.abs(sill-y)<.002,'west sill '+sill)
    for(let i=0;i<=10;i++){
      arch.moveDoor(door,item,{x,y,z},i?1/39:0,true)
      for(const part of door.parts){
        const gap=new Box3().setFromObject(part,true).min.y-sill
        assert.ok(gap>0&&gap<.01,'west door clearance '+gap)
      }
    }
    item.group.traverse(o=>o.geometry?.dispose())
  }
})

test('Physics plaza paving continues across the former ring in both masks',async()=>{
  const {createCanvas,loadImage}=await import('@napi-rs/canvas')
  const {readFile}=await import('node:fs/promises')
  const tile=await loadImage(await readFile(new URL('../public/assets/land/0_-1.png',import.meta.url)))
  const g=createCanvas(tile.width,tile.height).getContext('2d')
  g.drawImage(tile,0,0)
  for(let i=0;i<72;i++)for(const radius of [0,2.25,3,3.9,5]){
    const x=22.446+radius*Math.cos(i*Math.PI/36),z=-18.408+radius*Math.sin(i*Math.PI/36)
    assert.equal(plan.terrain.surface(x,z),4)
    assert.deepEqual([...g.getImageData(2+Math.floor(x*6),2+Math.floor((z+256)*6),1,1).data],[0,255,0,255])
  }
})
