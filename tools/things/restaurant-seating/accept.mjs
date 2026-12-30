import assert from 'node:assert/strict'
import {createInventory} from '../../../src/things/inventory-and-ownership/index.ts'
import {DamageModel} from '../../../src/things/damage-model/model.ts'
import {furniture} from '../../../src/things/furniture-asset-contract/index.ts'
import {register,layout} from '../../../src/things/restaurant-seating/catalogue.ts'
import {costFor,peakCost} from '../../../src/things/asset-pipeline/index.ts'
import {placementLoader,attach,plan,contactsFit} from '../../../src/things/restaurant-seating/placement.ts'
import {nest} from '../../../src/things/restaurant-seating/stack.ts'
import {pose,box,room} from '../furniture-asset-contract/fixture.mjs'
const api=furniture(new AbortController().signal,{inventory:createInventory(),damage:new DamageModel()})
const defs=register(api)
assert.equal(api.catalogue({family:'restaurant-seating'}).length,69)
let serial=0
for(const [key,def] of defs){
  const {data:d,asset:a}=def
  const env={...room(),required:d.points.map(p=>p.id)}
  env.support.id=d.supports[0]
  if(a.model==='extension')env.support.gap=p=>p[2]+.26
  const fit=api.fit(def,pose(),env)
  assert.ok(fit.ok,key+JSON.stringify(fit.reasons))
  const h=api.bind(def,{provider:'restaurant-seating-'+(++serial),key:String(serial),revision:1,owner:'venue',permitted:['R'],
    place:{city:'Waterloo',level:1,room:'C',anchor:env.support.id,support:env.support.id,xyz:[0,0,0],q:[0,0,0,1]}},
    {room:()=>env,dismount:()=>{}})
  assert.ok(api.read(h.id,'R').available)
  for(const s of d.slots)assert.equal(s.grams,5000)
  h.release()
}
const pair=defs.get('pair/cafe')
const wall=x=>api.fit(pair,pose(),{...room(),required:[],obstacles:[box('wall',[x+.05,1,0],[.1,2,2.4])]})
assert.ok(wall(1.2).ok)
assert.deepEqual(wall(1.199).blocking,['wall'])
const bad=structuredClone(pair.data)
bad.levels[1][0].center[0]+=.002
assert.match(JSON.stringify(api.define(pair.asset,bad).errors),/socket mismatch/)
assert.deepEqual(['pair','accessible','four','shared','round'].map(m=>layout(m).length*5000+2000),[12000,17000,22000,42000,52000])
assert.equal(layout('accessible').filter(p=>p.roll).length,1)
const stack=Array.from({length:6},()=>({frame:'quick',occupied:false}))
assert.equal(nest(stack).height,1225)
assert.equal(nest(stack).grams,25200)
assert.equal(nest([...stack,stack[0]]),undefined)
assert.equal(nest([{frame:'quick',occupied:true}]),undefined)
assert.equal(nest([stack[0],{frame:'other',occupied:false}]),undefined)
console.log('Registered and fitted',serial,'definitions. Wall, socket, loads and stack passed.')
const clean={...room(),required:[]}
const roll=defs.get('accessible/cafe')
assert.equal(plan(api,roll,pose(),clean).limit,17000)
assert.ok(!plan(api,roll,pose(),{...clean,obstacles:[box('bypass',[0,1,1.6],[.4,2,.1])]}).fit.ok)
const chair=defs.get('chair/pub')
const one={...clean,required:['sit-0'],route:(id,s)=>s.endsWith('-1')}
assert.deepEqual(plan(api,chair,pose(),one).fit.points[0].entry,['sit-0-entry-1'])
assert.ok(!plan(api,chair,pose(),{...one,route:()=>false}).fit.ok)
const controller=new AbortController()
const binding={definition:chair,placement:{provider:'restaurant-seating-copy',key:'chair',revision:1,owner:'venue',permitted:['R'],
  place:{city:'Waterloo',level:1,room:'C',anchor:'floor',support:'floor',xyz:[0,0,0],q:[0,0,0,1]}},
  pose:pose(),room:one,providers:{room:()=>one,dismount:()=>{}}}
assert.throws(()=>attach(api,[binding,binding],controller.signal),/occupied/)
const handle=attach(api,[binding],controller.signal)
assert.ok(api.read(handle.ids[0],'R').available.includes('sit-0'))
controller.abort()
handle.dispose()
const loaded=Array.from({length:6},()=>({target:.46,actual:.46,angle:0}))
assert.ok(contactsFit(loaded))
assert.ok(!contactsFit(loaded.slice(1)))
for(const patch of [{target:.685,actual:.7135,angle:0},{target:.46,actual:.463,angle:0},{target:.46,actual:.46,angle:.053}]){
  assert.ok(!contactsFit([patch,...loaded.slice(1)]))
}
const loader=placementLoader(api,new AbortController().signal)
const pending=Promise.withResolvers()
const old=loader.start(()=>pending.promise)
loader.stop();loader.stop()
let releases=0
const delivery=()=>({bindings:[binding],release:()=>releases++})
const fresh=await loader.start(async()=>delivery())
pending.resolve(delivery())
await assert.rejects(old,{name:'AbortError'})
assert.equal(releases,1)
assert.ok(api.read(fresh.ids[0],'R').available.includes('sit-0'))
fresh.dispose();loader.stop()
assert.equal(releases,2)
const costs=[]
for(const [key,{asset}] of defs){
  const variant=key.split('/')[1],peak=peakCost(asset,variant)
  const levels=asset.levels.map((_,i)=>costFor(asset,variant,i,{instance:'survey'},1))
  assert.equal(peak.uniqueTextureBytes,0)
  assert.equal(peak.coldTextureBytes,0)
  assert.deepEqual(asset.levels.map(l=>l.eligible),[true,false,false])
  costs.push({key,levels,peak})
}
console.log('Manifest peaks',Object.fromEntries(['triangles','colourDraws','shadowDraws'].map(k=>[k,Math.max(...costs.map(c=>c.peak[k]))])))
api.clear()
