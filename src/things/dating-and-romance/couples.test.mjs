import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {fixture} from '../phone-network-and-numbers/fixture.ts'
import {network} from '../phone-network-and-numbers/network.ts'
import {routing} from '../phone-network-and-numbers/routing.ts'
import {createResidents} from '../resident-model/index.ts'
import {relationships} from '../relationships/index.ts'
import {messaging} from '../messaging-backend/index.ts'
import {accepts,dating} from './index.ts'
import {couple,couples,known,setup} from '../../../tools/things/dating-and-romance/couples.mjs'
const town=JSON.parse(readFileSync('public/assets/population.json','utf8'))
const game={phoneQA:{fixture,isolated:network,provider:routing},homes:{town},residents:{isolated:createResidents},
  relationshipProbe:{reset:relationships},messagingQA:{reset:messaging},datingQA:{reset:dating}}
for(const [n,modes] of Object.entries(couples))for(const mode of modes)
  test('trial '+n+' '+mode,()=>assert.ok(couple(Number(n),mode,game)))

const A='player',B='p0003',C='p0004',U=Date.parse('2026-09-17T21:03:00Z'),M=60000
const point={key:'outside',level:0,x:461.62,y:11.42875,z:-688.55}
const same=(a,b,what)=>assert.deepEqual(a,b,what)
function world(t,options){
  const x=setup(game,'saves',same,options)
  t.after(()=>x.close())
  return x
}
// An invitation for 17:33, sent at 1000 ms and accepted at 2518 ms.
function invited(t){
  const x=world(t,{ties:known(A,B,[2,3,1,0,0]),grants:true}),draft=x.d.planner(A,B)
  draft.select({activity:'a walk',place:'308 Lester Street',point,start:U+30*M,end:U+60*M,alternatives:[U+90*M]})
  x.advance(1000);assert.equal(draft.send(),'committed')
  return x
}
function finishes(x){
  const [e,...rest]=x.d.evenings(A)
  same([e.status,rest],['booked',[]])
  same([x.score(A,B),x.score(B,A)],[[3,5,1,0,0],[3,4,1,0,0]],'one promise')
  x.advance(30*M);assert.equal(x.d.date(A,B).status,'kept')
  x.advance(60*M);same(x.d.evenings(A).map(e=>e.status),['completed'])
  same([x.score(A,B),x.score(B,A)],[[4,7,2,0,0],[4,6,2,2,0]],'one completed date')
}

test('a booked date comes back once when dating lost its own save',t=>{
  const x=invited(t),before=structuredClone(x.d.save())
  x.advance(2518)
  const key=x.d.date(A,B).key
  x.reload(before)
  assert.equal(x.d.date(A,B)?.key,key)
  finishes(x)
})
test('a booked date comes back once when dating has no save at all',t=>{
  const x=invited(t)
  x.advance(2518);x.reload(null)
  for(const a of [A,B])x.change(a)
  finishes(x)
})
test('an invitation sent just before a reload is still read, answered and booked once',t=>{
  const x=invited(t)
  x.reload()
  x.advance(1918);assert.equal(x.msg.save().lines[0].read,U+1918)
  x.advance(2518);assert.equal(x.d.date(A,B)?.status,'booked')
  x.reload()
  finishes(x)
})
test('a booked date stays single when messaging wakes from before the answer',t=>{
  const x=invited(t),history=structuredClone(x.msg.save())
  x.advance(2518);x.reload(x.d.save(),history)
  x.advance(2519);x.advance(10*M)
  assert.equal(x.msg.save().plans[0].seats[0].status,'booked')
  finishes(x)
})
test('a date lost by both saves frees the evening without blame',t=>{
  const x=invited(t)
  x.advance(2518)
  const book=structuredClone(x.d.save()),empty=structuredClone(x.msg.save())
  empty.plans=[];empty.lines=[];empty.drafts=[];empty.turns=[];empty.receipts=[];empty.revision=0
  x.reload(book,empty)
  x.advance(62*M)
  same(x.d.evenings(A).map(e=>e.status),['cancelled'])
  same([x.score(A,B),x.score(B,A)],[[3,5,1,0,0],[3,4,1,0,0]])
})
test('a milestone 1 save keeps its choices and gains an empty record',t=>{
  const x=world(t,{ties:known(A,B,[2,3,1,0,0])}),old=structuredClone(x.d.save())
  delete old.couples
  assert.equal(accepts(old),true)
  x.reload(old)
  assert.equal(x.d.status(A).activity,'walks');same(x.d.evenings(A),[]);assert.equal(x.d.together(A),undefined)
})
test('broken agreements and dates are refused, never half loaded',t=>{
  const x=invited(t)
  x.advance(2518)
  const good=x.d.save()
  assert.equal(accepts(good),true)
  const k=Object.keys(good.couples.dates)[0],pact={a:A,b:B,since:U,contact:U,together:U,slow:{[A]:false,[B]:false},requests:[]}
  for(const spoil of [b=>{b.dates[k].status='maybe'},b=>{b.dates[k].end=b.dates[k].start},b=>{b.dates[k].guest=b.dates[k].host},
    b=>{b.dates.other=b.dates[k]},b=>{delete b.dates[k].point},b=>{b.pacts.x=pact},b=>{b.pacts[JSON.stringify([B,A].sort())]={...pact,slow:{}}},
    b=>{b.pacts[JSON.stringify([A,B].sort())]=pact;b.pacts[JSON.stringify([A,C].sort())]={...pact,b:C,slow:{[A]:false,[C]:false}}},
    b=>{b.effects=[{key:'x',kind:'gift',actor:A,subject:B,at:U}]},b=>{b.moves.x={key:'x',mover:A,partner:A,home:'h',occupants:[],effective:U,status:'agreed'}}]){
    const bad=structuredClone(good);spoil(bad.couples)
    assert.equal(accepts(bad),false,String(spoil))
  }
})
test('an agreement the relationship record never confirmed is dropped, and a confirmed one is adopted',t=>{
  const x=world(t,{ties:known(B,C,[3,3,1,4,0])})
  x.d.raise(B,C,{kind:'agreement'},()=>true,()=>{})
  const before=structuredClone(x.d.save())
  x.advance(567)
  const agreed=structuredClone(x.d.save())
  assert.equal(x.d.partner(B),C)
  x.reload(before)
  same([x.d.partner(B),x.d.partner(C),Object.keys(x.d.save().couples.pacts).length],[C,B,1])
  const y=world(t,{ties:known(B,C,[3,3,1,4,0])})
  y.reload(agreed)
  same([y.d.partner(B),y.d.partner(C),y.d.save().couples.pacts],[undefined,undefined,{}])
})
for(const [liking,trust,answer] of [[2,1,'no'],[3,0,'no'],[3,1,'yes']])
  test('an ex at '+liking+' liking and '+trust+' trust says '+answer+' to trying again',t=>{
    function apart(){
      // Ending it costs each of them 2 liking and clears the romance.
      const x=world(t,{ties:known(A,B,[3,liking+2,trust,4,0],'partners')})
      x.partners(A,B,U)
      x.advance(1000);assert.equal(x.d.issue(A,'end',B),'committed')
      same([x.score(A,B),x.score(B,A)],[[3,liking,trust,0,0],[3,liking,trust,0,0]])
      x.reload();assert.equal(x.d.partner(A),undefined)
      assert.equal(x.d.canAsk(B,A),false,'nobody asks the player first')
      return x
    }
    function hears(x,start){
      const said=[],at=x.clock.now().instant-U
      assert.equal(start(v=>said.push(v)),true)
      x.advance(at+566);same(said,['heard'])
      x.advance(at+567)
      assert.equal(x.d.partner(A),undefined)
      return said[1]
    }
    const out=apart()
    assert.equal(hears(out,reply=>out.d.ask(A,B,()=>true,reply)),answer)
    assert.equal(out.d.canAsk(B,A),true,'the player brought it up')
    assert.equal(out.d.canAsk(A,B,{kind:'invite'}),answer==='yes','one refusal is enough')
    const walk=apart(),draft=walk.d.planner(A,B)
    draft.select({activity:'a walk',place:'308 Lester Street',point,start:U+30*M,end:U+60*M,alternatives:[]})
    walk.advance(1200)
    assert.equal(hears(walk,reply=>walk.d.raise(A,B,{kind:'invite',terms:draft.terms()},()=>true,reply)),answer)
    assert.equal(!!walk.d.date(A,B),answer==='yes')
    // Being exclusive again takes new dates first, however much they like you.
    const again=apart()
    assert.equal(hears(again,reply=>again.d.raise(A,B,{kind:'agreement'},()=>true,reply)),'no')
  })
test('a date agreed out loud needs no phone, blocks the same half hour and survives a reload',t=>{
  const x=world(t,{ties:known(A,B,[2,3,1,0,0])}),said=[]
  const draft=x.d.planner(A,B)
  draft.select({activity:'a chat',place:'308 Lester Street',point,start:U+30*M,end:U+60*M,alternatives:[U+90*M]})
  assert.equal(x.d.raise(A,B,{kind:'invite',terms:draft.terms()},()=>true,v=>said.push(v)),true)
  x.advance(567)
  same([said,x.msg.save().lines],[['heard','yes'],[]])
  assert.equal(x.d.date(A,B).spoken,true)
  assert.equal(x.msg.free(B,{start:U+30*M,end:U+60*M}),false)
  assert.equal(x.msg.free(B,{start:U+60*M,end:U+90*M}),true)
  x.advance(20*M);x.reload();x.advance(45*M);x.reload()
  assert.equal(x.d.date(A,B).status,'kept')
  x.advance(60*M);x.reload();x.advance(61*M)
  same(x.d.evenings(A).map(e=>e.status),['completed'])
  // No text was answered, so only the promise and the date count. B likes
  // walks, and this was a chat.
  same([x.score(A,B),x.score(B,A)],[[3,6,2,0,0],[3,5,2,0,0]])
})
test('an invitation a resident is still typing survives a reload and arrives once',t=>{
  const x=world(t,{ties:known(A,B,[2,3,1,0,0]),grants:true})
  assert.equal(x.d.ask(A,B,()=>true,()=>{},true),true)
  x.advance(567);x.d.update()
  const offers=()=>x.msg.save().lines.filter(l=>l.offer)
  // Invitations wait for the quarter hour, here 17:15, and take 3604 ms.
  x.advance(12*M+1000)
  assert.equal(x.msg.save().turns.find(v=>v.actor===B)?.stage,'typing')
  x.reload()
  same(offers(),[])
  for(let i=13;i<=20;i++){x.advance(i*M);x.d.update()}
  same(offers().map(l=>[l.from,l.to,l.sent]),[[B,A,U+12*M+1000+3604]])
})
test('a request lost before it was sent is texted again, once',t=>{
  const x=world(t,{ties:known(A,B,[3,20,9,4,0],'partners'),grants:true})
  // Two days of silence end one minute into the trial.
  x.partners(A,B,U-2*86400000+M)
  const request=()=>x.d.save().couples.pacts[JSON.stringify([A,B].sort())].requests[0]
  x.advance(M)
  const history=structuredClone(x.msg.save())
  x.d.update()
  assert.ok(request().topic);assert.equal(request().delivered,undefined)
  x.reload(x.d.save(),history)
  // The next free minute sends it. Texts take 2052 ms to write.
  for(let i=2;i<=40;i++){x.advance(i*M);x.d.update()}
  assert.equal(x.msg.save().lines.filter(l=>l.from===B&&!l.offer).length,1)
  assert.equal(request().delivered,U+2*M+2052)
  assert.equal(x.msg.save().topics.filter(o=>o.fact.kind==='attention').length,1)
})
