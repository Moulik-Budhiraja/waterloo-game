import test from 'node:test'
import assert from 'node:assert/strict'
import {market} from './service.ts'
import {example,supply} from './supply.ts'
import {accepts,day,eligible,good,kinds,minute,source} from './market.ts'
import {createInventory} from '../inventory-and-ownership/index.ts'
import {createClock} from '../game-clock/index.ts'
import {iso} from '../game-clock/calendar.ts'

const noon=Date.parse('2026-04-24T16:00:00Z')
const town=new Map(Array.from({length:60},(_,i)=>['p'+String(i+1).padStart(4,'0'),{age:i%9?30:12}]))
/** The market, the residents who advertise and the real inventory. `saved` is a game saved earlier. */
function world({saved,round=true,start=noon}={}){
  let t=start,service
  const clock=createClock(t),inv=createInventory(saved&&structuredClone(saved.inventory)),events=[]
  const people={get:a=>town.get(a),walletOwners:()=>[...town.keys()]},morning=n=>{
    const c=clock.at(n)
    return clock.boundary(c.minuteOfDay<540?c.date:iso(c.dayKey+1),540)
  }
  const gates={usable:(s,n)=>eligible(s,inv,n),free:()=>true,online:()=>true,available:()=>true,working:n=>n,
    trade:{cash:()=>100,paid:()=>undefined,value:s=>s.price,condition:()=>'Used',morning,meet:()=>({reason:'No'}),
      clear:()=>true,open:()=>true,buyer:()=>undefined},
    round:{on:()=>round,next:supply(inv,clock,people,()=>true)}}
  service=market(saved&&structuredClone(saved.classifieds),{},gates,()=>t,()=>{},e=>events.push(e))
  const w={inv,service,events,clock,morning,now:()=>t,
    to(n){t=n;service.advance(t)},
    session:actor=>service.session({actor,device:'conversation',connected:()=>true}),
    act(actor,q){const s=w.session(actor);return s.submit(s.command(q))},
    open:()=>service.save().posts.filter(p=>p.state==='open'),
    kind:p=>source(service.save(),p.source).kind,
    save:()=>({classifieds:service.save(),inventory:inv.save()}),
    /** The item changes owner, as a paid sale would have it. */
    sell(unit,buyer='player'){
      const u=inv.get(unit),producer=JSON.parse(unit)[0]
      const q={producer,serial:inv.serial(producer),actor:u.owner,minute:Math.floor(t/minute),expected:{},receipt:'economy',
        changes:[{id:unit,kind:'sell',place:{actor:buyer,slot:'right'}}],sale:{seller:u.owner,buyer,currency:'CAD',cents:2000}}
      const plan=inv.preview(q)
      assert.equal(plan.status,'valid',plan.reason)
      assert.equal(inv.settleSale({...q,expected:plan.expected},{source:'economy',confirm:()=>'durable'}).status,'committed')
      service.advance(t)
    }}
  service.advance(t)
  return w
}
const shape=w=>w.open().map(p=>w.kind(p)).sort()

test('the first look finds one ad of each kind, each from another adult',()=>{
  const w=world(),ads=w.open()
  assert.deepEqual(shape(w),[...kinds].sort())
  assert.equal(new Set(ads.map(p=>p.author)).size,kinds.length)
  assert.ok(ads.every(p=>town.get(p.author).age>=18&&!['p0003','p0004'].includes(p.author)))
  assert.ok(accepts(w.service.save()))
  w.to(noon+minute);assert.equal(w.service.save().posts.length,kinds.length)
})
test('a place that empties is filled at 09:00 and not before',()=>{
  const w=world(),stool=w.open().find(p=>w.kind(p)==='furniture'),unit=source(w.service.save(),stool.source).subject
  w.sell(unit)
  assert.ok(!shape(w).includes('furniture'))
  const nine=w.morning(w.now())
  w.to(nine-1);assert.ok(!shape(w).includes('furniture'))
  w.to(nine)
  const next=w.open().find(p=>w.kind(p)==='furniture')
  assert.equal(next.created,nine)
  assert.notEqual(source(w.service.save(),next.source).subject,unit)
  assert.notEqual(next.author,stool.author)
  // The stool stays sold. Its old owner never offers it again.
  for(let n=1;n<=60;n++){
    w.to(nine+n*day)
    const d=w.service.save()
    assert.ok(d.posts.every(p=>p.created<=noon||source(d,p.source).subject!==unit))
  }
  assert.equal(w.inv.get(unit).owner,'player')
})
test('an unsold ad rests for seven days before the same source is used again',()=>{
  const w=world(),last=new Map()
  for(let n=0,t=w.now();n<120;n++){
    const d=w.service.save()
    for(const p of d.posts.filter(p=>p.created===t)){
      const prior=last.get(p.source)
      assert.ok(prior===undefined||t-prior>=7*day,p.source)
    }
    for(const p of d.posts)if(p.closed!==undefined)last.set(p.source,Math.max(p.closed,last.get(p.source)??0))
    w.to(t=w.morning(t))
  }
})
test('a skip over many days ends where playing them would, without old ads piling up',()=>{
  for(const days of [1,3,30,200]){
    const played=world(),skipped=world(),end=noon+days*day
    for(let t=noon;t<end;t+=7*60*minute)played.to(t)
    played.to(end);skipped.to(end)
    assert.deepEqual(skipped.service.save(),played.service.save())
    assert.deepEqual(skipped.inv.save(),played.inv.save())
    const open=skipped.open(),d=skipped.service.save()
    assert.ok(open.length<=kinds.length&&new Set(shape(skipped)).size===open.length)
    assert.ok(open.every(p=>p.close>end&&p.created>end-30*day))
    for(const kind of ['book','bike','furniture'])assert.ok(shape(skipped).includes(kind),days+' days: '+kind)
    assert.ok(accepts(d))
  }
})
test('three years of ads leave a save of the same size',()=>{
  const w=world(),size=[]
  for(const year of [1,2,3]){
    w.to(noon+year*365*day)
    const d=w.service.save()
    assert.ok(d.posts.length<=24,d.posts.length+' ads kept')
    assert.ok(d.sources.length<=24,d.sources.length+' sources kept')
    assert.equal(d.receipts.length,0)
    assert.ok(accepts(d))
    size.push([JSON.stringify(d).length,w.inv.save().entries.length])
  }
  assert.ok(Math.abs(size[2][0]-size[0][0])<2000,JSON.stringify(size))
  assert.equal(size[2][1],size[0][1],'no new stock once four of a kind are unsold')
  assert.ok(size[2][1]<=12)
})
test('an ad the player wrote to is kept, and numbers are never given out twice',()=>{
  const w=world(),pet=w.open().find(p=>w.kind(p)==='pet')
  w.act('player',{op:'send',target:pet.id,expected:1,text:'At the library',intent:'sighting'})
  const seen=new Map()
  for(let n=1;n<=90;n++){
    w.to(noon+n*day)
    for(const p of w.service.save().posts){
      assert.equal(seen.get(p.id)??p.created,p.created);seen.set(p.id,p.created)
    }
  }
  const d=w.service.save()
  assert.equal(d.posts[0].id,pet.id)
  assert.equal(w.session('player').thread('T1').listing.title,pet.title)
  assert.ok(accepts(d))
  const again=world({saved:w.save(),start:w.now()})
  assert.deepEqual(again.service.save(),d)
  for(const change of [d=>d.posts.at(-1).id='L1',d=>d.issued=1,d=>d.posts.at(-1).closed='now',d=>d.posts.at(-1).daily=false,d=>d.round=-1]){
    const bad=structuredClone(d)
    change(bad);assert.ok(!accepts(bad),String(change))
  }
})
test('an old save whose ads all ran out gets new ones and keeps its history',()=>{
  const old=world({round:false})
  for(const [i,kind] of ['furniture','bike','sublet','roommate','pet','job','book'].entries()){
    const a='p00'+(20+i),s=example(old.inv,old.clock,noon,kind,a)
    assert.ok(old.service.registerSource(s))
    old.act(a,{op:'publish',target:s.id,expected:1})
  }
  old.to(noon+45*day)
  assert.equal(old.open().length,0);assert.equal(old.service.save().round,undefined)
  const saved=old.save()
  assert.ok(accepts(saved.classifieds))
  const w=world({saved,start:noon+45*day})
  assert.deepEqual(shape(w),[...kinds].sort())
  assert.deepEqual(w.service.save().posts.slice(0,7),saved.classifieds.posts)
  assert.ok(accepts(w.service.save()))
  w.to(noon+200*day)
  assert.deepEqual(w.service.save().posts.slice(0,7),saved.classifieds.posts)
  assert.ok(accepts(w.service.save()))
})
test('a player’s own ad never counts as a resident’s, and goods keep their seller',()=>{
  const w=world(),d=w.service.save()
  for(const p of w.open()){
    const s=source(d,p.source)
    if(good(s.kind))assert.equal(w.inv.get(s.subject).owner,p.author)
  }
  const s=example(w.inv,w.clock,noon,'furniture','player')
  assert.ok(w.service.registerSource(s));w.act('player',{op:'publish',target:s.id,expected:1})
  const stool=w.open().find(p=>w.kind(p)==='furniture'&&p.author!=='player')
  w.sell(source(d,stool.source).subject,'p0042')
  w.to(w.morning(w.now()))
  assert.equal(w.open().filter(p=>w.kind(p)==='furniture').length,2)
})
