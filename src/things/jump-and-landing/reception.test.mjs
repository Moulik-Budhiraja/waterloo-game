import assert from 'node:assert/strict'
import test from 'node:test'
import {readFile} from 'node:fs/promises'
import {Group,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {reception,rollKey} from './reception.ts'

test('roll keys turn forward through a complete revolution and shift from left shoulder to right hip',()=>{
  const keys=[0,.2,.5,.8,1].map(rollKey)
  assert.deepEqual(keys.map(k=>k.angle),[0,45,135,270,360])
  assert.deepEqual(keys.map(k=>k.bank),[0,0,25,-14,0])
  assert.equal(keys[1].knee,120)
  assert.equal(keys[1].elbow,90)
  assert.equal(keys[1].chin,-20)
})

// Independent of the projection used by the real-time track. Check every
// vertex with Three's CPU skinning on the actual student for a full roll.
test('loaded patch follows the floor, chin clears it, full tuck fits the sweep and the root stays upright',async()=>{
  const bytes=await readFile(new URL('../../../public/assets/student.glb',import.meta.url))
  const {scene:model}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
  const group=new Group(),bones={},meshes=[]
  group.add(model)
  model.traverse(o=>{
    if(o.isBone)bones[o.name]=o
    if(o.isSkinnedMesh)meshes.push(o)
  })
  const actor={model,group,bones,feet:{reset(){}},shadow:[]}
  const draw=reception(actor,{reception:{outcome:'roll',start:0}},{readMotion:()=>({normal:[0,1,0]})})()
  const v=new Vector3()
  for(let i=0;i<120;i++){
    for(const bone of Object.values(bones))bone.rotation.set(0,0,0)
    bones.Hips.position.set(0,.948,0)
    draw({elapsed:i/120})
    group.updateMatrixWorld(true)
    let low=Infinity,high=-Infinity,head=Infinity,width=0,reach=0
    for(const mesh of meshes){
      const {position,skinIndex}=mesh.geometry.attributes
      for(let j=0;j<position.count;j++){
        mesh.getVertexPosition(j,v).applyMatrix4(mesh.matrixWorld)
        if(mesh.skeleton.bones[skinIndex.getX(j)].name==='Head')head=Math.min(head,v.y)
        low=Math.min(low,v.y);high=Math.max(high,v.y)
        width=Math.max(width,Math.abs(v.x));reach=Math.max(reach,Math.abs(v.z))
      }
    }
    assert(low>=-.002&&low<.005&&head>.015&&Number.isFinite(head),'floor at '+i)
    assert(width<=.58&&reach<=.70&&high<=1.86,'clearance at '+i)
    assert.equal(group.position.length(),0);assert.equal(group.quaternion.w,1)
  }
})

test('injury shifts the pelvis towards the healthy thigh before ankle fitting and releases at 430 ms',async()=>{
  const bytes=await readFile(new URL('../../../public/assets/student.glb',import.meta.url))
  const {scene:model}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
  const bones={}
  model.traverse(o=>{if(o.isBone)bones[o.name]=o})
  for(const [leg,healthy] of [['leftLeg','ThighR'],['rightLeg','ThighL']]){
    const offsets=[]
    const actor={model,bones,feet:{refit(){offsets.push(bones.Hips.position.x)}}}
    const draw=reception(actor,{reception:{outcome:'injury',start:0,leg}})()
    for(const elapsed of [0,.2,.43]){
      bones.Hips.position.set(0,.948,0)
      for(const bone of Object.values(bones))bone.rotation.set(0,0,0)
      draw({elapsed})
      if(elapsed===.2){
        assert(Math.abs(bones.Spine.rotation.x*180/Math.PI+32)<.001)
        assert(Math.abs(bones.ShinL.rotation.x*180/Math.PI+100)<.001)
      }
    }
    assert.deepEqual(offsets,[0,.065*Math.sign(bones[healthy].position.x),0])
  }
})
