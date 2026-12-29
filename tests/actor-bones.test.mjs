import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createCanvas} from '@napi-rs/canvas'
import {Matrix4,SkinnedMesh,Skeleton} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {WebGLObjects} from 'three/src/renderers/webgl/WebGLObjects.js'
import {Person} from '../src/people.ts'

const bytes=sk=>new Uint8Array(sk.boneMatrices.buffer,sk.boneMatrices.byteOffset,sk.boneMatrices.byteLength)
const models=['student','pedestrian','reader','scholar','varsity','runner','server','barista']

test('actor bone texture matches Three through eye and shadow passes, release and restoration',async()=>{
  const saved=globalThis.document,loader=new GLTFLoader()
  globalThis.document={createElement:()=>createCanvas(96,96)}
  try{
    for(const [n,name] of models.entries()){
      const data=Uint8Array.from(readFileSync('public/assets/'+name+'.glb'))
      const {scene}=await loader.parseAsync(data.buffer,'')
      const a=new Person(scene,n===0?-1:n).owner('crowd',n)
      const mesh=a.model.getObjectByProperty('isSkinnedMesh',true),s=mesh.skeleton
      assert.notEqual(s.update,Skeleton.prototype.update)
      assert.equal(scene.getObjectByProperty('isSkinnedMesh',true).skeleton.update,Skeleton.prototype.update)
      const reference=new SkinnedMesh(mesh.geometry,mesh.material),stock=s.clone()
      reference.bind(stock,mesh.bindMatrix)
      const info={render:{frame:0}},objects=WebGLObjects({}, {get:(_,g)=>g,update(){}}, {},info)
      const draw=()=>{
        objects.update(mesh)
        objects.update(reference)
        assert.deepEqual(bytes(s),bytes(stock))
        assert.equal(s.boneTexture?.version,stock.boneTexture?.version)
      }
      for(let i=0;i<28;i++){
        const t=i/30
        a.group.scale.set(.82+n*.033,1.07,.91)
        a.pose({x:46+t,y:5,z:-84+t,heading:t,phase:t*7,elapsed:t,moving:1,running:.2,land:0,vy:0,grounded:true},
          ()=>5,true,i%3?'walk':'seated')
        a.group.updateMatrixWorld(true)
        draw()
        if(i===0||i===15){
          s.computeBoneTexture();stock.computeBoneTexture()
          assert.equal(s.boneTexture.image.data,s.boneMatrices)
        }
        info.render.frame++
        if(i%3)draw()
        if(i===14){
          s.dispose();stock.dispose();objects.dispose()
          a.releaseRig();a.ensureRig()
        }
      }
      // Later owners can change the inverse bind or supply a world matrix
      // directly. Missing bones use Three's identity fallback.
      s.boneInverses=stock.boneInverses=s.boneInverses.map(m=>m.clone())
      s.boneInverses[4]=new Matrix4().makeRotationX(1.7).scale({x:-.78,y:1.17,z:.94})
      s.bones[4].matrixWorld.elements[7]=.003
      s.bones[7]=stock.bones[7]=null
      info.render.frame++;draw()
      a.releaseRig();s.dispose();stock.dispose()
    }
  }finally{globalThis.document=saved}
})
