import test from 'node:test'
import assert from 'node:assert/strict'
import {BufferGeometry,Color,Float16BufferAttribute,Float32BufferAttribute,InstancedMesh,Mesh,
  ShaderLib,Uint8BufferAttribute,Uint16BufferAttribute} from 'three'
import {fixtureInstances,fixturesOnly,roomFinishes} from '../src/fixture-surfaces.ts'
import {Graphics,Signs} from '../src/graphics.ts'
import {Batch} from '../src/mesh.ts'
import {bindMaterials,uniforms} from '../src/things/night-light-rendering/material.ts'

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

test('plain and painted fixtures share the tint attribute without recoloring any plain part',()=>{
  const other=new Graphics().material(),walls=Object.assign(new Graphics().material(),{fixturesOnly})
  const g=new BufferGeometry().setAttribute('surface',new Uint8BufferAttribute([7,8,0],1))
  const mesh=fixtureInstances(g,walls,4)
  assert.deepEqual([...mesh.instanceColor.array],Array(12).fill(1))
  mesh.setColorAt(2,new Color(.5,.25,.75))
  assert.deepEqual([...mesh.instanceColor.array],[1,1,1,1,1,1,.5,.25,.75,1,1,1])
  assert.equal(fixtureInstances(g,other,1).instanceColor,null)
  assert.equal(fixtureInstances(g,undefined,1).instanceColor,null)
  assert.equal(fixtureInstances(g,walls,0).instanceColor,null)
  g.setAttribute('surface',new Uint8BufferAttribute([7,8,73],1))
  assert.equal(fixtureInstances(g,walls,1).instanceColor,null)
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

test('room shells, furniture and outside fixtures check the same attribute independently',()=>{
  const g=new BufferGeometry(),wall=new Mesh(g),row=new InstancedMesh(g,undefined,1)
  const a=new Uint16BufferAttribute([0,17],1)
  g.setAttribute('surface',a)
  g.setDrawRange(0,1)
  const furniture=[0,2,7,8,9,10,11,13,14,15,17,18,20,21,22,23,175,177,180,191]
  for(let i=0;i<512;i++){
    const m=i%256
    a.setX(1,i);a.needsUpdate=true
    assert.equal(roomFinishes(wall),m<=28||m>=33&&m<=78||[167,169,170,172].includes(m))
    assert.equal(roomFinishes(row),furniture.includes(m))
    assert.equal(fixturesOnly(row),furniture.includes(m)&&![17,18,21,23].includes(m))
  }
  a.array=new Uint16Array([0,23])
  assert.equal(roomFinishes(row),true)
  assert.equal(fixturesOnly(row),false)
  a.array=new Uint16Array([0,512])
  assert.equal(roomFinishes(row),false)
  const fractional=new Float32BufferAttribute([20,14.5],1)
  g.setAttribute('surface',fractional)
  assert.equal(roomFinishes(wall),false)
  fractional.setX(1,78);fractional.needsUpdate=true
  assert.equal(roomFinishes(wall),true)
  fractional.normalized=true
  assert.equal(roomFinishes(wall),false)
  g.deleteAttribute('surface')
  assert.equal(roomFinishes(wall),false)
})

test('an illuminated exit sign stays in the room shader with the walls',()=>{
  const batch=new Batch(),signs=new Signs()
  signs.tile=()=>[0,0,1,1]
  batch.face(0,1,0,6,2,0xffffff,1)
  signs.sign(batch,'EXIT',0,2,.01,.6,.25)
  const wall=batch.mesh()
  assert.ok(wall.geometry.attributes.surface.array.includes(169))
  assert.equal(roomFinishes(wall),true)
  wall.geometry.dispose()
  wall.material.dispose()
})

test('compact interiors share the original finish bodies and the room light atlas',()=>{
  const m=new Graphics().material(undefined,{uniforms:{}})
  const compile=(roomFinishes,instancing)=>{
    const s={...ShaderLib.lambert,uniforms:{},roomFinishes,instancing}
    m.onBeforeCompile(s)
    return s.fragmentShader
  }
  const full=compile(false,false),room=compile(true,false),furniture=compile(true,true)
  assert.equal(compile(false,true),full)
  assert.ok(full.length>room.length+10000&&room.length>furniture.length+10000)
  const codesFor=part=>{
    const condition=part.match(/^if\(([^)]+)\)/)[1]
    const range=condition.match(/^m>=(\d+)\.&&m<=(\d+)\.$/)
    return range?Array.from({length:+range[2]-range[1]+1},(_,i)=>+range[1]+i):
      condition.split('||').map(test=>Number(test.match(/^m==(\d+)\.$/)[1]))
  }
  const bodies=source=>{
    const begin=source.indexOf('\n',source.indexOf('vec4 faceLamp=surfaceLens'))+1
    const end=source.lastIndexOf('\n}',source.indexOf('#include <alphamap_fragment>'))+2
    assert.ok(begin>0&&end>begin)
    const dispatch=source.slice(begin,end)
    assert.ok(dispatch.startsWith('switch(int(m)){\n'))
    const groups=dispatch.slice('switch(int(m)){\n'.length,-2).split('\nbreak; }\n')
    return groups.flatMap(group=>{
      const at=group.indexOf('{\n'),header=group.slice(0,at)
      assert.match(header,/^case \d+:( case \d+:)*$/)
      const labels=header.match(/\d+/g).map(Number)
      const parts=group.slice(at+2).replace(/\nbreak; }$/,'').split(/(?<=\n})(?: else |\n)(?=if\(m)/)
      // Every code must enter exactly the group containing its original test.
      assert.deepEqual(labels,parts.flatMap(codesFor).sort((a,b)=>a-b))
      return parts
    })
  }
  const original=new Set(bodies(full))
  const g=new BufferGeometry(),a=new Uint8BufferAttribute([0],1)
  g.setAttribute('surface',a)
  for(const [text,object] of [[room,new Mesh(g)],[furniture,new InstancedMesh(g,undefined,1)]]){
    assert.match(text,/uniform sampler2D lightAtlas/)
    assert.match(text,/if\(m==18\.\|\|m==21\.\)/)
    assert.match(text,/if\(m==23\.\)/)
    assert.doesNotMatch(text,/if\(m>=29\.&&m<=32\.\)/)
    const selected=new Set(bodies(text))
    for(const part of selected)assert.ok(original.has(part),part.slice(0,50))
    // All allowed codes must still execute their original branch. The groups
    // can now run independently, so their conditions must also be disjoint.
    const seen=new Set()
    for(const part of original){
      const codes=codesFor(part)
      for(const code of codes){
        assert.ok(!seen.has(code),'overlapping finish '+code)
        seen.add(code)
        a.setX(0,code);a.needsUpdate=true
        if(roomFinishes(object))assert.ok(selected.has(part),'missing finish '+code)
      }
    }
  }
  assert.match(room,/if\(m==78\.\)/)
  assert.match(room,/if\(m==169\.\)/)
  assert.doesNotMatch(furniture,/if\(m==78\.\)/)
  m.dispose()
})

test('the room bulb uses its finish lookup while the reflected ceiling still samples its own point',()=>{
  const gfx=new Graphics(),m=gfx.material(undefined,{uniforms:{}})
  bindMaterials(gfx.air,uniforms())
  try{
    for(const roomFinishes of [false,true])for(const instancing of [false,true]){
      const s={...ShaderLib.lambert,uniforms:{},roomFinishes,instancing}
      m.onBeforeCompile(s)
      const source=s.fragmentShader
      assert.match(source,/m==8\.\)\{tag=1;radius=3\.5;\}/)
      assert.match(source,/vec4 faceLamp=surfaceLens\(vPoint,m\);[\s\S]*if\(m==8\.\)lit\+=faceLamp.rgb\*\.92;/)
      assert.doesNotMatch(source,/nightLens\(vPoint,1,3\.5\)/)
      assert.match(source,/nightLens\(aim,1,1\.5\).a/)
      assert.match(source,/if\(m==8\.\)lit\+=diffuseColor.rgb\*\.92;/)
    }
  }finally{bindMaterials(gfx.air);m.dispose()}
})
