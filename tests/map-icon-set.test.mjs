import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Path2D,createCanvas} from '@napi-rs/canvas'
import {gzipSync} from 'node:zlib'
import {list,lookup} from '../src/things/map-icon-set/index.ts'
import {validate} from '../src/things/map-icon-set/catalogue.ts'
import descriptor from '../src/things/map-icon-set/thing.ts'
import {tokens} from '../src/things/ui-framework/index.ts'
import {providers} from '../src/things/ui-framework/panels.ts'
import {compare,mask} from '../tools/things/map-icon-set/masks.mjs'

test('immutable catalogue in legend order, exact keys and intersecting filters',()=>{
  validate()
  assert.equal(list().length,80)
  assert(Object.isFrozen(list()))
  assert(gzipSync(JSON.stringify(list()),{level:9}).length<=32768)
  for(const i of list()){
    assert(Object.isFrozen(i)&&Object.isFrozen(i.tags))
    assert.equal(lookup(i.key),i)
    assert.equal(new Set(i.tags).size,i.tags.length)
    assert(i.tags.includes(i.group))
  }
  for(const k of ['Cafe',' café','map:meal','missing','toString','__proto__','',null])assert.equal(lookup(k),undefined)
  const keys=tag=>list(tag).map(i=>i.key)
  assert.deepEqual(['food','shopping','services','transport','personal','phone'].map(k=>list().filter(i=>i.group===k).length),[16,16,16,16,10,6])
  assert.deepEqual(keys('parking'),['parking','garage','bike-rack','ev'])
  assert.deepEqual(keys('services').slice(16),['gas','ev','repair'])
  assert.deepEqual(keys('transit'),['bus-stop','ion-station','train-station','bus','tram'])
  for(const [tag,expected] of Object.entries({atms:['atm'],hospitals:['hospital'],washrooms:['washroom'],
    commitments:['commitment'],properties:['home','property'],unknown:[]}))assert.deepEqual(keys(tag),expected)
  assert.deepEqual(list('phone').map(i=>i.label),['Find work','Wallet','Local listings','Map','Weather','Activity'])
  assert.equal(lookup('cafe').label,'Café')
  assert.equal(lookup('ion-station').label,'ION station')
})

test('uncropped translations include both edges, and threshold is inclusive',()=>{
  const p=Array(256).fill(0)
  p[0]=127;p[15]=128
  assert.deepEqual(mask(p),{block:false,on:[15]})
  assert.equal(compare([{on:[0,15]},{on:[1]}]).closest.score,1)
  assert.equal(compare([{on:[0]},{on:[15]}]).closest.score,2)
})

test('tight outline bounds, useful ink and 28,440 distinct monochrome masks',()=>{
  const masks=list().map(({key,path})=>{
    const outline=new Path2D(path)
    const [x,y,r,b]=outline.computeTightBounds()
    assert(x>=1&&y>=1&&r<=15&&b<=15,key)
    assert(Math.max(r-x,b-y)>=10&&Math.min(r-x,b-y)>=6,key)
    const g=createCanvas(16,16).getContext('2d')
    g.fill(outline,'evenodd')
    const m=mask(g.getImageData(0,0,16,16).data.filter((_,i)=>i%4===3))
    assert(m.block&&m.on.length>=24&&m.on.length<=150,key+' '+m.on.length)
    return m
  })
  const {comparisons,closest}=compare(masks)
  assert.equal(comparisons,28440)
  assert(closest.score>=16,JSON.stringify(closest))
})

test('one provider, safe setup failure, abort, idempotent teardown and restart',()=>{
  const p=providers(),calls=[]
  let renderer
  const city={bindHandsetIcons(fn){
    assert.equal(renderer,undefined)
    renderer=fn
    calls.push('phone')
    return {refresh(){calls.push('refresh')},remove(){renderer=undefined;calls.push('remove phone')}}
  }}
  const start=(fail=false)=>{
    const ctrl=new AbortController(),cleanup=[]
    const instance=descriptor.setup({city,signal:ctrl.signal,get(id){
      assert.equal(id,'ui-framework')
      return {tokens,bind(kind,fn){
        const off=p.bind(kind,fn)
        calls.push(kind)
        return ()=>{calls.push('remove '+kind);off()}
      }}
    },onCleanup(fn){if(fail)throw Error('after bind');cleanup.push(fn)}})
    return {...instance,stop(){ctrl.abort();instance.teardown();cleanup.reverse().forEach(fn=>fn())}}
  }
  const off=p.bind('icon',()=>'existing')
  const failed=start()
  assert(!failed.service.available)
  assert.match(failed.service.diagnostic,/map-icon-set/)
  assert.deepEqual(failed.service.list(),[])
  assert.equal(failed.service.lookup('bank'),undefined)
  assert.equal(failed.service.render('bank',16,'standard',false),undefined)
  failed.stop()
  assert.equal(p.get('icon','map:bank'),'existing')
  off()
  assert.deepEqual(calls,[])
  const fault=start(true)
  assert.match(fault.service.diagnostic,/after bind/)
  assert.deepEqual(calls.splice(0),['icon','phone','remove phone','remove icon'])
  assert.equal(renderer,undefined)
  const a=start()
  assert.deepEqual(calls.splice(0),['icon','phone','refresh'])
  const first=renderer
  assert(a.service.available)
  assert.throws(()=>p.bind('icon',()=>{}))
  assert.equal(p.get('icon','map:bogus'),'map:bogus')
  assert.equal(p.get('icon','x:cafe'),'x:cafe')
  for(const args of [['cafe',14,'standard',false],['cafe',16,'sepia',false],['cafe',16,'contrast',1],['missing',32,'contrast',false]]){
    assert.equal(a.service.render(...args),undefined)
  }
  assert(!a.service.setStyle('standard'))
  assert(!a.service.setStyle('sepia'))
  assert(a.service.setStyle('contrast'))
  a.stop()
  assert.deepEqual(calls.splice(0),['refresh','remove phone','remove icon'])
  assert.equal(first(1),undefined)
  const b=start()
  a.stop()
  assert(!a.service.available&&b.service.available)
  assert.throws(()=>p.bind('icon',()=>{}))
  assert.notEqual(renderer,first)
  assert.equal(first(0),undefined)
  b.stop()
  assert.deepEqual(calls,['icon','phone','refresh','remove phone','remove icon'])
  assert.equal(renderer,undefined)
  p.bind('icon',()=>{})()
})
