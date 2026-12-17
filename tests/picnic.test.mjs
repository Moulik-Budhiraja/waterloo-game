import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {CityState} from '../src/city-state.ts'
import {advance,ride} from '../src/picnic.ts'
const {people}=JSON.parse(readFileSync('public/assets/population.json'))
test('paid permit survives refusal, interrupted setup, shift cover and reload',()=>{
  let saved
  const store={getItem:()=>saved,setItem:(_,v)=>saved=v}
  const c=new CityState(store),s=advance(c,people,1,1050,false)
  s.helper='player';s.pads='player'
  c.data.employment={phase:'booked',day:1}
  advance(c,people,1,1051,false)
  assert.equal(s.helper,'Dana')
  advance(c,people,1,1080,false)
  assert.deepEqual([s.pads,s.liner,s.present.length,c.data.cash],['player','Dana',4,45])
  assert.equal(advance(c,people,1,1145,false).music,0)
  advance(c,people,1,1200,false)
  s.loose--;s.bag++
  advance(c,people,1,1230,false)
  const b=new CityState(store)
  assert.equal(advance(b,people,1,1040,false).loose,2)
  assert.equal(advance(b,people,2,600,true).checked,false)
  const result=advance(b,people,2,603,false)
  assert.deepEqual([result.checked,result.covered,result.loose,result.trip],[true,3,0,''])
  const revision=result.revision
  assert.equal(advance(b,people,3,605,false).revision,revision)
})
test('storm closes only actual attendance and never grants a refund',()=>{
  for(const m of [1050,1100]){
    const c=new CityState()
    advance(c,people,1,m,false)
    const s=advance(c,people,1,m+1,true)
    assert.deepEqual([s.permit,s.music,s.loose,c.data.cash],['cancelled',0,m===1050?0:3,45])
    assert.equal(advance(c,people,1,1150,false).permit,'cancelled')
  }
})
test('crew conflict before opening cancels a booking without duplicating residents',()=>{
  const busy=people.map(r=>r.id==='p0005'?{...r,shift:[1000,1200]}:r)
  assert.equal(advance(new CityState(),busy,1,1080,false).permit,'cancelled')
})
test('direction, boarding and island exit all matter',()=>{
  const c=new CityState(),s=advance(c,people,1,1080,false)
  s.present.push('player')
  advance(c,people,1,1230,false)
  const t={path:{south:true},boarded:true,state:{at:1}}
  ride(c,[t],false)
  assert.equal(s.train,-1)
  t.path.south=false
  ride(c,[t],false)
  t.boarded=false
  ride(c,[t],true)
  assert.equal(s.trip,'pending')
  t.boarded=true
  ride(c,[t],false)
  t.state.at=0
  ride(c,[t],true)
  assert.equal(s.trip,'pending')
  t.boarded=false
  ride(c,[t],true)
  assert.equal(s.trip,'arrived')
})
