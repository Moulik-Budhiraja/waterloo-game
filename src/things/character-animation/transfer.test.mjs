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
