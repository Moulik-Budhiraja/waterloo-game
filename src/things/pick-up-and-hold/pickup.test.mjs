import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,BoxGeometry,Mesh,PerspectiveCamera,Matrix4,Vector3,TorusGeometry} from 'three'
import {range,hit,track,extraction} from './geometry.ts'

test('asymmetric shelf and strict floor limits',()=>{
  assert.deepEqual([.94,.941,1.6,1.601].map(d=>range(0,true,d)),['reach','closer','closer','outside'])
  assert.equal(range(.65,true,.5),'outside')
  assert.equal(range(-.65,false,.5),'outside')
  assert.equal(range(1.65,false,.5),'reach')
  assert.equal(range(1.651,false,.5),'outside')
})
test('through a handle, equal depth order, direct touch and hidden meshes',()=>{
  const camera=new PerspectiveCamera(90,1,.1,10)
  const view={lens:camera.position,matrix:camera.projectionMatrix.elements}
  const make=(id,z,geometry=new BoxGeometry(.2,.2,.2))=>{
    const root=new Mesh(geometry)
    root.position.z=z
    return {id,root}
  }
  const rim=make('ring',-1,new TorusGeometry(.5,.1)),a=make('a',-2),b=make('b',-2)
  assert.equal(hit(view,[b,rim,a]).id,'a')
  assert.equal(hit({...view,touch:{x:.5,y:0}},[b,rim,a]).id,'ring')
  a.root.visible=false
  assert.equal(hit(view,[a,rim]),undefined)
})
test('lift before extraction and margin at 3 and 4 mm',()=>{
  const m=new Matrix4(),end=new Matrix4().makeTranslation(0,.2,.3)
  const parts=[{size:[.1,.02,.1],centre:[0,0,0]}]
  assert.deepEqual(new Vector3().setFromMatrixPosition(track(m,end,.76,true)).toArray(),[0,.02,0])
  for(const gap of [.003,.004]){
    const wall=new Box3(new Vector3(.05+gap,0,.25),new Vector3(1,1,1))
    assert.equal(extraction({parts},m,end,true,b=>wall.intersectsBox(b)),gap===.004)
  }
})
