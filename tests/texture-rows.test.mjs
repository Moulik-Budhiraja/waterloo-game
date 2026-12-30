import test from 'node:test'
import assert from 'node:assert/strict'
import {DataTexture,FloatType,HalfFloatType,RGBAFormat} from 'three'
import {uploadRows} from '../src/texture-rows.ts'

for(const [name,type,ArrayType] of [['night',FloatType,Float32Array],['ambient',HalfFloatType,Uint16Array]]){
 test(name+' atlas uploads complete changed rows without any synchronous driver query',()=>{
  const data=ArrayType.from({length:5*3*4},(_,i)=>i+1)
  const texture=new DataTexture(data,3,5,RGBAFormat,type)
  const gpu=new ArrayType(data.length),handle={},properties={}
  let bound,fail=false,calls=0
  const gl={
   TEXTURE0:10,TEXTURE_2D:11,RGBA:12,HALF_FLOAT:13,FLOAT:14,
   UNPACK_FLIP_Y_WEBGL:15,UNPACK_PREMULTIPLY_ALPHA_WEBGL:16,UNPACK_ALIGNMENT:17,
   pixelStorei(k,v){assert.equal(v,k===this.UNPACK_ALIGNMENT?1:0)},
   texSubImage2D(target,level,x,y,w,h,format,kind,source,offset){
    assert.equal(bound,handle)
    assert.deepEqual([target,level,x,y,w,h,format,kind],[11,0,0,1,3,3,12,type===FloatType?14:13])
    assert.equal(source,data)
    assert.equal(offset,12)
    if(fail)throw Error('context lost')
    gpu.set(source.subarray(offset,offset+h*w*4),y*w*4)
    calls++
   }
  }
  const renderer={properties:{get(t){assert.equal(t,texture);return properties}},getContext:()=>gl,
   state:{activeTexture(k){assert.equal(k,10)},bindTexture(k,value){assert.equal(k,11);bound=value},unbindTexture(){bound=null}}}
  uploadRows(renderer,texture,1,4)
  assert.equal(texture.version,1)
  assert.equal(calls,0)
  properties.__webglTexture=handle
  uploadRows(renderer,texture,1,4)
  assert.equal(calls,1)
  assert.equal(texture.version,1)
  assert.equal(bound,null)
  assert.deepEqual(gpu,data.map((n,i)=>i>=12&&i<48?n:0))
  fail=true
  assert.throws(()=>uploadRows(renderer,texture,1,4),/context lost/)
  assert.equal(bound,null)
  delete properties.__webglTexture
  uploadRows(renderer,texture,1,4)
  assert.equal(texture.version,2)
  assert.equal(calls,1)
 })
}
