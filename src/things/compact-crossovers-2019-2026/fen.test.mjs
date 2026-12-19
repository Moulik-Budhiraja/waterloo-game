import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import test from 'node:test'
import {Box3, Vector3} from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'

const asset=new URL('../../../public/assets/things/compact-crossovers-2019-2026/fen.glb',import.meta.url)
const bytes=await readFile(asset)
const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<.0001,actual+' vs '+expected)

test('Fen shell, glass and cabin fit the metric envelope',()=>{
  const body=new Box3(),all=new Box3()
  let triangles=0,panes=0,heads=0
  scene.updateMatrixWorld()
  scene.traverse(part=>{
    if(!part.isMesh)return
    const bounds=new Box3().setFromObject(part,true)
    all.union(bounds)
    if(!part.name.startsWith('Mirror'))body.union(bounds)
    triangles+=part.geometry.index.count/3
    if(part.material.name==='Glass'){
      near(part.material.opacity,.24)
      panes++
    }
    if(part.name.startsWith('Headrest_'))heads++
  })
  assert.equal(heads,5)
  assert.equal(panes,8)
  assert.ok(triangles<=18000)
  near(body.max.x,.93)
  near(body.min.x,-.93)
  near(all.max.x,1.08)
  near(all.min.x,-1.08)
  near(body.min.z,-2.30)
  near(body.max.z,2.30)
  near(body.max.y,1.68)
  near(new Box3().setFromObject(scene.getObjectByName('Floor'),true).min.y,.20)
})

test('Each hub carries its own loaded tyre and road contact',()=>{
  for(const label of ['LF','RF','LR','RR']){
    const hub=scene.getObjectByName('Hub_'+label)
    const contact=scene.getObjectByName('Contact_'+label)
    assert.equal(contact.parent,hub)
    const point=contact.getWorldPosition(new Vector3())
    near(point.x,label[0]==='L'?-.80:.80)
    near(point.y,0)
    near(point.z,label[1]==='F'?-1.35:1.35)
    near(hub.position.y,.365)
    const tyre=new Box3().setFromObject(hub.children.find(o=>o.name.startsWith('Tyre')),true)
    near(tyre.min.y,point.y)
    near(tyre.max.y,.73)
    near(tyre.max.x-tyre.min.x,.225)
  }
})
