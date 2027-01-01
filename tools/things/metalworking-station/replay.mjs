// Headless reproduction of the last-tick race. No render loop or DOM.
// Real PSE bounds, station binding, guard, receipt, and selected-item dispatch.
// The fixture supplies an idle actor and forwards input before Activity ticks.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {Group,Vector3} from 'three'
import press from '../../../src/things/metalworking-station/thing.ts'
import {id,kind,plate} from '../../../src/things/metalworking-station/press.ts'
import {engYaw,engWorld} from '../../../src/eng-plan.ts'
import {createCrafting,producer} from '../../../src/things/crafting-system/index.ts'
import {createInventory,key} from '../../../src/things/inventory-and-ownership/index.ts'
import {furniture} from '../../../src/things/furniture-asset-contract/index.ts'
import {Grips} from '../../../src/things/held-props-and-grips/index.ts'
import {DamageModel} from '../../../src/things/damage-model/model.ts'
import {Bounds} from '../../../src/physics.ts'
const inv=createInventory(undefined,()=>true)
const qa=createCrafting({inventory:inv,minute:()=>720,clear:()=>true,seed:37}),c=qa.service
const ctrl=new AbortController(),signal=ctrl.signal
const f=furniture(signal,{inventory:inv,damage:new DamageModel()}),grips=new Grips(inv)
let interaction
const services={'inventory-and-ownership':inv,'crafting-system':c,'held-props-and-grips':grips,'furniture-asset-contract':f,'makerspace-equipment':{read(){}},'interaction-arbitration':{register(r){interaction=r}}}
const room={l:{b:{ref:'PSE'}},level:1,y:6.045,world:engWorld,yaw:engYaw,group:new Group(),cleanup:[]}
const [x,z]=engWorld(33.544,-4.45),feet={x,z,y:6.045},actor='player'
const bounds=new Bounds()
bounds.box(...engWorld(33.544,-5.911),1.721,1.327,engYaw,5.835,2.369)
const ctx={signal,city:{},avatar:{body:{}},clock:{current:()=>({year:2026,month:10,day:6,minute:720})},player:feet,
  camera:{position:new Vector3(226.74889345,8.6811097,-302.21085831)},physics:{walls:new Bounds(),furniture:bounds},
  rooms:{active:room,rendered:new Set()},controls:{keys:new Set(),input:{}},checkpoint(){},onCleanup(){},get:k=>services[k]}
globalThis.fetch=async url=>new Response(await readFile('public'+url))
c.registerActor(actor,{read:()=>({room:'PSE',city:'Waterloo',level:1,feet,ready:true})})
inv.bindUse(producer,item=>assert.equal(c.use(actor,item).status,'used'))
const module=press.setup(ctx)
module.service.mount(room)
await new Promise(resolve=>module.service.subscribe(e=>{if(e.type==='ready')resolve()}))
const station=module.service.read(id,actor)
assert.equal(station.status,'denied')
assert.equal(interaction.begin({view:{actor}},{id}),true)
const route=key(kind,'a')
const parent=inv.byProvider('metalworking-station')[0].id
const bill=c.supply(actor,'one','flat-bar',actor,{parent,slot:'input'},'fixture')
assert.equal(bill.status,'committed')
const start=()=>c.start(c.preview(actor,id,route).plan,c.nextStart(actor))
qa.test.force(10)
const events=[]
c.subscribe({station:id},e=>events.push([e.type,e.elapsed,e.reason]))
assert.equal(start().status,'started')
qa.advance(2.29);ctx.controls.keys.add('KeyW');qa.advance(.01)
assert.equal(events.at(-1)[0],'cancel')
assert.deepEqual(inv.contents(parent).map(v=>v.id),[bill.id])
ctx.controls.keys.clear()
assert.equal(start().status,'started')
qa.advance(2.31);qa.interrupt(actor,'movement')
const output=c.waiting(actor,id)
assert.equal(events.at(-1)[0],'finish')
assert.equal(c.product(output.id).history.waste,810)
assert.equal(c.collect(actor,id,output.id).status,'committed')
interaction.begin({view:{actor}},{id:output.id})
assert.equal(c.product(output.id).uses,44)
const inventory=createInventory(structuredClone(inv.save()),()=>true)
const restart=createCrafting({inventory,minute:()=>720,clear:()=>true,saved:qa.save()})
restart.service.registerRecipes('metalworking-station',1,[plate])
const restored=restart.service.product(output.id)
assert.equal(restored.holder,actor)
assert.equal(restored.uses,44)
assert.equal(restart.service.practice(actor,'metal').points,2)
console.log(JSON.stringify({events,restored}))
restart.dispose()
room.cleanup[0]()
grips.dispose()
qa.dispose()
ctrl.abort()
