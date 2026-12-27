import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {asset} from '../../../src/things/makerspace-equipment/bench.ts'
import {pose} from '../../../src/things/makerspace-equipment/thing.ts'
import {costFor,loadLevel,readAsset} from '../../../src/things/asset-pipeline/index.ts'

test('The three levels decode, match their budgets and release once',async()=>{
  const manifest=readAsset(asset)
  const original=globalThis.fetch
  globalThis.fetch=async url=>new Response(await readFile('public'+url))
  try{
    for(let level=0;level<3;level++){
      const model=await loadLevel(manifest,'sedra',level,new AbortController().signal)
      const cost=costFor(manifest,'sedra',level,{instance:'test'},1)
      let draws=0,triangles=0,releases=0
      model.scene.traverse(o=>{
        if(!o.isMesh)return
        assert.ok(o.geometry.attributes.color)
        draws++
        triangles+=o.geometry.index.count/3
        o.geometry.addEventListener('dispose',()=>releases++)
      })
      assert.equal(draws,cost.colourDraws)
      assert.equal(triangles,cost.triangles)
      model.release();model.release()
      assert.equal(releases,draws)
    }
  }finally{globalThis.fetch=original}
})
test('The gouge lands at each crafting marker',()=>{
  for(let i=0;i<64;i++){
    const t=.6*i
    assert.ok(Math.abs(pose(t+.35).rise-.12)<1e-9)
    assert.ok(Math.abs(pose(t+.5).rise)<1e-9)
    assert.ok(Math.abs(pose(t+.56).slide+.09)<1e-9)
    assert.ok(Math.abs(pose(t+.6).slide)<1e-9)
  }
})
