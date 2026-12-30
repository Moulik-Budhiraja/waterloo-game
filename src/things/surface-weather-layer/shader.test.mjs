import assert from 'node:assert/strict'
import test from 'node:test'
import {MeshLambertMaterial,ShaderLib} from 'three'
import {Graphics} from '../../graphics.ts'
import {Film} from './film.ts'
import {pack} from './render.ts'

test('late and existing materials keep a live uniform table through fallback and rebind',()=>{
  const gfx=new Graphics()
  const early=gfx.material()
  const compile=m=>{
    const shader={...ShaderLib.lambert,uniforms:{}}
    m.onBeforeCompile(shader)
    return shader
  }
  const binding={report:assert.fail}
  gfx.surfaceStage.set(binding)
  assert.doesNotMatch(compile(early).fragmentShader,/swFilm/)
  gfx.finishes.update({pack:{arrays:[null,null]}})
  const late=gfx.material({})
  const shaders=[early,late].map(compile)
  for(const shader of shaders){
    assert.match(shader.fragmentShader,/swFilm/)
    assert.match(shader.fragmentShader,/swReflect\(swWater\)/)
    assert.match(shader.fragmentShader,/snowpack/)
    assert.equal(shader.uniforms.swStart,gfx.surfaceStage.uniforms.swStart)
  }
  gfx.surfaceStage.set()
  const original=compile(late)
  assert.match(original.fragmentShader,/baseWet=wetness\*outside\*exposure/)
  assert.doesNotMatch(original.fragmentShader,/swFilm/)
  gfx.surfaceStage.set(binding)
  const wet=new Film(0,1),u=gfx.surfaceStage.uniforms
  pack(wet,u.swHistory.value,u.swStart.value)
  assert.equal(original.uniforms.swStart.value[0],1)
  assert.equal(compile(late).uniforms.swStart,original.uniforms.swStart)
  early.dispose();late.dispose()
})

test('vehicle coatings still define the wet reflection after ambient lighting replaces the lookup',()=>{
  for(const lookup of ['textureCube(street,dir).rgb','ambientMode>0?probe: textureCube(street,dir).rgb']){
    const gfx=new Graphics(),m=new MeshLambertMaterial()
    m.onBeforeCompile=s=>{
      s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 reflection=${lookup};
        outgoingLight+=reflection*(.056+fr*.62+.11*coating)+glint;
        #include <opaque_fragment>`)
    }
    gfx.surfaceStage.set({report:assert.fail})
    gfx.surfaceStage.track(m,'motor')
    const shader={...ShaderLib.lambert,uniforms:{}}
    m.onBeforeCompile(shader)
    const source=shader.fragmentShader
    assert.ok(source.includes('vec3 reflection='+lookup))
    assert.match(source,/float wetLobe=swReflect\(swWater\);[\s\S]*float dielectric=[\s\S]*reflection,wetLobe\)\*dielectric/)
    assert.equal(source.match(/float wetLobe=/g).length,1)
    m.dispose()
  }
})
