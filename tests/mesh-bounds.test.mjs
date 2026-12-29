import assert from 'node:assert/strict'
import test from 'node:test'
import {BufferGeometry,Float32BufferAttribute,Sphere} from 'three'
import {Batch} from '../src/mesh.ts'

function reference(values){
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(values,3))
  g.computeBoundingSphere()
  return g
}

test('batch spheres match Three on rounded coordinates, including vertices outside the index',()=>{
  const tiny=2**-149,huge=Math.fround(3.4028234e38)
  for(const values of [
    [],[-0,-0,-0],[-0,-0,0,0,-0,-0],[1,2,3,1,2,3],
    [-tiny,0,tiny,0,tiny,0],[huge,-huge,0,-huge,0,huge],
    [0,0,0,1,0,0,0,1,0,16777217,-.333333333333,7.13],
    [3,0,0,-3,0,0,0,4,0,0,-4,0,0,0,5,0,0,-5]
  ]){
    const m=new Batch()
    m.positions=values
    if(values.length>=9)m.indices=[0,1,2]
    const g=m.geometry()
    assert.equal(g.boundingBox,null)
    assert.deepEqual(g.boundingSphere,reference(values).boundingSphere)
  }
})

test('an extreme in a trailing partial block affects both the centre and the radius',()=>{
  for(const count of [511,512,513,1025]){
    const m=new Batch()
    m.positions=Array(3*count).fill(-0)
    m.positions[0]=-43
    m.positions[3*count-3]=89
    m.positions[3*count-2]=0
    assert.deepEqual(m.geometry().boundingSphere,reference(m.positions).boundingSphere)
  }
})

test('large batch spheres stay independent, writable and recomputable with morph targets',()=>{
  for(const buffered of [false,true]){
    const m=new Batch(buffered)
    m.frame(-64.133,3.7,19.07,.418,()=>{
      for(let i=0;i<160;i++)m.box(i*.3,i%7,-i*.2,1.003,.019,2.111,0xf0dccc,1,i*.031)
    })
    const g=m.geometry(buffered),other=m.geometry(!buffered)
    const expected=reference(m.coordinates('scan').positions)
    assert.deepEqual(g.boundingSphere,expected.boundingSphere)
    assert.deepEqual(other.boundingSphere,expected.boundingSphere)
    assert.notEqual(g.boundingSphere,other.boundingSphere)
    const original=g.boundingSphere
    assert.ok(original instanceof Sphere)
    for(const target of [g,expected]){
      target.attributes.position.setXYZ(0,234,56,78)
      target.morphAttributes.position=[target.attributes.position.clone().setXYZ(1,-421,23,-42)]
      target.computeBoundingSphere()
    }
    assert.equal(g.boundingSphere,original)
    assert.deepEqual(g.boundingSphere,expected.boundingSphere)
    assert.notDeepEqual(g.boundingSphere,other.boundingSphere)
    assert.equal(g.boundingBox,null)
  }
})

test('invalid and partial triples keep Three’s sphere and error reporting',t=>{
  const errors=[]
  t.mock.method(console,'error',(...args)=>errors.push(args))
  for(const values of [[0],[1,2,3,4,5],[NaN,0,1],[0,Infinity,2],[2,1,-Infinity],[0,1,2,1e50,0,1],
    [...Array(3*512).fill(0),0,NaN,1]]){
    const m=new Batch()
    m.positions=values
    const expected=reference(values),g=m.geometry()
    assert.deepEqual(g.boundingSphere,expected.boundingSphere)
    assert.equal(errors.length,2)
    assert.equal(errors[1][0],errors[0][0])
    assert.equal(errors[1][1],g)
    errors.length=0
  }
})
