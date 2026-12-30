import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {stock,describe,electronics,candidate,accepts} from '../../../src/things/home-electronics/index.ts'
import {loadLevel,readAsset} from '../../../src/things/asset-pipeline/index.ts'
import {createInventory} from '../../../src/things/inventory-and-ownership/index.ts'
import {DamageModel} from '../../../src/things/damage-model/model.ts'
import {furniture} from '../../../src/things/furniture-asset-contract/index.ts'
import {describe as seat} from '../../../src/things/furniture-interactions/support.ts'

const signal=new AbortController().signal
const asset=m=>readAsset(JSON.parse(readFileSync('public/assets/things/home-electronics/'+m+'/manifest.json')))
for(const model of Object.keys(stock))test(model+' three asset levels, bounds, definition and seat',async t=>{
  t.mock.method(globalThis,'fetch',async path=>new Response(readFileSync('public'+path)))
  const a=asset(model),api=furniture(signal)
  const first=describe(api,a)
  seat(api,'chair')
  assert.equal(first.key,describe(api,a).key)
  for(const i of [0,1,2]){
    const file=await loadLevel(a,'graphite',i,signal)
    assert.equal(file.parts.size,3)
    file.release()
  }
})
test('support, ventilation and cable boundaries',()=>{
  const slot={width:540,depth:480,rating:16500,bend:25,vent:50,cable:2000,approved:true}
  assert.equal(candidate('tube',slot),'ready')
  for(const patch of [{depth:400},{vent:49},{rating:16499},{bend:24},{approved:false},{cable:2001}])
    assert.notEqual(candidate('tube',{...slot,...patch}),'ready')
})
test('preflight, competing claim, capacity, duplicate contact, cut and reload',()=>{
  const inventory=createInventory(),damage=new DamageModel(),api=furniture(signal,{inventory,damage})
  const service=electronics(api,inventory,undefined,()=>{})
  const place={city:'Waterloo',anchor:'a',support:'wall',room:'E',level:1,xyz:[0,1.2,.04],q:[0,0,0,1]}
  const p={provider:'test',revision:1,key:'tv',place,owner:'H',permitted:['player']}
  const notes=[]
  let capacity=109
  const providers={room:()=>({instance:'test',connected:true,required:['operate'],obstacles:[],route:()=>true,
    support:{id:'wall',ancestors:[],pose:{center:[0,0,0],rotation:[0,0,0,1]},gap:q=>q[2]}}),
    note:n=>notes.push(n),capacity:w=>capacity>=w,paint(){},project(){},clear:()=>true}
  const a=asset('full')
  assert.throws(()=>service.bind(a,p,providers),/Unissued/)
  inventory.register('test',1,{units:[{key:'tv',place,owner:'H',permitted:p.permitted,
    def:{kind:'home-electronics',size:stock.full.size,mass:17200,hands:2,fixed:true,bins:{}}}]})
  seat(api,'chair')
  const set=service.bind(a,p,providers)
  const e={profile:'adult',minute:720,reach:true,level:true,stance:true,clear:true,actor:'player',target:'operate',confirmed:true}
  function claim(operation){
    const [point]=api.points(set.id,'player','use',e)
    return api.reserve({id:set.id,producer:'home-electronics',actor:'player',target:'operate',operation,expected:point.expected},e).token
  }
  const blocked=claim('1')
  assert(blocked);assert(!claim('2'));assert(!api.contact(blocked,e).ok)
  api.release(blocked,'exit')
  capacity++
  const t=claim('3')
  assert(api.contact(t,e).ok);api.contact(t,e);api.release(t,'exit')
  assert.deepEqual(notes,[741]);assert.equal(set.load(),110)
  assert(!set.setSupply(3,false));assert(set.setSupply(2,false));assert(!set.setSupply(2,true))
  assert(set.setSupply(3,true));assert.equal(set.load(),0)
  const saved=service.save()
  assert(accepts(saved));assert(!accepts([...saved,...saved]))
  service.dispose()
  const reload=electronics(api,inventory,saved,()=>{})
  assert.equal(reload.bind(a,p,providers).load(),0)
  reload.dispose();api.clear()
})
