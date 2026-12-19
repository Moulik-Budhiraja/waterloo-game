import test from 'node:test'
import assert from 'node:assert/strict'
import town from '../../../public/assets/population.json' with {type:'json'}
import {createResidents} from '../../../src/things/resident-model/index.ts'
import {relationships} from '../../../src/things/relationships/index.ts'
import {Perception} from '../../../src/things/perception/index.ts'
import {createClock} from '../../../src/things/game-clock/index.ts'
import {fixture,people} from '../../../src/things/reputation-and-gossip/fixture.ts'
import {network,validNews} from '../../../src/things/reputation-and-gossip/news.ts'
const {Nora,Ivo,Maya,Bea}=people
function setup(mode='staff'){
 const clock=createClock(Date.parse('2026-10-13T17:00Z')),r=createResidents(0,town),p=new Perception()
 p.attach(r)
 const ties=relationships(r),make=saved=>network(r,p,ties,clock,saved,()=>{})
 const n=make(),q=fixture({player:{elapsed:0},onCleanup(){}},r,p,n)
 q.roster(mode)
 return {q,n,make,ties}
}
test('relay survives a missing network checkpoint and a half-read restarts from zero',()=>{
 const {q,n,make,ties}=setup()
 const before=ties.read(Nora,Bea)
 q.incident('robbery')
 const partial=q.run(3781)
 assert(validNews(partial))
 q.run(3782)
 const recovered=make(partial)
 recovered.advance(partial.now+1729)
 assert.equal(recovered.topics(Bea).length,0)
 recovered.advance(partial.now+1730)
 assert.deepEqual(recovered.topics(Bea).map(a=>a.handle),n.topics(Bea).map(a=>a.handle))
 assert.deepEqual(ties.read(Nora,Bea),before)
 assert.equal(recovered.standing(q.key('staff'),'player',Bea).points,-4)
})
test('interrupted exposure, membership loss, return and stale roster',()=>{
 const {q,n}=setup()
 q.incident('robbery')
 q.run(3781);n.device(Bea,{online:false});q.run(5000);n.device(Bea,{online:true})
 assert.equal(q.run(6729).accounts.length,1)
 assert.equal(q.run(6730).accounts.length,2)
 const rows=n.save().registries[0].rows
 assert.equal(n.groups('fixture',2,[]),'committed')
 assert.equal(n.groups('fixture',1,rows),'stale')
 assert.equal(n.groups('fixture',3,rows),'committed')
 assert.equal(q.opinion(Bea,'staff').points,0)
 assert.equal(q.news(Bea).length,1)
})
test('malformed parents, chronology, audiences and duplicates cannot revive a read',()=>{
 const {q,n}=setup('feed')
 q.incident('fight');q.run(90*60000+1730)
 assert(validNews(n.save()))
 for(const mutate of [
  s=>s.accounts.at(-1).path.push(Nora),s=>s.accounts[1].learned=0,
  s=>s.sends[0].readers.splice(0),s=>s.accounts.push(s.accounts[1]),s=>s.origins[0].act='arbitrary',
  s=>s.sends[1].parent=s.accounts[2].handle,s=>s.inbox[1].read=-1
 ]){
  const bad=n.save();mutate(bad);assert.equal(validNews(bad),false)
 }
 assert.deepEqual([Ivo,Maya,Bea].map(id=>n.topics(id)[0].depth),[1,2,3])
 assert.equal(q.revoke(),'committed')
 assert.equal(q.revoke(),'duplicate')
 assert.equal(n.topics(Nora)[0].identified,true)
 assert.equal(n.topics(Bea)[0].identified,false)
 assert.equal(n.topics(Bea)[0].act,'fight')
})
test('transient refusal retries with the same key and a permanent refusal stops',()=>{
 const {n,q}=setup()
 const attempts=[]
 const remove=n.channel('thread',{reserve:()=>true,send(m){attempts.push(m.key);return attempts.length===1?'retry':'refused'},
  subscribe:()=>()=>{},cancel(){},recover(){}})
 q.incident('robbery');q.run(1800000)
 assert.equal(attempts.length,2);assert.equal(attempts[0],attempts[1])
 assert.equal(n.topics(Bea).length,0)
 remove();remove();n.stop();n.stop()
})
test('one continuous spoken phrase carries the act without the video, with no loops',()=>{
 const {q,n}=setup('floor')
 q.incident('fight')
 const speaker={world:'offsite-gossip',x:0,y:0,z:-3,yaw:Math.PI}
 const listener={...speaker,z:0,yaw:0}
 assert(n.conversation(Nora,Ivo))
 q.run(500);n.sampleConversation(Nora,speaker,listener)
 q.run(999);n.sampleConversation(Nora,speaker,listener)
 assert.equal(n.topics(Ivo).length,0)
 q.run(1000);n.sampleConversation(Nora,speaker,listener)
 assert.equal(n.topics(Ivo)[0].identified,false)
 assert.equal(n.topics(Ivo)[0].place,'Bar door')
 assert(!n.conversation(Ivo,Nora,'',true))
 q.run(1700);n.sampleConversation(Nora,speaker,listener)
 assert(n.conversation(Nora,Maya))
 q.run(2200);n.sampleConversation(Nora,speaker,{...listener,z:3.001})
 q.run(2700);n.sampleConversation(Nora,speaker,listener)
 assert.equal(n.topics(Maya).length,0)
 assert(validNews(n.save()))
})
test('distinct episodes clamp once and corrections recompute the raw sum',()=>{
 const {q,n}=setup()
 for(const act of ['robbery','robbery','shove'])assert.equal(q.incident(act),'committed')
 assert.equal(q.opinion(Nora,'staff').points,-8)
 assert.equal(q.opinion(Bea,'staff').points,0)
 assert.equal(n.correct('gossip-fixture','1'),'committed')
 assert.equal(q.opinion(Nora,'staff').points,-6)
 assert.equal(n.correct('gossip-fixture','1'),'duplicate')
 assert.equal(n.correct('gossip-fixture','2'),'committed')
 assert.equal(q.opinion(Nora,'staff').points,-2)
 for(const act of ['rescue','favour'])assert.equal(q.incident(act),'committed')
 assert.equal(q.opinion(Nora,'staff').points,4)
 assert.equal(q.opinion(Nora,'staff').band,'trusted')
 assert(validNews(n.save()))
})
test('a block at the original author survives two authorised reshares',()=>{
 const {n,q}=setup('feed')
 n.device(Bea,{block:[Nora]})
 q.incident('fight')
 q.run(90*60000+1730)
 assert.deepEqual(n.topics(Bea),[])
 assert.equal(n.topics(Maya)[0].depth,2)
 assert.equal(n.conversation(Maya,Bea,'',true),false)
})
