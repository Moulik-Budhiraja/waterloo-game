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
  const data={cash:45,history:[],employment:s}
  const city={data,money:{post(task,amount,party,event){
    posts.push({task,amount,party,event})
    if(posts.length===1)return false
    data.cash+=amount/100
    return true
  }}}
  shiftPage(city,c).choices.get(action)()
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
})
