import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createInventory,itemId,bin,key} from '../inventory-and-ownership/index.ts'
import {createCrafting} from '../crafting-system/index.ts'
import {createDiscovery,accepts} from './index.ts'
import {page} from './menu.ts'
import {outcome} from '../crafting-system/thing.ts'
import {literal,ref,resolve} from '../localized-text-system/index.ts'

const actor='player',lamp='bike-tail-light',light='reading-light',clip='cable-clip',id='E5'
const place={anchor:id,room:id,city:'waterloo',level:1},eye={x:0,y:1.6,z:0},minute=()=>29855040
const photo={kind:'world',loaded:true,revision:1,front:true,awake:true,present:true,observer:place,object:place,
  eye,point:{...eye,z:1},x:0,y:0,depth:1,barrier:'clear'}
const unit=itemId(id,id),input={parent:unit,slot:'input'},output={parent:unit,slot:'output',position:'c1'}
function fixture(printer=false,saved={},options={}){
  const inv=createInventory(saved.inv,()=>true),sample={power:true,permitted:true,open:true,tip:0}
  const body={...place,feet:{x:0,y:0,z:.8},ready:true,clear:true}
  const bins={input:bin([500,450,140],5000,8),output:{...bin([400,300,150],2000,1),separate:true}}
  inv.register(id,1,{units:[{key:id,owner:'team',place:{anchor:id,offsite:true},
    def:{fixed:true,kind:'store',mass:48000,size:[1200,1350,750],bins}}]})
  const run=createCrafting({inventory:inv,minute,seed:37,clear:()=>body.clear,saved:saved.run})
  const c=run.service
  c.registerActor(actor,{read:()=>body})
  c.registerStation({id,family:printer?'3d-printer':'electronics-bench',place,base:{x:0,y:0,z:0},point:{x:0,y:1.05,z:0},
    slots:1,equipment:unit,tools:[{id:'tool',capability:printer?'printing':'soldering',level:1,powered:true}],
    input:{unit,slot:'input'},output:{unit,slot:'output'},sample:()=>sample})
  const d=createDiscovery({craft:c,inventory:inv,minute,saved:saved.d,...options}),s=d.service,events=[]
  s.subscribe({},e=>events.push(e))
  run.test.force(printer?20:10)
  function supply(kind,at=input,owner=actor){
    const r=c.supply(actor,'stock'+inv.serial('crafting-system'),kind,owner,at,'fixture')
    assert.equal(r.status,'committed',r.reason)
    return r.id
  }
  function move(item,at={anchor:'away',offsite:true}){
    const q={actor,producer:'fixture',serial:inv.serial('fixture'),minute:minute(),changes:[{kind:'move',id:item,place:at}],expected:{}}
    q.expected=inv.preview(q).expected
    assert.equal(inv.commit(q).status,'committed')
  }
  const quote=units=>s.quote(actor,id,units),stock=()=>printer?[supply('print-filament')]:[supply('led-strip'),supply('battery-pack')]
  const advance=n=>{for(let i=0;i<Math.round(n*100);i++)run.advance(.01)}
  const save=()=>({inv:inv.save(),run:run.save(),d:d.save()})
  return {inv,c,d,s,events,run,body,sample,quote,stock,supply,advance,save,move}
}

test('the discovery menu relabels a real quote without revealing or committing the design',()=>{
  const w=fixture(),ids=w.stock(),signal=new AbortController(),cleanup=[]
  const before=Object.getOwnPropertyDescriptor(globalThis,'document')
  const root={lang:'en-CA'}
  Object.defineProperty(globalThis,'document',{configurable:true,value:{documentElement:root,
    createElement:()=>({remove(){}}),head:{append(){}}}})
  let presentation,model,opened
  const bench={registerPresentation(owner,revision,adapter){presentation=adapter;return ()=>{}}}
  const ctx={get:()=>bench,onCleanup:fn=>cleanup.push(fn),signal:signal.signal}
  const host={present(next){model=next;return true},back(){opened.leave()},dismiss(){opened.leave()}}
  const item=id=>model.items.find(i=>i.id===id)
  try{
    const menu=page(ctx,w.c,w.s)
    const [entry]=presentation.inspect(undefined,subpage=>{
      opened=subpage
      opened.open({station:id,valid:()=>true},host)
    })
    assert.equal(entry.label,'Try parts')
    entry.command()
    assert.equal(item('attempt').disabled,'Choose the pieces to risk.')
    item('part-0').command();item('part-1').command()
    const en=item('terms').label
    assert.match(en,/output tray · [0-9.]+ s · \$0\.00/)
    assert.match(en,/Quality 45\/100 · 160 g waste/)
    assert.match(en,/10% failure · Lose /)
    const selection=model.items.filter(i=>i.value).map(i=>i.label)
    assert.equal(selection.length,2)
    root.lang='fr-CA';menu.update()
    assert.equal(model.title,'Essayer des pièces')
    assert.equal(item('attempt').label,'Essayer')
    assert.equal(item('attempt').disabled,'')
    const fr=item('terms').label
    assert.match(fr,/bac de sortie · [0-9,]+ s · 0,00 \$/)
    assert.match(fr,/Bloc-piles 1 \+ Ruban à DEL 1|Ruban à DEL 1 \+ Bloc-piles 1/)
    assert.match(fr,/^électronique · brasage · /m)
    assert.match(fr,/Qualité 45\/100 · 160 g de déchets/)
    assert.match(fr,/10\u00a0% d’échec · Perte\u00a0: (Bloc-piles|Ruban à DEL) 1 /)
    assert.deepEqual(model.items.filter(i=>i.value).map(i=>i.label.replace('Bloc-piles','battery pack').replace('Ruban à DEL','LED strip')),selection)
    assert.doesNotMatch(en+fr,/bike-tail-light|bike tail light|experiment|crafting-system/i)
    root.lang='en-CA';menu.update()
    assert.equal(item('terms').label,en)
    assert.equal(w.s.read(actor,lamp),'hidden')
    assert.ok(ids.every(id=>w.inv.get(id)))
  }finally{
    signal.abort()
    for(const fn of cleanup.reverse())fn()
    w.d.dispose();w.run.dispose()
    if(before)Object.defineProperty(globalThis,'document',before)
    else delete globalThis.document
  }
})

test('learning stays attached to a successful outcome across languages and practice levels',()=>{
  const evidence={actor,product:lamp,route:key(lamp,'solder'),outcome:'made',discipline:'electronics',grade:'standard',quality:45,
    operation:'solder',waste:160}
  for(const toNext of [13,0]){
    const craft={practice:()=>({points:23,level:4,toNext}),result:()=>({name:'Light {1}',routes:[]})}
    const normal=outcome(craft,evidence),learned=outcome(craft,evidence,true)
    const failure=outcome(craft,{...evidence,outcome:'failed'},true)
    for(const [lang,suffix] of [['en-CA',' · Design learned'],['fr-CA',' · Modèle appris']]){
      const base=resolve(normal,lang).text,notice=resolve(learned,lang)
      assert.equal(notice.fallback,undefined)
      assert.equal(notice.text,base+suffix)
      assert.ok(notice.runs.some(run=>run.text==='Light {1}'&&run.lang==='en-CA'))
      assert.ok(!resolve(failure,lang).text.includes(suffix))
    }
  }
})

test('undiscovered jobs relabel without showing the name of the finished product',()=>{
  const name=literal('Trial','en-CA')
  for(const [anonymous,named] of [
    [ref('crafting-system.notice.trial-running',{seconds:15}),ref('crafting-system.notice.running',{seconds:15,name})],
    [ref('crafting-system.notice.trial-held'),ref('crafting-system.notice.held',{name})],
    [ref('crafting-system.notice.trial-full'),ref('crafting-system.notice.full',{name})],
    [ref('crafting-system.notice.trial-stopped'),ref('crafting-system.notice.stopped',{name})]
  ]){
    assert.equal(resolve(anonymous,'en-CA').text,resolve(named,'en-CA').text)
    assert.equal(resolve(anonymous,'fr-CA').text,resolve(named,'fr-CA').text.replace('Trial','Essai'))
    assert.ok(!Object.hasOwn(anonymous.args,'name'))
  }
})

test('1 · centre, distance, transmission, visibility and revision qualify once, with no preview authority',()=>{
  const w=fixture(),{c,s,events}=w
  let view
  const profile={id:'lens',product:lamp,observe:()=>view},r=s.register('display',1,[profile])
  assert.equal(s.register('display',1,[profile]),r)
  assert.throws(()=>s.register('display',1,[]))
  assert.throws(()=>s.register('display',3,[profile]))
  assert.deepEqual(c.list(actor,id),[])
  for(const patch of [{kind:'thumbnail'},{kind:'preview'},{kind:'map'},{kind:'capture'},{loaded:false},{front:false},{present:false},
    {awake:false},{barrier:'case'},{barrier:'blocked'},{barrier:undefined},{object:{...place,level:0}},{object:{...place,room:'E6'}},
    {depth:0},{depth:-1},{point:eye},{point:{...eye,z:3.001}},{revision:2},{x:.501},{x:-.501},{y:.501},{y:-.501}]){
    view={...photo,...patch}
    assert.equal(r.sight(actor,'lens'),false)
  }
  for(const [i,patch] of [{x:.5,y:-.5},{x:-.5,y:.5},{point:{...eye,z:3}},{barrier:'transmitting'},{}].entries()){
    view={...photo,...patch}
    assert.equal(r.sight(i?'p'+i:actor,'lens'),true)
  }
  assert.equal(r.sight(actor,'lens'),false)
  assert.equal(events.length,5)
  assert.deepEqual(Object.keys(c.list(actor,id)[0]).sort(),['silhouette','status'])
  assert.equal(fixture(false,w.save()).s.read(actor,lamp),'seen')
  r.withdraw();r.withdraw()
  assert.equal(r.sight('p9','lens'),false)
})

test('2 · private exact quote, no automatic extras, two competing methods, one activation',()=>{
  const w=fixture(),{s,inv,stock,quote,c,events,advance}=w
  const a=stock(),extra=w.supply('led-strip')
  for(const units of [[],[a[1]],[a[0],a[0]],Array(33).fill(a[0]),[a[0],extra,a[1]]])assert.equal(quote(units).status,'refused')
  const q=quote(a)
  assert.equal(q.status,'ready')
  assert.doesNotMatch(JSON.stringify(q),/bike|light|solder"|experiment|crafting-system/i)
  assert.deepEqual([q.terms.failure,q.terms.quality,q.terms.waste,q.terms.loss],[10,45,160,0])
  assert.equal(s.attempt(q.id).status,'started')
  assert.equal(s.attempt(q.id).reason,'expired')
  advance(2.29)
  assert(a.every(x=>inv.get(x)));assert.equal(events.length,0)
  advance(.01)
  assert.equal(s.read(actor,lamp),'known')
  assert.equal(s.read('other',lamp),'hidden')
  assert.equal(c.list(actor,id).length,2)
  assert.equal(events.length,1)
  advance(.10)
  assert(inv.get(extra))
  const result=c.waiting(actor,id)
  assert.equal(result.gross,80)
  assert.equal(c.collect(actor,id,result.id).status,'committed')
  w.move(result.id,{actor,slot:'pocket1'})
  const second=quote(stock())
  assert.equal(s.attempt(second.id).status,'started')
  advance(2.4)
  assert.equal(s.read(actor,light),'known')
  assert.equal(c.practice(actor,'electronics').points,4)
  assert.equal(events.length,2)
  assert(accepts(w.d.save()))
})

test('2 · lost joint, miss, movement, changed room, ray and stale controls',()=>{
  for(const fault of ['loss','miss','movement','room','ray','changed','expired','switch']){
    const w=fixture(false,{},fault==='switch'?{inspection:()=>({station:'other',valid:()=>true})}:{}),{body,s,quote,c,run,advance,inv}=w
    const ids=w.stock(),q=quote(ids)
    if(fault==='loss')run.test.force(9)
    if(fault==='miss')w.sample.tip=.021
    if(fault==='room')body.room='E6'
    if(fault==='ray')body.clear=false
    if(fault==='changed')c.updateStation(id,{slots:2})
    if(fault==='expired')quote(ids)
    const start=s.attempt(q.id)
    if(['loss','miss','movement'].includes(fault)){
      assert.equal(start.status,'started')
      advance(2.29)
      if(fault==='movement')run.interrupt(actor,'movement')
      advance(.11)
    }else{
      assert.equal(start.status,'refused')
      body.room=id;body.clear=true
      assert.equal(quote(ids).status,'ready')
    }
    assert.equal(c.practice(actor,'electronics').points,fault==='loss'?1:0)
    assert.deepEqual(ids.map(v=>inv.get(v)?.gross),[fault==='loss'?undefined:60,180])
    assert.equal(s.read(actor,lamp),'hidden')
  }
})

test('2 · durable Inventory repairs a lost checkpoint twice, never the reverse',()=>{
  let disk
  const w=fixture(false,{}, {confirmed:()=>disk??{entries:[]}})
  const ids=w.stock(),before=w.save()
  assert.equal(w.s.attempt(w.quote(ids).id).status,'started')
  w.advance(2.4)
  assert.equal(w.d.audit().pending,1)
  assert.equal(w.d.save().facts.length,0)
  disk=w.inv.save();w.d.settle()
  assert.equal(w.d.audit().pending,0)
  const after=w.save()
  let partial=before.inv
  const behind=fixture(false,{...before,d:after.d},{confirmed:()=>partial})
  assert.equal(behind.s.journal(actor).length,0)
  assert.deepEqual(behind.d.save(),after.d)
  partial=after.inv
  behind.d.settle()
  assert.equal(behind.s.journal(actor).length,1)
  assert.equal(behind.events.length,0)
  const once=fixture(false,{...after,d:before.d})
  assert.equal(once.s.journal(actor).length,1)
  const twice=fixture(false,once.save())
  assert.equal(twice.s.journal(actor).length,1)
  assert.equal(twice.events.length,0)
  const bad=structuredClone(after.d)
  bad.facts[0].sequence=Number.MAX_SAFE_INTEGER+1
  assert.equal(accepts(bad),false)
  assert(!fixture(false,{...after,d:bad}).d.audit().ready)
})

test('3 · 10 s plus 20 s remote print, clearance after reload and independent cancel',()=>{
  for(const cancel of [false,true]){
    let w=fixture(true)
    const ids=w.stock(),q=w.quote(ids)
    assert.deepEqual([q.terms.failure,q.terms.seconds],[20,30.6])
    const start=w.s.attempt(q.id)
    assert.equal(start.status,'started')
    w.advance(.61);w.body.ready=false;w.body.room='E6';w.advance(9.99)
    w.sample.power=false;w.advance(.1)
    assert.equal(w.c.machines()[0].status,'paused')
    assert.equal(w.events.length,0)
    if(cancel){
      w.c.cancel(start.job)
      w.advance(31);assert.equal(w.s.read(actor,clip),'hidden')
      assert(w.inv.get(ids[0]));continue
    }
    const block=w.supply('hardwood-blank',output)
    w=fixture(true,w.save());w.body.ready=false;w.body.room='E6'
    assert.equal(Math.round(w.c.machines()[0].elapsed*100),1060)
    w.advance(20)
    assert.equal(w.c.machines()[0].status,'clearance')
    assert.equal(w.s.read(actor,clip),'hidden')
    w.move(block);w.advance(.01)
    assert.equal(w.s.read(actor,clip),'known')
    const product=w.inv.contents(unit).find(v=>v.def.kind===clip)
    assert.equal(product.gross,20)
    assert.equal(w.c.product(product.id).history.waste,10)
    assert.equal(w.events.length,1)
  }
})

test('3 · guarded restore, stale provider, double stop and unbound fallback',()=>{
  const w=fixture(),{s,d,c,inv}=w
  const h=s.register('desk',1,[{id:'lamp',product:lamp,observe:()=>photo}])
  d.dispose();d.dispose()
  assert.throws(()=>h.sight(actor,'lamp'),{name:'AbortError'})
  assert.throws(()=>s.read(actor,lamp),{name:'AbortError'})
  assert(c.list(actor,id).length>2)
  const fresh=createDiscovery({craft:c,inventory:inv,minute,protected:true})
  assert.deepEqual(c.list(actor,id),[])
  assert.equal(fresh.service.quote(actor,id,w.stock()).reason,'unavailable')
  fresh.dispose()
})

test('2 · first receipt survives eviction from the last 256 craft results',()=>{
  const w=fixture(),{c,inv,advance}=w,route=key(lamp,'solder')
  const prior=w.d.save()
  assert.equal(w.s.attempt(w.quote(w.stock()).id).status,'started')
  // No further projection checkpoints reach disk. Continue exercising the owner.
  advance(2.4)
  for(let i=0;i<257;i++){
    w.move(c.waiting(actor,id).id)
    w.stock()
    const p=c.preview(actor,id,route)
    assert.equal(c.start(p.plan,c.nextStart(actor)).status,'started')
    w.run.advance(2.4)
  }
  assert.equal(w.run.save().results.length,256)
  assert.equal(w.run.save().results[0].start,3)
  const recovered=fixture(false,{inv:inv.save(),run:w.run.save(),d:prior})
  assert.equal(recovered.d.save().facts[0].receipt,key(actor,1))
  assert.equal(fixture(false,recovered.save()).s.journal(actor).length,1)
})

test('1 · reentrant observer, replacement revision and one removable subscription',()=>{
  const {s}=fixture()
  const r=s.register('stand',1,[{id:'front',product:lamp,observe:()=>photo}])
  let nested=false,called=0
  const stop=s.subscribe({actor},()=>{assert.throws(()=>s.quote(actor,id,[]));nested=true;off()})
  const off=s.subscribe({actor},()=>called++)
  s.subscribe({actor},()=>{throw Error('listener unavailable')})
  const replacement=s.register('stand',2,[{id:'front',product:lamp,observe:()=>({...photo,revision:2})}])
  r.withdraw()
  assert.equal(r.sight(actor,'front'),false)
  assert(replacement.sight(actor,'front'))
  assert(nested);assert.equal(called,0)
  stop();stop()
})

test('2 · exact stance and loose reach, denied title, bad power and changed input',()=>{
  const w=fixture(),{body,supply,quote,sample,s}=w
  const pack=supply('battery-pack')
  const loose=(x,y)=>supply('led-strip',{...place,xyz:[x,y,0],q:[0,0,0,1]})
  const strip=loose(1.5,1.8),pair=[strip,pack]
  assert.equal(quote([loose(1.501,1.8),pack]).status,'refused')
  assert.equal(quote([loose(1.5,1.801),pack]).status,'refused')
  assert.equal(quote([supply('led-strip',input,'p0010'),pack]).status,'refused')
  body.feet={x:1.2,y:.45,z:0}
  assert.equal(quote(pair).status,'ready')
  body.feet.x=1.201;assert.equal(quote(pair).status,'refused')
  body.feet.x=1.2;body.feet.y=.451;assert.equal(quote(pair).status,'refused')
  body.feet.y=0;sample.power=false;assert.equal(quote(pair).status,'refused')
  sample.power=true
  const q=quote(pair)
  w.move(strip)
  assert.equal(s.attempt(q.id).status,'refused')
})

test('3 · an old deferred restore cannot mutate a replacement generation',async()=>{
  const w=fixture(),{d,inv,c}=w
  d.dispose()
  let release
  const waiting=new Promise(resolve=>{release=resolve})
  const a=new AbortController()
  const old=createDiscovery({craft:c,inventory:inv,minute,signal:a.signal,confirmed:()=>undefined})
  const action=waiting.then(()=>old.settle())
  a.abort();old.dispose()
  const next=createDiscovery({craft:c,inventory:inv,minute})
  release()
  await assert.rejects(action,{name:'AbortError'})
  assert.equal(next.service.read(actor,lamp),'hidden')
  assert.equal(w.run.test.audit().listeners,1)
  next.dispose()
})

test('3 · unsupported v2 and corrupt bytes stay closed and intact on host flush',async()=>{
  const {checkpoints}=await import('../feature-modules/storage.ts')
  for(const record of [{version:2,data:{cursor:0,facts:[]}},{version:1,data:{cursor:0,facts:[null]}}]){
    const writes=[],errors=[]
    const file=checkpoints({read:()=>record,write:(_,data)=>writes.push(data)})(
      {id:'recipe-discovery',version:1,accepts},(...args)=>errors.push(args))
    assert.equal(file.saved,undefined)
    file.write({cursor:0,facts:[]})
    assert.equal(errors.length,1)
    assert.deepEqual(writes,[])
  }
})

test('2 · no substituted stock, no automatic taking, no prohibited or restricted alias',()=>{
  const w=fixture(),{c,s,quote}=w
  const [strip,pack]=w.stock(),spare=w.supply('led-strip')
  const offer=quote([pack,spare])
  assert.equal(offer.terms.loss,1)
  assert.equal(s.attempt(offer.id).status,'started')
  w.advance(2.4)
  assert(w.inv.get(strip))
  assert(!w.inv.get(spare))
  const spec=c.result('inspection-rover')
  assert.throws(()=>c.registerRecipes('alias',1,[{...spec,id:'copied-rover',def:{...spec.def,kind:'copied-rover'}}]))
  assert.throws(()=>c.registerRecipes('weapon',1,[{...spec,id:'gun',def:{...spec.def,kind:'gun'},name:'gun'}]))
  assert.equal(s.read(actor,spec.id),'hidden')
})
