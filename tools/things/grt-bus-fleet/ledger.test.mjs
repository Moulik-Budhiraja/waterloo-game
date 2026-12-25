import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {fleet,accepts,capture,resume,roster} from '../../../src/things/grt-bus-fleet/ledger.ts'
import {rack} from '../../../src/things/grt-bus-fleet/rack.ts'
import {access} from '../../../src/things/grt-bus-fleet/access.ts'
import {cabin} from '../../../src/things/grt-bus-fleet/cabin.ts'
import {destination,drive,boardwalk,variants} from '../../../src/things/grt-bus-fleet/index.ts'
import {checkpoints} from '../../../src/things/feature-modules/storage.ts'
import {readAsset,costFor} from '../../../src/things/asset-pipeline/index.ts'
import {layovers} from '../../../src/terminal-plan.ts'
const read=p=>JSON.parse(readFileSync(p))
const block=(id,route='302')=>({block:String(id),route,departure:0})
test('one pool, three stand aliases, no GO or double lease',()=>{
  const p=fleet(),rows=p.audit().filter(r=>r.model!=='orion')
  assert.equal(new Set(rows.map(r=>r.serial)).size,259)
  assert.deepEqual([0,.12,.36].map(m=>rows.filter(r=>r.mask===m).length),[60,48,151])
  assert.equal(rows.reduce((s,r)=>s+r.age,0),2011)
  assert.deepEqual(variants.map(m=>roster.filter(r=>r.model===m).length),[60,12,92,11,55,20,9,1])
  for(const t of layovers){
    const a=p.bind(t.stop,t.head.split(' ')[0])
    if(t.go)assert(!a)
    else assert.equal(a.handle,p.bind(t.stop,t.head.split(' ')[0]).handle)
  }
  assert.equal(p.audit().filter(r=>r.assignment).length,3)
  assert.equal(p.acquire({...block('heritage'),heritage:true}).handle.serial,2321)
  assert(!p.acquire({...block('second'),heritage:true}))
  const leases=p.dispatch(Array.from({length:10},(_,i)=>block(10-i)))
  assert.deepEqual(leases.map(x=>x.handle.block),Array.from({length:10},(_,i)=>String(i+1)))
  assert.deepEqual(leases.map(x=>x.model),[...Array(9).fill('xd40-ion'),'lfs'])
  assert.equal(leases.filter(x=>x.substitution).length,1)
  assert.equal(p.acquire(block('pilot','7')).model,'lfse')
  assert(!p.acquire(block('rail','301')))
  assert.equal(fleet().acquire(block('past','7'),2021).model,'lfs')
  assert.equal(fleet().acquire(block('future','7'),2011),undefined)
})
test('dated UW interline, remote lease, revision and generation fences',()=>{
  const {trips}=read('tools/world/findings/spec-grt-network-and-timetables/calls.json')
  const a=trips[4236054],b=trips[4235941],p=fleet()
  assert.deepEqual([a.block,b.block,a.calls.at(-1).slice(1,3),b.calls[0].slice(1,3)],['393542','393542',['1264','08:15:00'],['1262','08:17:00']])
  assert.deepEqual(b.calls.slice(1,3).map(c=>c[1]),['2531','1096'])
  const x=p.acquire(block(a.block,a.route)),y=p.acquire(block(b.block,b.route))
  assert.equal(x.handle,y.handle)
  assert(!p.release(x.handle,x.revision))
  assert(p.release(y.handle,y.revision))
  const z=p.acquire(block(b.block,b.route))
  assert.equal(z.handle.serial,x.handle.serial)
  assert(!p.release(y.handle,y.revision))
  assert(p.release(z.handle,z.revision,true))
  assert.notEqual(p.acquire(block('new','13')).handle.serial,z.handle.serial)
})
function coach(){
  const equipment=access(1.295)
  return {equipment,rack:rack(equipment,6.095,()=>false),passengers:cabin(equipment,false,1.295),sign:destination(),motor:drive('lfs')}
}
test('remote round trip, no duplicate bell, failed repair write and protected record',()=>{
  const p=fleet(),c=coach(),b=block('393542','13'),u=p.acquire(b),serial=u.handle.serial
  const bike={id:'A',owner:'R',kg:15,wheel:.68,base:1.10,tyre:.04,bars:.6,kind:'ordinary',condition:93}
  for(const action of ['signal','handle','load']){
    assert(c.rack.operate({action,actor:'R',bike}))
    c.rack.tick(1.6)
  }
  c.sign.lens('rear',false)
  c.passengers.announce(boardwalk.run,'2531')
  c.passengers.place('R','stand-4')
  assert(c.passengers.operate({actor:'R',press:'strip'}))
  c.passengers.tick(.2)
  p.park(serial,capture(c,0))
  let bytes,fail=false
  const open=checkpoints({read:()=>bytes&&JSON.parse(bytes),write:(_,v)=>{if(fail)throw Error('quota');bytes=JSON.stringify(v)}})
  const item={id:'grt-bus-fleet',version:1,accepts}
  const connect=()=>open(item,()=>{})
  connect().write(p.save())
  assert(p.release(u.handle,u.revision))
  const old=bytes,q=fleet(connect().saved),v=q.acquire(b),d=coach()
  assert.equal(serial,v.handle.serial)
  resume(d,q.sample(serial),1)
  assert.deepEqual([d.rack.read().slots[0].bike.id,d.sign.read(1).rear,d.passengers.read().next,d.passengers.read().bells,d.passengers.events.length],['A','','2531',1,0])
  d.sign.lens('rear',true)
  q.park(serial,capture(d,1))
  fail=true
  assert.throws(()=>connect().write(q.save()),/quota/)
  assert.equal(old,bytes)
  fail=false
  connect().write(q.save())
  assert.deepEqual(fleet(connect().saved).sample(serial).sign.dark,[])
  const damaged=q.save()
  damaged.rows.find(r=>r.serial===serial).sample.rack.slots[1]=d.rack.read().slots[0]
  assert(!accepts(damaged))
  bytes='{"version":2,"data":{}}'
  connect().write(q.save())
  assert.equal(bytes,'{"version":2,"data":{}}')
})
test('manifest totals and L0 fallback gates',()=>{
  const allowed=(l,t,d,uploads)=>t<=[48000,16000,4000][l]&&d<=[24,12,6][l]&&uploads<=1
  assert(!allowed(0,48001,1,1)&&!allowed(1,100,13,1)&&!allowed(0,1,1,2))
  const totals=[0,0,0]
  for(const model of variants){
    const a=readAsset(read('public/assets/things/grt-bus-fleet/'+model+'/manifest.json'))
    const count=roster.filter(r=>r.model===model).length
    const levels=a.levels.map((_,i)=>costFor(a,model,i,{instance:'audit',present:true,removed:[]},1))
    for(const [i,l] of levels.entries())totals[i]+=l.triangles*count
    console.log(model,count,levels.map(l=>[l.triangles,l.colourDraws,l.shadowDraws,l.textureBytes]))
    assert(allowed(0,levels[0].triangles,levels[0].colourDraws,0))
  }
  console.log('260 manifest triangles',totals)
})

test('44 public city routes, exhaustion, unavailable and stale commands',async()=>{
  const {routes}=await import('../../../src/things/grt-bus-fleet/ledger.ts')
  assert.equal(new Set(routes).size,44)
  const p=fleet()
  const results=p.dispatch(routes.map((route,i)=>block(i,route)))
  assert.equal(new Set(results.map(x=>x.handle.serial)).size,44)
  assert.equal(results.filter(x=>x.substitution).length,0)
  assert(!p.acquire(block('GO','25')))
  const x=results[0],rev=p.available(x.handle,x.revision,false)
  assert(rev)
  assert(!p.available(x.handle,x.revision,true))
  assert(!p.acquire(block(x.handle.block,'1')))
  assert(p.release(x.handle,rev,true))
  const q=fleet()
  const fill=q.dispatch(Array.from({length:208},(_,i)=>block('pool'+i,'13')))
  assert.equal(fill.filter(Boolean).length,207)
  assert.equal(q.audit(2027).find(x=>x.serial===22501).age,2)
  assert.equal(q.audit().find(x=>x.serial===2321).age,14)
})

test('retracted uncommitted lift, blocked drive and refilled stall survive reload',()=>{
  const c=coach(),d=coach()
  c.motor.meter(-473000)
  c.motor.meter(10)
  c.rack.operate({action:'signal',actor:'R'})
  c.rack.operate({action:'handle',actor:'R'})
  c.rack.tick(.65)
  const sample=structuredClone(capture(c,.65))
  sample.access.blocked='ramp'
  resume(d,sample,0)
  d.equipment.tick(10)
  assert.equal(d.equipment.read().blocked,'ramp')
  assert.equal(d.rack.read().motion,undefined)
  assert.equal(d.rack.read().angle,0)
  assert.equal(d.motor.read(0).liquid,10)
  assert.equal(d.motor.read(0).traction,'stalled')
})
