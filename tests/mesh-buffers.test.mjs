import test from 'node:test'
import assert from 'node:assert/strict'
import {Color,MeshLambertMaterial} from 'three'
import {Batch,GLASS,OFFICE} from '../src/mesh.ts'
import {BRICK_BAY,HOUSE_BAY,PARKING_BAY} from '../src/city-windows.ts'

function building(color){
  const b=new Batch()
  b.box(.125,-1.25,.75,.42,1,4,color,1,-.7)
  b.box(9,11,-12,.89,.67,7,color,2,2.46)
  return b
}
const paint=new MeshLambertMaterial({vertexColors:true})

test('painted batches halve the normal and colour buffers without moving a vertex',()=>{
  const b=building(0x87d910),source=b.geometry(),mesh=b.mesh(paint)
  const seen=mesh.geometry
  assert.deepEqual(seen.index.array,source.index.array)
  for(const name of ['position','uv','surface']){
    assert.deepEqual(seen.attributes[name].array,source.attributes[name].array)
  }
  for(const [name,scale] of [['normal',32767],['color',65535]]){
    const a=source.attributes[name],p=seen.attributes[name]
    assert.ok(a.array instanceof Float32Array)
    assert.equal(p.normalized,true)
    assert.equal(p.array.byteLength*2,a.array.byteLength)
    for(let i=0;i<p.count;i++)for(let k=0;k<3;k++){
      assert.ok(Math.abs(p.getComponent(i,k)-a.getComponent(i,k))<=.5/scale+6e-8)
    }
  }
  // A train door changes its indicator colour after the first draw.
  const colors=seen.attributes.color
  colors.setXYZ(1,0,.3,1)
  assert.equal(colors.getX(1),0)
  assert.ok(Math.abs(colors.getY(1)-.3)<1e-5)
  assert.equal(colors.getZ(1),1)
})

test('overbright, negative and unpainted batches keep their float channels',()=>{
  for(const c of [new Color(1.7,.5,2.3),new Color(.8,-.21,.26)]){
    const b=building(c),mesh=b.mesh(paint)
    const a=mesh.geometry.attributes.color
    assert.equal(a.normalized,false)
    assert.deepEqual(a.array,b.geometry().attributes.color.array)
  }
  const b=building(0x89678b),plain=b.mesh(new MeshLambertMaterial())
  for(const name of ['color','normal'])assert.ok(plain.geometry.attributes[name].array instanceof Float32Array)
})

test('distant bricks and lit windows keep the exact wall projection in mixed batches',()=>{
  for(const kind of [BRICK_BAY,HOUSE_BAY,PARKING_BAY,GLASS,OFFICE]){
    const b=building(0x575757)
    b.box(2358,4,-1510,9,8,.5,0xdedede,kind,1.14)
    const source=b.geometry().attributes,painted=b.mesh(paint).geometry.attributes
    assert.deepEqual(painted.normal.array,source.normal.array)
    assert.equal(painted.color.array.byteLength*2,source.color.array.byteLength)
  }
})
