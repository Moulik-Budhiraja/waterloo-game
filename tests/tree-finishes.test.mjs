import assert from 'node:assert/strict'
import test from 'node:test'
import {ShaderLib} from 'three'
import {Graphics} from '../src/graphics.ts'
import {Woods,specimen} from '../src/trees.ts'
import {BARK} from '../src/mesh.ts'

test('roots, trunks and branches use only bark at all three distances',()=>{
  for(const type of [0,1,2])for(const variant of [0,1])for(const lod of [0,1,2])for(const young of [true,false]){
    const {wood}=specimen(type,variant,lod,young)
    const surface=wood.getAttribute('surface')
    assert.equal(surface.count,wood.getAttribute('position').count)
    assert.ok(surface.count>0)
    assert.ok(surface.array.every(x=>x===BARK))
  }
})

test('bark keeps the outdoor lighting and hides the branches in front of the player',()=>{
  const gfx=new Graphics()
  const woods=new Woods({data:{trees:[]},terrain:{}},gfx)
  const wood=woods.layers[0][0].bark.material,walls=gfx.material()
  assert.notEqual(wood.customProgramCacheKey(),walls.customProgramCacheKey())
  function fragment(mat){
    const code={...ShaderLib.lambert,uniforms:{}}
    mat.onBeforeCompile(code,{})
    return code.fragmentShader
  }
  const stand=fragment(wood),building=fragment(walls)
  assert.match(building,/if\(m==1\.\)/)
  assert.doesNotMatch(stand,/if\(m==1\.\)/)
  for(const shader of [stand,building]){
    assert.match(shader,/diffuseColor\.rgb\*=texture2D\(barkTex/)
    assert.match(shader,/poolAt\(vPoint\)/)
  }
  assert.ok(stand.includes('sitter.w*max(open*slim,close)'))
  assert.ok(stand.includes('if(max(wetness,snowpack)'))
})
