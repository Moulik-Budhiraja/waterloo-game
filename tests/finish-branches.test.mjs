import {fixtureInstances,registerFixtures,furnitureFinish} from '../src/fixture-instances.ts'
import assert from 'node:assert/strict'
import test from 'node:test'
import {BufferGeometry,Group,ShaderLib,Uint8BufferAttribute} from 'three'
import {Graphics} from '../src/graphics.ts'
import {Batch} from '../src/mesh.ts'
import {Room} from '../src/room.ts'

function finishes(palette){
  const gfx=new Graphics(),mat=gfx.material(palette)
  const shader={...ShaderLib.lambert,uniforms:{},fragmentShader:'#include <color_fragment>\n'}
  mat.onBeforeCompile(shader,{})
  assert.match(shader.fragmentShader,/flat varying float vSurface;/)
  const setup=shader.fragmentShader.split('#include <color_fragment>')[1].split('if(!roomLit)')[0]
  assert.deepEqual(setup.match(/\bm\s*[-+*/]?=[^=]/g),['m=v'])
  const owners=new Map()
  for(const group of setup.split(/^if\(m/m).slice(1)){
    const branches=group.split(/^\} else if\(m/m)
    assert.ok(branches.length<=8)
    for(const body of branches){
      const test='m'+body.slice(0,body.indexOf(')'))
      const range=/^m>=(\d+)\.&&m<=(\d+)\.$/.exec(test)
      let codes
      if(range){
        assert.ok(+range[1]<=+range[2])
        codes=Array.from({length:+range[2]-range[1]+1},(_,i)=>+range[1]+i)
      }else{
        assert.match(test,/^m==\d+\.(\|\|m==\d+\.)*$/)
        codes=[...test.matchAll(/m==(\d+)\./g)].map(m=>Number(m[1]))
      }
      for(const id of codes){
        assert.equal(owners.has(id),false,'Duplicate finish '+id)
        owners.set(id,body.trimEnd().replace(/\}$/,'').trimEnd())
      }
    }
  }
  return owners
}

function geometry(...codes){
  return new BufferGeometry().setAttribute('surface',new Uint8BufferAttribute(codes,1))
}

test('every permitted interior finish keeps exactly its original shader branch',()=>{
  const all=finishes(),furniture=finishes('fixtures')
  assert.ok(all.size>=102)
  assert.ok(furniture.size<all.size)
  for(let i=0;i<256;i++){
    if(furnitureFinish(geometry(i)))assert.equal(furniture.get(i),all.get(i),'furniture '+i)
  }
  const hidden=geometry(7,7,7,92)
  hidden.setDrawRange(0,3)
  assert.equal(furnitureFinish(hidden),false)
  assert.equal(furnitureFinish(new BufferGeometry()),false)
  assert.equal(furnitureFinish(geometry(7)),true)
})

test('a room keeps its own atlas and uses the same shader sources as the street',()=>{
  const gfx=new Graphics(),m=new Batch(),group=new Group(),origin=[0,0]
  let released=0
  const atlas={value:{}}
  gfx.lights.acquire=()=>({uniforms:{lightAtlas:atlas},release:()=>released++})
  m.box(0,0,0,1,1,1,0xffffff,92)
  const used=[]
  const items={entries:new Map([['chair',[]]]),populate(parent,mat){
    assert.equal(parent,group)
    used.push(fixtureInstances(geometry(7),mat,5),fixtureInstances(geometry(92),mat,3))
  }}
  const room={m,group,origin,items,gfx,glass:new Batch(),y:0,yaw:0}
  Room.prototype.render.call(room,null)
  const base=group.children[0].material
  assert.equal(used[1].material,base)
  assert.deepEqual([...used[0].instanceColor.array],Array(15).fill(1))
  function compile(mat){
    const s={...ShaderLib.lambert,uniforms:{}}
    mat.onBeforeCompile(s,{})
    return s
  }
  let freed=0
  for(const [a,b] of [[base,gfx.material()],[used[0].material,gfx.material('fixtures')]]){
    const inside=compile(a),outside=compile(b)
    assert.equal(a.customProgramCacheKey(),b.customProgramCacheKey())
    for(const code of [inside.fragmentShader,inside.vertexShader])assert.doesNotMatch(code,/\S[ \t]*#(?:define|include|if)/)
    assert.equal(inside.vertexShader,outside.vertexShader)
    assert.equal(inside.fragmentShader,outside.fragmentShader)
    assert.equal(inside.uniforms.roomLit.value,true)
    assert.equal(outside.uniforms.roomLit.value,false)
    assert.equal(inside.uniforms.lightAtlas,atlas)
    assert.equal(outside.uniforms.lightAtlas.value,null)
    a.addEventListener('dispose',()=>freed++)
  }
  assert.notEqual(base,used[0].material)
  room.release()
  assert.equal(released,1)
  assert.equal(freed,2)
})

test('street fixtures share a program, preserve colour and fall back for other finishes',()=>{
  const gfx=new Graphics(),walls=gfx.material(),short=gfx.material('fixtures')
  assert.notEqual(walls.customProgramCacheKey(),short.customProgramCacheKey())
  registerFixtures(walls,short)
  const shape=geometry(7,8,191)
  const mesh=fixtureInstances(shape,walls,4)
  assert.equal(mesh.material,short)
  assert.deepEqual([...mesh.instanceColor.array],Array(12).fill(1))
  const more=fixtureInstances(shape,mesh.material,8)
  assert.equal(more.material,short)
  assert.deepEqual([...more.instanceColor.array],Array(24).fill(1))
  const other=gfx.material()
  assert.equal(fixtureInstances(shape,other,1).material,other)
  assert.equal(fixtureInstances(shape,walls,0).material,walls)
  assert.equal(fixtureInstances(geometry(7,87),walls,4).material,walls)
})
