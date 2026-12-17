import test from 'node:test'
import assert from 'node:assert/strict'
import {fasten,household,advance,command,pet,interrupt,meeting} from '../src/care.ts'

// Surveyed cumulative distances from the west court entrance.
const dist=[0,5.7392,51.8636,53.358,60.5132,62.0002,66.1622,67.6279,71.8006,73.4098,93.1003,102.5808]
function fixture(index=0){
 const s=household()
 s.index=index
 const act=k=>assert(command(s,k,s.revision),k)
 const step=(dt,forward=true,near=true,clear,aligned=true)=>advance(s,dt,dist,forward,near,clear,aligned)
 const take=()=>{
  act('take');step(2,true,true,undefined,false)
  assert.equal(pet(s).handler,'Mina')
  step(1.51);step(.56,false)
  assert.equal(pet(s).handler,'player')
 }
 const lose=()=>{take();step(45);act('bag');step(10);act('report')}
 for(const k of ['offer','promise','take'])assert(!command(s,k,s.revision))
 act('talk');act('offer');act('promise')
 return {s,act,step,take,lose}
}
for(const index of [0,1])for(const metres of [0,25,102.58,180,205]){
 test('Meet on the same path at '+metres+' m, dog '+index,()=>{
  const {s,act,step,take}=fixture(index)
  take();act('check')
  const speed=index?.72:1.28
  const target=metres/speed+(metres>103?2.7:0)
  step(target)
  if(s.bag){act('bag');step(target-s.t)}
  interrupt(s)
  step(300,true,true,()=>false)
  assert.equal(s.mina,0)
  const eta=meeting(s.t,dist.at(-1)/speed)
  if(metres===205)assert(eta<.3)
  step(eta+1.4)
  assert.equal(pet(s).handler,'player')
  step(.12)
  assert.equal(pet(s).handler,'Mina')
  assert.equal(s.mina,s.t)
 })
}
test('separate meal and walk, physical credit through completion',()=>{
 const {s,take,act,step}=fixture()
 take();act('check');step(45);act('bag');step(150)
 assert.equal(s.phase,'finishing');step(1.6);step(.6)
 act('water');act('assign')
 assert.equal(pet(s).meal,'due')
 assert(Math.abs(pet(s).left-559.72)<.01)
 step(4);assert(pet(s).left<556)
 act('meal');assert.equal(s.phase,'exercise')
 for(let i=0;i<7200;i++)step(.1)
 assert.equal(s.phase,'closed');assert.equal(pet(s).left,0)
 assert.equal(s.people.Mina.trust,63);assert.equal(pet(s).trust,52)
 assert.equal(s.inventory.waste,1)
})
test('late start refused, household and wallet charged once',()=>{
 const {s,step,act}=fixture()
 step(61);assert(!command(s,'take',s.revision))
 assert.deepEqual([s.people.Mina.study,s.people.Jules.shopping,s.people.Jules.meal],[1500,1560,2100])
 act('groceries');assert.equal(s.money.player,1350);assert(!command(s,'groceries',s.revision))
})
test('sighting interrupted, then quiet reunion',()=>{
 const {s,act,step,lose}=fixture()
 lose();step(55);act('sight');step(6);step(1,false,false);step(7)
 assert(!command(s,'tag',s.revision));step(1)
 const rev=s.revision;act('tag');assert(!command(s,'tag',rev))
 const unchanged=()=>assert.deepEqual([s.inventory.spare,pet(s).handler,s.people.Mina.trust,pet(s).trust],[2,'',50,44])
 step(.9);unchanged();assert(!fasten(s,0))
 step(.1,false,false);step(8);unchanged()
 assert(!fasten(s,0));act('tag');step(2)
 for(const gap of [NaN,1.01,.016])assert(!fasten(s,gap))
 unchanged()
 assert(fasten(s,.005));assert(!fasten(s,.005))
 assert.deepEqual([s.inventory.spare,pet(s).handler,s.people.Mina.trust,pet(s).trust],[1,'Mina',56,48])
})
test('centre keeps custody until proof survives reload',()=>{
 const {s,act,step,lose}=fixture()
 lose();step(121);act('intake');act('address')
 const saved=JSON.parse(JSON.stringify(s))
 assert.equal(pet(saved).handler,'centre')
 assert(command(saved,'vet',saved.revision));advance(saved,13,dist,false,false)
 assert.equal(saved.phase,'returned')
})
