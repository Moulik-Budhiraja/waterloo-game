import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Matrix4,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {readFile} from 'node:fs/promises'
import {Bindings,sampleBody,subscribeBody} from './rig.ts'
import {requestPhysics,acceptPhysics,supplyPhysics,returnBody,recover,shutdownPhysics} from './transfer.ts'

async function bind(){
  const bytes=await readFile('public/assets/student.glb')
  const model=(await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')).scene
  const parent=new Group(),root=new Group(),pool=new Bindings()
  parent.position.set(8,3,1);parent.rotation.y=.3
  parent.add(root);root.add(model)
  const h=await pool.bindBody('test',7,model,37,new AbortController().signal)
  h.root=root
  const events=[]
  subscribeBody(h,e=>events.push(e.type))
  return {pool,h,root,events,token:{id:'physics'}}
}
const near=(x,y)=>assert(Math.abs(x-y)<1e-8,x+' != '+y)
function translated(f,time,x,y,z){
  const move=new Matrix4().makeTranslation(x,y,z)
  const world=Object.fromEntries(Object.entries(f.world).map(([name,data])=>
    [name,new Matrix4().fromArray(data).premultiply(move).toArray()]))
  return {...f,time,world}
}
const shear=data=>new Matrix4().fromArray(data).multiply(new Matrix4().makeShear(.4,0,0,0,0,0)).toArray()
test('shortest world yaw, support once, immutable sample and transformed parent',async()=>{
  const {h,root,token,events}=await bind()
  root.rotation.y=Math.PI-.02
  sampleBody(h,0)
  root.rotation.y=-Math.PI+.02
  root.position.set(.02,0,0)
  sampleBody(h,.01);sampleBody(h,.01)
  const f=requestPhysics(h,token,.01,new Vector3(),new Vector3(1,0,0))
  near(f.velocity.Actor.angular[1],4)
  near(f.velocity.Actor.linear[0],2*Math.cos(.3))
  assert.throws(()=>f.world.Head[12]=0)
  assert(acceptPhysics(token,f))
  const world=Object.fromEntries(Object.entries(f.world).map(([n,data])=>[n,new Matrix4().fromArray(data).premultiply(new Matrix4().makeTranslation(0,1,0)).toArray()]))
  assert(!supplyPhysics({id:'physics'},{...f,time:.1,world}))
  assert(supplyPhysics(token,{...f,time:.1,world}))
  near(root.position.y,1)
  assert(!supplyPhysics(token,{...f,time:.09}))
  assert(!supplyPhysics(token,{...f,time:.2,world:{...world,FootR:[]}}))
  near(root.position.y,1)
  let respawn=0
  assert(shutdownPhysics(token,()=>respawn++))
  assert(!shutdownPhysics(token,()=>respawn++))
  assert.equal(respawn,1)
  assert.deepEqual(events,['takeover','failed'])
})
test('first bind and coincident samples do not inject motion, rejected acceptance retains animation',async()=>{
  const {h,root,token}=await bind()
  sampleBody(h,0);root.position.x=20;sampleBody(h,0)
  const f=requestPhysics(h,token,0,new Vector3(3,0,1),new Vector3(1,0,0))
  assert.deepEqual(f.velocity.HandL.linear,[3,0,1])
  assert.deepEqual(f.velocity.Head.angular,[0,0,0])
  const head=f.world.Head.slice()
  head[12]+=.002
  assert(!acceptPhysics(token,{...f,world:{...f.world,Head:head}}))
  assert(!h.controlled)
  assert(!acceptPhysics(token,f))
  assert(!requestPhysics(h,token,0))
})
test('a physics tick updates the whole actor once and a sheared limb cannot damage the last pose',async()=>{
  const {h,root,token,events}=await bind()
  const prop=new Group()
  prop.position.set(.1,.2,-.3);prop.visible=false;root.add(prop)
  sampleBody(h,0)
  const initial=requestPhysics(h,token,0),original=structuredClone(initial.world)
  assert(acceptPhysics(token,initial))
  const move=time=>translated(initial,time,.4*time,.5*time,-.3*time)
  const head=h.bones.Head,update=head.updateWorldMatrix
  let passes=0
  head.updateWorldMatrix=function(...args){passes++;update.apply(this,args)}
  root.parent.position.x+=2
  assert(supplyPhysics(token,move(1)))
  assert.equal(passes,1)
  const first=h.history.at(-1).pose.Head,held=first.toArray()
  assert(supplyPhysics(token,move(2)))
  assert.equal(passes,2)
  assert.deepEqual(prop.matrixWorld,new Matrix4().multiplyMatrices(root.matrixWorld,prop.matrix))
  assert.equal(prop.visible,false)
  const world=Object.fromEntries(Object.entries(h.history.at(-1).pose).map(([n,m])=>[n,m.toArray()]))
  const bad=move(3)
  bad.world.FootL=shear(bad.world.FootL)
  assert(!supplyPhysics(token,bad))
  bad.world.FootL[15]=1n
  assert(!supplyPhysics(token,bad))
  root.position.y=10
  h.restore()
  for(const [name,data] of Object.entries(world))assert.deepEqual((name==='Actor'?root:h.bones[name]).matrixWorld.toArray(),data)
  // An observer can keep, or even modify, a sample without affecting replay.
  h.history.at(-1).pose.Head.elements[12]+=1
  assert(supplyPhysics(token,{...initial,time:2,world}))
  assert(!supplyPhysics(token,{...move(4),time:2}))
  assert(supplyPhysics(token,move(3)))
  assert.deepEqual(first.toArray(),held)
  assert.deepEqual(initial.world,original)
  assert.deepEqual(events,['takeover','failed','failed'])
})
test('floor veto, shutdown during marked return and clean release',async()=>{
  const {pool,h,token,events}=await bind()
  sampleBody(h,0)
  const f=requestPhysics(h,token,0)
  assert(acceptPhysics(token,f))
  let commits=0,retries=0
  const c={time:0,side:'down',support:'deck',floor:false,clearance:true,duration:.6,
    track:f,commit:()=>commits++,retry:()=>retries++}
  assert(!returnBody(token,c))
  assert.equal(retries,1)
  assert(returnBody(token,{...c,floor:true}))
  near(recover(token,.3),.5)
  assert(shutdownPhysics(token,()=>assert.fail()))
  assert.equal(commits,1)
  assert.deepEqual(events,['takeover','returned'])
  assert.equal(h.history.length,1)
  const next={id:'next'},snap=requestPhysics(h,next,.6)
  assert(acceptPhysics(next,snap))
  pool.releaseBody(h)
  assert(!supplyPhysics(next,{...snap,time:1}))
  assert(!h.controlled)
})

test('a retained history sample can first be read after the rig moves and is released',async()=>{
  const {h,root,token,pool}=await bind()
  sampleBody(h,0)
  const initial=requestPhysics(h,token,0)
  assert(acceptPhysics(token,initial))
  const next=translated(initial,1,2,.4,-.7)
  assert(supplyPhysics(token,next))
  const saved=h.history.at(-1)
  const expected=Object.fromEntries(Object.entries(h.bones).map(([name,b])=>[name,b.matrixWorld.clone()]))
  expected.Actor=root.matrixWorld.clone()
  next.world.Head.fill(0)
  for(let i=2;i<=4;i++)assert(supplyPhysics(token,translated(initial,i,-i,.1*i,i)))
  assert(!h.history.includes(saved))
  pool.releaseBody(h)
  assert.deepEqual(Object.keys(saved),['time','pose','breath'])
  const pose=saved.pose
  assert.deepEqual(Object.keys(pose),Object.keys(expected))
  assert.deepEqual(pose,expected)
  assert.equal(saved.pose,pose)
  pose.Head.elements[12]++
  assert.equal(saved.pose.Head.elements[12],expected.Head.elements[12]+1)
})
test('a marked rise keeps its last planted pose across an invalid track sample',async()=>{
  const {h,root,token,events}=await bind()
  sampleBody(h,0)
  const f=requestPhysics(h,token,0)
  assert(acceptPhysics(token,f))
  const sample=time=>{
    const frame=translated(f,time,0,time,0)
    if(time===.25)frame.world.FootR=shear(frame.world.FootR)
    return frame
  }
  let landed
  assert(returnBody(token,{time:0,side:'up',support:'tread',floor:true,clearance:true,
    track:f,marked:true,sample,duration:.5,commit:m=>landed=m}))
  recover(token,.125)
  near(root.position.y,.125)
  const held=h.bones.FootR.matrixWorld.clone()
  assert.equal(recover(token,.25),undefined)
  root.position.y=1
  h.restore()
  assert.deepEqual(h.bones.FootR.matrixWorld,held)
  recover(token,.375)
  near(root.position.y,.375)
  assert.equal(recover(token,.5),1)
  assert.deepEqual(landed,root.matrixWorld)
  assert.deepEqual(events,['takeover','failed','returned'])
})
