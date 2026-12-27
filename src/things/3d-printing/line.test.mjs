import {test} from 'node:test'
import assert from 'node:assert/strict'
import {lineDesk,validBook} from './line.ts'
import {pool,rpc} from './venue.ts'

const route='["cable-clip","print"]'
const self=rpc.filter(r=>pool(r.id)==='self').map(r=>r.id).sort()
const staff=rpc.filter(r=>pool(r.id)==='staff').map(r=>r.id).sort()
function fixture(saved){
  const busy=new Set([...self,...staff]),blocked=new Set(),events=[]
  const desk=lineDesk(saved,{pool,eligible:t=>!blocked.has(t.actor),
    vacancies:(a,p)=>(p==='staff'?staff:self).filter(id=>!busy.has(id)),change:e=>{if(e)events.push(e)}})
  return {desk,busy,events,blocked,line:a=>desk.line('rpc','self',a),join:(a,id=self[0],serial=1)=>desk.request(a,id,route,serial,1)}
}

test('30 called or waiting per pool, serial receipts and lowest ASCII free key',()=>{
  const {desk,busy,line,join,events}=fixture()
  assert.deepEqual([self.length,staff.length],[30,5])
  for(let i=1;i<=30;i++){
    assert.equal(join('resident-'+i),i)
    assert.equal(line('resident-'+i).ticket.ahead,i-1)
  }
  assert.equal(join('extra'),undefined)
  assert.equal(join('resident-1'),1)
  assert.equal(join('resident-1',staff[0],2),undefined)
  assert.equal(join('operator',staff[0]),31)
  busy.delete(self[2]);busy.delete(self[1])
  desk.reconcile(.1)
  assert.equal(line('resident-1').ticket.station,self[1])
  assert.equal(line('resident-2').ticket.station,self[2])
  assert.equal(join('extra'),undefined)
  busy.add(self[1])
  desk.reconcile(.1)
  assert.equal(line('resident-1').ticket.ahead,0)
  assert.equal(line('resident-1').ticket.station,undefined)
  assert.equal(line('resident-3').ticket.ahead,1)
  assert.equal(events.filter(e=>e.type==='queued').length,31)
  assert.equal(validBook(desk.save(),pool),true)
  assert.ok(Object.isFrozen(line('resident-1').numbers))
  assert.ok(Object.isFrozen(line('resident-1').ticket))
})
test('reload preserves active seconds, disqualification and expiry advance the original line',()=>{
  const f=fixture()
  for(const a of ['player','A','B'])f.join(a)
  f.busy.delete(self[0]);f.desk.reconcile(1);f.desk.reconcile(10)
  const r=fixture(f.desk.save())
  r.busy.delete(self[0])
  assert.equal(r.line('player').ticket.remaining,50)
  r.desk.reconcile(49.99)
  assert.equal(r.line('player').ticket.seconds,1)
  r.desk.reconcile(.01)
  assert.equal(r.line('A').ticket.remaining,60)
  r.blocked.add('A')
  r.desk.reconcile()
  assert.equal(r.line('B').ticket.remaining,60)
  assert.equal(r.join('player'),1)
  assert.equal(r.line('player').ticket,undefined)
  assert.deepEqual(r.events.map(e=>e.type),['expired','called','withdrawn','called'])
})
test('reject conflicting, newer, malformed or unsafe queue state',()=>{
  const f=fixture()
  f.join('A');f.join('B')
  f.busy.clear();f.desk.reconcile()
  for(const change of [b=>b.next++,b=>b.next=NaN,b=>b.queue[0].revision=0,b=>b.queue[1].actor='A',
    b=>b.queue[1].called=b.queue[0].called,b=>b.queue[0].remaining=60.01,b=>b.queue[1].pool='staff',
    b=>b.commands[0].serial=0,b=>b.commands[1].route='bad',b=>b.queue.reverse()]){
    const book=f.desk.save()
    change(book)
    assert.equal(validBook(book,pool),false,String(change))
  }
})
