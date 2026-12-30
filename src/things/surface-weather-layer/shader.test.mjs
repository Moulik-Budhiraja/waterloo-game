import assert from 'node:assert/strict'
import test from 'node:test'
import {MeshLambertMaterial,ShaderLib} from 'three'
import {Graphics} from '../../graphics.ts'
import {ellipse,Film} from './film.ts'
import {pack} from './render.ts'
import {indexCrowns,uniforms} from './shader.ts'

test('the shader retains every rotated crown in survey order across strip edges and cleared pages',()=>{
  const u=uniforms(),data=u.swCanopy.value
  const candidates=(x,z)=>{
    const strip=(v,axis)=>Math.min(31,Math.max(0,Math.floor(Math.fround(Math.fround(v-u.swCorner.value[axis])/6))))
    const i=strip(x,0)*4,j=strip(z,1)*4+2,m=u.swStrips.value
    const out=[]
    for(let w=0;w<2;w++){
      let bits=m[i+w]&m[j+w]
      while(bits){
        out.push(w*32+Math.log2((bits&-bits)>>>0))
        bits&=bits-1
      }
    }
    return out
  }
  const points=[]
  for(let i=0;i<64;i++){
    const x=(i%8-4)*6,z=(Math.floor(i/8)-4)*6,turn=i*.4
    const rx=i===63?240:.5+i%5,rz=3+i%2
    const e=ellipse({x,y:0,z,turn,h:8,crown:{rx,rz}})
    data.set([e.x,e.z,e.top,e.loss,e.a,e.b,e.c,e.d],8*i)
    for(let a=0;a<Math.PI*2;a+=.2){
      const dx=.999*rx*Math.cos(a),dz=.999*rz*Math.sin(a)
      points.push([x+dx*Math.cos(turn)+dz*Math.sin(turn),z-dx*Math.sin(turn)+dz*Math.cos(turn),i])
    }
  }
  u.swTrees.value=64
  for(const offset of [0,-180,180]){
    indexCrowns(u,offset,offset)
    for(const [x,z,i] of points)assert.ok(candidates(Math.fround(x),Math.fround(z)).includes(i))
  }
  indexCrowns(u,0,0)
  const near=candidates(18,18)
  assert.ok(near.length<10&&near.at(-1)===63)
  assert.deepEqual(near,near.slice().sort((a,b)=>a-b))
  u.swTrees.value=0
  indexCrowns(u,0,0)
  assert.deepEqual(candidates(18,18),[])
})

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
