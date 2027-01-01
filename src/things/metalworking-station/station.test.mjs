// The whole press without a browser: real PSE bounds, station binding, guard,
// receipt and selected-item dispatch. The fixture supplies an idle actor and
// forwards input before Activity ticks.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {Group,Vector3} from 'three'
import press from './thing.ts'
import {id,kind,owner,plate} from './press.ts'
import {engYaw,engWorld} from '../../eng-plan.ts'
import {createCrafting,producer} from '../crafting-system/index.ts'
import {createInventory,key} from '../inventory-and-ownership/index.ts'
import {furniture} from '../furniture-asset-contract/index.ts'
import {Grips} from '../held-props-and-grips/index.ts'
import {DamageModel} from '../damage-model/model.ts'
import {outlook,waterlooSun} from '../../weather.ts'
import {Bounds} from '../../physics.ts'

test('join, start, leave at the last moment, finish, collect and fit, with one receipt after a reload',async t=>{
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
 // The live clock's own shape: no date string and no closed flag.
 const at=iso=>outlook(waterlooSun(Date.parse(iso)))
 let now=at('2026-10-06T16:00:00Z')
 const ctx={signal,city:{},avatar:{body:{}},clock:{current:()=>now},player:feet,
  camera:{position:new Vector3(226.74889345,8.6811097,-302.21085831)},physics:{walls:new Bounds(),furniture:bounds},
  rooms:{active:room,rendered:new Set()},controls:{keys:new Set(),input:{}},checkpoint(){},onCleanup(){},get:k=>services[k]}
 const original=globalThis.fetch
 globalThis.fetch=async url=>new Response(await readFile('public'+url))
 t.after(()=>{globalThis.fetch=original;room.cleanup[0]?.();grips.dispose();qa.dispose();ctrl.abort()})
 c.registerActor(actor,{read:()=>({room:'PSE',city:'Waterloo',level:1,feet,ready:true})})
 inv.bindUse(producer,item=>assert.equal(c.use(actor,item).status,'used'))
 const module=press.setup(ctx)
 module.service.mount(room)
 await new Promise(resolve=>module.service.subscribe(e=>{if(e.type==='ready')resolve()}))
 const status=()=>module.service.read(id,actor).status
 const prompts=()=>interaction.query({actor,item:'fists'}).map(o=>o.text.key)
 const route=key(kind,'a'),plan=()=>c.preview(actor,id,route)
 const start=()=>c.start(plan().plan,c.nextStart(actor))
 // Canada Day 2027 is a Thursday. The shop is shut and nobody can join.
 const tuesday=now
 now=at('2027-07-01T16:00:00Z')
 assert.equal(status(),'closed')
 assert.deepEqual(prompts(),['metalworking-station.press.closed'])
 assert.equal(interaction.begin({view:{actor}},{id}),false)
 now=tuesday
 assert.equal(status(),'denied')
 assert.deepEqual(prompts(),['metalworking-station.press.join'])
 assert.equal(plan().reason,'permission')
 assert.equal(interaction.begin({view:{actor}},{id}),true)
 // From here E opens the workbench, which explains what is missing.
 assert.deepEqual(prompts(),[])
 assert.equal(plan().plan,undefined)
 assert.equal(plan().reason,'stock')
 const parent=inv.byProvider(owner)[0].id
 const bill=c.supply(actor,'one','flat-bar',actor,{parent,slot:'input'},'fixture')
 assert.equal(bill.status,'committed')
 qa.test.force(10)
 const events=[]
 c.subscribe({station:id},e=>events.push(e.type))
 // A step taken on the tick of the last contact wins over it.
 assert.equal(start().status,'started')
 qa.advance(2.29);ctx.controls.keys.add('KeyW');qa.advance(.01)
 assert.equal(events.at(-1),'cancel')
 assert.deepEqual(inv.contents(parent).map(v=>v.id),[bill.id])
 ctx.controls.keys.clear()
 assert.equal(start().status,'started')
 qa.advance(2.31);qa.interrupt(actor,'movement')
 assert.equal(events.at(-1),'finish')
 const output=c.waiting(actor,id)
 assert.equal(c.product(output.id).history.waste,810)
 assert.equal(c.collect(actor,id,output.id).status,'committed')
 assert.equal(interaction.begin({view:{actor}},{id:output.id}),true)
 assert.equal(c.product(output.id).uses,44)
 const inventory=createInventory(structuredClone(inv.save()),()=>true)
 const restart=createCrafting({inventory,minute:()=>720,clear:()=>true,saved:qa.save()})
 restart.service.registerRecipes(owner,1,[plate])
 assert.equal(restart.service.product(output.id).holder,actor)
 assert.equal(restart.service.product(output.id).uses,44)
 assert.equal(restart.service.practice(actor,'metal').points,2)
 restart.dispose()
})
