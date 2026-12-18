import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {Raycaster,Vector3} from 'three'
import {createCanvas} from '@napi-rs/canvas'
import {phys,site} from './world.mjs'
import {Walker} from '../src/physics.ts'
import {Life} from '../src/life.ts'
import {getModels,Person} from '../src/people.ts'
import {Chase} from '../src/camera.ts'
import {beach,coveAt,fountain,coveClearance} from '../src/park-lake-plan.ts'

const yaw=3.74279
function frame(p,hz,run,jump=false,forward=1){
  const n=Math.ceil(72/hz)
  for(let j=0;j<n;j++)p.tick(1/hz/n,{forward,right:0,run,jump:jump&&j===0},yaw,phys)
}

test('both skinned wrists move continuously from sprint through dive and recovery',async t=>{
  t.mock.method(GLTFLoader.prototype,'loadAsync',async function(path){
    const data=await readFile(new URL('../public'+path,import.meta.url))
    return this.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')
  })
  globalThis.document={createElement:()=>createCanvas(96,96)}
  t.after(()=>delete globalThis.document)
  const actor=new Person((await getModels()).student),life=new Life(),v=new Vector3()
  const wrists=[[],[]],loose=[]
  actor.model.traverse(mesh=>{
    if(!mesh.isSkinnedMesh)return
    const {skinIndex,position}=mesh.geometry.attributes
    for(let i=0;i<position.count;i++){
      const name=mesh.skeleton.bones[skinIndex.getX(i)].name
      v.fromBufferAttribute(position,i)
      if(/^Hand[LR]$/.test(name)&&v.y>.85)wrists[Number(name==='HandR')].push([mesh,i])
      if(/^Fore[LR]$/.test(name)&&v.y>1.22)loose.push(i)
    }
  })
  assert.ok(wrists.every(w=>w.length))
  // Sweep a full cycle around the reported 54- and 80-frame launches.
  const peaks=[]
  for(const hz of [60,72])for(let sprint=53;sprint<=105;sprint++){
    const p=new Walker(),prev=[],peak=[0,0],at=[0,0]
    p.teleport(1075.7175,phys.height(1075.7175,397.1314),397.1314,yaw)
    for(let i=0;i<Math.round(138*hz/60);i++)frame(p,hz,false)
    for(let i=0;i<Math.round(sprint*hz/60);i++)frame(p,hz,true)
    assert.ok(p.swimming&&p.speed>4)
    let speed=0
    for(let i=-1;i<=hz*1.3;i++){
      if(i>=0)frame(p,hz,true,i===0)
      speed=Math.max(speed,p.speed)
      if(i===0)assert.ok(p.dive>.98)
      life.pose(p,actor,phys,{arm:4,detail:{blend:0}})
      actor.group.updateMatrixWorld(true)
      wrists.forEach((samples,s)=>{
        const w=new Vector3()
        for(const [mesh,index] of samples)w.add(mesh.getVertexPosition(index,v).applyMatrix4(mesh.matrixWorld))
        w.divideScalar(samples.length).sub(actor.group.position)
        const step=prev[s]?w.distanceTo(prev[s]):0
        if(step>peak[s]){peak[s]=step;at[s]=i}
        prev[s]=w
      })
    }
    assert.equal(p.dive,0)
    assert.ok(speed>7)
    peaks.push({hz,sprint,peak,at,speed})
  }
  const reported=peaks.filter(q=>q.sprint===54||q.sprint===80)
  t.diagnostic(JSON.stringify({reported,max:Math.max(...peaks.flatMap(q=>q.peak)),loose:loose.length}))
  assert.ok(peaks.every(({peak,hz})=>Math.max(...peak)*hz<16))
  assert.equal(loose.length,0,'no upper sleeve stitching bound to the forearm')
})

test('both coves support the capstones and keep the chest in view through entry and return',t=>{
  const rocks=site.group.getObjectByName('Silver Lake beach')
  rocks.updateMatrixWorld(true)
  const ray=new Raycaster()
  for(const u of [-15,15,-30]){
    const p=new Walker(),cam=new Chase(),[x,z]=fountain(u,coveAt(u).edge-1)
    p.teleport(x,phys.height(x,z),z,yaw)
    cam.place(yaw,.18)
    let immersed=false,obscured=0,shallow=0
    for(let i=0;i<300;i++){
      const forward=i<140?1:-1
      frame(p,60,false,false,forward)
      cam.tick(1/60,p,phys,i===0)
      const gap=coveClearance(p.x,p.z)
      if(gap<=0&&gap>-.54)assert.ok(p.grounded&&p.y>=beach)
      if(!p.swimming)continue
      if(gap<3)assert.ok(cam.arm>1.285,'avatar hidden by camera retraction')
      if(p.swimDepth===1)immersed=true
      else shallow++
      const chest=new Vector3(p.x,p.y+1.25,p.z)
      const delta=chest.sub(cam.camera.position)
      ray.far=delta.length()
      ray.set(cam.camera.position,delta.normalize())
      if(ray.intersectObject(rocks,false).length)obscured++
    }
    t.diagnostic(JSON.stringify({u,obscured,shallow}))
    assert.ok(immersed&&shallow>20&&p.grounded&&!p.swimming)
    assert.equal(obscured,0)
  }
})

test('shallow entry, treading and a turn before crossing and returning',()=>{
  const p=new Walker()
  p.teleport(1075.7175,phys.height(1075.7175,397.1314),397.1314,yaw)
  for(let i=0;i<72;i++)frame(p,60,false)
  assert.ok(p.swimming&&p.swimDepth<1)
  frame(p,60,false,true)
  assert.equal(p.dive,0)
  for(let i=0;i<120;i++)frame(p,60,true)
  for(let i=0;i<150;i++)frame(p,60,false,false,0)
  frame(p,60,false,true,0)
  assert.ok(p.swimming&&p.speed<.05&&!p.dive)
  for(let i=0;i<20;i++)p.tick(1/72,{forward:1,right:1,run:true,jump:false},yaw,phys)
  assert.ok(Math.abs(p.heading-yaw)>.5)
  for(let i=0;i<1100&&p.swimming;i++)frame(p,60,true)
  assert.ok(p.grounded&&p.z>455)
  let crossed=false
  for(let i=0;i<1200;i++){
    frame(p,60,true,false,-1)
    if(p.swimming)crossed=true
    if(crossed&&p.grounded)break
  }
  assert.ok(crossed&&p.grounded&&p.z<401&&p.y>=beach)
})
