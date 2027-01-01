import test from 'node:test'
import assert from 'node:assert/strict'
import {MeshLambertMaterial,MeshStandardMaterial,ShaderLib} from 'three'
import {Graphics} from '../../graphics.ts'
import {finish} from '../frost-and-dew/finish.ts'
import {field} from './field.ts'

// Replacements of text in another owner's shader fail silently. Check
// every kind of receiver, together with the frost that edits it first.
test('the snow field reaches every kind of surface once and leaves with its owner',()=>{
  const gfx=new Graphics(),stage=gfx.surfaceStage,snow=field()
  stage.set({report:assert.fail})
  gfx.finishes.update({pack:{arrays:[null,null]}})
  const frost=finish(stage)
  const compile=m=>{
    const shader={...ShaderLib[m.isMeshStandardMaterial?'standard':'lambert'],uniforms:{}}
    m.onBeforeCompile(shader)
    return shader
  }
  const made={fields:gfx.material({}),built:gfx.material()}
  for(const role of ['grass','leaves','plant','motor','window','pane','door','rail','fabric','generic','metal','flight','skyline','wood']){
    made[role]=role==='metal'?new MeshStandardMaterial():new MeshLambertMaterial()
    // The lawn in grass.ts loads a model. These two lines are its contract.
    if(role==='grass')made.grass.onBeforeCompile=s=>{
      s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`$&
        vec3 base=instanceMatrix[3].xyz;
        float fade=1.-smoothstep(.08,.56,snowCover);`)
    }
    stage.track(made[role],role)
  }
  const keys=Object.values(made).map(m=>m.customProgramCacheKey())
  const off=stage.bindSnow({carrying:true,compile:snow.compile,ride(){}})
  assert.throws(()=>stage.bindSnow({}))
  const count=(source,text)=>source.split(text).length-1
  for(const [role,m] of Object.entries(made)){
    const {fragmentShader:f,vertexShader:v,uniforms}=compile(m)
    assert.equal(count(f,'float scDepth('),1,role)
    assert.equal(count(f,'if(scState.x>0.)solid.x=scDepth(p,B,E);'),1,role)
    assert.equal(count(f,'scSouth=face.z'),1,role)
    // Blades of grass shrink in the vertex stage by the same depth.
    assert.equal(count(v,'solid.x=scDepth('),Number(role==='grass'),role)
    assert.ok(uniforms.scDepths&&uniforms.scState,role)
  }
  assert.match(compile(made.grass).vertexShader,/fade=1\.-smoothstep\(\.08,\.56,swLayer\(base,1\.,/)
  assert.equal(count(compile(made.fields).fragmentShader,'scRoad=float(vSurface==5.||vSurface==44.);'),1)
  assert.equal(count(compile(made.built).fragmentShader,'scRoad=float(m==5.||m==44.);'),1)
  Object.values(made).forEach((m,i)=>assert.notEqual(m.customProgramCacheKey(),keys[i]))
  off();off()
  Object.values(made).forEach((m,i)=>{
    assert.equal(m.customProgramCacheKey(),keys[i])
    assert.doesNotMatch(compile(m).fragmentShader,/scDepth/)
  })
  assert.throws(()=>snow.compile({uniforms:{},vertexShader:'',fragmentShader:'vec4 swLayer(){}'}),/Missing snow hook/)
  frost.stop()
  for(const m of Object.values(made))m.dispose()
})
