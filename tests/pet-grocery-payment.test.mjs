import test from 'node:test'
import assert from 'node:assert/strict'
import {household,command,advance} from '../src/care.ts'
import {PetWalk} from '../src/pet-walk.ts'

function missedWalk(cents){
  const s=household(),attempts=[],notices=[]
  s.money.player=4500 // Care's last snapshot can differ from the live wallet.
  for(const key of ['talk','offer','promise'])assert.ok(command(s,key,s.revision))
  const dist=[0,1,2,3,4,5,6]
  advance(s,60,dist,false,false)
  advance(s,1,dist,false,false)
  assert.equal(s.phase,'covered')
  assert.equal(s.missed,true)
  const city={
    data:{cash:cents/100},accept:false,
    record(message,amount,party){
      attempts.push([amount,party])
      if(!this.accept)return false
      this.data.cash+=amount
      return true
    }
  }
  const walk=Object.assign(Object.create(PetWalk.prototype),{
    s,city,crowd:{dogs:{available:()=>true}},visible:()=>true,permitted:()=>true,save(){},
    notify:text=>notices.push(text.key)
  })
  const offer=walk.offer({})
  assert.equal(offer.pet,'groceries')
  return {s,city,attempts,offer,notices}
}

test('refused grocery payment preserves the missed walk and permits exactly one paid retry',()=>{
  const {s,city,attempts,offer,notices}=missedWalk(2000)
  const before=structuredClone(s)
  offer.perform()
  assert.deepEqual(attempts,[[-6.5,'grocer']])
  assert.deepEqual(notices,['pet-walk.notice.grocery-payment-failed'])
  notices.length=0
  assert.equal(city.data.cash,20)
  assert.deepEqual(s,before)

  city.accept=true
  offer.perform()
  assert.deepEqual(notices,[])
  assert.equal(city.data.cash,13.5)
  assert.equal(s.revision,before.revision+1)
  assert.equal(s.inventory.groceries,1)
  assert.equal(s.repair,true)
  assert.equal(s.people.Jules.shopping,-1)
  assert.equal(s.money.grocer,650)
  assert.equal(s.money.player,1350)
  const paid=structuredClone(s)
  city.data.cash=18
  offer.perform()
  assert.deepEqual(attempts,[[-6.5,'grocer'],[-6.5,'grocer']])
  assert.deepEqual(notices,[])
  assert.equal(city.data.cash,18)
  assert.deepEqual(s,paid)
})

test('insufficient grocery funds leave care unchanged without attempting payment',()=>{
  const {s,city,attempts,offer,notices}=missedWalk(649)
  const before=structuredClone(s)
  city.accept=true
  offer.perform()
  assert.deepEqual(attempts,[])
  assert.deepEqual(notices,['pet-walk.notice.grocery-cash-short'])
  assert.equal(city.data.cash,6.49)
  assert.deepEqual(s,before)
})
