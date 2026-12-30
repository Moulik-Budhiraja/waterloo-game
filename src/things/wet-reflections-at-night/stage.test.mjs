import assert from 'node:assert/strict'
import test from 'node:test'
import {ShaderLib} from 'three'
import {Graphics} from '../../graphics.ts'
import {bindMaterials,uniforms} from '../night-light-rendering/material.ts'
import {source,resolve} from '../night-light-rendering/photometry.ts'
import {pack} from '../night-light-rendering/field.ts'
import {binding} from './stage.ts'
import {lamp} from './kernel.ts'
import {mirror,intercept} from '../../../tools/things/wet-reflections-at-night/checks.mjs'

const fixture={id:'ring',key:'ring',face:'lamp',kind:'point',position:{x:0,y:4,z:0},world:'waterloo',
  level:0,rangeM:11.2,candela:357.51832,kelvin:3000,evidence:{position:'test'}}
test('expanded lamp bins preserve diffuse range and omit other faces',()=>{
  const head=source('air',fixture,1)
  const field=pack([head])
  assert.deepEqual(field.grid.slice(0,2),[-24,-24])
  assert(field.data[13]<0)
  assert(Math.abs(field.data[3]-11.2**2)<.0001)
  assert.equal(resolve([head],{x:15,y:0,z:0}).lux,0)
  for(const face of ['head','window','bulb',undefined]){
    const other=source('other',{...fixture,face},1)
    assert.equal(lamp(other),false)
    assert.equal(pack([other]).grid[0],-11.2)
  }
})
test('slopes keep the mirror intercept on the receiver',()=>{
  const hit={point:[-5,1,3],normal:[0,.8,.6]},eye=[-2,3,5]
  const L=mirror(hit,eye)
  for(const [i,value] of intercept(hit,eye,L).entries())assert(Math.abs(value-hit.point[i])<1e-10)
})
test('coated field and raised shaders bind once and preserve the fallback',()=>{
  const gfx=new Graphics(),state=binding(gfx)
  const ground=gfx.material({}),wall=gfx.material()
  const compile=m=>{
    const shader={...ShaderLib.lambert,uniforms:{}}
    m.onBeforeCompile(shader)
    return shader.fragmentShader
  }
  bindMaterials(gfx.air,uniforms())
  state.live=true
  assert(!compile(ground).includes('#define WET_STREET'))
  gfx.surfaceStage.set({report:assert.fail})
  gfx.finishes.update({pack:{arrays:[null,null]}})
  const shader=compile(ground)
  assert(shader.includes('#define WET_STREET'))
  assert(shader.includes('wetJ=wetActive'))
  assert(shader.includes('wetJoint=seam'))
  assert(shader.includes('wetFilm*wetFace'))
  assert.equal(shader.match(/outgoingLight\+=nightLocal/g).length,1)
  assert(compile(wall).includes('#define WET_STREET'))
  assert.equal(state.bound.size,2)
  state.live=false
  assert(!compile(ground).includes('#define WET_STREET'))
  ground.dispose();wall.dispose()
  assert.equal(state.materials.size,0)
})
test('signal spill, masked sign quarters and window height follow physical sources',()=>{
  const signal=source('motion',{...fixture,face:'signal',rangeM:4},1)
  assert.equal(pack([signal]).grid[0],-24)
  const sign={...fixture,face:'sign',kind:'rectangle',axis:{x:0,y:0,z:1},up:{x:0,y:1,z:0},
    width:2,height:1,rangeM:5,candela:40,visibility:'positive-u'}
  const {data,samples}=pack([source('surfaces',sign,1)])
  assert.equal(samples,4)
  assert.deepEqual([0,1,2,3].map(i=>data[16*i+7]),[0,0,-.5,-.5])
  const pane=source('surfaces',{...sign,face:'window',circuit:'exterior/1'},1)
  for(const [y,ok] of [[.5,true],[.499,false]])assert.equal(lamp(pane,{known:()=>true,at:()=>y}),ok)
  assert(!lamp(source('residential',{...sign},1)))
})

import {Publication} from './publication.ts'
import {bakeStreet} from './flight.ts'
import {BufferGeometry} from 'three'
import {stress} from '../../../tools/things/wet-reflections-at-night/city.mjs'

test('failed generations, restart and duplicate delivery cannot install stale state',()=>{
  const u={value:0},service=new Publication(u)
  service.start()
  const stale=service.stage(),fail=service.stage()
  assert(fail('upload'))
  assert.equal(u.value,0)
  assert(!fail())
  service.stop();service.stop()
  service.start()
  assert(!stale('late'))
  assert.equal(u.value,1)
  assert.equal(service.failure,null)
  service.stop()
  assert.equal(u.value,0)
})
test('flight masks use physical classes and clear old weights on repaint',async()=>{
  const geo=new BufferGeometry(),points=[[0,0],[2,0],[3,0],[5,0]]
  const page={resolve:x=>({code:x})}
  const surfaces={tiles:new Map(),manifest:{pages:{'0_0':'test'}},pages:new Map([['0_0',page]])}
  await bakeStreet(geo,{surfaces},points)
  const attribute=geo.getAttribute('wetGround')
  assert.deepEqual([...attribute.array],[0,0,0,0,0,0,255,0])
  await bakeStreet(geo,{surfaces},[[4,0],[5,0],[3,0],[0,0]])
  assert.deepEqual([...attribute.array],[0,255,255,0,0,0,0,0])
  geo.dispose()
})
test('two dense fields retain all 65536 samples within the incremental budget',()=>{
  const {peak,costs}=stress()
  assert(peak>0&&peak<=16777216)
  assert.equal(costs.reduce((n,s)=>n+s.samples,0),65536)
})

import {readFileSync} from 'node:fs'
import {Atlas} from '../ground-surfaces/atlas.ts'
import {Texture} from 'three'
test('all published ground plans have masks and a single compiled wet receiver',()=>{
  const read=f=>readFileSync('public/assets/'+f)
  const keys=[...new Set(JSON.parse(read('campus.json')).tiles)].sort()
  assert.deepEqual(Object.keys(JSON.parse(read('things/ground-surfaces/manifest.json')).pages).sort(),keys)
  const gfx=new Graphics(),state=binding(gfx)
  bindMaterials(gfx.air,uniforms())
  gfx.surfaceStage.set({report:assert.fail})
  gfx.finishes.update({pack:{arrays:[null,null]}})
  state.live=true
  let count=0
  for(const key of keys){
    const bytes=read('things/ground-surfaces/'+key+'.bin')
    const plan=new Atlas(key,bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length))
    const mask=read('land/'+key+'.png')
    assert.equal(mask.readUInt32BE(16),1540,key)
    assert.equal(mask.readUInt32BE(20),1540,key)
    const texture=new Texture(),m=gfx.material(texture)
    const shader={...ShaderLib.lambert,uniforms:{}}
    m.onBeforeCompile(shader)
    assert.equal(shader.fragmentShader.match(/wetJ=wetActive/g)?.length,1,key)
    assert(state.bound.has(m),key)
    count+=plan.parts.filter(p=>p.code===4||p.code===5).length
    m.dispose();texture.dispose()
    assert.equal(state.bound.size,0,key)
  }
  assert(count>0)
  console.log('Ground plans',keys.length,'eligible part references',count)
})
