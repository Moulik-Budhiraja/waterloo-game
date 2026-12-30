import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {access,catalogue,sites} from '../../../src/things/makerspace-equipment/sites.ts'
import {strike} from '../../../src/things/makerspace-equipment/manual.ts'
import {machine} from '../../../src/things/makerspace-equipment/machines.ts'
import * as bench from '../../../src/things/makerspace-equipment/bench.ts'
import {define} from '../../../src/things/furniture-asset-contract/index.ts'
import {readAsset,costFor,loadLevel} from '../../../src/things/asset-pipeline/index.ts'

const rows=sites.flatMap(catalogue)
test('nine inventories, permanent keys, finishes and no relocated duplicates',()=>{
  assert.equal(new Set(rows.map(r=>r.id)).size,80)
  assert.deepEqual(sites.map(s=>catalogue(s).length),[37,4,3,4,9,7,1,9,6])
  assert.deepEqual(['printer','laser','router','solder','sewing','bench','wall'].map(k=>rows.filter(r=>r.kind===k).length),[44,6,3,9,3,12,3])
  assert.deepEqual(['printer','grey','twin','specialty','laser','long','kwartz'].map(k=>rows.filter(r=>r.variant===k).length),[26,13,2,3,4,1,1])
  for(const row of rows){
    assert.equal(row.finish,row.ordinal%2?'used':'worn')
    assert.ok(Object.isFrozen(row)&&Object.isFrozen(row.bed))
  }
  assert.equal(catalogue('kpl').length,0)
  assert.equal(catalogue('sedra').find(r=>r.bay===4).id,'waterloo/sedra/1/4/1')
})
test('owner overrides, lunch, service, pickup-only and holiday boundaries',()=>{
  const time={year:2026,month:10,day:6,minute:720}
  const row=(s,k)=>catalogue(s).find(r=>r.variant===k)
  const laser=row('rpc','laser'),cph=row('cph','laser'),trained={academic:true,trained:true}
  assert.ok(access(laser,time).permitted)
  assert.ok(!access(row('rpc','long'),time).permitted)
  assert.ok(!access(row('rpc','twin'),time).permitted)
  assert.ok(access(row('rpc','twin'),time,{staff:true}).permitted)
  for(const minute of [539,540,719,720,779,780,959,960])assert.equal(access(cph,{...time,minute},trained).permitted,minute>=540&&minute<720||minute>=780&&minute<960)
  for(const [month,day,minute,permitted,collect] of [[12,17,720,true,true],[12,18,720,false,true],[12,19,720,false,false],[1,13,539,false,false],[1,13,540,true,true]]){
    const r=access(laser,{year:month===1?2027:2026,month,day,minute})
    assert.deepEqual([r.permitted,r.collect],[permitted,collect])
  }
  for(const [site,credential] of [['kwartzlab',{member:true}],['sedra',{team:1}],['innovation',{venture:true}]]){
    const station=catalogue(site)[0]
    assert.ok(!access(station,time).permitted)
    assert.ok(access(station,time,credential).permitted)
    assert.ok(!access(station,time,{...credential,open:false}).permitted)
  }
  assert.equal(access(row('environment','sedra'),time,{staff:true}).permitted,false)
})
test('all exports decode, fit their declared bounds and stay in budget',async()=>{
  const previous=globalThis.fetch,seen=new Set(),totals=[0,1,2].map(()=>[0,0,0,0])
  globalThis.fetch=async url=>new Response(await readFile('public'+url))
  try{
    for(const {kind,variant,id} of rows){
      const {asset,data}=kind==='bench'?bench:machine(kind,variant)
      const def=define(asset,data)
      assert.ok(def.ok,JSON.stringify(def.errors))
      const manifest=readAsset(asset)
      for(const level of [0,1,2]){
        const cost=costFor(manifest,variant,level,{instance:id},1)
        for(const [i,key] of ['triangles','colourDraws','shadowDraws','textureBytes'].entries())totals[level][i]+=cost[key]
        if(seen.has(variant))continue
        const model=await loadLevel(manifest,variant,level,new AbortController().signal)
        let draws=0,triangles=0
        model.scene.traverse(o=>{if(o.isMesh){draws++;triangles+=o.geometry.index.count/3}})
        assert.deepEqual([draws,triangles],[cost.colourDraws,cost.triangles])
        model.release();model.release()
      }
      seen.add(variant)
    }
    assert.equal(seen.size,12)
    totals.forEach(([t,c,s,b],i)=>assert.ok(t<=[640000,160000,40000][i]&&c<=[640,320,160][i]&&s<=c&&b<=4194300))
    console.log('triangles / colour / shadow / texture',totals)
  }finally{globalThis.fetch=previous}
})
test('manual sources have distinct durations, unit peak and one attack per strike',()=>{
  for(const [kind,length] of [['solder',6720],['sewing',8640],['wall',4320]]){
    const signal=new Float32Array(length)
    let plays=0
    const ctx={sampleRate:48000,createBuffer:(channels,n,sampleRate)=>{
      assert.deepEqual([channels,n],[1,length])
      return {sampleRate,getChannelData:()=>signal}
    },createBufferSource:()=>({connect(){},start(){plays++}})}
    strike(kind,()=>true)(ctx,{},0,0)
    assert.equal(plays,1);assert.equal(Math.max(...signal.map(Math.abs)),1)
    assert.equal(Math.abs(signal[0]),0)
  }
})
