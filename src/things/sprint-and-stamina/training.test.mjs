import test from 'node:test'
import assert from 'node:assert/strict'
import {Reserve,accepts} from './account.ts'
import {resolve} from '../localized-text-system/index.ts'

const tick=(tick,mode,metres=1)=>({generation:1,tick,mode,drive:1/120,duration:1/120,metres})
const token=sequence=>({sequence,generation:1,session:1,player:'player'})
test('only bounded practice persists and both catalogue languages resolve',()=>{
  for(const practiceMetres of [-1,Infinity,NaN,17501,null,'0'])assert(!accepts({practiceMetres}))
  assert(!accepts({practiceMetres:1,gate:true}))
  for(const practiceMetres of [0,174.999,175,17499.999,17500]){
    assert(accepts({practiceMetres}))
    const r=new Reserve(1)
    r.reset(undefined,practiceMetres)
    assert.equal(r.read().F,Math.floor(practiceMetres/175))
    assert.equal(r.read().fraction,1)
  }
  for(const lang of ['en-CA','fr-CA']){
    for(const [key,args,text] of [['name',{},'Endurance'],['points',{points:54},'54/100']]){
      const v=resolve({key:'sprint-and-stamina.training.'+key,args},lang)
      assert.equal(v.text,text);assert(!v.fallback)
    }
  }
})
test('the crossing interval charges the opening rate and gives one change',()=>{
  const r=new Reserve(1),events=[]
  r.reset(undefined,174)
  r.subscribe(e=>events.push(e.kind))
  r.commit(tick(1,'sprint'))
  assert.deepEqual(events,['effort','fitnessChanged','changed'])
  assert.equal(r.read().current,100-20/120)
  assert.equal(r.read().D,20*2**(-1/25))
  r.reset(undefined,17499)
  events.length=0
  r.commit(tick(1,'run'));r.commit(tick(2,'run'))
  assert.equal(r.read().current,200)
  assert.equal(r.read().practiceMetres,17500)
  assert.equal(events.filter(e=>e==='fitnessChanged').length,1)
})
test('tired swimming trains, neutral water and gated feet do not',()=>{
  const r=new Reserve(1)
  r.reset(0,87.5)
  r.commit(tick(1,'sprint'))
  r.commit(tick(2,'normal',0))
  for(let i=3;i<=3602;i++)r.commit(tick(i,'normal'))
  assert.equal(r.read().practiceMetres,175)
})
test('fitness receipts are exclusive, clipped and cannot replay',()=>{
  const r=new Reserve(1,()=>1)
  assert.throws(()=>r.channels.bind('food-and-drink-effects','fitness'))
  const h=r.channels.bind('fitness-skills','fitness')
  assert(h.adjust('practice',NaN,token(0)).reason)
  assert.equal(h.adjust('practice',101,token(0)).amount,100)
  assert.equal(r.read().D,1.25)
  assert(h.adjust('practice',-1,token(0)).reason)
  assert.equal(h.adjust('practice',-50,token(1)).amount,-50)
  assert.equal(r.read().current,150)
  assert.equal(r.read().R,45)
})
