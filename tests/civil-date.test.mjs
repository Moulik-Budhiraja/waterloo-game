import test from 'node:test'
import assert from 'node:assert/strict'
import {civil} from '../src/things/game-clock/calendar.ts'
import {Ledger,accepts,account,capital} from '../src/things/economy/ledger.ts'
import {checkpoints} from '../src/things/feature-modules/storage.ts'
import {dateOf,nextDay} from '../src/things/banking-and-cards/records.ts'

const at=s=>Date.parse(s),contents=ledger=>JSON.stringify([ledger.save(),[...ledger.positions]])

test('a date in Toronto changes at its own midnight, in winter and summer and when the clocks change',()=>{
  for(const [time,date] of [
    ['2026-12-31T23:59:59.999-05:00','2026-12-31'],['2027-01-01T00:00:00-05:00','2027-01-01'],
    ['2026-07-01T00:00:00-04:00','2026-07-01'],['2026-06-30T23:59:59.999-04:00','2026-06-30'],
    ['2027-03-14T00:00:00-05:00','2027-03-14'],['2027-03-14T23:59:59-04:00','2027-03-14'],
    ['2026-11-01T00:00:00-04:00','2026-11-01'],['2026-11-01T23:59:59-05:00','2026-11-01'],
    ['2028-02-29T12:00:00-05:00','2028-02-29']])assert.equal(civil(at(time)),date,time)
  // Every half hour for two years, against the browser's own parts.
  const parts=new Intl.DateTimeFormat('en',{timeZone:'America/Toronto',year:'numeric',month:'2-digit',day:'2-digit'})
  for(let t=at('2026-09-01T00:00:00Z');t<at('2028-09-01T00:00:00Z');t+=1800000){
    const p=Object.fromEntries(parts.formatToParts(t).map(p=>[p.type,p.value]))
    assert.equal(civil(t),p.year+'-'+p.month+'-'+p.day)
  }
})

test('a wallet and a bank day still hold in a browser that writes Canadian dates month first',()=>{
  const instant=at('2026-12-31T23:30:00-05:00'),ledger=new Ledger()
  for(const [i,[id,cents]] of [[capital,0],[account('player','cash','purse'),4000]].entries())
    ledger.post({kind:'open',input:{producer:'start',serial:i+1,actor:'player',reason:'opening',place:'home',instant,id,cents}},()=>true)
  const saved=structuredClone(ledger.save()),wallet=contents(new Ledger(saved)),next=nextDay(dateOf(instant))
  const {prototype}=Intl.DateTimeFormat,plain=Object.getOwnPropertyDescriptor(prototype,'format')
  // Firefox did this in early 2023, after an update of its language data.
  Object.defineProperty(prototype,'format',{configurable:true,get(){
    const write=plain.get.call(this)
    return this.resolvedOptions().locale==='en-CA'?t=>write(t).replace(/^(\d+)-(\d+)-(\d+)$/,'$2/$3/$1'):write
  }})
  try{
    assert.match(new Intl.DateTimeFormat('en-CA',{year:'numeric',month:'2-digit',day:'2-digit'}).format(instant),/^\d\d\/\d\d\/\d{4}$/)
    assert.equal(contents(new Ledger(saved)),wallet)
    assert.equal(dateOf(instant),'2026-12-31')
    assert.equal(nextDay(dateOf(instant)),next)
  }finally{Object.defineProperty(prototype,'format',plain)}
})

test('a wallet whose dates were written month first loads, with its dates put right',()=>{
  const instant=at('2026-12-31T23:30:00-05:00'),ledger=new Ledger()
  for(const [i,[id,cents]] of [[capital,0],[account('player','cash','purse'),4000]].entries())
    ledger.post({kind:'open',input:{producer:'start',serial:i+1,actor:'player',reason:'opening',place:'home',instant,id,cents}},()=>true)
  const saved=ledger.save(),old=structuredClone(saved)
  for(const r of old.journal)r.date='12/31/2026'
  // Open and write the record the way the game does.
  const item={id:'economy',version:1,accepts}
  function open(data){
    const errors=[],written=[],record={version:1,data}
    const row=checkpoints({read:()=>structuredClone(record),write:(_,r)=>written.push(r)})(item,(_,e)=>errors.push(e.message))
    return {row,errors,written}
  }
  const {row,errors,written}=open(old)
  assert.deepEqual(errors,[])
  const loaded=new Ledger(row.saved).save()
  assert.deepEqual(loaded,saved)
  row.write(loaded)
  assert.deepEqual(written,[{version:1,data:saved}])
  // Everything else about a receipt still has to match.
  for(const spoil of [r=>delete r.date,r=>r.date=20261231,r=>r.date='2027-01-01',r=>r.date='01/01/2027',r=>r.entries[0].after++,r=>r.request.input.cents++,r=>r.note='']){
    const bad=structuredClone(old);spoil(bad.journal.at(-1))
    assert.throws(()=>new Ledger(bad),/invalid/,String(spoil))
    assert.deepEqual(open(bad).errors,['Save guard rejected data'],String(spoil))
  }
  // And so does everything around the receipts.
  for(const spoil of [d=>d.extra=1,d=>d.acks.push(9),d=>d.journal.pop()&&d.marks.push(['start',1]),d=>d.through++]){
    const bad=structuredClone(old);spoil(bad)
    assert.deepEqual(open(bad).errors,['Save guard rejected data'],String(spoil))
  }
})
