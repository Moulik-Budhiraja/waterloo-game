import test from 'node:test'
import assert from 'node:assert/strict'
import {trials} from '../tools/things/tabletop-and-bar-games-equipment/trials.mjs'
for(const n of [1,2])test('Portable equipment case '+n,()=>{
 const a=trials(n,30),b=trials(n,60)
 assert.deepEqual(a.result,b.result)
 assert.deepEqual(a.events.map(e=>e.phase),b.events.map(e=>e.phase))
})
import {readFileSync} from 'node:fs'
import {defineCase} from '../src/things/tabletop-and-bar-games-equipment/cases.ts'
import {furniture} from '../src/things/furniture-asset-contract/index.ts'
test('Cases declare actual grips, shell weights and standing clearances',()=>{
 const f=furniture(new AbortController().signal)
 for(const [model,kind,mass] of [['board','chess',420],['deck','deck',10],['dice','dice',8]]){
  const raw=JSON.parse(readFileSync('public/assets/things/tabletop-and-bar-games-equipment/'+model+'-case/manifest.json'))
  const d=defineCase(f,kind,raw)
  assert.equal(d.data.dryGrams,mass)
 }
 f.clear()
})
import {Portable,stock,equipment} from '../src/things/tabletop-and-bar-games-equipment/index.ts'
test('Failure retry, missing piece and suspended access survive reload',()=>{
 let calls=0
 const service=equipment(undefined,()=>{if(!calls++)throw Error('write')})
 const kit=service.issue('house','chess',()=>true)
 assert(kit.markMissing('pawn-0',true))
 kit.advance(1/120)
 assert.equal(calls,2)
 const copy=equipment(service.save(),()=>{})
 const loaded=copy.station('house')
 assert.equal(loaded.state.pieces.filter(p=>!p.missing).length,31)
 assert(!loaded.reserve({actor:'P',serial:1,source:'key',key:'lid',revision:1}))
 service.dispose();copy.dispose()
})
test('One-card pack uses no draws and rejects changed retries',()=>{
 const state=stock('small','deck');state.order=[0]
 const kit=new Portable(state,()=>true,()=>{},()=>assert.fail())
 const r={actor:'P',serial:1,revision:0,key:'pack',source:'touch'}
 assert(kit.reserve(r));kit.advance(.2);assert(kit.drive('P'))
 assert.equal(kit.operate(r,{action:'shuffle'}),1)
 assert.equal(kit.operate(r,{action:'euchre'}),false)
 kit.dispose()
})
import {controls} from '../src/things/tabletop-and-bar-games-equipment/controls.ts'
import {Group} from 'three'
test('Ordinary interaction then primary drives a stable target',()=>{
 const kit=new Portable(stock('test','chess'))
 const view={actor:'player',item:'fists'},h={view,serial:1,device:'key',report:event=>assert.equal(event,'commit')}
 let target=[0,6,0]
 const input=controls(kit,new Group(),1,()=>target)
 const p=input.provider
 function move(key){
  const offer=p.query(view).find(o=>o.id===key)
  assert(offer);assert(p.begin(h,offer));kit.advance(.2)
  assert(p.begin(h,p.query(view).find(o=>o.slot==='primary')))
  kit.advance(.1);input.update();p.release(h,.1,true);kit.advance(.2)
 }
 move('lid')
 assert(kit.state.open)
 target=[105,6,45];move('pawn-16')
 assert.equal(kit.state.pieces[16].slot,41)
 p.dispose();kit.dispose()
})
test('A spill separates all 52 actual card bodies at their stack offsets',()=>{
 const kit=new Portable(stock('spill','deck'))
 const r={actor:'P',key:'pack',revision:0,serial:1,source:'key'}
 assert(kit.reserve(r));kit.advance(.2);kit.drive('P')
 assert.equal(kit.operate(r,{action:'spill',target:[0,.9,0]}),1)
 const cards=kit.physics.states().filter(b=>b.id.startsWith('card-'))
 assert.equal(cards.length,52)
 assert.equal(new Set(cards.map(b=>b.position[1])).size,52)
 assert.equal(kit.state.order.length,0)
 kit.dispose()
})
