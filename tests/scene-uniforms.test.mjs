import test from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4,Vector4} from 'three'
import {WebGLUniforms} from 'three/src/renderers/webgl/WebGLUniforms.js'
import {shareSceneUniforms} from '../src/scene-uniforms.ts'
import {bankInputs} from '../src/things/fog-and-mist/column.ts'
import {aerosol} from '../src/things/sky-and-atmosphere/optics.ts'
import {diffuseTable} from '../src/things/sky-and-atmosphere/diffuse.ts'

function fixture(words=576,signals=4,lights=1){
  const calls=[]
  const info=[{name:'swCanopy[0]',size:8,type:0x8b52},{name:'junctionLens[0]',size:signals,type:0x1406},
    {name:'bankGrid[0]',size:words/4,type:0x8dc8},{name:'mlSeeds[0]',size:10,type:0x1405},
    {name:'swHeights[0]',size:16,type:0x8b50},{name:'columnLight[0]',size:8,type:0x8b51},
    {name:'directionalShadowMatrix[0]',size:lights,type:0x8b5c},{name:'swThin[0]',size:9,type:0x1406},
    {name:'foreign[0]',type:0x8b52,size:8}]
  const upload=(location,data)=>calls.push({...location,data:data.slice()})
  const gl={
    getProgramParameter:()=>info.length,getActiveUniform:(_,i)=>info[i],getUniformLocation:(id,name)=>({id,name}),
    uniformMatrix4fv:(location,transpose,data)=>{assert.equal(transpose,false);upload(location,data)},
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

test('fog updates reach both cameras when the player crosses a window or borrows another grid',()=>{
  const {calls,compile,set}=fixture(768),a=compile(1),b=compile(2)
  const bank=bankInputs(),m=aerosol(150),model={m,sun:[0,1,0],cloud:1,table:diffuseTable(m)}
  const data=bank.uniforms.bankGrid.value
  const grid={strength:1,version:1,grid:new Uint32Array(768)}
  const eye={x:0,y:1,z:0}
  const draw=(p=a,d=data)=>set(p,'bankGrid',d)
  for(let i=0;i<100;i++)draw()
  assert.equal(calls.length,2)
  grid.grid[767]=0x80000010
  bank.bind(grid,model,eye)
  draw();draw();draw(b);draw(b)
  assert.equal(calls.length,5)
  grid.version++
  grid.grid[767]=8
  bank.bind(grid,model,eye)
  draw();draw(b)
  grid.grid[767]=12
  bank.bind(grid,model,{...eye,x:16})
  draw();draw(b)
  const foreign=data.slice()
  foreign[767]=9
  draw(a,foreign);draw()
  assert.deepEqual(calls.map(c=>c.data[767]),[0,0,0x80000010,0x80000010,0x80000010,8,8,12,12,9,12])
  grid.sample=x=>({P:x<0?.5:.25,stage:0,floor:0})
  grid.version++
  bank.bind(grid,model,eye)
  draw();draw(b)
  assert.equal(calls.at(-1).data[0]&255,128)
  assert.equal(calls.at(-2).data[767]&255,64)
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

test('a single changed word reaches the GPU in every group and partial tail',()=>{
  for(let size=2;size<=17;size++){
    const {calls,compile,set}=fixture(768,size),p=compile(1)
    const data=new Float32Array(size+2).subarray(1,1+size)
    const bits=new Uint32Array(data.buffer,data.byteOffset,size)
    const draw=()=>set(p,'junctionLens',data)
    draw();draw()
    for(const [pass,word] of [0x80000000,0x7fc00001,0x7fc00002].entries()){
      for(let i=0;i<size;i++){
        bits[i]=word
        draw();draw()
        assert.equal(calls.length,3+pass*size+i)
        assert.deepEqual(new Uint32Array(calls.at(-1).data.buffer),bits)
      }
    }
  }
})

test('thin ice and shadow matrices only upload changes to each linked program',()=>{
  for(const n of [1,2,4]){
    const {set,compile,calls}=fixture(576,4,n),a=compile(1),b=compile(2)
    const mats=Array.from({length:n},()=>new Matrix4()),ice=new Float32Array(9)
    const draw=(p=a,lights=mats)=>{
      set(p,'directionalShadowMatrix',lights)
      set(p,'swThin',ice)
    }
    for(let i=0;i<200;i++)draw()
    draw(a,mats.map(m=>m.clone()))
    assert.equal(calls.length,3)
    draw(b);draw(b);draw(b)
    assert.equal(calls.length,6)
    mats[n-1].elements[12]=1/3
    ice[8]=-0
    draw();draw();draw(b);draw(b)
    assert.equal(calls.length,10)
    for(const i of [6,8]){
      assert.equal(calls[i].data[n*16-4],Math.fround(1/3))
      assert.ok(Object.is(calls[i+1].data[8],-0))
    }
    const custom=mats.slice()
    let writes=0
    custom[0]={toArray(out,i){writes++;mats[0].toArray(out,i);out[i]=.25}}
    draw(a,custom);draw(a,custom)
    assert.equal(writes,2)
    assert.equal(calls.at(-1).data[0],.25)
    draw();draw()
    assert.equal(calls.at(-1).data[0],1)
    assert.equal(calls.length,13)
  }
})
