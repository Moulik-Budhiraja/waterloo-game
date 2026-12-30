import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {readFileSync} from 'node:fs'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {service} from './service.ts'
import {gauge} from './pose.ts'

global.fetch=async path=>new Response(readFileSync('public'+path))
const near=(a,b,tol=1e-6)=>assert.ok(Math.abs(a-b)<tol,a+' expected '+b)
async function fixture(asset,south=0,accept){
  const solver=new PhysicsService(),scene=new Scene(),s=service(scene,solver),events=[]
  const skin=await gauge(asset,new AbortController().signal),{H,B,W}=skin.p
  for(const f of skin.legs){
    near(Math.abs(f.offset.x),.35*W);near(f.offset.y,0)
    near(Math.abs(f.offset.z),asset==='bird'?0:B/2)
    near(f.reach,H*1.22)
  }
  const h=s.bind('a',{asset,position:[-1,.25,-5],yaw:Math.PI/2,support:[0,0,south],accept,skin},skin.p.mass)
  h.subscribe(e=>events.push(e))
  await h.ready
  function run(speed,t,yaw=Math.PI/2){
    h.move([speed,0,south],yaw)
    for(let i=0;i<Math.round(t*120);i++){
      solver.advance(1/120)
      const a=h.read()
      for(const [id,lock] of Object.entries(a.locks)){
        const [x,y,z]=a.sockets[id].position
        near(x,lock[0]);near(y,.25);near(z,lock[2]+south*a.time)
      }
    }
    return h.read()
  }
  function close(){h.release();h.release();assert.equal(h.read(),null);assert.equal(scene.children.length,0);solver.dispose()}
  return {run,events,close}
}
for(const [id,v] of Object.entries({dog:1.5,cat:1.1,small:1,hoof:1.6,bird:.9}))test(id+' stance and stop',async()=>{
  const {run,close}=await fixture(id)
  near(run(v,1).position[0],v-1)
  const rest=run(0,.25)
  near(rest.position[0],v-1);assert.equal(Object.keys(rest.locks).length,id==='bird'?2:4)
  close()
})
for(const v of [0,.25])test('two cycles support '+v,async()=>{
  const {run,events,close}=await fixture('dog',v)
  const r=run(1,1.4)
  near(r.phase,0);near(r.position[2],-5+1.4*v)
  const touches=events.filter(e=>e.kind==='contact')
  assert.equal(touches.length,8)
  touches.forEach((e,i)=>near(e.time,(i+1)*.175))
  close()
})
test('hoof transitions',async()=>{
  const {run,close}=await fixture('hoof')
  const states=[1.6,3.2,6.4,7].map(v=>run(v,.25))
  assert.deepEqual(states.map(s=>s.gait),['walk','trot','canter','gallop'])
  near(states.at(-1).position[0],3.55);close()
})
test('half travel, blocked, equivalent heading and half turn',async()=>{
  let fraction=.5
  const {run,close}=await fixture('dog',0,()=>fraction)
  const r=run(1,.7,2.5*Math.PI)
  near(r.position[0],-.65);near(r.phase,.5);near(r.yaw,Math.PI/2)
  fraction=0
  near(run(1,.2).phase,.5);near(run(0,.5,1.5*Math.PI).yaw,1.5*Math.PI)
  close()
})
test('all levels load with identical gauge anatomy and allocation',async()=>{
  const {readAsset,loadLevel,costFor}=await import('../asset-pipeline/index.ts')
  let triangles=0
  const topologies=new Map()
  for(const name of ['dog','cat','hoof','small','bird']){
    const a=readAsset(JSON.parse(readFileSync('public/assets/things/animal-rigs-and-locomotion/'+name+'/manifest.json')))
    if(topologies.has(a.animal.topology))assert.deepEqual(topologies.get(a.animal.topology),a.joints)
    topologies.set(a.animal.topology,a.joints)
    let geometry
    for(const i of [0,1,2]){
      const level=await loadLevel(a,name,i,new AbortController().signal)
      const body=level.parts.get('body'),c=costFor(a,name,i,{instance:name},1)
      assert.ok(body.isSkinnedMesh&&body.geometry.attributes.color)
      assert.equal(c.colourDraws,1);assert.equal(c.shadowDraws,1);assert.equal(c.textureBytes,0)
      assert.equal(c.triangles,body.geometry.index.count/3)
      const points=body.geometry.attributes.position.array
      if(i)assert.deepEqual(points,geometry)
      else{geometry=points;triangles+=c.triangles}
      level.release();level.release()
    }
  }
  assert.equal(topologies.size,4);assert.ok(triangles<=10000)
})
test('a late decoded replacement cannot steal or remove the live generation',async()=>{
  const physics=new PhysicsService(),scene=new Scene(),s=service(scene,physics)
  const options={position:[0,0,0],asset:'cat',yaw:0}
  const h=s.bind('cat',options,4)
  await h.ready
  const gate=Promise.withResolvers(),decoded=Promise.withResolvers()
  const old=s.bind('cat',{...options,gate:gate.promise,atGate:decoded.resolve},4)
  await decoded.promise
  assert.equal(s.count(),1);assert.equal(s.pending(),1)
  assert.ok(h.read())
  old.release()
  const latest=s.bind('cat',options,4)
  await latest.ready
  gate.resolve()
  await assert.rejects(old.ready)
  assert.equal(scene.children.length,1);assert.equal(h.read(),null)
  assert.equal(latest.read().generation,3)
  const invalid=s.bind('cat',{...options,duplicate:true},4)
  await assert.rejects(invalid.ready,/duplicate foot/)
  assert.equal(latest.read().generation,3)
  s.dispose();assert.equal(scene.children.length,0);physics.dispose()
})
test('physics sweep clips a blocked body, emits once, then resumes',async()=>{
  const physics=new PhysicsService(),scene=new Scene(),s=service(scene,physics)
  const wall=physics.registerBody({owner:'fixture',id:'wall',mode:'static',position:[0,.5,1],parts:[{id:'face',shape:{kind:'box',half:[2,1,.01]}}]})
  assert.ok(wall.ok)
  const h=s.bind('dog',{position:[0,0,0],asset:'dog',yaw:0},20),events=[]
  await h.ready;h.subscribe(e=>events.push(e))
  h.move([0,0,1]);physics.advance(1.4)
  assert.ok(h.read().position[2]<.75)
  assert.equal(events.filter(e=>e.kind==='blocked').length,1)
  wall.remove();h.move([0,0,1]);physics.advance(.5)
  assert.ok(h.read().position[2]>1)
  s.dispose();physics.dispose()
})
test('a transition never strikes twice without an intervening lift',async()=>{
  const {run,events,close}=await fixture('hoof')
  for(const v of [1.6,3.2,6.4,7])run(v,.25)
  const planted=new Set(['lf','lh','rf','rh'])
  for(const e of events){
    if(e.kind==='lift')assert.ok(planted.delete(e.part))
    if(e.kind==='contact'){assert.ok(!planted.has(e.part));planted.add(e.part)}
  }
  close()
})
