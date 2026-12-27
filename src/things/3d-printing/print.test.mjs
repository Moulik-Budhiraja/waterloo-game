import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {sample,orient,motor} from './index.ts'
import {models} from './view.ts'
import {machine} from '../makerspace-equipment/machines.ts'
import {display} from '../makerspace-equipment/display.ts'
import {loadLevel,readAsset} from '../asset-pipeline/index.ts'

test('layer edges use active seconds, including partial bands and the last gram',()=>{
  for(const run of [1,15,30,60,120,240,86400]){
    const frame=t=>sample(.6+t,run,5000,[300,320,325])
    assert.equal(frame(0).grams,5000)
    assert.equal(frame(run/2).grams,2500)
    assert.equal(frame(run-1e-6).grams,1)
    assert.equal(frame(run).turns,run/15)
    for(const k of [1,17,1625]){
      const boundary=k*run/1625
      assert.equal(frame(boundary-2e-9).complete,k-1)
      assert.equal(frame(boundary-5e-10).complete,k)
      assert.equal(frame(boundary).complete,k)
    }
  }
  assert.throws(()=>sample(0,86401))
  const half=sample(15.6)
  assert.deepEqual([half.complete,half.fraction,half.bands,half.grams,half.turns,half.drop,half.segments,half.radius,half.remaining],[37,.5,7,15,1,7.5,5,40,15])
  assert.equal(sample(30.6).complete,75)
  assert.deepEqual(orient([320,300,325],[300,320,325]),[300,320,325])
  assert.equal(orient([60,30,257],[256,256,256]),undefined)
})
test('carriage reflects rows, chirp follows carriage, one positional loop resumes at phase',()=>{
  for(const [n,x,hz] of [[0,-30,340],[14,0,460],[28,30,580],[64,-30,340]]){
    const m=sample(.6+n/60)
    assert.ok(Math.abs(m.x-x)<1e-8&&Math.abs(m.hz-hz)<1e-8)
  }
  assert.equal(sample(.6,30,30,[1,1,1]).z,0)
  const a=new Float32Array(153600)
  const source={connect(){},start(t,o){this.offset=o},stop(){this.onended()},disconnect(){}}
  const node=motor({sampleRate:48000,createBuffer:()=>({getChannelData:()=>a,duration:3.2}),createBufferSource:()=>source},{},0,5)
  assert.ok(source.loop&&Math.abs(source.offset-1.8)<1e-7)
  assert.equal(a.reduce((v,x)=>Math.max(v,Math.abs(x)),0),1)
  node.stop()
  return node.ended
})
test('actual equipment draw swaps the two existing batches and frees their geometry',async t=>{
  const old=globalThis.fetch
  globalThis.fetch=async url=>new Response(await readFile('public'+url))
  t.after(()=>{globalThis.fetch=old})
  const ac=new AbortController(),spec=machine('printer')
  const model=await loadLevel(readAsset(spec.asset),'printer',0,ac.signal)
  const view=await models(ac.signal),parts=model.parts
  const panel=display('printer',id=>parts.get(id),.75)
  const product=parts.get('product'),stock=parts.get('stock'),original=product.geometry
  function draw(t,active,result,failed=false){
    const f=panel(t,30.6,true,false,true,!!active,!!result,failed)
    view.motion(f,parts,{id:'printer',active:active?{total:30.6,product:'cable-clip'}:undefined,result,failed})
    return f
  }
  draw(0)
  assert.ok(!product.visible&&stock.visible)
  for(const t of [.61,5.6,15.6,30.6]){
    const f=draw(t,true),g=product.geometry
    assert.ok(product.visible&&g.drawRange.count>0&&g.drawRange.count/3<2000)
    assert.ok(Math.abs(product.position.y+f.drop/1000-1.429)<1e-7)
    let top=0
    for(let i=0;i<g.drawRange.count;i++)top=Math.max(top,g.attributes.position.getY(i))
    assert.ok(Math.abs(top-Math.ceil(f.complete+f.fraction)*.0002)<1e-8)
  }
  draw(30.6,false,'cable-clip')
  assert.equal(product.position.y,.385)
  product.geometry.computeBoundingBox()
  const bounds=product.geometry.boundingBox
  assert.deepEqual(['x','z','y'].map(k=>Math.round(1000*(bounds.max[k]-bounds.min[k]))),[60,30,15])
  draw(30.6,false,undefined,true)
  assert.ok(product.visible&&product.position.y>1.4)
  view.release(parts);view.release(parts)
  assert.equal(product.geometry,original)
  view.dispose();model.release()
  ac.abort()
  await assert.rejects(models(ac.signal))
})
