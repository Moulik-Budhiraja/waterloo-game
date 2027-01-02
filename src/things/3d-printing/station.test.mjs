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
async function station(t,saved={},config={}){
  const id=config.id??'printer-test'
  const old=globalThis.fetch,stop=[],abort=new AbortController()
  globalThis.fetch=async url=>new Response(await readFile('public'+url))
  const inventory=createInventory(saved.inventory,()=>true),damage=new DamageModel(),audio=new AudioService()
  const f=furniture(abort.signal,{inventory,damage})
  const run=createCrafting({inventory,saved:saved.craft,minute:()=>720,clear:()=>true,seed:37}),c=run.service
  const providers={},activity=createActivity()
  const services={'save-state':config.store,'furniture-asset-contract':f,'crafting-system':c,'inventory-and-ownership':inventory,
    'damage-model':damage,'audio-system':audio,'player-activity-state':activity,'interaction-arbitration':{register:p=>{providers[p.id]=p;return ()=>delete providers[p.id]}}}
  const room={l:{b:{ref:'E5'}},level:1,y:6,world:(x,z)=>[x,z],yaw:0,group:new Group(),barriers:new Bounds(),fits:()=>true,cleanup:[],ready:Promise.resolve()}
  const player={x:150,y:6,z:-324},ctx={get:k=>services[k],rooms:{active:room,rendered:new Set()},city:{notify(){}},player,avatar:{},controls:{},camera:{position:{x:150,y:7.45,z:-324}},
    signal:abort.signal,physics:{walls:room.barriers},clock:{current:()=>({year:2026,month:10,day:6,minute:720})},checkpoint(){config.store?.write(feature.save())},onCleanup:fn=>stop.push(fn)}
  const machine=equipment.setup(ctx),api=services['makerspace-equipment']=machine.service
  const feature=await printing.setup({...ctx,saved:saved.print})
  c.registerActor(actor,{read:()=>({feet:player,city:municipality(player.x,player.z),room:'E5',level:1,ready:true})})
  const events=[],trace=[]
  c.subscribe({station:id},e=>trace.push(e))
  feature.service.subscribe(e=>events.push(e.type))
  const off=await api.mountMachine(room,{kind:'printer',id,x:150,z:-325.175,yaw:0,owner:'shop',access:()=>true,...config,actor:()=>({...player,room})})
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
  return {feature,providers,activity,tick,detach,api,unit,inventory,read,start,events,trace,advance,save,c,player,run,room,ctx}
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
test('a print waits while the inventory cannot be read, and goes on when it can',async t=>{
  const s=await station(t)
  s.start(20);s.advance(15)
  const saved=s.save(),{remaining}=s.read()
  // The record is there, but this game gets an empty inventory and pauses it on the first frame.
  const blind=await station(t,{craft:saved.craft,print:saved.print})
  blind.inventory.pause(true);blind.advance(.1);blind.advance(60)
  assert.deepEqual(blind.save().craft,saved.craft)
  assert.deepEqual(blind.trace,[])
  const back=await station(t,{...blind.save(),inventory:saved.inventory})
  assert.equal(back.read().remaining,remaining)
  back.advance(60)
  assert.equal(back.read().state,'full')
  assert.equal(back.inventory.contents(back.unit)[0].def.kind,'cable-clip')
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
  assert.equal(s.api.read(id,actor).process,3)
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
    ['funnel','print','60 g PETG · $0.00 · no supports','60 g PETG · 0,00 $ · sans support',60,600],
    ['camera-mount','print','250 g PLA + 20 g inserts · $0.00 · 1 support','250 g PLA + inserts 20 g · 0,00 $ · 1 support',250,250],
    ['knob','print-2','250 g reclaimed + 20 g inserts · $0.00 · no supports','250 g recyclé + inserts 20 g · 0,00 $ · sans support',250,150]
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

const north='waterloo/rpc/2/2002/printer-1'
async function campus(t,saved={},config={}){
  const socket={id:north,operators:['A','B'],...config}
  const s=await station(t,saved,socket),line=s.feature.service
  const policy={open:true,revision:1}
  const wallet={balance:209,receipts:new Set()}
  line.bindVenue(socket.id.includes('eastside')?'eastside':'rpc',{
    read:()=>policy,
    settle(key,who,amount,transfer){
      if(wallet.receipts.has(key))return transfer()
      if(wallet.balance<amount||!transfer())return false
      wallet.receipts.add(key);wallet.balance-=amount
      return true
    }
  })
  for(const a of ['A','B'])s.c.registerActor(a,{read:()=>({feet:s.player,city:municipality(s.player.x,s.player.z),room:'E5',level:1,ready:true})})
  function supply(a,slot='input',kind='print-filament'){
    const result=s.c.supply(a,'spool-'+a+'-'+kind,kind,a,{parent:s.unit,slot,...(slot==='output'?{position:'c1'}:{})},'fixture')
    assert.equal(result.status,'committed')
    return result.id
  }
  return {...s,line,policy,wallet,supply}
}
function vacant(s){
  const item=s.inventory.contents(s.unit).find(v=>v.place.slot==='output')
  const producer='line-check',q={producer,serial:s.inventory.serial(producer),actor,minute:720,changes:[{id:item.id,kind:'move',place:{anchor:'away',offsite:true}}],expected:{}}
  assert.equal(s.inventory.commit({...q,expected:s.inventory.preview(q).expected}).status,'committed')
  s.tick(.01)
}
function arrive(s){
  s.supply(actor,'output','hardwood-blank')
  assert.equal(s.line.request(actor,north,route,1),undefined)
  for(const [i,a] of [actor,'A','B'].entries()){
    s.supply(a)
    if(i)s.tick(.1)
    assert.equal(s.line.request(a,north,route,1),i+1)
    assert.equal(s.line.line('rpc','self',a).ticket.ahead,i)
  }
  s.tick(.79);vacant(s)
  assert.equal(s.line.line('rpc','self',actor).ticket.seconds,60)
  assert.equal(s.c.machines().length,0)
}
test('RPC clock, reload, 59.99 confirmation and a pre-contact restart',async t=>{
  const s=await campus(t)
  arrive(s)
  s.tick(10)
  const r=await campus(t,s.save())
  const ticket=()=>r.line.line('rpc','self',actor).ticket
  assert.equal(ticket().seconds,50)
  r.tick(49.99)
  assert.ok(Math.abs(ticket().remaining-.01)<1e-9)
  const plan=r.c.preview(actor,north,route).plan
  assert.equal(r.c.start(plan,1).status,'started')
  const before=await campus(t,r.save())
  assert.equal(before.line.line('rpc','self',actor).ticket.number,1)
  r.advance(.6);r.tick(.6)
  assert.equal(ticket(),undefined)
  assert.equal(r.c.machines().length,1)
  const restored=await campus(t,r.save())
  assert.equal(restored.line.line('rpc','self',actor).ticket,undefined)
})
test('expiry precedes player press, A withdraws, B starts and collects the only clip',async t=>{
  const s=await campus(t)
  arrive(s)
  s.tick(60)
  assert.equal(s.line.line('rpc','self','A').ticket.seconds,60)
  assert.equal(s.c.preview(actor,north,route).reason,'turn')
  s.tick(1)
  assert.ok(s.line.withdraw('A',2))
  s.tick(1)
  const p=s.c.preview('B',north,route)
  assert.ok(p.plan,p.reason)
  s.run.test.force(20)
  assert.equal(s.c.start(p.plan,1).status,'started')
  s.advance(30.6)
  const item=s.c.waiting('B',north).id
  assert.equal(s.c.product(item).mass,20)
  assert.equal(s.c.collect(actor,north,item).status,'refused')
  assert.equal(s.c.collect('B',north,item).status,'committed')
  assert.equal(s.c.collect('B',north,item).status,'refused')
})
test('RPC owner price changes invalidate a press, denied payment leaves the exact result for retry',async t=>{
  const s=await campus(t)
  s.supply(actor)
  const previous=s.c.preview(actor,north,route)
  s.policy.operatorStock=true;s.policy.revision++
  assert.equal(s.c.start(previous.plan,1).reason,'stale')
  assert.equal(s.line.quote(actor,north,route).cents,210)
  s.run.test.force(20)
  assert.equal(s.c.start(s.c.preview(actor,north,route).plan,1).status,'started')
  s.advance(30.6)
  const item=s.c.waiting(actor,north).id
  assert.equal(s.c.collect(actor,north,item).status,'refused')
  assert.equal(s.wallet.balance,209)
  s.wallet.balance=210
  assert.equal(s.c.collect(actor,north,item).status,'committed')
  assert.equal(s.c.collect(actor,north,item).status,'refused')
  assert.deepEqual([s.wallet.balance,s.wallet.receipts.size],[0,1])
})
test('booked AE stock is free, ordinary student cannot start in the reserved position',async t=>{
  const s=await campus(t)
  s.supply(actor)
  Object.assign(s.policy,{reserved:true,operatorStock:true})
  assert.equal(s.c.preview(actor,north,route).reason,'access')
  s.policy.booked=true
  assert.equal(s.line.quote(actor,north,route).cents,0)
  assert.equal(s.c.start(s.c.preview(actor,north,route).plan,1).status,'started')
})
test('specialty order needs a staffed decision and delivers title to beneficiary',async t=>{
  const id=north.slice(0,-1)+'31',s=await campus(t,{}, {id,variant:'twin'})
  s.supply(actor);s.supply('A')
  assert.equal(s.c.preview(actor,id,route).reason,'access')
  assert.equal(s.c.preview('A',id,route).reason,'access')
  Object.assign(s.policy,{operatorStock:false,order:{id:'order-1',operator:'A',approved:true,beneficiary:actor,route}})
  const p=s.c.preview('A',id,route)
  assert.equal(p.plan.beneficiary,actor)
  s.run.test.force(20)
  assert.equal(s.c.start(p.plan,1).status,'started')
  s.advance(30.6)
  assert.equal(s.c.waiting('A',id),undefined)
  assert.equal(s.c.product(s.c.waiting(actor,id).id).owner,actor)
})
test('Eastside P1S keeps its original key, card and reservation gate the same press',async t=>{
  const id='waterloo/eastside/1/1/printer-1',s=await campus(t,{},{id,variant:'grey'})
  s.supply(actor)
  const b=s.policy.reservation={id:'noon',card:false,from:720,to:840,arrived:720,confirmed:true,fits:true,allowed:true}
  assert.equal(s.c.preview(actor,id,route).reason,'access')
  b.card=true
  assert.equal(s.line.quote(actor,id,route).colour,0x303338)
  b.arrived=731;assert.equal(s.line.quote(actor,id,route),undefined)
  b.arrived=720
  s.run.test.force(20)
  assert.equal(s.c.start(s.c.preview(actor,id,route).plan,1).status,'started')
  s.advance(30.6)
  assert.equal(s.c.collect(actor,id,s.c.waiting(actor,id).id).status,'committed')
  assert.deepEqual([s.wallet.balance,s.wallet.receipts.size],[9,1])
})
test('prototype binding pins the bracket revision and returns one original with material history',async t=>{
  const s=await station(t),p=s.c.result('camera-mount'),r=p.routes.find(r=>r.id==='print'),done=[]
  const d={product:p.id,route:JSON.stringify([p.id,r.id]),stock:r.slots.map(x=>x.id),size:p.def.size,level:1,capability:'printing',
    lattice:1,socket:[10,5,10],use:p.use,complete:item=>done.push(item)}
  const register=(v,def)=>s.feature.service.registerPart('prototype-gadgets',v,def)
  assert.throws(()=>register(1,{...d,output:{action:'convert'}}))
  assert.throws(()=>register(1,{...d,seconds:0}))
  const remove=register(1,d)
  load(s,p.id)
  s.advance(.6)
  register(2,{...d,complete:()=>assert.fail('wrong revision')})
  remove();remove()
  s.advance(30);s.advance(30)
  assert.equal(done.length,1)
  assert.deepEqual([done[0].id,done[0].quality,done[0].history.used.length],[s.read().item,40,2])
})

test('both cities mount and remount all nine groups without duplicate bindings',async t=>{
  const {sites,catalogue,footprints}=await import('../makerspace-equipment/sites.ts')
  const s=await station(t),ids=new Set()
  for(const site of sites){
    const rows=catalogue(site)
    const sockets=new Map(rows.map((r,i)=>[r.id,{x:-20.759+1.25+i%8*2.5,z:51+Math.floor(i/8)*3.5+1.85-footprints[r.kind][1]/2,yaw:0}]))
    const mount=()=>s.api.mountGroup(s.room,site,sockets,(_,row)=>({member:true,team:row.bay,venture:true,staff:true}))
    const first=await mount()
    const units=rows.map(r=>s.api.read(r.id,actor).unit)
    await assert.rejects(mount,/Duplicate/)
    for(const r of rows){
      if(r.kind!=='printer')continue
      assert.equal(s.c.station(r.id).family,'3d-printer')
      assert.ok(!ids.has(r.id))
      ids.add(r.id)
    }
    first();first()
    assert.ok(rows.every(r=>!s.c.station(r.id)))
    const second=await mount()
    assert.deepEqual(rows.map(r=>s.api.read(r.id,actor).unit),units)
    second()
  }
  assert.equal(ids.size,44)
  assert.ok(!catalogue('kpl').length&&!catalogue('cph').some(r=>r.kind==='printer'))
  assert.equal(s.room.group.children.length,1)
})
test('pickup-only and full closure share no implicit permission to produce',async t=>{
  for(const collect of [false,true]){
    const settings={open:true}
    const s=await campus(t,{},{access:()=>settings.open,collect:()=>settings.open||collect})
    s.supply(actor)
    settings.open=false
    assert.equal(s.c.preview(actor,north,route).reason,'permission')
    settings.open=true
    s.run.test.force(20)
    assert.equal(s.c.start(s.c.preview(actor,north,route).plan,1).status,'started')
    s.advance(30.6)
    const item=s.c.waiting(actor,north).id
    settings.open=false
    assert.equal(s.c.collect(actor,north,item).status,collect?'committed':'refused')
  }
})

test('Eastside bills one reserved period across a failed job and a retry',async t=>{
  const id='waterloo/eastside/1/1/printer-1',s=await campus(t,{},{id,variant:'grey'})
  s.policy.reservation={id:'noon',card:true,from:720,to:840,arrived:720,confirmed:true,fits:true,allowed:true,slot:8}
  assert.equal(s.line.quote(actor,id,route).colour,0x855c9e)
  for(const [index,roll] of [19,20].entries()){
    s.c.supply(actor,'test-'+index,'print-filament',actor,{parent:s.unit,slot:'input'},'fixture')
    s.run.test.force(roll)
    assert.equal(s.c.start(s.c.preview(actor,id,route).plan,s.c.nextStart(actor)).status,'started')
    s.advance(.5)
    assert.deepEqual([s.wallet.balance,s.wallet.receipts.size],[9,1])
    s.advance(30.1)
    assert.equal(!!s.c.waiting(actor,id),!!index)
  }
})

test('one real 30-unit wave, two booked positions, lowest eligible vacancy and temporary outage',async t=>{
  const {catalogue}=await import('../makerspace-equipment/sites.ts')
  const s=await station(t),rows=catalogue('rpc').filter(r=>r.kind==='printer'&&r.ordinal<=30)
  const ids=rows.map(r=>r.id).sort(),reserved=ids.slice(-2),release=[]
  const line=s.feature.service,parcels=new Map()
  line.bindVenue('rpc',{read:(a,id)=>({open:true,revision:1,booked:a==='A',reserved:reserved.includes(id)})})
  s.c.registerActor('A',{read:()=>({feet:s.player,city:municipality(s.player.x,s.player.z),room:'E5',level:1,ready:true})})
  const put=(a,lot,id,output=false)=>{
    const unit=s.api.read(id,a).unit
    const r=s.c.supply(a,lot,output?'hardwood-blank':'print-filament',a,
      {parent:unit,slot:output?'output':'input',...(output?{position:'c1'}:{})},'fixture')
    assert.equal(r.status,'committed')
    return r.id
  }
  for(const [i,id] of ids.entries()){
    const x=160+2.5*(i%8),z=-325.175+3.5*Math.floor(i/8)
    release.push(await s.api.mountMachine(s.room,{id,kind:'printer',variant:rows.find(r=>r.id===id).variant,
      owner:'rpc',x,z,yaw:0,operators:['A'],actor:()=>({...s.player,room:s.room}),access:()=>true}))
    if(!reserved.includes(id))parcels.set(id,put(actor,'parcel-'+i,id,true))
  }
  function approach(id){
    const {point}=s.api.read(id,actor)
    Object.assign(s.player,{x:point.x,z:point.z+.8})
  }
  function clear(id){
    const producer='vacancy',q={producer,serial:s.inventory.serial(producer),actor,minute:720,expected:{},
      changes:[{id:parcels.get(id),kind:'move',place:{anchor:'away',offsite:true}}]}
    assert.equal(s.inventory.commit({...q,expected:s.inventory.preview(q).expected}).status,'committed')
  }
  approach(ids[0]);put(actor,'spool',ids[0])
  assert.equal(line.request(actor,ids[0],route,1),1)
  assert.equal(line.line('rpc','self',actor).ticket.station,undefined)
  for(const id of reserved){
    approach(id);put('A','reserved-'+id,id)
    assert.ok(s.c.preview('A',id,route).plan)
  }
  clear(ids[0]);s.tick(1)
  assert.equal(line.line('rpc','self',actor).ticket.station,ids[0])
  s.api.setPower(ids[0],false);s.tick(.1)
  assert.equal(line.line('rpc','self',actor).ticket.station,undefined)
  clear(ids[1]);s.api.setPower(ids[0],true);s.tick(.1)
  assert.equal(line.line('rpc','self',actor).ticket.station,ids[0])
  for(const off of release.reverse())off()
})

test('pending checkpoint hides a new command until retry confirms the same serial',async t=>{
  let watch,deny=true
  const store={
    snapshot:()=>({status:'empty'}),
    watch(id,fn){watch=fn;return ()=>{}},
    write(data){watch({status:deny?'pending':'durable',record:{data}})}
  }
  const s=await campus(t,{},{store})
  s.supply(actor,'output','hardwood-blank')
  s.supply(actor)
  assert.equal(s.line.request(actor,north,route,1),undefined)
  assert.equal(s.line.line('rpc','self',actor).ticket,undefined)
  assert.ok(!s.events.includes('queued'))
  deny=false;s.tick(.1)
  assert.equal(s.line.request(actor,north,route,1),1)
  assert.equal(s.line.line('rpc','self',actor).ticket.number,1)
  assert.deepEqual(s.events.filter(e=>e==='queued'),['queued'])
})
