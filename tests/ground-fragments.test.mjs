import assert from 'node:assert/strict'
import test from 'node:test'
import {BufferGeometry,Float32BufferAttribute} from 'three'
import {Fragments} from '../src/things/ground-surfaces/fragments.ts'
import {columns} from '../src/things/ground-surfaces/columns.ts'

function facet(){
 const g=new BufferGeometry()
 g.setAttribute('position',new Float32BufferAttribute([0,0,0,0,4,8,8,8,0],3))
 g.setAttribute('normal',new Float32BufferAttribute([0,1,0,0,1,1,1,1,0],3))
 g.setAttribute('uv',new Float32BufferAttribute([0,0,0,1,1,0],2))
 g.setIndex([0,1,2])
 return g
}

test('survey fragments reject short extensions, interpolate all attributes and conserve the facet',()=>{
 const f=new Fragments(),g=facet()
 f.begin(g,0)
 f.split([[[2,12],[2,9]],[[0,0],[0,8]]])
 assert.equal(f.count,1)
 f.split([[[2,-1],[2,9]]])
 f.split([[[-1,3],[9,3]]])
 assert.equal(f.count,4)
 let twiceArea=0
 const initial=f.polygons.slice(0,f.count).map(v=>v.map(p=>[...p]))
 for(const poly of initial){
  for(let i=0;i<poly.length;i++){
   const p=poly[i],q=poly[(i+1)%poly.length],[x,,z]=p
   assert.deepEqual(p,[x,x+z/2,z,x/8,1,z/8,x/8,z/8])
   twiceArea+=z*q[0]-x*q[2]
  }
 }
 assert.equal(twiceArea,64)
 const same={},other={}
 for(let i=0;i<f.count;i++)f.regions[i]=same
 f.regions[3]=other
 f.dissolve()
 assert.equal(f.regions[3],other)
 assert.equal(f.regions.slice(0,4).filter(Boolean).length,3)
 f.begin(g,0)
 f.split([[[2,-1],[2,9]],[[-1,3],[9,3]]])
 assert.deepEqual(f.polygons.slice(0,f.count),initial)
 for(let i=0;i<f.count;i++)f.regions[i]=same
 f.dissolve()
 assert.deepEqual(f.regions.slice(0,4),[same,null,null,null])
 assert.equal(f.polygons[0].length,3)
 f.begin(g,0)
 f.split([])
 assert.equal(f.count,1)
})

test('terrain columns keep precise source vertices through growth, reuse and reentrant loads',async()=>{
 const load=()=>columns([.01,-0,.03],[1,0,1],[.55,.67])
 const first=load()
 first.put(32768,1,2,3,4,5,6,7,8)
 const nested=load()
 assert.notEqual(first.pos.buffer,nested.pos.buffer)
 assert.deepEqual([...first.pos.subarray(0,3)],[.01,-0,.03])
 assert.deepEqual([...first.nor.subarray(0,3)],[1,0,1])
 assert.deepEqual([...first.uv.subarray(0,2)],[.55,.67])
 assert.deepEqual([...first.pos.subarray(3*32768,3*32769)],[1,2,3])
 assert.deepEqual([...first.nor.subarray(3*32768,3*32769)],[4,5,6])
 assert.deepEqual([...first.uv.subarray(2*32768,2*32769)],[7,8])
 nested.release();first.release()
 assert.equal(load(),first)
 first.release()
 await Promise.resolve()
 const next=load()
 assert.notEqual(first,next)
 assert.deepEqual([...next.pos.subarray(0,3)],[.01,-0,.03])
 next.release()
})
