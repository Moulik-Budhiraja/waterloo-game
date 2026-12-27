import {test} from 'node:test'
import assert from 'node:assert/strict'
import town from '../../../public/assets/population.json' with {type:'json'}
import {createInventory,itemId,bin,key} from '../inventory-and-ownership/index.ts'
import {createCrafting} from '../crafting-system/index.ts'
import {createResidents} from '../resident-model/index.ts'
import {relationships} from '../relationships/index.ts'
import {createDiscovery,accepts} from './index.ts'
import {within} from './lessons.ts'
import {teacher,rover,lamp,studySource,transcript} from './receipts.ts'
import {page} from './menu.ts'
import {identity} from './record.ts'

const actor='player',maker='p0026',station='E5',minute=29855040,unit=itemId(station,'bench')
const place={anchor:station,room:station,city:'waterloo',level:1}
const source={...town,people:town.people.filter(p=>p.id===maker),edges:[],fleet:[],households:town.households.filter(h=>h.members.includes(maker)).map(h=>({...h,members:[maker],vehicles:[]}))}
function fixture({saved,liking=1,trust=0,reverse=0,confirmed,confirmedSocial}={}){
  const inv=createInventory(saved?.inv,()=>true),r=createResidents(minute,source,saved?.r),rel=relationships(r)
  const state={sight:true,active:true,free:true,consent:true,member:true,tutor:true,gap:0,door:false,permission:true,body:maker,x:1.2,y:0}
  const events=[]
  if(!saved){
    const initial={kind:reverse?'warm':'opening',actor,subject:maker,minute,encounter:'seed',fact:'seed',receipt:'seed'}
    assert.equal(rel.apply('pair',1,{[maker]:0},[initial]).status,'committed')
    assert.equal(r.commit('pair',2,{[maker]:1},[
      {kind:'relationship',id:maker,to:actor,met:true,delta:{liking:liking-(reverse?1:0),trust}}
    ]).status,'committed')
  }
  const test=createCrafting({inventory:inv,minute:r.minute,seed:37,clear:()=>!state.door}),c=test.service
  const bins={input:bin([500,450,140],5000,8),output:{...bin([400,300,150],2000,1),separate:true}}
  inv.register(station,1,{units:[{key:'bench',owner:'team',place:{anchor:station,offsite:true},
    def:{fixed:true,kind:'store',mass:48000,size:[1200,1350,750],bins}}]})
  c.registerActor(actor,{read:()=>({...place,feet:{x:0,y:0,z:.8},ready:true})})
  c.registerStation({id:station,family:'electronics-bench',place,base:{x:0,y:0,z:0},point:{x:0,y:1.05,z:0},
    slots:1,equipment:unit,tools:[{id:'tool',capability:'soldering',level:1,powered:true}],
    input:{unit,slot:'input'},output:{unit,slot:'output'},sample:()=>({power:true,permitted:state.permission,open:true})})
  const hosts={residents:r,relations:rel,tutor:id=>id===maker&&state.tutor,member:id=>id===maker&&state.member,
    present:()=>({pose:t=>state.t=t,visible:()=>state.sight,gap:()=>state.gap,close:()=>state.closed=true}),
    hold:()=>({valid:()=>state.active,commit:effect=>effect(),recover(){},release(){state.released=true}}),
    notify:e=>events.push(e),salvage:()=>state.salvage}
  const d=createDiscovery({craft:c,inventory:inv,hosts,minute:r.minute,saved:saved?.d,confirmed,confirmedSocial}),s=d.service
  s.subscribe({},e=>events.push(e))
  function greet(){
    const serial=r.serial('hello')+1,encounter=key('hello',serial)
    const opening={kind:'opening',actor,subject:maker,encounter,minute,fact:encounter,receipt:encounter}
    assert.equal(rel.apply('hello',serial,{[maker]:r.get(maker).revision},[opening]).status,'committed')
    assert(d.school.open({teacher:maker,encounter,live:()=>state.body===maker&&!state.door&&within(state.x,state.y,0),
      consent:()=>state.consent,free:()=>state.free}))
    return encounter
  }
  const sample=itemId('crafting-system','gift',1)
  function issue(){
    const q={producer:'crafting-system',serial:inv.serial('crafting-system'),actor,minute,expected:{},
      changes:[{kind:'issue',owner:actor,id:sample,place:{parent:unit,slot:'input'},def:c.result(lamp).def,cause:'gift'}]}
    assert.equal(inv.commit({...q,expected:inv.preview(q).expected}).status,'committed')
  }
  const study=()=>s.study(actor,station,sample)
  const save=()=>({inv:inv.save(),d:d.save(),r:r.save()})
  function show(product=lamp){
    const encounter=greet()
    assert.equal(s.ask(encounter,product).status,'refused')
    assert(d.school.disclose(encounter).includes(product))
    return s.ask(encounter,product).status
  }
  return {s,d,state,inv,r,rel,c,sample,issue,study,events,greet,show,save,advance:d.school.advance}
}

test('study warnings and journal entries follow the language without starting work or changing saved lessons',()=>{
  const w=fixture(),cleanup=[],controller=new AbortController()
  const before=Object.getOwnPropertyDescriptor(globalThis,'document'),root={lang:'fr-CA'}
  Object.defineProperty(globalThis,'document',{configurable:true,value:{
    documentElement:root,createElement:()=>({remove(){}}),head:{append(){}}}})
  let presentation,model,opened
  const bench={registerPresentation(owner,revision,adapter){presentation=adapter;return ()=>{}}}
  const ctx={get:()=>bench,onCleanup:fn=>cleanup.push(fn),signal:controller.signal}
  const host={present(next){model=next;return true},back(){opened.leave()},dismiss(){opened.leave()}}
  const item=id=>model.items.find(i=>i.id===id)
  try{
    const menu=page(ctx,w.c,w.s,w.d.school,{ready:()=>true})
    const open=tab=>{
      const entries=presentation.inspect(undefined,subpage=>{
        opened=subpage
        opened.open({station,valid:()=>true},host)
      })
      entries.find(e=>e.id===tab).command()
    }
    open('journal')
    assert.equal(model.title,'Carnet de modèles')
    assert.equal(item('none').label,'Aucun modèle appris.')
    host.back()
    w.issue()
    open('samples')
    assert.equal(model.title,'Démonter')
    assert.equal(item('sample-0').label,'Feu arrière 1')
    item('sample-0').command()
    assert.equal(item('terms').label,'Feu arrière 1 · Sonde isolée · Hors tension · 2,40 s\nLe feu sera détruit. 80 g de déchets. Aucune pièce récupérée.')
    assert.equal(item('study').label,'Démonter ce feu')
    root.lang='en-CA';menu.update()
    assert.equal(item('study'),undefined)
    item('sample-0').command()
    assert.equal(item('terms').label,'Bike tail light 1 · Insulated probe · Power isolated · 2.40 s\nThe lamp will be destroyed. All 80 g become waste. No parts returned.')
    host.back()
    assert.equal(w.inv.get(w.sample).gross,80)
    assert.equal(w.s.read(actor,lamp),'hidden')
    for(const product of [lamp,rover]){
      assert.equal(w.show(product),'started')
      w.advance(2.4)
    }
    const journal=w.s.journal(actor)
    assert.equal(journal.length,2)
    open('journal')
    assert.equal(model.title,'Design journal')
    for(const [i,e] of journal.entries()){
      assert.equal(e.transcript,transcript(e.product).join(' '))
      assert.equal(item('note-'+i).label,[w.c.result(e.product).name,...transcript(e.product)].join('\n'))
    }
    root.lang='fr-CA';menu.update()
    assert.match(item('note-0').label,/La bande DEL repose sur la carte\./)
    assert.match(item('note-1').label,/Vérifiez le pivotement du capteur\./)
    for(const [i,e] of journal.entries())
      assert.equal(item('note-'+i).label,[w.c.result(e.product).name,...transcript(e.product,true)].join('\n'))
    assert.deepEqual(w.s.journal(actor),journal)
  }finally{
    controller.abort()
    for(const fn of cleanup.reverse())fn()
    w.d.dispose()
    if(before)Object.defineProperty(globalThis,'document',before)
    else delete globalThis.document
  }
})

test('4 · 80 g, four contacts, exclusive lease, recovery and replay',()=>{
  const w=fixture()
  w.issue()
  const offer=w.study()
  assert.equal(offer.grams,80)
  assert.equal(offer.begin().status,'started')
  assert.equal(offer.begin().status,'refused')
  assert.equal(w.c.availability(actor,station).free,0)
  w.advance(2.29)
  assert(w.inv.get(w.sample))
  assert.equal(w.s.read(actor,lamp),'hidden')
  w.advance(.01)
  assert.equal(w.inv.get(w.sample),undefined)
  assert.equal(w.s.read(actor,lamp),'known')
  assert.equal(w.c.practice(actor,'electronics').points,0)
  assert.deepEqual(w.events.filter(e=>e.type==='contact').map(e=>+e.time.toFixed(2)),[.5,1.1,1.7,2.3])
  assert.equal(w.state.released,undefined)
  w.advance(.1)
  assert(w.state.closed&&w.state.released)
  assert.equal(w.inv.contents(unit).length,0)
  assert.equal(w.c.availability(actor,station).free,1)
  const saved=w.save()
  assert(accepts(saved.d))
  for(const d of [undefined,saved.d])assert.equal(fixture({saved:{...saved,d}}).s.read(actor,lamp),'known')
})

test('4 · obstruction, loss of permission, cancellation, and missed contact preserve exact unit',()=>{
  for(const failure of [{door:true},{sight:false},{permission:false},{active:false},{gap:.021}]){
    const w=fixture()
    w.issue()
    const before=w.inv.get(w.sample)
    assert.equal(w.study().begin().status,'started')
    w.advance(2.29);Object.assign(w.state,failure);w.advance(.01)
    if(failure.gap)assert.equal(w.state.released,undefined)
    w.advance(.1)
    assert.deepEqual(before,w.inv.get(w.sample))
    assert.equal(w.s.read(actor,lamp),'hidden')
    assert(w.state.closed&&w.state.released)
  }
})

test('4 · salvage owns durable separations, resume never removes a second cover',()=>{
  const w=fixture(),{inv,sample}=w,stages=[]
  w.issue()
  w.state.salvage={remaining:()=>stages.length,separate:(unit,beat)=>{assert.equal(unit,sample);stages.push(beat);return true},
    finish(unit){
      const cause=JSON.stringify({source:studySource,product:lamp,actor,station,unit,waste:80,revision:1,joint:'emitter',meaning:identity(w.c.result(lamp))})
      const q={producer:'crafting-system',serial:inv.serial('crafting-system'),actor,minute,expected:{},changes:[{kind:'retire',id:unit,cause}]}
      q.expected=inv.preview(q).expected
      assert.equal(inv.commit(q).status,'committed')
      return q
    }}
  w.study().begin();w.advance(1.11);w.d.school.cancel()
  assert.deepEqual(stages,[0,1]);assert.equal(w.s.read(actor,lamp),'hidden')
  w.study().begin();w.advance(1.09);assert.equal(w.s.read(actor,lamp),'hidden')
  w.advance(.01);assert.deepEqual(stages,[0,1,2]);assert.equal(w.s.read(actor,lamp),'known')
})

test('5 · one opening, one visit, lost checkpoint, reload twice and repeat',()=>{
  let w=fixture()
  assert.equal(w.show(),'started')
  w.advance(2.29);assert.equal(w.r.serial(teacher),0)
  w.advance(.01)
  assert.equal(w.r.serial(teacher),1)
  assert.deepEqual(w.rel.read(maker,actor).tuple,[2,3,1,0,0])
  assert.deepEqual(w.rel.read(actor,maker).tuple,[2,2,1,0,0])
  const saved=w.save()
  assert(accepts(saved.d))
  w=fixture({saved:{...saved,d:undefined}})
  w=fixture({saved:w.save()})
  assert.match(w.s.journal(actor)[0].transcript,/LED strip/)
  assert.equal(w.show(),'started')
  w.advance(2.4)
  assert.equal(w.r.serial(teacher),1)
  assert.deepEqual(w.rel.read(maker,actor).tuple,[3,3,1,0,0])
  assert.deepEqual(w.rel.read(actor,maker).tuple,[3,2,1,0,0])
})

test('5 · direction, rival, overflow and reach',()=>{
  for(const options of [{liking:0},{liking:-1},{liking:Number.MIN_SAFE_INTEGER},{liking:0,reverse:8},{trust:-3}]){
    const w=fixture(options)
    assert.equal(w.show(),'refused')
    assert.equal(w.r.serial(teacher),0)
  }
  for(const x of [1.65,1.651])for(const y of [.499,.5]){
    const w=fixture({trust:-2}),e=w.greet()
    w.d.school.disclose(e);Object.assign(w.state,{x,y})
    const ok=x===1.65&&y===.499
    assert.equal(w.s.ask(e,lamp).status,ok?'started':'refused')
    w.advance(2.4);assert.equal(w.r.serial(teacher),+ok)
  }
  const w=fixture({liking:Number.MAX_SAFE_INTEGER})
  assert.equal(w.show(),'started');w.advance(2.4)
  assert.equal(w.r.serial(teacher),0)
  assert.equal(w.s.read(actor,lamp),'hidden')
})

test('5 · consent, busy, identity replacement, walking away and roster revocation',()=>{
  for(const change of [{consent:false},{free:false},{body:'visitor'},{member:false},{door:true}]){
    for(const late of [false,true]){
      const w=fixture(),e=w.greet()
      assert.deepEqual(w.d.school.disclose(e),[rover,lamp])
      if(late){assert.equal(w.s.ask(e,rover).status,'started');w.advance(2.29)}
      Object.assign(w.state,change)
      if(!late)assert.equal(w.s.ask(e,rover).status,'refused')
      w.advance(.11)
      assert.equal(w.r.serial(teacher),0)
      assert.equal(w.s.read(actor,rover),'hidden')
    }
  }
  const w=fixture()
  assert.equal(w.s.read(maker,rover),'known')
  assert.equal(w.show(rover),'started')
  w.advance(2.30);w.state.member=false
  assert.equal(w.s.read(maker,rover),'hidden')
  assert.equal(w.s.read(actor,rover),'known')
  assert.equal(fixture({saved:w.save()}).s.read(actor,rover),'known')
  const outsider=fixture()
  outsider.state.member=false
  assert.deepEqual(outsider.d.school.disclose(outsider.greet()),[lamp])
})

test('4 · withdrawal and changed terms, exact 20 mm hit, late cancellation, delayed owner write',()=>{
  let data={entries:[]}
  const w=fixture({confirmed:()=>data})
  w.issue()
  const old=w.study()
  old.withdraw()
  assert.equal(old.begin().status,'refused')
  const changed=w.study()
  w.state.permission=false
  assert.equal(changed.begin().status,'refused')
  w.state.permission=true
  w.state.gap=.02
  assert.equal(w.study().begin().status,'started')
  w.advance(0);w.advance(-1);w.advance(NaN)
  assert.equal(w.state.t,0)
  w.advance(2.3)
  w.d.school.cancel()
  assert.equal(w.s.read(actor,lamp),'known')
  assert.equal(w.d.save().facts.length,0)
  data=w.inv.save()
  w.d.settle();w.d.settle()
  assert.equal(w.d.save().facts.length,1)
  assert.equal(w.events.filter(e=>e.type==='learned').length,1)
  assert.equal(w.inv.history(w.sample).filter(e=>e.terms.changes.some(c=>c.kind==='retire')).length,1)
})

test('5 · pending visit, changed source, unsupported copy and missing backing proof',()=>{
  let data=[]
  const w=fixture({confirmedSocial:()=>data})
  assert.equal(w.show(rover),'started')
  w.advance(2.31)
  assert.equal(w.d.save().facts.length,0)
  assert.equal(w.d.audit().pending,1)
  data=w.r.socialSource().events
  w.d.settle()
  assert.equal(w.d.audit().pending,0)
  const saved=w.save(),copy=structuredClone(saved)
  copy.d.facts[0].source=key('visitor','robotics')
  assert(!accepts(copy.d))
  assert.equal(fixture({saved,confirmedSocial:()=>[]}).s.read(actor,rover),'hidden')
  const late=fixture({saved,confirmedSocial:()=>data})
  assert.equal(late.s.read(actor,rover),'known')
  late.d.dispose();late.d.dispose()
  assert.throws(()=>late.s.ask('hello',rover),{name:'AbortError'})
})

test('5 · real opening required, no prior project survives another encounter',()=>{
  const w=fixture(),old=w.greet()
  w.d.school.disclose(old)
  assert(!w.d.school.open({teacher:maker,encounter:'borrowed',consent:()=>true,live:()=>true,free:()=>true}))
  assert.equal(w.s.ask(old,lamp).status,'refused')
  assert.equal(w.show(),'started')
  w.advance(2.29)
  assert.equal(w.r.commit('cold',1,{[maker]:w.r.get(maker).revision},[
    {kind:'relationship',id:maker,to:actor,delta:{trust:-3}}]).status,'committed')
  w.advance(.01)
  assert.equal(w.r.serial(teacher),0)
  assert.equal(w.s.journal(actor).length,0)
})

test('5 · replacement provider, stale removal, visitor and revoked membership',()=>{
  const w=fixture(),owner='comp-design-teams'
  const visitor=[{resident:maker,project:'robotics',role:'visitor'}]
  const makerRows=[{...visitor[0],role:'maker'}]
  assert.throws(()=>w.s.bindRoster('outsider',1,makerRows))
  const remove=w.s.bindRoster(owner,1,visitor)
  assert.equal(w.s.read(maker,rover),'hidden')
  assert.equal(w.s.bindRoster(owner,1,visitor),remove)
  assert.throws(()=>w.s.bindRoster(owner,1,makerRows))
  assert.throws(()=>w.s.bindRoster(owner,3,makerRows))
  assert.throws(()=>w.s.bindRoster(owner,2,[...visitor,...makerRows]))
  w.s.bindRoster(owner,2,makerRows)
  remove()
  assert.equal(w.show(rover),'started')
  w.advance(2.29)
  w.s.bindRoster(owner,3,visitor)
  w.advance(.01)
  assert.equal(w.r.serial(teacher),0)
  assert.equal(w.s.read(actor,rover),'hidden')
  w.s.bindRoster(owner,4,makerRows)
  assert.equal(w.show(rover),'started')
  w.advance(2.30)
  const record=w.save()
  assert.equal(JSON.parse(record.d.facts[0].receipt)[8],key(owner,4))
  assert.equal(fixture({saved:record}).s.read(actor,rover),'known')
  w.s.bindRoster(owner,5,visitor)
  assert.equal(w.s.read(actor,rover),'known')
})

test('5 · Connections opening uses the city sequence and the same shared social award',()=>{
  const w=fixture(),r=w.r
  const greet=r.commit('city',1,{[maker]:r.get(maker).revision},[
    {kind:'relationship',id:maker,to:actor,delta:{familiarity:1}}],actor)
  assert.equal(greet.status,'committed')
  const encounter=key('city',greet.sequence)
  const m={teacher:maker,encounter,live:()=>true,free:()=>true,consent:()=>true,inHand:lamp}
  assert(w.d.school.open(m))
  assert.deepEqual(w.d.school.disclose(encounter),[lamp,rover])
  assert.equal(w.s.ask(encounter,rover).status,'started')
  w.advance(2.4)
  assert.deepEqual(w.rel.read(maker,actor).tuple,[2,3,1,0,0])
  assert(!w.d.school.open(m))
  assert.equal(w.rel.apply('warm',1,{[maker]:r.get(maker).revision},[
    {kind:'warm',actor,subject:maker,minute,encounter,receipt:'extra',fact:'extra'}]).status,'invalid')
  assert.equal(w.s.read(actor,lamp),'hidden')
})

test('4 · working and studying are mutually exclusive, even across the same approval',()=>{
  const w=fixture(),{c,inv}=w
  w.issue()
  const input={parent:unit,slot:'input'}
  const ids=['led-strip','battery-pack'].map(k=>c.supply(actor,k,k,actor,input,'fixture').id)
  const trial=w.s.quote(actor,station,ids)
  assert.equal(trial.status,'ready')
  const sample=w.study()
  assert.equal(sample.begin().status,'started')
  assert.equal(w.s.attempt(trial.id).status,'refused')
  w.d.school.cancel()
  const again=w.s.quote(actor,station,ids)
  assert.equal(w.s.attempt(again.id).status,'started')
  assert.equal(w.study().status,'refused')
  assert.equal(inv.get(w.sample).gross,80)
})

test('4 · unknown salvage source denies study without falling back to destructive disposal',()=>{
  const w=fixture()
  w.issue()
  const release=w.s.bindSalvage('salvaging-materials',()=>undefined)
  assert.equal(w.study().status,'refused')
  assert.equal(w.inv.get(w.sample).gross,80)
  release();release()
  assert.equal(w.study().status,'ready')
  w.d.dispose()
  assert(w.state.closed)
})
