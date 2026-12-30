import assert from 'node:assert/strict'
import {test} from 'node:test'
import {readFile} from 'node:fs/promises'
import {display} from '../../../src/things/makerspace-equipment/display.ts'
import {machine,motion,motor} from '../../../src/things/makerspace-equipment/machines.ts'
import {define} from '../../../src/things/furniture-asset-contract/index.ts'
import {readAsset,loadLevel,costFor} from '../../../src/things/asset-pipeline/index.ts'
for(const kind of ['printer','laser','router'])test(kind+' furniture, cost and motion',async()=>{
  const {asset,data}=machine(kind)
  assert.equal(define(asset,data).ok,true,JSON.stringify(define(asset,data).errors))
  const manifest=readAsset(asset),original=globalThis.fetch
  globalThis.fetch=async url=>new Response(await readFile('public'+url))
  try{
    for(let level=0;level<3;level++){
      const model=await loadLevel(manifest,kind,level,new AbortController().signal)
      const cost=costFor(manifest,kind,level,{instance:'test'},1)
      let calls=0,triangles=0
      model.scene.traverse(o=>{if(o.isMesh){calls++;triangles+=o.geometry.index.count/3}})
      assert.equal(calls,cost.colourDraws)
      assert.equal(triangles,cost.triangles)
      if(level===0){
        const draw=display(kind,id=>model.parts.get(id),data.size[2]/1000)
        draw(15.6,30.6,true,false,true,true,false,false)
        let passes=0
        model.scene.traverseVisible(o=>{
          if(o.isMesh)passes+=o.material.transparent&&o.material.side===2&&!o.material.forceSinglePass?2:1
        })
        assert.ok(passes<=8)
      }
      model.release()
    }
  }finally{globalThis.fetch=original}
  assert.equal(motion(kind,.49,30.6).p,0)
  const half=motion(kind,15.6,30.6)
  assert.equal(half.segments,5)
  assert.equal(half.holes,2)
  assert.equal(half.layers,7)
  assert.equal(motion(kind,33.6,30.6).segments,10)
})

test('printer travels full width, laser closes its perimeter and router indexes all four holes',()=>{
  assert.deepEqual([0,1,2].map(t=>Math.round(motion('printer',.6+t,30.6).x*1000)),[-80,80,-80])
  for(const t of [0,5,10,15,20,25,30]){
    const {x,z}=motion('laser',.6+t,30.6)
    assert.ok(Math.abs(x+.075)<1e-9&&Math.abs(z+.055)<1e-9)
  }
  for(let i=1;i<=4;i++){
    const {x,y,z,holes}=motion('router',.6+i*7.5,30.6)
    assert.deepEqual([x,y,z,holes],[i%2?.08:-.08,-.006,i>2?.06:-.06,i])
  }
})

test('motor loops are distinct, unit peak and start at the restored work phase',async()=>{
  const signatures=new Set()
  for(const kind of ['printer','laser','router']){
    const a=new Float32Array(96000)
    const ctx={
      sampleRate:48000,
      createBuffer:(channels,n,rate)=>{
        assert.deepEqual([channels,n,rate],[1,a.length,48000])
        return {sampleRate:rate,getChannelData:()=>a}
      },
      createBufferSource:()=>({connect(){},disconnect(){},stop(){this.onended()},
        start(at,offset){assert.equal(this.loop,true);assert.deepEqual([at,offset],[12,1.25])}})
    }
    const sound=motor(kind)(ctx,{},12,5.25)
    assert.equal(a.reduce((peak,x)=>Math.max(peak,Math.abs(x)),0),1)
    signatures.add(a.slice(0,30).join(','))
    sound.stop();await sound.ended
  }
  assert.equal(signatures.size,3)
})
