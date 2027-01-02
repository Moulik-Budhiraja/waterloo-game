import assert from 'node:assert/strict'
import test from 'node:test'
import {apply} from '../../queue.mjs'
import {lane,offers} from '../../t3.mjs'
import {limit} from '../../policy.mjs'
import {admission,space,ttl,job,release,writes} from './model.mjs'

const task=(id,more={})=>({id,title:id,instructions:'Fixture',role:'test',...more})
const rows=(prefix,n,fields)=>Array.from({length:n},(_,i)=>task(prefix+i,fields))
const groups=['expand','new','audit','repair']
const seed=n=>[rows('reach-',n,{model:'fable'}),rows('new-',n,{model:'opus'}),
 rows('qa-',n,{role:'review'}),rows('release-',n)]
function fixture(slots=8){
 const state={tasks:[],history:[]}
 let serial=0
 const disk={bytes:space(slots),time:1000}
 const now=()=>disk.time
 const read=()=>({at:now(),serial:++serial,bytes:disk.bytes})
 const host=(op,payload)=>apply(state,op,{worker:'fixture',...payload},true,now())
 const add=tasks=>host('add',{tasks})
 const gate=admission(state,{read,now})
 const running=()=>host('board').hostActive
 const type=id=>lane(state.tasks.find(t=>t.id===id))
 return {state,disk,host,add,gate,now,read,running,type}
}
function control(slots,pinned){
 const {add,host,type}=fixture()
 for(const set of seed(40))add(set)
 for(let i=0;i<pinned;i++){
  const [{id}]=host('offers',{slots})
  host('claim',{id,slots})
 }
 const counts=Object.fromEntries(groups.map(g=>[g,0]))
 for(let round=0;round<20;round++){
  const batch=host('offers',{slots})
  assert.equal(batch.length,slots-pinned)
  for(const {id} of batch)counts[type(id)]++
 }
 return groups.map(g=>counts[g])
}
test('failing control: slot clamping starves checks and release repairs',t=>{
 assert.throws(()=>control(0,0),/Invalid machine or slot count/)
 const totals=[1,2,3,4,5,6,7,8].map(n=>control(n,0))
 const single=[1,2,3,4,5,6,7,8].map(n=>control(n,n-1))
 t.diagnostic(JSON.stringify({groups,totals,single}))
 assert.deepEqual(totals.slice(3,6),[[60,20,0,0],[60,20,20,0],[60,20,20,20]])
 assert.deepEqual(single.slice(3,6),[[0,20,0,0],[0,0,20,0],[0,0,0,20]])
})
test('failing control: two independent one-job prechecks can lease twice',()=>{
 const {add,host,read,running}=fixture(1)
 add(rows('reach-',2))
 const samples=[read(),read()]
 for(const [i,sample] of samples.entries()){
  assert.equal(sample.bytes,space(1))
  host('claim',{id:'reach-'+i})
 }
 assert.equal(running(),2)
 assert.ok(space(running())>samples[0].bytes)
 if(process.env.DEMONSTRATE_OVERBOOKING==='1')assert.equal(running(),1)
})
test('floor includes both reserves, boundary bytes, free-space loss and retained output',()=>{
 assert.equal(8*(77262848+115343360),1540849664)
 assert.equal(8*(77262848+118743040),1568047104)
 assert.equal(job-77262848-118743040,72429568)
 assert.equal(space(8),3355443200)
 const {add,gate,disk,host,running,state}=fixture()
 add(rows('release-',10))
 for(const bytes of [0,release+job,writes+job,space(1)-1]){
  disk.bytes=bytes
  assert.deepEqual(gate.reserve(),[])
  assert.deepEqual(gate.claim({offer:{id:'release-0'}}),[])
  assert.equal(running(),0)
 }
 disk.bytes=space(1)
 const [first]=gate.reserve()
 disk.bytes--
 assert.deepEqual(gate.claim(first),[])
 assert.equal(running(),0)
 assert.equal(state.repairTurn,undefined)
 assert.equal(state.disk.turn,0)
 disk.bytes++
 const [retry]=gate.reserve()
 assert.deepEqual(retry.offer,first.offer)
 assert.deepEqual(gate.claim(first),[])
 const [live]=gate.claim(retry)
 disk.bytes-=77262848
 assert.equal(running(),1)
 assert.deepEqual(gate.reserve(),[])
 host('heartbeat',live)
 host('submit',{...live,stage:'Done',summary:'Synthetic completion'})
 assert.equal(running(),0)
 assert.deepEqual(gate.reserve(),[])
 disk.bytes=space(8)
 assert.equal(gate.reserve().length,8)
})
test('two clients share a transaction ledger, including after restart and expiry',async()=>{
 const {state,add,read,now,gate,disk,running}=fixture(1)
 add(rows('reach-',10))
 const competitor=admission(state,{read,now})
 const race=fn=>Promise.all([gate,competitor].map(client=>Promise.resolve().then(()=>fn(client))))
 const tickets=(await race(client=>client.reserve())).flat()
 assert.equal(tickets.length,1)
 // Simulate a fresh process loading the last committed board.
 const restored=JSON.parse(JSON.stringify(state))
 const restarted=admission(restored,{read,now})
 assert.deepEqual(restarted.reserve(),[])
 assert.equal(restarted.claim(tickets[0]).length,1)
 assert.deepEqual(restarted.reserve(),[])
 disk.time+=ttl-1
 assert.deepEqual(competitor.reserve(),[])
 disk.time++
 const [second]=competitor.reserve()
 assert.deepEqual(gate.claim(tickets[0]),[])
 assert.equal(state.disk.turn,0)
 const claims=(await race(client=>client.claim(second))).flat()
 assert.equal(claims.length,1)
 assert.equal(running(),1)
 disk.time+=ttl
 assert.deepEqual(gate.reserve(),[])
 disk.time=claims[0].expires
 assert.equal(gate.reserve().length,1)
 assert.equal(running(),0)
})
test('bad, delayed and replayed readings cannot issue or redeem a reservation',()=>{
 const {state,now,read,add,gate,running,disk}=fixture(1)
 add(rows('reach-',3))
 const replay=read()
 const [hold]=gate.reserve()
 for(const bad of [()=>null,()=>{throw Error('probe failed')},()=>replay,
  ()=>({...read(),at:now()-1}),()=>({...read(),at:now()+1}),
  ()=>({...read(),bytes:Infinity}),()=>({...read(),bytes:-1}),()=>({...read(),bytes:NaN}),
  ()=>{const sample=read();disk.time+=2001;return sample}]){
  const client=admission(state,{now,read:bad})
  assert.deepEqual(client.claim(hold),[])
  assert.equal(running(),0)
  const other=fixture(1)
  other.add(rows('reach-',1))
  const probe=admission(other.state,{now,read:bad})
  other.state.disk.lastSample=1
  assert.deepEqual(probe.reserve(),[])
 }
 assert.equal(gate.claim(hold).length,1)
})
test('restore every host slot, preserve existing deficits, targets and active leases',()=>{
 const {add,gate,disk,host,running,state,type}=fixture(0)
 for(const set of seed(10))add(set)
 add([task('ignored',{model:'neon'}),task('guest',{pool:'community'})])
 assert.deepEqual(gate.reserve(),[])
 disk.bytes=space(limit+2)
 const expected=host('offers')
 const tickets=gate.reserve()
 assert.deepEqual(tickets.map(h=>h.offer),expected)
 assert.deepEqual(tickets.map(h=>type(h.offer.id)).sort(),['audit','audit','audit','expand','expand','expand','new','repair','repair','repair'])
 const fake=structuredClone(tickets[0])
 fake.offer.target.model='different'
 assert.deepEqual(gate.claim(fake),[])
 const active=tickets.map(h=>gate.claim(h)[0])
 assert.equal(running(),limit)
 disk.bytes=0
 const leases=structuredClone(state.tasks.filter(t=>t.lease))
 assert.deepEqual(gate.reserve(),[])
 assert.deepEqual(state.tasks.filter(t=>t.lease),leases)
 host('release',active[5])
 assert.deepEqual(gate.reserve(),[])
 disk.bytes=space(limit)
 assert.deepEqual(gate.reserve().map(h=>h.offer),host('offers'))
})
test('any lane can borrow all idle places and contributors keep their own budget',()=>{
 for(const n of [1,5,8])for(const set of seed(10)){
  const f=fixture(n)
  f.add(set)
  const batch=f.gate.reserve()
  assert.equal(batch.length,n)
  assert.deepEqual(batch.map(h=>h.offer),f.host('offers',{slots:n}))
 }
 const {add,gate,state,disk,now,running}=fixture(1)
 add([task('shared'),...rows('guest-',12,{pool:'community'}),task('only-host',{pool:'host'})])
 const [ticket]=gate.reserve()
 const guest=(op,args)=>apply(state,op,{worker:'other',slots:12,...args},false,now(),'visitor')
 assert.equal(guest('claim',{id:'shared'}).length,1)
 assert.deepEqual(gate.claim(ticket),[])
 disk.bytes=0
 assert.equal(guest('offers').length,11)
 assert.equal(guest('claim',{count:12}).length,11)
 assert.equal(running(),0)
 disk.bytes=space(1)
 assert.equal(gate.reserve()[0].offer.id,'only-host')
})

// Keep three eligible rows per class between rounds. Older ordinary repairs
// compete with both release blockers and repairs with a waiting dependent.
const classes=['release','edge','ordinaryRepair','audit','expand','new']
function pressure(slots,mode){
 const {state,add,gate,host,running,type,disk}=fixture(mode==='paced'?8:slots)
 const pinned=mode==='single'?slots-1:0
 if(pinned){
  add(rows('reach-pinned-',pinned))
  for(let i=0;i<pinned;i++)host('claim',{id:'reach-pinned-'+i})
 }
 let starts=0,serial=0
 const waiting=new Map()
 const last={},gap={},wait={},served={}
 function arrive(kind){
  const prefix={release:'release-',edge:'fix-edge-',ordinaryRepair:'follow-',audit:'qa-',expand:'reach-',new:'new-'}
  const id=prefix[kind]+(++serial)
  const row=task(id,kind==='audit'?{role:'review'}:{})
  add(kind==='edge'?[row,task('dependent-'+id,{deps:[id]})]:[row])
  if(kind==='audit')state.tasks.unshift(state.tasks.pop())
  waiting.set(id,{kind,born:starts})
 }
 for(const kind of ['ordinaryRepair','release','edge','audit','expand','new'])
  for(let i=0;i<3;i++)arrive(kind)
 while(starts<240){
  if(mode==='paced')assert.deepEqual(gate.reserve(0),[])
  const batch=gate.reserve(mode==='paced'?slots:undefined)
  assert.equal(batch.length,slots-pinned)
  if(mode==='reverse')batch.reverse()
  if(mode==='firstOnly')batch.length=1
  const active=[]
  for(const ticket of batch){
   const [claim]=gate.claim(ticket)
   const {kind,born}=waiting.get(claim.id)
   assert.equal(type(claim.id),classes.indexOf(kind)<3?'repair':kind)
   starts++
   gap[kind]=Math.max(gap[kind]??0,starts-(last[kind]??0))
   last[kind]=starts
   wait[kind]=Math.max(wait[kind]??0,starts-born)
   served[kind]=(served[kind]??0)+1
   waiting.delete(claim.id)
   active.push({claim,kind})
  }
  assert.equal(running(),pinned+batch.length)
  if(mode==='firstOnly'){
   assert.deepEqual(gate.reserve(),[])
   disk.time+=ttl
  }
  for(const {claim} of active)host('submit',{...claim,stage:'Done',summary:'Synthetic completion'})
  // Compact completed rows and their dependency probes in this fake board.
  const retired=new Set(active.flatMap(({claim})=>[claim.id,'dependent-'+claim.id]))
  state.tasks=state.tasks.filter(t=>!retired.has(t.id))
  for(const {kind} of active)arrive(kind)
 }
 for(const {kind,born} of waiting.values())assert.ok(starts-born<=wait[kind])
 const vector=counts=>classes.map(k=>counts[k])
 return {gap:vector(gap),wait:vector(wait),served:vector(served)}
}
for(const mode of ['batch','single','firstOnly','reverse','paced'])test('240 new starts per budget, '+mode,t=>{
 for(let slots=1;slots<=5;slots++){
  const stats=pressure(slots,mode)
  t.diagnostic(JSON.stringify({slots,...stats}))
  const reversedFive=mode==='reverse'&&slots===5
  assert.deepEqual(stats.served,reversedFive?[24,20,16,60,90,30]:[20,20,20,60,90,30])
  const gap=mode==='reverse'&&slots===3?[12,12,12,8,7,10]:
   reversedFive?[18,18,26,6,6,12]:[12,12,12,4,4,8]
  assert.deepEqual(stats.gap,gap)
  const maxima=mode==='reverse'?[36,40,50,15,10,25]:[36,36,36,12,8,24]
  stats.wait.forEach((n,i)=>assert.ok(n<=maxima[i]))
 }
})

test('two reservations, falling capacity, lease renewal, partial expiry and a lower host ceiling',()=>{
 const {state,now,read,add,disk,host,running}=fixture(8)
 const gate=admission(state,{now,read,slots:2})
 add(rows('reach-',10))
 const [a,b]=gate.reserve()
 assert.equal(state.disk.holds.length,2)
 disk.bytes=space(1)
 assert.deepEqual(gate.claim(b),[])
 const [live]=gate.claim(a)
 assert.equal(running(),1)
 disk.bytes=space(8)
 const [pending]=gate.reserve()
 assert.deepEqual(gate.reserve(),[])
 disk.time=live.expires-1
 const expiry=host('heartbeat',live).expires
 disk.time=live.expires
 assert.ok(expiry>disk.time)
 assert.deepEqual(gate.claim(pending),[])
 assert.equal(gate.reserve().length,1)
 assert.equal(running(),1)
 disk.time=expiry
 assert.equal(gate.reserve().length,2)
 assert.equal(running(),0)
})
test('space recovery fills around existing leases and holds without duplicates',()=>{
 const {add,state,gate,disk,running}=fixture(3)
 for(const set of seed(8))add(set)
 const [a,b,c]=gate.reserve()
 const [live]=gate.claim(b)
 disk.bytes=space(8)
 const rest=gate.reserve()
 assert.equal(rest.length,5)
 assert.equal(new Set([a,b,c,...rest].map(t=>t.offer.id)).size,8)
 assert.deepEqual(gate.reserve(),[])
 for(const ticket of [a,c,...rest])assert.equal(gate.claim(ticket).length,1)
 assert.equal(running(),8)
 assert.equal(state.tasks.find(t=>t.id===live.id).lease.token,live.token)
})
test('a changed target or prerequisite invalidates the old offer',()=>{
 const {state,add,host,gate,running}=fixture(1)
 add([task('release-first'),task('other')])
 const [original]=gate.reserve()
 state.tasks[0].model='opus'
 assert.deepEqual(gate.claim(original),[])
 const [updated]=gate.reserve()
 assert.notDeepEqual(updated.offer.target,original.offer.target)
 host('depends',{id:'release-first',deps:['other']})
 assert.deepEqual(gate.claim(updated),[])
 assert.equal(running(),0)
 assert.equal(gate.reserve()[0].offer.id,'other')
})

test('all capacity transitions from zero through eight, in either claim order',()=>{
 for(let initial=0;initial<=8;initial++)for(let next=0;next<=8;next++)for(const reverse of [false,true]){
  const {add,gate,disk,state,running}=fixture(initial)
  for(const set of seed(8))add(set)
  const batch=gate.reserve()
  assert.equal(batch.length,initial)
  disk.bytes=space(next+1)-1
  if(reverse)batch.reverse()
  for(const ticket of batch){
   const used=running()+state.disk.holds.length
   const count=gate.claim(ticket).length
   assert.equal(count,Number(used<=next))
   assert.ok(running()<=next)
  }
  assert.equal(state.disk.holds.length,0)
  assert.equal(running(),Math.min(initial,next))
  const recovered=gate.reserve()
  assert.equal(recovered.length+running(),next)
  for(const ticket of recovered)assert.equal(gate.claim(ticket).length,1)
  assert.deepEqual(gate.reserve(),[])
  assert.equal(running(),next)
 }
})

test('full capacity control: repeatedly taking only the first of a full batch bypasses the mix',()=>{
 function firstOnly(allowance){
  const {gate,add,disk,host,type}=fixture(limit)
  for(const set of seed(40))add(set)
  const counts={expand:0,new:0,audit:0,repair:0}
  for(let i=0;i<20;i++){
   const batch=gate.reserve(allowance)
   assert.equal(batch.length,allowance)
   const [first]=gate.claim(batch[0])
   counts[type(first.id)]++
   host('submit',{...first,stage:'Done',summary:'Synthetic completion'})
   disk.time+=ttl
  }
  return counts
 }
 assert.deepEqual(firstOnly(limit),{expand:20,new:0,audit:0,repair:0})
 assert.deepEqual(firstOnly(1),{expand:7,new:3,audit:5,repair:5})
})
