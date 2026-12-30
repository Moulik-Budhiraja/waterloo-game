import assert from 'node:assert/strict'
import test from 'node:test'
import {Group,Matrix4,Mesh,MeshBasicMaterial,PlaneGeometry} from 'three'
import {roofs} from '../src/things/environment-state/geometry.ts'

const canopy=(x=0)=>new Mesh(new PlaneGeometry(3,3).rotateX(-Math.PI/2).translate(x,3,0),new MeshBasicMaterial())
const covered=(index,x)=>index.sample({x,y:0,z:0}).exposure==='covered'

test('stationary world batches reset both matrices and follow parent, manual and automatic poses',()=>{
  const scene=new Group(),root=new Group(),branch=new Group(),mesh=canopy()
  scene.add(root);root.add(branch);branch.add(mesh)
  const index=roofs(new Set([root]))
  let revision=index.sync()
  assert.equal(covered(index,0),true)
  mesh.matrix.makeTranslation(5,0,0)
  mesh.matrixWorld.makeTranslation(-10,0,0)
  mesh.matrixWorldNeedsUpdate=false
  assert.equal(index.sync(),revision)
  assert.deepEqual(mesh.matrix,new Matrix4())
  assert.deepEqual(mesh.matrixWorld,new Matrix4())
  assert.equal(mesh.matrixWorldNeedsUpdate,true)
  const check=x=>{
    assert.equal(index.sync(),++revision)
    assert.equal(index.sync(),revision)
    assert.equal(covered(index,x),true)
    assert.equal(mesh.matrixWorld.elements[12],x)
  }
  mesh.matrixAutoUpdate=false
  mesh.matrix.makeTranslation(4,0,0)
  check(4)
  mesh.matrixAutoUpdate=true
  check(0)
  branch.position.x=7
  check(7)
  scene.position.x=9
  check(16)
  branch.position.x=scene.position.x=0
  check(0)
  mesh.matrixWorldAutoUpdate=false
  mesh.matrixWorld.makeTranslation(-11,0,0)
  check(-11)
  mesh.matrixWorldAutoUpdate=true
  check(0)
  index.stop()
})

test('same-size replacements, attribute removal and overlapping roots change the correct roof',()=>{
  const root=new Group(),branch=new Group(),a=canopy(),b=canopy(10)
  root.add(branch);branch.add(a)
  const groups=new Set([root,branch]),index=roofs(groups)
  let revision=index.sync()
  assert.equal(index.sync(),revision)
  branch.remove(a);branch.add(b)
  assert.equal(index.sync(),revision+=2)
  assert.equal(covered(index,0),false)
  assert.equal(covered(index,10),true)
  const position=b.geometry.attributes.position
  b.geometry.deleteAttribute('position')
  assert.equal(index.sync(),++revision)
  assert.equal(covered(index,10),false)
  b.geometry.setAttribute('position',position)
  assert.equal(index.sync(),++revision)
  b.position.x=9
  assert.equal(index.sync(),++revision)
  assert.equal(covered(index,19),true)
  groups.delete(root);groups.add(root)
  assert.equal(index.sync(),revision)
  groups.clear()
  assert.equal(index.sync(),++revision)
  assert.equal(covered(index,19),false)
  index.stop()
})

test('custom traversal and update hooks added after the initial survey run exactly once',()=>{
  const root=new Group(),mesh=canopy()
  root.add(mesh)
  const index=roofs(new Set([root]))
  index.sync();index.sync()
  const original=mesh.updateWorldMatrix,walk=mesh.traverse,events=[]
  mesh.updateWorldMatrix=function(parents,children){
    events.push(['update',parents,children])
    this.position.x+=5
    original.call(this,parents,children)
  }
  mesh.traverse=function(fn){events.push(['visit']);walk.call(this,fn)}
  for(const x of [5,10,15]){
    events.length=0
    index.sync()
    assert.deepEqual(events,[['update',false,true],['visit']])
    assert.equal(covered(index,x),true)
  }
  mesh.updateWorldMatrix=original;mesh.traverse=walk
  index.sync();index.sync()
  const compose=mesh.matrix.compose
  let calls=0
  mesh.matrix.compose=function(...args){calls++;return compose.apply(this,args)}
  index.sync()
  assert.equal(calls,1)
  index.stop()
})

test('a bounds hook can update a later roof during the same survey',()=>{
  const root=new Group(),a=canopy(),b=canopy(5)
  root.add(a,b)
  const index=roofs(new Set([root]))
  const start=index.sync()
  const compute=a.geometry.computeBoundingBox
  let calls=0
  a.geometry.computeBoundingBox=function(){
    calls++
    b.material.transparent=true
    return compute.call(this)
  }
  a.position.z=2
  assert.equal(index.sync(),start+2)
  assert.equal(calls,1)
  assert.deepEqual(index.sample({x:5,y:0,z:0}),{exposure:'covered',clearSky:true})
  index.stop()
})
