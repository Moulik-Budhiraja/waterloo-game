import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {compare,finish,keys,Replacement,service} from './index.ts'
import {costFor,readAsset,shapesFor,socketsFor} from '../asset-pipeline/index.ts'
import {measure} from '../../../tools/things/asset-pipeline/measure.mjs'

test('decoded assemblies, counts, physical bounds, sockets and costs',async()=>{
  assert.equal(new Set(keys).size,25)
  let detachable=0
  for(const key of keys){
    const dir='public/assets/things/firearms/'+key
    const a=readAsset(JSON.parse(readFileSync(dir+'/manifest.json')))
    const state={instance:key}
    const gun=service.describe(key)
    if(gun){
      assert(Math.abs(a.levels[0].bounds[2]*1000-gun.length)<.001)
      assert(Math.abs(a.parts.reduce((v,p)=>v+p.mass*1000,0)-gun.empty)<.001)
      const has=socketsFor(a,state).some(s=>s.id==='magazine')
      assert.equal(has,!!gun.magazine)
      if(has)detachable++
      assert(shapesFor(a,state).some(s=>s.part==='magazine'))
      assert(!shapesFor(a,{...state,removed:['magazine']}).some(s=>s.part==='magazine'))
    }
    for(const [level,file] of a.variants[0].outputs.entries()){
      const measured=await measure(a,dir,file,level)
      const cost=costFor(a,'base',level,state,1)
      assert.deepEqual([measured.sha256,measured.triangles,measured.colourDraws,measured.textureBytes],
        [a.files[file].sha256,cost.triangles,cost.colourDraws,0])
    }
  }
  assert.equal(detachable,5)
  assert.equal(keys.filter(k=>k.endsWith('-spent')&&keys.includes(k.slice(0,-6))).length*2,10)
  assert.equal(new Set(service.catalogue().flatMap(g=>[0,37,99].map(i=>g.key+finish(i)))).size,18)
  assert.deepEqual([0,19,20,84,85,99].map(finish),['clean','clean','used','used','worn','worn'])
  assert.throws(()=>finish(-1))
})
test('mask and sRGB boundaries',()=>{
  const rgb=new Uint8Array(4),pixel=Uint8Array.of(1),empty=Uint8Array.of(0)
  const match=(v,a=pixel,b=pixel)=>compare(rgb,Uint8Array.of(0,0,v,0),a,b).match
  assert(match(2))
  assert(!match(3)&&!match(0,pixel,empty)&&!match(0,empty,empty))
})
test('one retry, old binding held through failure and late arrivals released exactly once',async()=>{
  const swap=new Replacement(),released=[],late=[]
  const model=n=>({release:()=>released.push(n)})
  swap.start(-1,async()=>model(0))
  await Promise.resolve()
  swap.start(0,()=>new Promise(resolve=>late.push(resolve)))
  for(const time of [8,10,18])swap.advanceTo(time)
  assert.deepEqual(swap.trace,['start','ready','start','timeout','retry','failed'])
  assert.deepEqual(released,[])
  swap.start(19,async()=>model(3))
  await Promise.resolve()
  late.forEach((resolve,i)=>resolve(model(i+1)))
  await Promise.resolve()
  swap.dispose()
  swap.dispose()
  assert.deepEqual(released,[0,1,2,3])
})
