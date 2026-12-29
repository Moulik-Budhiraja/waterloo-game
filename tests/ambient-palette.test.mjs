import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {WebGLAttributes} from 'three/src/renderers/webgl/WebGLAttributes.js'
import {batchAttribute,readBatchAttribute} from '../src/mesh-attributes.ts'
import {snapshot} from '../src/things/ambient-light-and-occlusion/scene.ts'
import {scenery} from '../src/things/ambient-light-and-occlusion/scenery.ts'
import {collect} from '../src/things/ambient-light-and-occlusion/triangles.ts'

test('the ray and the bake read the original vertex colour before and after palette uploads',()=>{
  const origin=new T.Vector3(),up=new T.Vector3(0,1,0)
  for(const size of [2,257]){
    const count=4096,i=3597,positions=new Float32Array(count*3),values=new Float32Array(count*3)
    positions.set([-1,1,-1,1,1,-1,0,1,1],i*3)
    for(let j=0;j<count;j++)values.set([(j%size)/512,.5,.75],j*3)
    const g=new T.BufferGeometry(),colour=batchAttribute(values,3)
    g.setAttribute('color',colour)
    g.setAttribute('position',new T.BufferAttribute(positions,3))
    g.setIndex([i,i+1,i+2])
    const mesh=new T.Mesh(g,new T.MeshLambertMaterial())
    function check(){
      const packets=snapshot([mesh],origin,4)
      const hit=scenery(packets)(origin,up,0,4)
      assert.deepEqual(hit.colour,[...values.slice(i*3,i*3+3)])
      assert.deepEqual(collect(packets,origin,4).faces[0].colour,hit.colour)
    }
    check()
    const gl={createBuffer:()=>({}),bindBuffer(){},bufferData(_,data){assert.deepEqual(data,values)}}
    WebGLAttributes(gl).update(colour)
    const ids=readBatchAttribute(colour).ids
    assert.equal(ids[i],size-1)
    assert.equal(ids.BYTES_PER_ELEMENT,size===2?1:2)
    check()
    assert.equal(readBatchAttribute(colour).ids,ids)
    assert.deepEqual(colour.array,values)
    check()
  }
})
