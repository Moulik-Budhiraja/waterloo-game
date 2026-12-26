import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector4} from 'three'
import {WebGLUniforms} from 'three/src/renderers/webgl/WebGLUniforms.js'
import {shareSceneUniforms} from '../src/scene-uniforms.ts'

function fixture(){
  const calls=[]
  const info=[{name:'swCanopy[0]',size:8,type:0x8b52},{name:'junctionLens[0]',size:4,type:0x1406},
    {name:'bankGrid[0]',size:144,type:0x8dc8},{name:'mlSeeds[0]',size:10,type:0x1405},
    {name:'swHeights[0]',size:16,type:0x8b50},{name:'columnLight[0]',size:8,type:0x8b51},
    {name:'foreign[0]',type:0x8b52,size:8}]
  const upload=(location,data)=>calls.push({...location,data:data.slice()})
  const gl={
    getProgramParameter:()=>info.length,getActiveUniform:(_,i)=>info[i],getUniformLocation:(id,name)=>({id,name}),
    uniform4fv:upload,uniform3fv:upload,uniform2fv:upload,uniform1fv:upload,uniform4uiv:upload,uniform1uiv:upload
  }
  function compile(id){const table=new WebGLUniforms(gl,id);return {getUniforms:()=>table}}
  const renderer={properties:{get:m=>m},renderBufferDirect(c,s,g,m){
    m.currentProgram.getUniforms().setValue(gl,m.key,m.value)
  }}
  shareSceneUniforms(renderer)
  return {calls,compile,set:(program,key,value)=>renderer.renderBufferDirect(null,null,null,{currentProgram:program,key,value})}
}
test('weather and junction arrays upload only when their bits change on the linked program',()=>{
  const {calls,compile,set}=fixture()
  const a=compile(1),b=compile(2)
  const array=new Float32Array(40),u=array.subarray(4,36)
  for(let i=0;i<310;i++)set(a,'swCanopy',u)
  assert.equal(calls.length,2)
  set(a,'swCanopy',u.slice())
  assert.equal(calls.length,2)
  u[31]=-0;set(a,'swCanopy',u)
  assert(Object.is(calls.at(-1).data[31],-0))
  u[10]=7;set(a,'swCanopy',u);set(b,'swCanopy',u);set(a,'swCanopy',u)
  assert.deepEqual(calls.map(c=>c.id),[1,1,1,1,2])
  set(a,'junctionLens',Float32Array.of(1,2,3,4))
  set(a,'junctionLens',Float32Array.of(1,2,3,4))
  assert.equal(calls.length,6)
  // Relinking or restoring a context gives Three a new program.
  set(compile(3),'swCanopy',u)
  assert.equal(calls.at(-1).id,3)
})

test('cloud, fog, ice and material arrays keep all components, including unsigned high bits',()=>{
  for(const [name,Type,size] of [['bankGrid',Uint32Array,576],['mlSeeds',Uint32Array,10],
    ['swHeights',Float32Array,32],['columnLight',Float32Array,24]]){
    const {calls,compile,set}=fixture(),p=compile(1),q=compile(2)
    const v=new Type(size+2).subarray(2)
    for(let i=0;i<330;i++)set(p,name,v)
    set(p,name,v.slice())
    assert.equal(calls.length,2)
    const changed=Type===Uint32Array?0xfff0fffd:-1.25
    v[size-1]=changed
    set(p,name,v);set(q,name,v);set(p,name,v)
    assert.deepEqual(calls.map(c=>c.id),[1,1,1,2])
    assert.equal(calls[2].data[size-1],changed)
    v[0]=5
    set(p,name,v);set(p,name,v);set(q,name,v)
    assert.deepEqual(calls.slice(4).map(c=>c.id),[1,2])
  }
})

test('unrelated uniforms and vector fallback keep their original uploads',()=>{
  const {calls,compile,set}=fixture()
  const program=compile(1),a=new Float32Array(32)
  for(let i=0;i<3;i++)set(program,'foreign',a)
  set(program,'swCanopy',a)
  set(program,'swCanopy',Array.from({length:8},()=>new Vector4(1,2,3,4)))
  set(program,'swCanopy',a)
  assert.equal(calls.length,6)
  assert.equal(calls[4].data[31],4)
  assert.deepEqual(calls[5].data,a)
})
