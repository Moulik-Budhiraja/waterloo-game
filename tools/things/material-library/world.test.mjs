import test from 'node:test'
import assert from 'node:assert/strict'
import {Texture,ShaderLib,Mesh,BoxGeometry} from 'three'
import {Graphics} from '../../../src/graphics.ts'
import {codes} from '../../../src/things/material-library/world.ts'
import {bind,surfaceAt,describe} from '../../../src/things/material-library/index.ts'
import * as mesh from '../../../src/mesh.ts'
function shader(material){
 const s={...ShaderLib.lambert,uniforms:{}}
 material.onBeforeCompile(s)
 return s
}
test('a frame during context recovery never uploads a discarded material mip chain',()=>{
 const g=new Graphics(),m=g.material(),handle=new Mesh(new BoxGeometry(),m)
 let publish
 const ref={pack:{arrays:[new Texture(),new Texture()]},attach(fn){publish=fn;return ()=>{}}}
 const h=bind(handle,{family:'plastics',owner:'door',part:'handle'},ref)
 const bound=handle.material,key=bound.customProgramCacheKey()
 assert.equal(shader(bound).uniforms.mlBase.value,ref.pack.arrays[0])
 ref.pack=undefined
 assert.notEqual(bound.customProgramCacheKey(),key)
 const waiting=shader(bound)
 assert.equal(waiting.uniforms.mlBase,undefined)
 assert.ok(waiting.uniforms.mlRecipe)
 assert.match(waiting.fragmentShader,/vec2 mlUV=/)
 assert.doesNotMatch(waiting.fragmentShader,/textureGrad\(mlBase/)
 const version=bound.version
 ref.pack={arrays:[new Texture(),new Texture()]}
 publish()
 assert.ok(bound.version>version)
 assert.equal(bound.customProgramCacheKey(),key)
 assert.equal(shader(bound).uniforms.mlBase.value,ref.pack.arrays[0])
 h.release()
})
test('owner hooks retain live arrays when switching material programs',()=>{
 const g=new Graphics(),mask=new Texture(),arrays=[new Texture(),new Texture()]
 const ref={pack:{arrays},attach:()=>()=>{}}
 const m=g.material(),field=g.material(mask),room=g.material(undefined,{uniforms:{lightAtlas:{value:mask}}})
 const before=shader(field)
 g.finishes.update(ref)
 assert.equal(before.uniforms.mlBase.value,arrays[0])
 assert.equal(shader(field).uniforms.maskTex.value,mask)
 assert.equal(shader(room).uniforms.lightAtlas.value,mask)
 for(const [name,family] of Object.entries({BRICK:'brick',FORMWORK:'concrete',BARK:'vegetation',WOOD:'wood',PLANK:'wood',CARPET:'fabric',UPHOLSTERY:'fabric',STEEL:'metals',BRUSHED:'metals',ZINC:'metals',GLASS:'glass',OFFICE:'glass'})){
  assert.equal(codes[mesh[name]],family)
  for(const material of [m,room])assert.ok(shader(material).fragmentShader.includes('m=='+mesh[name]+'.?'+describe(family).layer+':'))
 }
 for(const code of [mesh.STONE,mesh.PAINT,mesh.PLASTER,46])assert.equal(codes[code],undefined)
 const handle=new Mesh(new BoxGeometry(),m),key=m.customProgramCacheKey()
 const h=bind(handle,{family:'plastics',owner:'door',part:'handle'},ref)
 assert.equal(surfaceAt({object:handle}).family,'plastics')
 assert.ok(!shader(handle.material).fragmentShader.includes('citySample'))
 assert.ok(shader(m).fragmentShader.includes('citySample'))
 h.release()
 assert.equal(handle.material,m)
 assert.equal(m.customProgramCacheKey(),key)
 assert.ok(shader(m).fragmentShader.includes('m==14.?5:'))
 g.finishes.update()
 assert.equal(before.uniforms.mlBase.value,null)
 assert.equal(shader(field).fragmentShader,before.fragmentShader)
})
