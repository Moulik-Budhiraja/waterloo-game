import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {createActivity} from '../player-activity-state/index.ts'
import {registerOwners} from '../player-activity-state/live.ts'
import {createResolver} from '../interaction-arbitration/index.ts'
import {furniture} from '../furniture-asset-contract/index.ts'
import {createInventory,itemId,profiles} from '../inventory-and-ownership/index.ts'
import {DamageModel} from '../damage-model/model.ts'
import {account,cash,bank,connect} from '../economy/thing.ts'
import {fixture,propose} from './thing.ts'
import {Equipment} from './equipment.ts'
import {Lane,amount,exchange} from './lane.ts'
const instant=Date.parse('2026-09-17T21:03:00Z'),merchant='cafe-o',customer='player'
const drawer=account(merchant,'till','lane'),deposit=account(merchant,'chequing','sales'),bundle=account('R','cash','bag')
const basket={merchant,place:'9-901 Victoria St N',lines:[{seller:merchant,city:'Kitchener',product:'tea',
  variant:'standard',unit:'serving',channel:'pickup',quantity:1}]}
const cup=itemId('probe','cup'),coins=[0,0,0,0,0,1,1,2,0,1],note=[1,0,0,0,0,0,0,0,0,0]
const frames={},loot=itemId('incident','bundle'),bag=itemId('incident','bag')
function setup(model='short',flags={},saved){
  const e=new Equipment(model),inv=createInventory(saved?.inventory),ctrl=new AbortController()
  if(!saved)inv.register('probe',1,{units:[{key:'cup',def:{kind:'tea',size:[90,90,140],mass:350,socket:'food'},
    place:{actor:merchant,slot:'food'},owner:merchant}]})
  let durable=saved?.ledger
  const store={snapshot:()=>durable?{status:'durable',record:{data:durable}}:{status:'empty'},watch:()=>()=>{}}
  const econ=connect({signal:ctrl.signal,saved:durable,onCleanup(){},get:k=>k==='save-state'?store:inv,
    checkpoint(){if(!flags.deny)durable=econ.save()}},
    {instant,seed:[[drawer,flags.float??265],[deposit,0],[bank,1000],[bundle,0]],
      authorize:(q,id,act,proof)=>act==='open'?q.actor==='world':id===drawer&&q.actor==='R'?
        flags.incident==='incident-1'&&q.reason==='incident-1'&&q.serial===1&&q.legs[1].id===bundle:
        JSON.parse(id)[0]===q.actor&&(id!==bank||proof==='fixture')})
  const s=econ.service
  if(!e.self)e.count(flags.counts??coins)
  const rev=id=>s.wallet(JSON.parse(id)[0]).find(r=>r.id===id).revision
  const f=furniture(ctrl.signal,{inventory:createInventory(),damage:new DamageModel()})
  const def=propose(f,model,JSON.parse(readFileSync('public/assets/things/checkout-counters-and-tills/'+model+'/manifest.json')))
  const h=f.bind(def,{provider:'checkout-'+model,key:model,revision:1,owner:merchant,permitted:[customer,'W','R'],
    place:{city:'Waterloo',anchor:'floor',support:'floor',xyz:[0,0,0],q:[0,0,0,1],level:1,room:'test'}},
    {room:()=>fixture(model),perform:()=>true,dismount:()=>{}})
  const activity=createActivity()
  registerOwners(activity)
  const resolver=createResolver(activity),events=[]
  resolver.subscribe(ev=>events.push(ev.event))
  // No live grant exists. Stage the isolated custody graph offscreen and
  // publish it only when the matching single-use posting succeeds.
  let custody=createInventory(saved?.custody)
  if(!saved)custody.register('incident',1,{units:[
    {key:'bundle',owner:merchant,def:{kind:'coins',size:[56,56,4],mass:40},place:{actor:merchant,slot:'right'}},
    {key:'bag',owner:'R',def:profiles.satchel,place:{actor:'R',slot:'shoulder'}}
  ]})
  const cashHooks={
    sale(cmd,before,after){
      assert.equal(amount(after)-amount(before),cmd.value.quote.total)
      return String(s.settle(cmd).receipt?.sequence??'')
    },
    take(actor,incident,before){
      if(flags.full||!incident||s.balance(bundle)!==0)return ''
      const cents=amount(before)
      const staged=createInventory(custody.save())
      const req={producer:'incident',serial:1,minute:instant/60000,actor,expected:{},changes:[
        {id:loot,kind:'take',case:incident,location:basket.place,place:{actor,slot:'right'}},{id:loot,kind:'stow',place:{parent:bag,slot:'main'}}]}
      const plan=staged.preview(req)
      assert.equal(plan.status,'valid',plan.reason)
      req.expected=plan.expected
      assert.equal(staged.commit(req).status,'committed')
      const res=s.transfer({actor,producer:'incident',serial:1,reason:incident,place:basket.place,instant,
        legs:[{id:drawer,cents:-cents,revision:rev(drawer)},{id:bundle,cents,revision:rev(bundle)}]})
      if(res.receipt)custody=staged
      return String(res.receipt?.sequence??'')
    }
  }
  const lane=new Lane(e,{furniture:f,id:h.id,key:model,generation:saved?2:1,economy:s,deposit,drawer:e.drawer?drawer:undefined,
    cash:flags.unsupported?undefined:cashHooks,checkpoint(){},
    prepare(j,lines){
      const tender=j.intent==='cash'?{method:'cash',till:drawer,source:cash,presented:500}:
        {method:'electronic',till:flags.wrong?drawer:deposit,source:bank,credential:'fixture'}
      const quote=s.quote(basket,tender,instant)
      assert.equal(quote.tax,11)
      const delivery={producer:'probe',serial:inv.serial('probe'),actor:merchant,minute:instant/60000,receipt:'economy',expected:{},
        changes:lines.map(id=>({id,kind:'sell',place:{actor:customer,slot:'food'}})),
        sale:{seller:merchant,buyer:customer,currency:'CAD',cents:quote.total}}
      const plan=inv.preview(delivery)
      if(plan.status!=='valid')return
      delivery.expected=plan.expected
      return {producer:'checkout',serial:1,actor:customer,instant,reason:'sale',place:basket.place,
        expected:[tender.source,tender.till].map(id=>[id,rev(id)]),value:{quote,contact:true,delivery}}
    },
    evidence(j){
      const scan=['scan','remove'].includes(j.intent),rear=j.intent==='assist',pull=['open','close','take'].includes(j.intent)
      const x=e.self?scan||rear?-462:-162:scan?434:744
      const z=e.self?rear?-946:980:pull?-1126.5:scan?-856.5:856.5
      return {instant:flags.expired?8640000000000000:instant,answerFor:flags.foreign?'other':j.operation,minute:1023,pose:{x,z,shoulder:[x,1270,z-Math.sign(z)*320],facing:z<0?0:Math.PI,
        level:!flags.floor,clear:!flags.glass,route:!flags.away},revision:lane.revision+(flags.stale?1:0),
        eligible:!flags.away,readable:!flags.unknown,clearance:flags.blocked?0:300,staff:j.actor==='W',
        incident:flags.incident,miss:flags.miss,answer:flags.answer??'approved'}
    }})
  if(saved)lane.restore(saved.station)
  const opening=lane.save()
  const zero={x:0,y:0,z:0}
  let current
  resolver.register(lane.provider(()=>current))
  function press(intent,actor,at,device='keyboard'){
    lane.advance(at)
    current={intent,actor,unit:cup,space:{base:zero,aim:zero,reach:1.2,allowance:.79,radius:.18}}
    const view={actor,item:'fists',lens:zero,feet:zero,width:1060,height:648,fov:58,yaw:0,device,
      matrix:[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],clear:()=>true,...device==='finger'?{touch:{x:0,y:0}}:{}}
    resolver.present(view)
    const input=(down,repeat=false)=>resolver.input({slot:'interact',device,control:'E',down,repeat})
    const n=lane.serial
    input(true);lane.advance(at+30);input(true,true);lane.advance(at+50);input(false);lane.advance(at+60);input(true);input(false)
    assert.ok(lane.serial<=n+1)
    return lane.serial===n+1
  }
  function frame(name){
    frames[name]={...structuredClone(e),message:e.message||lane.result,lines:lane.lines.length}
  }
  return {lane,e,inv,s,press,flags,events,frame,custody:()=>custody,save:()=>({custody:custody.save(),ledger:durable,inventory:inv.save(),station:flags.deny?opening:lane.save()}),
    balances:()=>[cash,bank,drawer,deposit,bundle].map(s.balance)}
}
function scan(a,device){
  const {lane,press,e}=a
  assert.ok(lane.reserve(customer,'W',1))
  assert.ok(!lane.reserve('second','W',1))
  assert.ok(press('scan',e.self?customer:'W',1000,device),JSON.stringify(a.events))
  lane.advance(1070)
  assert.equal(lane.lines.length,a.flags.unknown||a.flags.miss?0:1)
  assert.ok(lane.active)
  lane.advance(1210)
  assert.ok(!lane.active)
}
test('3 cash, jam and durable delivery replay',()=>{
  const a=setup()
  scan(a)
  a.frame('C-scanned')
  assert.ok(1210+Math.hypot(310,270)<2000)
  a.lane.jam=true
  assert.ok(a.press('cash',customer,2000))
  a.lane.advance(2669)
  assert.equal(a.s.balance(cash),4500)
  a.lane.advance(2670)
  assert.deepEqual(a.balances(),[4265,1000,500,0,0])
  assert.deepEqual(a.e.wells,note)
  assert.equal(a.inv.get(cup).owner,customer)
  a.frame('C-paid')
  const saved=a.save()
  saved.inventory.entries=saved.inventory.entries.filter(e=>!e.request)
  const b=setup('short',{},saved)
  assert.equal(b.inv.get(cup).owner,customer)
  assert.equal(b.inv.history(cup).length,1)
  assert.deepEqual(b.balances(),a.balances())
  assert.equal(b.lane.receipt().change,265)
  assert.ok(!b.lane.copy('R'))
  assert.ok(b.lane.copy(customer))
  b.lane.advance(600)
  assert.equal(b.e.slips,1)
  b.frame('C-copy')
})
test('3 refusals and failed saves',()=>{
  for(const [name,flags] of Object.entries({short:{float:264},wrongChange:{float:500,counts:note},away:{},blocked:{blocked:true},stale:{},unsupported:{unsupported:true},deny:{deny:true}})){
    const a=setup('short',flags)
    scan(a)
    a.press('cash',customer,2000)
    a.lane.advance(2100)
    flags[name]=true
    a.lane.advance(2670)
    if(name==='deny'){
      const saved=a.save()
      assert.ok(!saved.ledger)
      const b=setup('short',{},saved)
      assert.equal(b.s.balance(cash),4500)
      assert.equal(b.inv.get(cup).owner,merchant)
    }else{
      assert.equal(a.s.balance(cash),4500,name)
      assert.equal(a.inv.get(cup).owner,merchant)
      if(name==='unsupported')assert.match(a.lane.result,/prepareTillTransfer/)
      a.frame('C-'+name)
    }
  }
})
test('4 assist, decline, retry via keyboard, touch and resident',()=>{
  for(const device of ['keyboard','finger','resident']){
    const a=setup('conversion',{unknown:true})
    const {lane,press,flags}=a
    scan(a,device)
    assert.equal(lane.problem,cup)
    a.frame('T-help')
    flags.unknown=false
    assert.ok(press('assist','W',2000,device))
    lane.advance(2210)
    assert.deepEqual(lane.lines,[cup])
    a.frame('T-confirmed')
    flags.answer='locked'
    assert.ok(press('card',customer,3000,device))
    lane.advance(3380)
    assert.equal(lane.result,'declined')
    assert.deepEqual(lane.lines,[cup])
    assert.equal(a.s.balance(bank),1000)
    a.frame('T-locked')
    flags.answer='approved'
    assert.ok(press('card',customer,4000,device))
    lane.advance(4189)
    assert.equal(a.s.balance(bank),1000)
    lane.advance(4190)
    assert.deepEqual(a.balances(),[4500,764,265,236,0])
    assert.equal(a.inv.get(cup).owner,customer)
    assert.equal(a.s.statement(deposit).filter(r=>r.request.kind==='business').length,1)
    assert.ok(!a.e.drawer)
    lane.advance(4790)
    assert.equal(a.e.slips,1)
    a.frame('T-paid')
  }
})
test('4 stale answer, obstructions, misrouting and misses',()=>{
  for(const name of ['miss','wrong','away','glass','floor','foreign','expired','late']){
    const a=setup('conversion',{miss:name==='miss',wrong:name==='wrong'})
    scan(a)
    if(name==='late')a.flags.answer='challenge'
    a.press('card',customer,2000)
    a.flags[name]=true
    a.lane.advance(2190)
    if(name==='late'){
      assert.equal(a.lane.result,'pending')
      a.lane.exit(customer,true)
      a.flags.answer='approved'
    }
    a.lane.advance(3000)
    assert.deepEqual(a.balances(),[4500,1000,265,0,0])
    assert.equal(a.inv.get(cup).owner,merchant)
    a.frame('T-'+name)
  }
})
test('5 intact lock, broken latch, separate sweep and return',()=>{
  for(const name of ['sweep','glass','resist','full']){
    const a=setup(),{press,lane,flags,e}=a
    assert.ok(!press('open','R',1000))
    a.frame('C-locked')
    flags.incident='incident-1'
    if(name!=='resist')lane.latch=0
    assert.equal(press('open','R',2000),name!=='resist')
    lane.advance(2669)
    assert.deepEqual(e.wells,[])
    lane.advance(2670)
    assert.equal(amount(e.wells),name==='resist'?0:265)
    assert.equal(a.s.balance(drawer),265)
    a.frame('C-'+(name==='resist'?'resist':'open'))
    press('take','R',3000)
    flags[name]=true
    lane.advance(3189)
    assert.equal(a.s.balance(drawer),265)
    lane.advance(3190)
    if(name==='sweep'){
      assert.deepEqual(a.balances(),[4500,1000,0,0,265])
      assert.ok(!press('take','R',4000))
      const b=setup('short',{},a.save())
      assert.deepEqual(b.balances(),a.balances())
      assert.equal(amount(b.e.wells),0)
      assert.equal(b.s.statement(bundle).filter(r=>r.request.kind==='transfer').length,1)
      assert.equal(b.custody().history(loot).length,1)
      assert.equal(b.custody().get(loot).holder,'R')
      assert.equal(b.custody().get(loot).owner,merchant)
      assert.equal(b.custody().contents(bag).length,1)
      b.frame('C-return')
    }else assert.deepEqual(a.balances(),[4500,1000,265,0,0])
    a.frame('C-'+name)
  }
})
test('bounded change, capacity, queue and correction',()=>{
  const tens=[0,0,0,0,0,0,3,1,0,0]
  assert.deepEqual(exchange(tens,500,30),[1,0,0,0,0,0,0,1,0,0])
  assert.equal(exchange(coins,501,0),undefined)
  assert.equal(exchange([50,...coins.slice(1)],500,0),undefined)
  const a=setup('conversion')
  scan(a)
  assert.ok(a.lane.queue('B')&&a.lane.queue('C')&&!a.lane.queue('D'))
  assert.ok(a.press('remove',customer,2000))
  a.lane.advance(2210)
  assert.deepEqual(a.lane.lines,[])
  assert.ok(!a.press('card',customer,3000))
  assert.ok(!a.lane.exit(customer,false)&&a.lane.exit(customer,true))
  assert.ok(!a.lane.reserve('C','',a.lane.revision)&&a.lane.reserve('B','',a.lane.revision))
})
test('power interruption, invalid count and challenged payment',()=>{
  const a=setup()
  scan(a)
  a.press('cash',customer,2000)
  a.lane.advance(2430)
  assert.equal(a.e.extension,150)
  a.e.power(false)
  a.lane.advance(2670)
  assert.equal(a.s.balance(cash),4500)
  const saved=a.save()
  assert.equal(setup('short',{},saved).e.extension,150)
  saved.station.counts=note
  assert.throws(()=>setup('short',{},saved),/Disputed/)
  const b=setup('conversion',{answer:'challenge'})
  scan(b)
  b.press('card',customer,2000)
  b.lane.advance(3000)
  assert.equal(b.s.balance(bank),1000)
  b.flags.answer='approved'
  b.lane.advance(3100)
  assert.equal(b.s.balance(bank),764)
  assert.equal(b.events.filter(e=>e==='commit').length,2)
})
test.after(()=>{if(process.env.CHECKOUT_FRAMES)writeFileSync(process.env.CHECKOUT_FRAMES,JSON.stringify(frames))})
