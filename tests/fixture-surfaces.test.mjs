import test from 'node:test'
import assert from 'node:assert/strict'
import {BufferGeometry,Float16BufferAttribute,Float32BufferAttribute,InstancedMesh,Mesh,
  ShaderLib,Uint8BufferAttribute,Uint16BufferAttribute} from 'three'
import {fixturesOnly} from '../src/fixture-surfaces.ts'
import {Graphics} from '../src/graphics.ts'

test('the fixture program covers every vertex including masked faces and dormant draw ranges',()=>{
  const g=new BufferGeometry(),batch=new InstancedMesh(g,undefined,1)
  const fixtures=[0,2,7,8,9,10,11,13,14,15,20,22,175,177,180,191]
  assert.equal(fixturesOnly(batch),false)
  for(const a of [new Uint8BufferAttribute(fixtures,1),new Float32BufferAttribute(fixtures,1),
    new Uint16BufferAttribute(fixtures.map(x=>x+256),1)]){
    g.setAttribute('surface',a)
    assert.equal(fixturesOnly(batch),true)
    assert.equal(fixturesOnly(new Mesh(g)),false)
    g.setDrawRange(0,3)
    a.setX(6,73);a.needsUpdate=true
    assert.equal(fixturesOnly(batch),false)
    a.setX(6,11);a.needsUpdate=true
    assert.equal(fixturesOnly(batch),true)
    a.array=a.array.map(()=>53)
    assert.equal(fixturesOnly(batch),false)
  }
  for(const a of [new Uint8BufferAttribute([7],1,true),new Uint8BufferAttribute([7,8],2),
    new Float16BufferAttribute([7],1),new Float32BufferAttribute([7.5],1),
    new Uint16BufferAttribute([512],1)]){
    g.setAttribute('surface',a)
    assert.equal(fixturesOnly(batch),false)
  }
})

test('the shared finish code keeps material details, directional lighting and weather in both shaders',()=>{
  const m=new Graphics().material()
  const compile=fixturesOnly=>{
    const s={...ShaderLib.lambert,uniforms:{},fixturesOnly}
    m.onBeforeCompile(s)
    return s.fragmentShader
  }
  const small=compile(true),full=compile(false)
  for(const code of [small,full]){
    assert.match(code,/flat varying float vSurface/)
    assert.match(code,/vec4 faceLamp=surfaceLens\(vPoint,m\)/)
    assert.match(code,/if\(m==20\.\)/)
    assert.match(code,/if\(m==2\.\)/)
    assert.match(code,/if\(max\(wetness,snowpack\)/)
  }
  const common=small.slice(small.indexOf('if(m==7.)'),small.indexOf(' else if(m==20.)'))
  assert.match(common,/m==177\./)
  assert.ok(full.includes(common))
  assert.match(full,/if\(m==73\.\)/)
  assert.doesNotMatch(small,/if\(m==73\.\)/)
  assert.ok(full.length-small.length>25000)
  m.dispose()
})
