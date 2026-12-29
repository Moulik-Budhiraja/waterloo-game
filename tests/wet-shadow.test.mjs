import test from 'node:test'
import assert from 'node:assert/strict'
import {ShaderLib} from 'three'
import {Graphics} from '../src/graphics.ts'
import {bindMaterial,uniforms as ambient} from '../src/things/ambient-light-and-occlusion/shader.ts'
import {bindMaterials,uniforms} from '../src/things/night-light-rendering/material.ts'
import {binding} from '../src/things/wet-reflections-at-night/stage.ts'

test('wet and dry terrain share a shadow search and keep the live reflection controls',()=>{
  const gfx=new Graphics(),ground=gfx.material({}),state=binding(gfx)
  bindMaterials(gfx.air,uniforms())
  gfx.surfaceStage.set({report:assert.fail})
  gfx.finishes.update({pack:{arrays:[null,null]}})
  const restore=bindMaterial(ground,ambient(),true,gfx.air)
  try{
    for(const enabled of [false,true,false]){
      state.live=enabled
      const input={...ShaderLib.lambert,uniforms:{}}
      ground.onBeforeCompile(input)
      const source=input.fragmentShader
      assert.equal(source.includes('#define WET_STREET'),enabled)
      const lighting=source.slice(source.indexOf('vec3 nightLocal('),source.indexOf('vec3 nightIrradiance('))
      const local=lighting.replace(/#ifdef WET_STREET([\s\S]*?)#endif/g,
        (_,block)=>block.split('#else')[enabled?0:1]??'')
      assert.equal(local.match(/\bshadowRay\s*\(/g)?.length,1)
      assert.doesNotMatch(local,/\b(?:nightMask|movingMask)\s*\(/)
      if(!enabled){
        assert.doesNotMatch(local,/\bwet[A-Z]/)
        assert.equal(input.uniforms.wetVisibility,undefined)
        continue
      }
      // Reflection can outlive the direct beam, including on the unlit
      // side of the face. The film still runs before the material.
      assert.match(local,/wet=wetJ>0\.&&rough>0\.&&d2<576\.;[\s\S]*wet=wet&&meta\.y<0\.;/)
      assert.match(local,/if\(mu==0\.\)direct=false;[\s\S]*if\(!direct&&!wet\)continue;/)
      assert.match(local,/for\(int pass=wet\?0:1;pass<\(direct\?2:1\);pass\+\+\)[\s\S]*wetLamp\(/)
      assert.equal(input.uniforms.wetVisibility,state.uniforms.wetVisibility)
      assert.equal(input.uniforms.wetActive,state.uniforms.wetActive)
      assert.match(local,/delta\s*\+\s*\.002\s*\*\s*wetN/)
      assert.match(local,/wetVisibility\s*<\s*0\./)
      assert.match(source,/wetJ=wetActive[\s\S]*wetFilm\*wetFace[\s\S]*outgoingLight\+=nightLocal/)
      assert.match(source,/wetFace=through\b/)
    }
  }finally{
    restore()
    ground.dispose()
  }
})
