import assert from 'node:assert/strict'
import test from 'node:test'
import {BoxGeometry,Float32BufferAttribute,ShaderLib} from 'three'
import {Motors} from '../src/motors.ts'
import {bindMaterials,receiver,uniforms} from '../src/things/night-light-rendering/material.ts'
import {SurfaceStage} from '../src/things/surface-weather-layer/shader.ts'

test('the three car lenses share a search and keep their own nearest socket and coating selector',()=>{
  const models=Array.from({length:4},()=>{
    const g=new BoxGeometry()
    g.setAttribute('_surface',new Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(4),1))
    return g
  })
  const cars=new Motors([],models,true),body=cars.bins[0].material,air={}
  const weather=new SurfaceStage()
  receiver(air,body,'motor')
  const compile=()=>{
    const s={...ShaderLib.lambert,uniforms:{}}
    body.onBeforeCompile(s)
    return s.fragmentShader
  }
  const day=compile()
  assert.doesNotMatch(day,/vec4 nightLenses\(/)
  bindMaterials(air,uniforms())
  const dry=compile()
  assert.match(dry,/front=head\*smoothstep\(\.18,\.56,diffuseColor.b\)\*2.88/)
  weather.track(body,'motor')
  weather.set({report:assert.fail})
  const coated=compile()
  assert.match(coated,/front=head\*smoothstep\(\.18,\.56,swLamp\)\*2.88/)
  for(const source of [dry,coated]){
    assert.doesNotMatch(source,/nightLens\(wp,/)
    assert.equal(source.match(/nightLenses\(wp,6,\.85,\.85,head,tail\)/g)?.length,1)
    const start=source.indexOf('vec4 nightLenses(')
    assert.ok(start>0)
    const lens=source.slice(start,source.indexOf('\n}',start))
    assert.equal(lens.match(/\bnightBin\(/g)?.length,1)
    assert.equal(lens.match(/\bnightIndex\(/g)?.length,1)
    assert.match(lens,/best=vec3\(radius\*radius,running\*running,running\*running\);/)
    assert.match(lens,/source==tag\)\{if\(d>=best.x\)continue;best.x=d;/)
    assert.match(lens,/source==4\)\{if\(d>=best.y\)continue;best.y=d;/)
    assert.match(lens,/source==5\)\{if\(d>=best.z\)continue;best.z=d;/)
    assert.match(lens,/if\(source==tag\)face=vec4\(energy.rgb\*gain,gain\);/)
    assert.match(lens,/else if\(source==4\)head=energy.rgb\*gain;/)
    assert.match(lens,/else tail=energy.rgb\*gain;/)
    assert.match(source,/enabled\*mix\(front,back,lamps.y\)\+3.38\*lamps.w\*indicator/)
  }
  weather.set()
  bindMaterials(air)
  body.dispose()
})
