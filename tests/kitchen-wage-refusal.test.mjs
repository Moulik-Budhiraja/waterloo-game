import test from 'node:test'
import assert from 'node:assert/strict'
import {roster,shiftPage} from '../src/shifts.ts'

for(const [action,minute,start,end,cents] of [
  ['Attend lesson',660,{phase:'training'},720,1800],
  ['Attend lesson',780,{phase:'training',modules:2},840,1800],
  ['Work until 18:00',840,{phase:'working',served:true},1080,7200],
  ['Work until 22:00',1110,{phase:'working',served:true,meal:true,paid:240,reliable:2,misses:1},1320,6300]
])test(`${action} at ${minute}: refused wages leave the same task available for a paid retry`,()=>{
  const c={day:20804,minute,here:true,busy:false,people:[{id:'p0054',name:'Jas',shift:[840,1320]}]}
  const s=Object.assign(roster(c.day,minute),start),before=structuredClone(s),posts=[]
  const data={cash:45,history:[],employment:s},receipts=s.receipts
  let checkpoint
  const city={data,money:{post(task,amount,party,event){
    posts.push({task,amount,party,event})
    if(posts.length===1)return false
    data.cash+=amount/100
    checkpoint=structuredClone(data)
    return true
  }}}
  shiftPage(city,c).choices.get(action)()
  assert.equal(data.employment,s)
  assert.equal(s.receipts,receipts)
  const retry=shiftPage(city,c)
  assert.match(retry.text,/Wage payment failed.*Try again/)
  const {replyFields, ...progress}=s
  assert.equal(replyFields[0].key,'shifts.response.wages-refused')
  assert.deepEqual({...progress,reply:''},before)
  assert.equal(data.cash,45)
  assert.deepEqual(data.history,[])
  retry.choices.get(action)()
  assert.equal(posts.length,2)
  assert.deepEqual(posts[1],posts[0])
  assert.equal(posts[1].event,'roster/20804/0')
  assert.equal(data.employment,s)
  assert.equal(s.receipts,receipts)
  assert.deepEqual(checkpoint.employment,s)
  assert.equal(checkpoint.cash,45+cents/100)
  assert.equal(data.cash,45+cents/100)
  assert.equal(s.minute,end)
  assert.equal(s.receipts.length,1)
  assert.equal(s.receipts[0].cents,cents)
  assert.equal(data.history.length,1)
  if(start.phase==='training'){
    assert.equal(s.modules,before.modules+1)
    assert.equal(s.phase,end===840?'vacancy':'training')
  }else{
    assert.equal(s.served,false)
    assert.equal(s.paid,before.paid+end-minute)
    assert.equal(s.phase,end===1320?'finished':'working')
    assert.equal(s.reliable,end===1320?3:0)
  }
  const restored=checkpoint.employment
  const page=shiftPage({data:checkpoint,money:city.money},{...c,minute:restored.minute})
  if(end===720){
    const events=new Set(posts.map(p=>p.event))
    const wallet={post(_task,amount,_party,event){
      if(events.has(event))return false
      events.add(event);checkpoint.cash+=amount/100;return true
    }}
    shiftPage({data:checkpoint,money:wallet},{...c,minute:restored.minute}).choices.get('Attend lesson')()
    assert.ok(events.has('roster/20804/1'))
    assert.equal(restored.modules,2)
    assert.equal(restored.minute,780)
    assert.equal(restored.receipts.length,2)
    assert.equal(checkpoint.cash,81)
  }else{
    assert.equal(page.choices.has(action),false)
    if(end===840)assert.ok(page.choices.has('Offer to cover'))
    if(end===1080)assert.ok(page.choices.has('Take meal break'))
    if(end===1320)assert.equal(restored.misses,0)
  }
})
