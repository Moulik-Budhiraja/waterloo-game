import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {createActivity} from '../player-activity-state/index.ts'
import {products,materials} from '../crafting-system/catalogue.ts'
import {resolve} from '../localized-text-system/index.ts'
import {supported} from './index.ts'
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
  const providers={},activity=createActivity()
  const services={'furniture-asset-contract':f,'crafting-system':c,'inventory-and-ownership':inventory,
    'damage-model':damage,'audio-system':audio,'player-activity-state':activity,'interaction-arbitration':{register:p=>{providers[p.id]=p;return ()=>delete providers[p.id]}}}
  const room={l:{b:{ref:'E5'}},level:1,y:6,world:(x,z)=>[x,z],yaw:0,group:new Group(),barriers:new Bounds(),fits:()=>true,cleanup:[],ready:Promise.resolve()}
  const player={x:150,y:6,z:-324},ctx={get:k=>services[k],rooms:{active:room,rendered:new Set()},city:{notify(){}},player,avatar:{},controls:{},camera:{position:{x:150,y:7.45,z:-324}},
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
  function detach(){
    const handler=providers['3d-printing']
    const offer=handler.query({actor,item:'fists',feet:player}).find(o=>o.slot==='interact')
    assert.ok(offer)
    const reports=[]
    assert.equal(handler.begin({metadata:offer.metadata,signal:abort.signal,report:e=>{reports.push(e);return true}},offer),'pending')
    return reports
  }
  const tick=dt=>{feature.update({dt});machine.update()}
  return {activity,tick,detach,api,unit,inventory,read,start,events,trace,advance,save,c,player,run,room,ctx}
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
  assert.equal(s.api.read(id,actor).process,2)
  s.advance(29.6)
  assert.equal(s.trace.filter(e=>e.type==='result').length,1)
})

function load(s,product,method='print',roll=20,beforeStart){
  const r=products.find(p=>p.id===product).routes.find(r=>r.id===method)
  for(const [i,slot] of r.slots.entries()){
    const m=materials.find(m=>m.properties.form===slot.require.form&&m.properties.material===slot.require.material)
    const result=s.c.supply(actor,'batch-'+i,m.id,actor,{parent:s.unit,slot:'input'},'fixture')
    if(i===4){assert.equal(result.reason,'capacity');break}
    assert.equal(result.status,'committed')
  }
  const key=JSON.stringify([product,method])
  s.c.select(actor,id,key)
  const preview=s.c.preview(actor,id,key)
  if(product==='bird-feeder'){
    assert.equal(preview.status,'blocked')
    return
  }
  beforeStart?.()
  s.run.test.force(roll)
  assert.equal(s.c.start(preview.plan,s.c.nextStart(actor)).status,'started')
  return preview
}

test('printer quotes and progress distinguish material, inserts, supports and layer totals',async t=>{
  for(const [product,method,en,fr,grams,layers] of [
    ['funnel','print','60 g PETG · $0 · no supports','60 g PETG · 0 $ · sans support',60,600],
    ['camera-mount','print','250 g PLA + 20 g inserts · $0 · 1 support','250 g PLA + inserts 20 g · 0 $ · 1 support',250,250],
    ['knob','print-2','250 g reclaimed + 20 g inserts · $0 · no supports','250 g recyclé + inserts 20 g · 0 $ · sans support',250,150]
  ]){
    const s=await station(t),notices=[],name=s.c.result(product).name
    s.ctx.city.notify=field=>notices.push(field)
    Object.assign(s.ctx.physics,{current:s.room.l,viewCast:()=>1})
    const plan=load(s,product,method,99,()=>{
      s.ctx.controls.arbitration={service:{current:()=>({interact:{key:'crafting-system/'+id+'/work'}})}}
      s.tick(0);s.tick(0)
      delete s.ctx.controls.arbitration
    })
    assert.equal(notices.length,1)
    assert.equal(resolve(notices[0],'en-CA').text,name+' · '+en)
    assert.equal(resolve(notices[0],'fr-CA').text,name+' · '+fr)
    s.advance(plan.seconds/2+.3)
    s.tick(0);s.tick(0)
    assert.equal(notices.length,2)
    const seconds=s.read().remaining.toFixed(1)
    assert.equal(resolve(notices[1],'en-CA').text,name+' · estimated left '+grams/2+' g / '+grams+' g · '+seconds+' s · '+layers/2+'/'+layers)
    assert.equal(resolve(notices[1],'fr-CA').text,name+' · reste estimé '+grams/2+' g / '+grams+' g · '+seconds.replace('.',',')+' s · '+layers/2+'/'+layers)
  }
})

test('all level-one bills, on fresh equipment with real deposits and one pickup each',async t=>{
  let collected=0,excluded=0
  for(const p of products)for(const r of p.routes){
    if(!r.needs.some(n=>n.capability==='printing'&&n.level===1))continue
    await t.test(p.id+'/'+r.id,async t=>{
      const s=await station(t),plan=load(s,p.id,r.id,99)
      if(!plan){excluded++;assert.equal(s.c.machines(id).length,0);return}
      s.advance(plan.seconds/2+.3)
      const half=s.read()
      assert.ok(Math.abs(half.complete+half.fraction-p.def.size[2]*2.5)<1e-8)
      s.advance(plan.seconds/2-.3)
      const {item,supports}=s.read()
      assert.equal(s.c.product(item)?.definition,p.id)
      assert.equal(supports,Number(supported.has(p.id)))
      if(supports){
        assert.equal(s.c.collect(actor,id,item).status,'refused')
        const reports=s.detach()
        s.tick(.35);assert.equal(s.read().flex,12)
        s.tick(.15);s.tick(.1)
        assert.deepEqual(reports,['contact','commit','finish'])
        assert.deepEqual(s.events.slice(-2),['detached','collected'])
      }else assert.equal(s.c.collect(actor,id,item).status,'committed')
      assert.equal(s.inventory.selection(actor),item)
      assert.equal(s.c.collect(actor,id,item).status,'refused')
      collected++
    })
  }
  assert.deepEqual([collected,excluded],[35,2])
})
test('movement cancels at .49, fresh contact transfers once and survives immediate reload',async t=>{
  const s=await station(t)
  const p=load(s,'camera-mount')
  assert.deepEqual([p.failure,p.quality,p.waste],[20,40,200])
  s.advance(15.6)
  assert.deepEqual([s.read().complete,s.read().grams],[125,125])
  s.advance(15)
  const item=s.read().item
  const first=s.detach()
  s.tick(.49);s.player.x+=4;s.tick(.01)
  assert.deepEqual(first,['cancel'])
  assert.equal(s.read().item,item)
  s.player.x-=4
  s.detach();s.tick(.5)
  const r=await station(t,s.save())
  assert.equal(r.inventory.selection(actor),item)
  assert.equal(r.c.collect(actor,id,item).status,'refused')
  assert.equal(r.c.product(item).mass,70)
  assert.equal(r.c.use(actor,item).status,'used')
  assert.equal(r.c.use(actor,item).status,'refused')
  assert.equal(r.c.product(item).uses,39)
  assert.equal(r.c.practice(actor,'printing').points,2)
})
test('failed camera shoe only consumes the insert pack',async t=>{
  const s=await station(t)
  load(s,'camera-mount','print',19)
  s.advance(30.6)
  assert.deepEqual(s.inventory.contents(s.unit).map(x=>x.def.kind),['pla-bundle'])
  assert.equal(s.trace.find(e=>e.type==='result').result.waste,20)
})

test('case stores the left earbud with no wear and respects both storage places',async t=>{
  const s=await station(t)
  const p=load(s,'earbud-case')
  assert.deepEqual([p.seconds,p.failure,p.quality,p.waste],[15.6,10,45,210])
  s.advance(p.seconds)
  const item=s.read().item
  assert.equal(s.c.collect(actor,id,item).status,'committed')
  assert.equal(s.c.use(actor,item).status,'refused')
  for(let i=0;i<3;i++){
    s.inventory.register('bud-'+i,1,{units:[{key:'earbud',owner:actor,place:{actor,slot:'left'},
      def:{kind:'earbud',mass:10,size:[15,15,10]}}]})
    const bud=s.inventory.held(actor).find(v=>v.place.slot==='left')
    assert.equal(s.c.use(actor,item).status,i<2?'used':'refused')
    assert.equal(s.inventory.get(bud.id).place.parent,i<2?item:undefined)
    assert.equal(s.c.product(item).uses,45)
  }
  assert.equal(s.inventory.contents(item).length,2)
})

for(const [product,waste] of [['gear-set',170],['hinge-pair',205]]){
  test(product+' checks the receiving target before committing wear',async t=>{
    const s=await station(t)
    const p=load(s,product)
    assert.deepEqual([p.seconds,p.quality,p.waste],[30.6,40,waste])
    s.advance(p.seconds)
    const item=s.read().item
    assert.equal(s.c.collect(actor,id,item).status,'committed')
    if(product==='hinge-pair'){
      const a=55*Math.PI/180,x=150.19,z=-324.8-.013+.035*Math.cos(a),y=6.902+.035*Math.sin(a)
      const wall=s.room.barriers.line([x,z],[x,z],.005,y-.005,y+.005)
      assert.equal(s.c.use(actor,item).status,'refused')
      assert.equal(s.c.product(item).uses,40)
      for(const list of s.room.barriers.grid.cells.values())if(list.includes(wall))list.splice(list.indexOf(wall),1)
    }
    assert.equal(s.c.use(actor,item).status,'used')
    assert.equal(s.c.use(actor,item).status,'refused')
    assert.equal(s.c.product(item).uses,39)
  })
}

test('a movement signal wins on the contact tick before the body moves',async t=>{
  const s=await station(t)
  load(s,'camera-mount');s.advance(30.6)
  const item=s.read().item,events=s.detach()
  s.tick(.49)
  s.ctx.controls.input={right:0,forward:1}
  s.tick(.01)
  assert.deepEqual(events,['cancel'])
  assert.equal(s.read().item,item)
  s.ctx.controls.input.forward=0
  s.detach();s.tick(.5)
  assert.equal(s.inventory.selection(actor),item)
  s.ctx.controls.input.forward=1;s.tick(.01)
  assert.equal(s.inventory.selection(actor),item)
})

test('lawful removal during the bend cancels the link even on return to the tray',async t=>{
  const s=await station(t)
  load(s,'camera-mount');s.advance(30.6)
  const item=s.read().item,events=s.detach()
  const place=s.inventory.get(item).place
  s.tick(.35)
  function move(to){
    const producer='printer-test',q={producer,serial:s.inventory.serial(producer),minute:720,actor,expected:{},changes:[{id:item,kind:'move',place:to}]}
    assert.equal(s.inventory.commit({...q,expected:s.inventory.preview(q).expected}).status,'committed')
  }
  move({anchor:'away',offsite:true})
  s.tick(.15)
  assert.deepEqual(events,['cancel'])
  assert.equal(s.read().item,undefined)
  move(place)
  assert.equal(s.read().supports,0)
  assert.equal(s.c.collect(actor,id,item).status,'committed')
  assert.ok(!s.events.includes('detached'))
})
