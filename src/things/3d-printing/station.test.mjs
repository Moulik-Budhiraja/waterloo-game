import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {Group} from 'three'
import equipment from '../makerspace-equipment/thing.ts'
import printing from './thing.ts'
import {Bounds} from '../../physics.ts'
import {furniture} from '../furniture-asset-contract/index.ts'
import {DamageModel} from '../damage-model/model.ts'
import {createInventory} from '../inventory-and-ownership/index.ts'
import {createCrafting} from '../crafting-system/index.ts'
import {AudioService} from '../audio-system/index.ts'
import {municipality} from '../held-props-and-grips/municipality.ts'

const route=JSON.stringify(['cable-clip','print']),id='printer-test',actor='player'
async function station(t,saved={}){
  const old=globalThis.fetch,stop=[],abort=new AbortController()
  globalThis.fetch=async url=>new Response(await readFile('public'+url))
  const inventory=createInventory(saved.inventory,()=>true),damage=new DamageModel(),audio=new AudioService()
  const f=furniture(abort.signal,{inventory,damage})
  const run=createCrafting({inventory,saved:saved.craft,minute:()=>720,clear:()=>true,seed:37}),c=run.service
  const services={'furniture-asset-contract':f,'crafting-system':c,'inventory-and-ownership':inventory,
    'damage-model':damage,'audio-system':audio,'interaction-arbitration':{register:()=>()=>{}}}
  const room={l:{b:{ref:'E5'}},level:1,y:6,world:(x,z)=>[x,z],yaw:0,group:new Group(),barriers:new Bounds(),fits:()=>true,cleanup:[],ready:Promise.resolve()}
  const player={x:150,y:6,z:-324},ctx={get:k=>services[k],rooms:{active:room,rendered:new Set()},city:{},player,avatar:{},
    signal:abort.signal,physics:{walls:room.barriers},clock:{current:()=>({year:2026,month:10,day:6,minute:720})},checkpoint(){},onCleanup:fn=>stop.push(fn)}
  const machine=equipment.setup(ctx),api=services['makerspace-equipment']=machine.service
  const feature=await printing.setup({...ctx,saved:saved.print})
  c.registerActor(actor,{read:()=>({feet:player,city:municipality(player.x,player.z),room:'E5',level:1,ready:true})})
  const events=[],trace=[]
  c.subscribe({station:id},e=>trace.push(e))
  feature.service.subscribe(e=>events.push(e.type))
  const off=await api.mountMachine(room,{kind:'printer',id,x:150,z:-325.175,yaw:0,owner:'shop',access:()=>true})
  const unit=api.read(id,actor).unit
  const advance=dt=>{run.advance(dt);machine.update()}
  const read=()=>feature.service.read(id,actor)
  const save=()=>structuredClone({inventory:inventory.save(),craft:run.save(),print:feature.save()})
  const start=(roll,lot='lot')=>{
    const stock=c.supply(actor,lot,'print-filament',actor,{parent:unit,slot:'input'},'fixture')
    assert.equal(stock.status,'committed')
    c.select(actor,id,route)
    const offer=c.offer(actor,id)
    assert.deepEqual([offer.failure,offer.quality,offer.seconds],[20,40,30.6])
    run.test.force(roll)
    assert.equal(c.start(offer.plan,c.nextStart(actor)).status,'started')
    return stock.id
  }
  t.after(()=>{off();for(const fn of stop.reverse())fn();abort.abort();run.dispose();audio.dispose();globalThis.fetch=old})
  return {api,unit,inventory,read,start,events,trace,advance,save,c,player,run,room,ctx}
}

test('confirmed failure survives remount, clears on the next start and does not mint a pickup',async t=>{
  const s=await station(t)
  s.start(19)
  s.advance(.49)
  assert.equal(s.c.machines().length,0)
  s.advance(.01)
  assert.equal(s.read().grams,30)
  s.advance(30.1)
  assert.equal(s.read().state,'failed')
  assert.equal(s.c.waiting(actor,id),undefined)
  assert.deepEqual(s.events,['admitted','failed'])
  assert.equal(s.c.practice(actor,'printing').points,1)
  const restored=await station(t,s.save())
  assert.equal(restored.read().state,'failed')
  restored.start(20,'second')
  restored.advance(1)
  assert.equal(restored.read().state,'running')
  restored.c.cancel(restored.c.machines()[0].id)
  assert.equal(restored.inventory.contents(restored.unit).length,1)
})
test('leave, cut power, reload, hold an original roll at clearance, collect and use once',async t=>{
  const s=await station(t)
  s.start(20);s.advance(1);s.player.x+=4;s.advance(4.6)
  s.api.setPower(id,false);s.advance(.01)
  const r=await station(t,s.save())
  r.player.x+=4;r.api.setPower(id,false);r.advance(3)
  const a=r.read()
  assert.deepEqual([a.state,a.complete,a.grams,a.remaining],['paused',12,25,25])
  assert.ok(Math.abs(a.fraction-.5)<1e-8)
  r.api.setPower(id,true);r.run.test.force(20);r.advance(24.4)
  const filler=r.c.supply(actor,'parcel','hardwood-blank',actor,{parent:r.unit,slot:'output',position:'c1'},'fixture')
  assert.equal(filler.status,'committed')
  r.advance(.6)
  assert.equal(r.read().state,'clearance')
  r.advance(.4);r.run.test.force(0)
  const q={producer:'printer-test',serial:1,minute:720,actor,expected:{},changes:[{id:filler.id,kind:'move',place:{anchor:'away',offsite:true}}]}
  assert.equal(r.inventory.commit({...q,expected:r.inventory.preview(q).expected}).status,'committed')
  const binding=r.c.attach(id),job=r.c.machines()[0].id
  assert.deepEqual([binding.ready(job),binding.ready(job)],[true,false])
  const item=r.read().item
  assert.equal(r.c.collect(actor,id,item).status,'refused')
  r.player.x-=4;r.advance(.5)
  assert.equal(r.c.collect(actor,id,item).status,'committed')
  assert.equal(r.c.collect(actor,id,item).status,'refused')
  assert.equal(r.c.use(actor,item).status,'refused')
  let loose=1
  r.c.registerVessel({id:'wire',use:'fasten',on:'cable',read:()=>({open:loose>0,point:r.api.read(id,actor).point}),mix:work=>{loose-=work.effect.by}})
  assert.equal(r.c.use(actor,item).status,'used')
  assert.equal(r.c.use(actor,item).status,'refused')
  assert.deepEqual([loose,r.c.product(item).uses,r.c.practice(actor,'printing').points],[0,39,2])
  assert.deepEqual(r.events,['resumed','delivered','collected'])
  const last=await station(t,r.save())
  assert.equal(last.c.product(item).uses,39)
})
test('glass blocks a fresh press and cancels a reserved press immediately before contact',async t=>{
  const s=await station(t)
  const original=s.start(20)
  s.advance(.49)
  const wall=s.room.barriers.line([149, -324.4],[151, -324.4],.005,6,8)
  s.advance(.01)
  assert.ok(s.trace.some(e=>e.type==='cancel'))
  assert.equal(s.c.machines().length,0)
  assert.equal(s.c.preview(actor,id,route).reason,'closed')
  assert.equal(s.inventory.contents(s.unit)[0].id,original)
  for(const list of s.room.barriers.grid.cells.values())if(list.includes(wall))list.splice(list.indexOf(wall),1)
  s.advance(.5)
  assert.equal(s.c.start(s.c.offer(actor,id).plan,s.c.nextStart(actor)).status,'started')
  s.advance(30.6)
  const result=s.trace.filter(e=>e.type==='result')
  assert.equal(result.length,1)
  assert.equal(result[0].result.quality,40)
})
test('stock removed at one second cancels once with no practice',async t=>{
  const s=await station(t),input=s.start(20)
  s.advance(1)
  const q={producer:'printer-test',serial:1,minute:720,actor,expected:{},changes:[{id:input,kind:'move',place:{anchor:'away',offsite:true}}]}
  assert.equal(s.inventory.commit({...q,expected:s.inventory.preview(q).expected}).status,'committed')
  s.advance(30)
  assert.equal(s.trace.filter(e=>e.type==='cancel'&&e.reason==='stock').length,1)
  assert.equal(s.c.machines().length,0)
  assert.equal(s.c.practice(actor,'printing').points,0)
})
test('late replacement is disposed after double stop without removing its successor',async t=>{
  const s=await station(t)
  s.start(20)
  s.advance(1)
  const original=globalThis.fetch
  let resume
  const pending=new Promise(resolve=>{resume=resolve})
  globalThis.fetch=async url=>{await pending;return original(url)}
  const controller=new AbortController()
  const replacement=printing.setup({...s.ctx,signal:controller.signal})
  controller.abort();controller.abort()
  globalThis.fetch=original
  resume()
  await assert.rejects(replacement,/stale/)
  assert.equal(s.api.read(id,actor).process,1)
  s.advance(29.6)
  assert.equal(s.trace.filter(e=>e.type==='result').length,1)
})
