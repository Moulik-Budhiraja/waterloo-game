import assert from 'node:assert/strict'
const skip=(h,fail)=>({op:'skip',t:Date.parse('2026-06-26T'+h+':00-04:00'),id:h,fail})
const steps=(...times)=>times.map(h=>skip(h))
const command=op=>({op,id:op})
export const cases={
  work:[...steps('14:30','15:15','16:00','16:45','17:30','21:30','23:00'),command('repeat')],
  attendance:[...steps('16:30','17:00','17:30','21:30','22:00'),command('restart'),skip('17:00','travel'),skip('17:30')],
  storm:[skip('15:15'),skip('16:00','storm'),command('hold'),command('restart'),command('obsolete'),skip('17:30'),command('unhold')],
  inspection:[skip('15:15'),skip('17:30','inspection'),command('hold'),command('restart'),command('obsolete'),skip('19:00'),command('unhold')]
}
export function verify(name,steps){
  const all=steps.map(s=>s.detail),[a,b,c,d,e,f,g,h]=all
  for(const x of all)assert.equal(new Set(x.operations.orders).size,x.operations.orders.length)
  const count=(x,k)=>x.work.filter(v=>v===k).length
  if(name==='work'){
    assert.equal(a.operations.links.length,1)
    assert.equal(a.access.holders.length,1)
    assert.deepEqual(a.route.links,['bypass'])
    assert.equal(a.route.minutes,10)
    assert.equal(a.shifts[0].assigned,12)
    assert.deepEqual(a.posts.map(p=>p.entry),['Frederick','Water','Frederick','Water'])
    assert(a.posts.every(p=>p.status==='deployed'))
    assert.deepEqual([a.service[0].inbound,a.service[0].outbound,a.service[0].deployed],[2,2,4])
    assert.deepEqual(all.map(x=>x.operations.installed),[0,1,2,3,4,4,4,4])
    assert.equal(count(b,'barrier'),4);assert.equal(count(b,'stage'),0)
    assert.equal(count(c,'stage'),1);assert.equal(count(c,'display'),100);assert.equal(c.permits,100)
    assert.equal(count(d,'speakerStack'),2)
    assert(e.operations.admitting&&!f.operations.admitting)
    const work=steps.flatMap(s=>s.events).filter(e=>e.type==='work')
    assert.deepEqual(work.map(e=>e.cause),['perimeter','structures','power','inspection','isolate','remove','clean','release'])
    assert.deepEqual(work.map((e,i)=>(e.instant-(work[i-1]?.instant??steps[0].cursor))/60000),[45,45,45,45,262.5,22.5,22.5,22.5])
    assert.equal(g.operations.removed,4)
    assert(g.access.through&&!g.work.length&&!g.posts.length&&!g.service.length)
    assert.equal(steps.at(-1).answer,false);assert.deepEqual(h,g)
  }else if(name==='attendance'){
    assert.deepEqual(a.guests.map(x=>[x.id,x.draw,x.threshold,x.state]),[['p0001',.599,.6,'reserved'],['p0002',.6,.6,'declined']])
    assert.deepEqual([a.attendance.reserved,a.attendance.declined,b.attendance.departed,c.attendance.observed,d.attendance.returning,e.attendance.complete],[1,1,1,1,1,1])
    assert.equal(e.facts.length,1)
    assert.deepEqual(a,f)
    for(const x of [g,h])assert.deepEqual([x.attendance.missed,x.attendance.pending,x.attendance.observed,x.facts.length],[1,0,0,0])
  }else{
    assert.equal(count(a,'barrier'),4)
    assert.equal(count(b,'stage'),name==='storm'?0:1)
    assert.equal(b.operations.cancellation,name==='storm'?'storm':'inspection refused')
    assert(!all.some(x=>x.opened))
    assert.equal(c.access.holders.length,2)
    assert.deepEqual(c,d);assert.deepEqual(d,e);assert.equal(steps[4].answer,false)
    assert.equal(f.operations.removed,4)
    assert(!f.work.length&&!f.posts.length&&!f.service.length)
    assert.deepEqual(f.access.holders,['construction'])
    assert(g.access.through&&g.route.minutes===5)
    assert(!steps.flatMap(s=>s.events).some(e=>e.after==='open'))
  }
}
