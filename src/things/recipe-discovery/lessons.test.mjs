import {test} from 'node:test'
import assert from 'node:assert/strict'
import town from '../../../public/assets/population.json' with {type:'json'}
import {createInventory,itemId,bin,key} from '../inventory-and-ownership/index.ts'
import {createCrafting} from '../crafting-system/index.ts'
import {createResidents} from '../resident-model/index.ts'
import {relationships} from '../relationships/index.ts'
import {createDiscovery,accepts} from './index.ts'
import {within} from './lessons.ts'
import {cityMeeting} from './live.ts'
import {teacher,rover,lamp,studySource,transcript} from './receipts.ts'
import {page as discoveryMenu} from './menu.ts'
import {resolve} from '../localized-text-system/index.ts'
import {rangeBeacon} from '../electronics-bench/beacon.ts'
import {products} from '../crafting-system/catalogue.ts'
import {article,articleFields,instructions,joints,teams,publicDesign,title,subjectName} from './projects.ts'
import {identity} from './record.ts'
import {volunteers,freeAt} from './volunteers.ts'

const actor='player',maker='p0026',station='E5',minute=29855040,unit=itemId(station,'bench')
const place={anchor:station,room:station,city:'waterloo',level:1}
const source={...town,people:town.people.filter(p=>p.id===maker),edges:[],fleet:[],households:town.households.filter(h=>h.members.includes(maker)).map(h=>({...h,members:[maker],vehicles:[]}))}
function fixture({beacon=false,saved,liking=1,trust=0,reverse=0,confirmed,confirmedSocial}={}){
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
  if(beacon)c.registerRecipes('electronics-bench',1,[rangeBeacon])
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
    assert(d.school.open(state.meeting={teacher:maker,encounter,live:()=>state.body===maker&&!state.door&&within(state.x,state.y,0),
      consent:()=>state.consent,free:()=>state.free}))
    return encounter
  }
  const sample=itemId('crafting-system','gift',1)
  function issue(product=lamp){
    const q={producer:'crafting-system',serial:inv.serial('crafting-system'),actor,minute,expected:{},
      changes:[{kind:'issue',owner:actor,id:sample,place:{parent:unit,slot:'input'},def:c.result(product).def,cause:'gift'}]}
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
    const menu=discoveryMenu(ctx,w.c,w.s,w.d.school,{ready:()=>true})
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
    assert.equal(item('sample-0').label,'Feu arrière de vélo 1')
    item('sample-0').command()
    assert.equal(item('terms').label,'Feu arrière de vélo 1 · Sonde isolée · Hors tension · 2,40 s\nL’objet sera détruit. 80 g de déchets. Aucune pièce récupérée.')
    assert.equal(item('study').label,'Démonter cet objet')
    root.lang='en-CA';menu.update()
    assert.equal(item('study'),undefined)
    item('sample-0').command()
    assert.equal(item('terms').label,w.c.result(lamp).name+' 1 · Insulated probe · Power isolated · 2.40 s\nThe sample will be destroyed. All 80 g become waste. No parts returned.')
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
      const product=w.c.result(e.product)
      assert.equal(e.transcript,article(product).join(' '))
      assert.deepEqual(article(product).slice(2),transcript(e.product))
      assert.equal(item('note-'+i).label,[product.name,...article(product)].join('\n'))
    }
    root.lang='fr-CA';menu.update()
    assert.match(item('note-0').label,/La bande DEL repose sur la carte\./)
    assert.match(item('note-1').label,/Vérifiez le pivotement du capteur\./)
    for(const [i,e] of journal.entries())
      assert.equal(item('note-'+i).label,[title(w.c.result(e.product),true),...article(w.c.result(e.product),true)].join('\n'))
    assert.deepEqual(w.s.journal(actor),journal)
  }finally{
    controller.abort()
    for(const fn of cleanup.reverse())fn()
    w.d.dispose()
    if(before)Object.defineProperty(globalThis,'document',before)
    else delete globalThis.document
  }
})

test('project lessons have two preparation lines and four translated steps for every design',()=>{
  for(const p of [...products,rangeBeacon]){
    if(!p.routes[0])continue
    for(const [fr,locale] of [[false,'en-CA'],[true,'fr-CA']]){
      const lines=articleFields(p,fr).map(field=>{
        const rendered=resolve(field,locale)
        assert.equal(rendered.fallback,undefined,p.id)
        return rendered.text
      })
      assert.equal(lines.length,6,p.id)
      assert.deepEqual(lines,article(p,fr))
      assert.deepEqual(lines.slice(2),instructions(p,fr))
      assert.ok(lines[1].endsWith(' → '+title(p,fr)))
      assert.ok(lines.every(line=>line.trim()&&!line.includes('undefined')),p.id)
    }
  }
  assert.equal(subjectName('printing',true),'impression 3D')
  assert.equal(subjectName('autonomy',true),'autonomie')
  assert.equal(subjectName('visitor',true),'visitor')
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

function crowdLesson(){
  const w=fixture(),encounter=w.greet(),person={group:{visible:true}}
  const body={id:9000000026,x:1.2,y:0,z:0,actor:{person}}
  const people={selected:[body],encounters:{active:new Map()},flee:new Map()}
  const ctx={people,player:{x:0,y:0,z:0,elapsed:0},rooms:{active:{}},
    city:{state:{data:{}},near:v=>!v.seat},physics:{walls:{grid:{around:()=>[]}}}}
  const residents={...w.r,resolve:(ns,n)=>ns==='city'&&n===body.id?maker:undefined,forBody:p=>p===person?maker:undefined}
  const m=cityMeeting(ctx,residents,body.id,person,maker,encounter)
  assert.ok(w.d.school.open(m))
  function refresh(change={}){
    ctx.player.elapsed+=.24
    people.selected=[{...body,...change}]
  }
  return {w,m,people,refresh}
}

test('city teacher survives crowd refresh before disclosure and through all four contacts',()=>{
  const {w,m,refresh}=crowdLesson()
  refresh()
  assert.ok(w.d.school.disclose(m.encounter).includes(lamp))
  refresh()
  assert.equal(w.s.ask(m.encounter,lamp).status,'started')
  for(let i=0;i<10;i++){refresh();w.advance(.24)}
  assert.equal(w.r.serial(teacher),1)
  assert.equal(w.s.read(actor,lamp),'known')
})

test('city teacher checks the current actor, stance, consent and clear path',()=>{
  const {m,people,refresh}=crowdLesson()
  people.selected=[]
  assert.equal(m.live(),false)
  assert.equal(m.free(),false)
  assert.equal(m.consent(),false)
  refresh({actor:{person:{group:{visible:true}}}})
  assert.equal(m.live(),false)
  refresh({x:1.7})
  assert.equal(m.live(),false)
  refresh({evacuating:true})
  assert.equal(m.consent(),false)
  assert.equal(m.free(),false)
  refresh({seat:{}})
  assert.equal(m.free(),false)
  refresh({x:0,z:1.2})
  assert.ok(m.live())
  people.selected.push({id:42,x:0,y:0,z:.6})
  assert.equal(m.live(),false)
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

function page(w,kind='plan',product=lamp,state={}){
  const source={actor,owner:'test',copy:'reference',revision:1,product,access:()=>!state.away,
    foreground:()=>!state.hidden,release:()=>state.closed=true,pose:t=>state.t=t}
  return kind==='manual'?w.d.library.readSpread(source):w.d.library.openPlan(source)
}
function join(w,product=lamp){
  w.greet()
  const s=w.state
  return w.s.attend(s.meeting,product,{reserve:()=>!s.taken&&(s.taken=true),valid:()=>!s.lost,release:()=>s.taken=false})
}

test('6 · class attendance, booking, cancellation and retry without private visit',()=>{
  for(const fault of [{lost:true},{sight:false},{free:false},{active:false},{body:'other'}]){
    const w=fixture({liking:0})
    w.state.lost=true
    assert.equal(join(w).status,'refused')
    w.state.lost=false
    assert.equal(join(w).status,'started')
    w.advance(2.29)
    const old={...w.state}
    Object.assign(w.state,fault);w.advance(.01)
    assert.equal(w.state.taken,false)
    assert.equal(w.s.read(actor,lamp),'hidden')
    Object.assign(w.state,old,{taken:false})
    assert.equal(join(w).status,'started')
    w.advance(2.3)
    assert.equal(w.s.read(actor,lamp),'known')
    assert.equal(w.r.serial(teacher),0)
    assert.equal(w.c.practice(actor,'electronics').points,0)
    assert.equal(w.c.list(actor,station).length,2)
    w.advance(.1)
    assert.equal(w.state.taken,false)
    assert.equal(fixture({saved:w.save()}).s.read(actor,lamp),'known')
  }
})

test('6 · wrong spread, early return, broken connection, background and stale response',()=>{
  const w=fixture(),state={hidden:true}
  assert(w.s.search('visibility').includes('bike tail light'))
  assert.equal(page(w,'plan',lamp,{away:true}),undefined)
  let session=page(w,'manual',lamp,state)
  assert.equal(session.advance(.34),false)
  state.away=true
  assert.equal(session.advance(.01),false)
  assert(state.closed)
  state.away=false
  session=page(w,'manual',lamp,state)
  assert.equal(session.advance(.35),false)
  const stale=page(w,'plan',lamp,state)
  assert.equal(stale.advance(0),false)
  stale.close();state.hidden=false
  assert.equal(stale.advance(0),false)
  assert.equal(session.advance(.1),false)
  assert.equal(w.s.journal(actor).length,0)
  assert(page(w,'plan').advance(0))
  assert(page(w,'manual').advance(.35))
  assert.equal(w.events.filter(e=>e.type==='learned').length,1)
  const saved=w.save()
  assert(accepts(saved.d))
  const restored=fixture({saved})
  restored.state.permission=false
  assert.equal(restored.s.read(actor,lamp),'known')
  assert(!restored.c.availability(actor,station).permitted)
  assert.match(restored.s.journal(actor)[0].transcript,/red ribs/)
  saved.d.facts[0].minute++
  assert(!accepts(saved.d))
})

test('7 · independent retirement and recovery for all six intact specimens',()=>{
  for(const product of joints.keys()){
    const w=fixture()
    w.issue(product)
    const offer=w.study()
    assert.equal(offer.grams,w.c.result(product).def.mass)
    assert.equal(offer.begin().status,'started')
    w.advance(2.29);assert(w.inv.get(w.sample))
    w.advance(.11)
    assert.equal(w.inv.get(w.sample),undefined)
    assert.equal(w.s.read(actor,product),'known')
    assert.equal(fixture({saved:w.save()}).s.read(actor,product),'known')
  }
})

test('7 · three exclusive teams and six private routes, no indirect teaching',()=>{
  for(const [id,project] of teams){
    const w=fixture()
    for(const kind of ['manual','plan'])assert.equal(page(w,kind,id),undefined)
    assert.equal(join(w,id).status,'refused')
    const roster=role=>[{resident:maker,project,role}]
    w.s.bindRoster('comp-design-teams',1,roster('visitor'))
    assert.equal(w.s.read(maker,id),'hidden')
    w.s.bindRoster('comp-design-teams',2,roster('maker'))
    assert.equal(w.show(id),'started')
    w.advance(2.29)
    w.s.bindRoster('comp-design-teams',3,[])
    assert.equal(w.s.read(actor,id),'hidden')
    w.s.bindRoster('comp-design-teams',4,roster('maker'))
    assert.equal(w.show(id),'started')
    w.advance(2.4)
    w.s.bindRoster('comp-design-teams',5,[])
    assert.equal(w.s.read(maker,id),'hidden')
    assert.equal(fixture({saved:w.save()}).s.read(actor,id),'known')
  }
})

test('7 · removable product, all public sources, no goods or practice',()=>{
  const sample=fixture()
  assert.equal(sample.s.search('').length,297)
  const remove=sample.c.registerRecipes('electronics-bench',1,[rangeBeacon])
  assert.equal(sample.s.search('').length,298)
  const extra={...rangeBeacon,id:'test-beacon',name:'Trial gauge',effect:{...rangeBeacon.effect,by:2},def:{...rangeBeacon.def,kind:'test-beacon'}}
  const off=sample.c.registerRecipes('test',1,[extra])
  assert.equal(sample.s.search('').length,299)
  const pending=page(sample,'plan',extra.id)
  off()
  assert(!pending.advance(0))
  assert.equal(sample.s.search('').length,298)
  remove()
  let count=0
  for(const p of [...products,rangeBeacon].filter(publicDesign)){
    assert(article(p).length>=6)
    for(const kind of ['manual','plan','class','maker']){
      const w=fixture({beacon:true})
      w.s.bindRoster('comp-design-teams',1,[{resident:maker,project:p.routes[0].discipline,role:'maker'}])
      if(kind==='maker'||kind==='class'){
        assert.equal(kind==='maker'?w.show(p.id):join(w,p.id).status,'started',p.id)
        w.advance(2.4)
      }else assert(page(w,kind,p.id).advance(.35))
      assert.equal(w.s.journal(actor).length,1)
      assert.equal(w.s.read(actor,p.id),'known',p.id)
      assert.equal(w.c.practice(actor,p.routes[0].discipline).points,0)
      assert.equal(w.inv.contents(unit).length,0)
      w.d.dispose()
      count++
    }
  }
  assert.equal(count,1192)
})

test('6 · scoped provider handoff cancels pending pages and rejects stale or foreign references',()=>{
  const {s,d}=fixture()
  const owner='web-browser-and-sites',ref={owner,id:'spread',revision:1}
  const row={id:'spread',kind:'plan',product:lamp,revision:1,access:()=>true,foreground:()=>true}
  assert.equal(s.openPlan(ref),undefined)
  assert.throws(()=>s.bindSources('foreign',1,[row]))
  assert.throws(()=>s.bindSources(owner,1,[row,{...row,id:'private',product:rover}]))
  assert(!d.library.browser())
  const remove=s.bindSources(owner,1,[row])
  assert(d.library.browser())
  assert.equal(remove,s.bindSources(owner,1,[row]))
  assert.throws(()=>s.bindSources(owner,1,[{...row,product:'reading-light'}]))
  assert.throws(()=>s.bindSources(owner,3,[row]))
  assert.equal(s.readSpread(ref),undefined)
  const pending=s.openPlan(ref)
  const stop=s.bindSources(owner,2,[row])
  remove()
  assert.equal(pending.advance(0),false)
  assert(!s.openPlan(ref))
  assert.equal(s.read(actor,lamp),'hidden')
  assert(s.openPlan({...ref,revision:2}).advance(0))
  stop();stop()
  assert(!d.library.browser())
  assert.equal(s.read(actor,lamp),'known')
  assert.throws(()=>s.bindSources('collect-recipes',1,[{...row,kind:'manual'}]))
})

test('6 · each source survives travel to a Kitchener bench without granting membership',()=>{
  for(const kind of ['manual','plan','class']){
    const w=fixture()
    if(kind==='class'){
      assert.equal(join(w).status,'started')
      w.advance(2.4)
    }else assert(page(w,kind).advance(.35))
    const saved=w.save(),inv=createInventory(saved.inv,()=>true)
    const run=createCrafting({inventory:inv,minute:()=>minute,seed:37,clear:()=>true}),c=run.service
    const d=createDiscovery({inventory:inv,craft:c,minute:()=>minute,saved:saved.d})
    const id='kitchener/kwartzlab/2/1/solder-1',place={anchor:id,city:'kitchener',room:'kwartzlab',level:2}
    c.registerActor(actor,{read:()=>({...place,feet:{x:0,y:0,z:.8},ready:true})})
    let member=true
    c.registerStation({id,family:'electronics-bench',place,base:{x:0,y:0,z:0},point:{x:0,y:1.05,z:0},
      slots:1,equipment:unit,tools:[{id:'tool',capability:'soldering',level:1,powered:true}],
      input:{unit,slot:'input'},output:{unit,slot:'output'},sample:()=>({power:true,permitted:member,open:true})})
    for(const material of ['led-strip','battery-pack'])
      assert.equal(c.supply(actor,material,material,actor,{parent:unit,slot:'input'},'fixture').status,'committed')
    const preview=c.preview(actor,id,key(lamp,'solder'))
    assert(preview.plan)
    member=false
    assert.equal(c.start(preview.plan,c.nextStart(actor)).status,'refused')
    assert.equal(d.service.read(actor,lamp),'known')
    assert.equal(c.practice(actor,'electronics').points,0)
    d.dispose()
  }
})

test('7 · inferred roster survives reload, respects other appointments and replaces a vacancy',()=>{
  const r=createResidents(minute,town)
  const roles=volunteers(r),id=roles.electronics
  assert.equal(id,'p0160')
  assert.equal(new Set(Object.values(roles.groups).flat()).size,13)
  assert.deepEqual(volunteers(r,roles),roles)
  assert(freeAt(r,id,minute,minute+60,720))
  const value={provider:'campus',key:'lab',primary:true,start:minute+45,end:minute+120,duty:'student',place:'E5'}
  assert.equal(r.commit('campus',1,{[id]:0},[{kind:'assignment',id,value}]).status,'committed')
  assert(!freeAt(r,id,minute,minute+60,720))
  assert(freeAt(r,id,minute,minute+45,720))
  assert.equal(r.commit('campus',2,{[id]:1},[{kind:'death',id}]).status,'committed')
  assert(!freeAt(r,id,minute,minute+45,720))
  const next=volunteers(r,roles)
  assert.notEqual(next.electronics,id)
  assert.deepEqual(next.groups.aerial,roles.groups.aerial)
  assert.equal(new Set(Object.values(next.groups).flat()).size,13)
})

test('8 · cached knowledge and idle updates do not enumerate the catalogue',()=>{
  const inv=createInventory(undefined,()=>true)
  const run=createCrafting({inventory:inv,minute:()=>minute,seed:37,clear:()=>true})
  let scans=0
  const craft={...run.service,requirements(...args){scans++;return run.service.requirements(...args)}}
  const d=createDiscovery({inventory:inv,craft,minute:()=>minute})
  assert(page({d}).advance(0))
  scans=0
  for(let i=0;i<100000;i++){
    if(i%100===0)d.library.advance(.01)
    assert.equal(d.service.read(actor,lamp),'known')
  }
  assert.equal(scans,0)
  assert(d.service.search('visibility').includes('bike tail light'))
  assert(scans>0)
  d.dispose()
})
