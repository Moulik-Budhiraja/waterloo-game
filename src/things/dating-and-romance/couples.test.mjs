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

// Each ending: the older moment it follows, how it happens, and how a thread
// that missed it closes.
const D='p0001',DAY=86400000,apart=a=>a===B?{point:{...point,x:point.x+50},connected:true}:{point,connected:true}
const endings={
  completed:['kept',x=>x.advance(60*M),'completed'],
  parted:['kept',x=>{x.advance(40*M);assert.equal(x.d.issue(A,'leave',B,undefined,{key:x.d.date(A,B).key}),'committed')},'cancelled'],
  missed:['booked',x=>{x.state.at=apart;x.advance(46*M)},'missed'],
  cancelled:['booked',x=>{x.command('send',A,B,{plan:1,guest:B,decision:'cancel'});x.advance(5000)},'cancelled'],
  withdrawn:['booked',x=>{x.command('send',B,A,{plan:1,decision:'withdraw'});x.advance(5000)},'cancelled']}
const snap=x=>[structuredClone(x.d.save()),structuredClone(x.msg.save())]
for(const older of ['messaging','dating'])for(const [status,[from,run,thread]] of Object.entries(endings))
  test('a '+status+' date stays finished when the '+older+' save is older',t=>{
    const x=invited(t)
    x.advance(2518);if(from==='kept')x.advance(30*M)
    assert.equal(x.seat(),from)
    const [book,history]=snap(x)
    run(x)
    const [book2,history2]=snap(x),scores=[x.score(A,B),x.score(B,A)]
    same([x.d.evenings(A).map(e=>e.status),x.seat()],[[status],['withdrawn','missed','completed'].includes(status)?status:'cancelled'])
    x.state.at=()=>({point,connected:true});x.state.released.length=0
    x.reload(older==='dating'?book:book2,older==='messaging'?history:history2)
    // Settled within a minute, not when the evening would have been over.
    x.advance(x.clock.now().instant-U+M)
    same([x.d.evenings(A).map(e=>e.status),x.d.date(A,B)],[[status],undefined])
    assert.equal(x.seat(),older==='messaging'?thread:status==='parted'?'cancelled':status)
    if(older==='messaging')same([...new Set(x.state.released)].sort(),[B,A],'both trips end')
    same([x.score(A,B),x.score(B,A)],scores,'scored once')
    // Nothing is left open, so they can go out again the next day.
    x.advance(20*60*M)
    const next=x.d.planner(A,B)
    next.select({activity:'a walk',place:'308 Lester Street',point,start:U+22*60*M,end:U+22*60*M+30*M,alternatives:[]})
    x.advance(20*60*M+1000);assert.equal(next.send(),'committed')
    for(let i=0;i<2;i++){x.reload();assert.equal(accepts(x.d.save()),true)}
    same([x.d.evenings(A).filter(e=>e.status===status).length,x.score(A,B),x.score(B,A)],[1,...scores])
  })
test('a date called off by blocking somebody is only called off once when messaging is older',t=>{
  const x=invited(t)
  x.advance(2518)
  const [,history]=snap(x)
  assert.equal(x.d.issue(A,'block',B),'committed');x.advance(M)
  assert.equal(x.d.evenings(A)[0].status,'cancelled')
  x.reload(x.d.save(),history);x.advance(2*M)
  assert.equal(x.seat(),'cancelled')
  assert.equal(accepts(x.d.save()),true);x.reload()
  same(x.d.evenings(A).map(e=>e.status),['cancelled'])
})
test('a parent never moves out and leaves children alone. Their partner moves in instead',t=>{
  const age=new Map(town.people.map(p=>[p.id,p.age]))
  const homes=town.households.filter(h=>!h.members.includes(D)&&h.members.filter(m=>age.get(m)>=18).length===1&&h.members.some(m=>age.get(m)<18))
  assert.ok(homes.length>40)
  for(const house of homes.slice(0,3)){
    const parent=house.members.find(m=>age.get(m)>=18),x=world(t,{ties:known(D,parent,[6,8,6,6,0],'partners')})
    x.change(parent);x.partners(D,parent,U-14*DAY,U)
    // Whoever brings it up, the children keep an adult.
    for(const [a,b] of [[D,parent],[parent,D]])same([x.d.home(a,b)?.mover,x.d.home(a,b)?.home],[D,house.id])
    const offer=x.d.home(D,parent),said=[]
    assert.equal(x.d.raise(D,parent,{kind:'move',offer},()=>true,v=>said.push(v)),true)
    x.advance(567);x.advance(2*M)
    same([said,x.r.get(parent).household,x.r.get(D).household],[['heard','yes'],house.id,house.id])
    x.close()
  }
})
test('two people who each live alone with children stay where they are',t=>{
  const age=new Map(town.people.map(p=>[p.id,p.age]))
  const [one,two]=town.households.filter(h=>h.members.filter(m=>age.get(m)>=18).length===1&&h.members.some(m=>age.get(m)<18))
    .map(h=>h.members.find(m=>age.get(m)>=18))
  const x=world(t,{ties:known(one,two,[6,8,6,6,0],'partners')})
  x.change(one);x.change(two);x.partners(one,two,U-14*DAY,U)
  same([x.d.home(one,two),x.d.home(two,one)],[undefined,undefined])
})
const young=town=>{town.people.find(p=>p.id===B).age=17}
// Everything B says to the player of their own accord.
const texts=x=>x.msg.save().lines.filter(l=>l.from===B&&l.to===A).map(l=>l.intent)
test('a saved partner who reads as under 18 is no longer one, and nobody writes',t=>{
  const ties=known(A,B,[6,8,6,6,0],'partners'),x=world(t,{ties,grants:true})
  x.partners(A,B,U)
  const [book,history]=snap(x)
  function check(residents,talks,change){
    const y=world(t,{ties,grants:true,residents})
    y.f.advanceTo(U+1000);y.reload(book,history)
    change?.(y)
    for(let i=1;i<=3;i++){y.advance(i*DAY);y.d.update()}
    same([y.d.partner(A),y.d.partner(B),Object.keys(y.d.save().couples.pacts).length,texts(y)],talks?[B,A,1,['invite','attention']]:[undefined,undefined,0,[]])
    // Nothing is taken back, and it stays that way after another reload.
    same([y.score(A,B),y.score(B,A)],[[6,8,6,6,0],[6,8,6,6,0]])
    y.reload();same([y.d.partner(A),y.d.wants(B,A)],talks?[B,{kind:'talk',about:'contact'}]:[undefined,undefined])
  }
  check(undefined,true)
  check(young,false)
  // The same when the age changes or goes missing during play.
  for(const age of [17,null])check(undefined,false,y=>y.change(B,{age}))
})
test('news of a breakup is not sent once one of them reads as under 18',t=>{
  const ties=known(A,B,[6,8,6,6,0],'partners'),x=world(t,{ties,grants:true})
  x.partners(A,B,U);x.advance(1000)
  assert.equal(x.d.issue(B,'end',A),'committed')
  const [book,history]=snap(x)
  for(const [residents,sent] of [[undefined,['parting']],[young,[]]]){
    const y=world(t,{ties:known(A,B,[6,6,6,0,0]),grants:true,residents})
    y.f.advanceTo(U+2000);y.reload(book,history)
    for(let i=1;i<=5;i++){y.advance(i*M);y.d.update()}
    same([texts(y),y.d.parted(A).length],[sent,sent.length])
  }
})
test('a town save from before a breakup does not bring the couple back',t=>{
  const ties=known(A,B,[3,20,9,4,0],'partners'),x=world(t,{ties,grants:true})
  x.partners(A,B,U);x.advance(1000)
  assert.equal(x.d.issue(A,'end',B),'committed')
  same([x.score(A,B),x.score(B,A)],[[3,18,9,0,0],[3,18,9,0,0]])
  const [book,history]=snap(x),y=world(t,{ties,grants:true})
  y.f.advanceTo(U+2000);y.reload(book,history)
  for(let i=1;i<=3;i++){
    same([y.d.partner(A),y.d.partner(B),y.social.read(A,B).partner],[undefined,undefined,false])
    same([y.score(A,B),y.score(B,A)],[[3,18,9,0,0],[3,18,9,0,0]],'ended once')
    y.advance(i*M);y.d.update();y.reload()
  }
})
test('a dating save from before they got back together keeps the couple',t=>{
  const x=world(t,{ties:known(A,B,[3,20,9,4,0],'partners'),grants:true})
  x.partners(A,B,U);x.advance(1000)
  assert.equal(x.d.issue(A,'end',B),'committed')
  const [book]=snap(x)
  for(let i=1;i<=2;i++)same(x.social.apply('again'+i,1,{[B]:x.r.get(B).revision},[{kind:'date',actor:A,subject:B,minute:x.r.minute(),receipt:'again'+i,fact:'again'+i,
    eligible:true,related:false,ages:[21,x.r.get(B).age],consent:[true,true],interested:[true,true]}]).status,'committed')
  const said=[]
  assert.equal(x.d.raise(A,B,{kind:'agreement'},()=>true,v=>said.push(v)),true)
  x.advance(2000);same([said,x.d.partner(A)],[['heard','yes'],B])
  const scores=[x.score(A,B),x.score(B,A)],[together]=snap(x)
  for(const save of [undefined,book]){
    x.reload(save??x.d.save())
    same([x.d.partner(A),x.d.partner(B),x.score(A,B),x.score(B,A)],[B,A,...scores])
  }
  // Nor does a town save from before both undo it.
  const y=world(t,{ties:known(A,B,[3,20,9,4,0],'partners'),grants:true})
  y.f.advanceTo(U+3000);y.reload(together)
  same([y.d.partner(A),y.d.partner(B)],[B,A])
})
// Every step this milestone adds asks for two adults itself, so none of them
// leans on a check somewhere else.
for(const age of [17,null,18]){
  const ok=age===18,who=ok?'an 18-year-old':age?'a 17-year-old':'somebody of unknown age'
  const walk={activity:'a walk',place:'308 Lester Street',point,start:U+30*M,end:U+60*M,alternatives:[]}
  const close=(t,label)=>world(t,{ties:known(A,B,[6,8,6,6,0],label),grants:true})
  test(who+(ok?' can':' cannot')+' be asked out in person, by text or through a match',t=>{
    for(const matched of [false,true]){
      const x=close(t),on={enrolled:true,publish:true,open:true,prompt:true}
      if(matched){
        x.change(A,on);x.change(B,on)
        same([x.d.issue(A,'like',B),x.d.issue(B,'like',A)],['committed','committed'])
      }
      x.change(B,{...matched?on:{},age})
      const draft=x.d.planner(A,B)
      draft.select(walk);x.advance(1000)
      same([[A,B],[B,A]].map(([a,b])=>x.d.canAsk(a,b,{kind:'invite'})),[ok,ok])
      assert.equal(draft.send()==='committed',ok)
      assert.equal(x.msg.save().lines.some(l=>l.offer),ok)
    }
  })
  test(who+(ok?' keeps':' loses')+' a date that was already booked',t=>{
    const x=invited(t)
    x.advance(2518);x.change(B,{age});x.advance(30*M)
    assert.equal(x.seat(),ok?'kept':'cancelled')
  })
  test(who+(ok?' can':' cannot')+' become a partner or share a home',t=>{
    const x=close(t)
    x.change(B,{age})
    same(x.d.wants(B,A),ok?{kind:'agreement'}:undefined)
    // Asked in the same minute, before a saved partnership is looked at again.
    const y=close(t,'partners')
    y.partners(A,B,U-14*DAY,U)
    const offer=y.d.home(A,B)
    assert.ok(offer)
    y.change(B,{age})
    same([y.d.home(A,B)?.mover,y.d.canAsk(A,B,{kind:'move',offer})],ok?[offer.mover,true]:[undefined,false])
  })
}
test('an invitation nobody can send holds up no other text when dating is missing',t=>{
  const x=world(t,{ties:known(A,B,[2,3,1,0,0]),grants:true})
  assert.equal(x.d.ask(A,B,()=>true,()=>{},true),true)
  x.advance(567);x.d.update();x.advance(12*M+1000)
  // B has written it, but has no signal.
  x.state.online=a=>a!==B
  x.advance(12*M+9000)
  const invite=()=>x.msg.save().lines.find(l=>l.offer)
  same([invite().from,invite().sent],[B,undefined])
  x.d.stop();x.state.online=()=>true
  const now=x.clock.now().instant
  x.msg.attach('shifts',{current:()=>true,answer:()=>({}),subscribe:()=>()=>{},reserve:q=>({key:q.key,status:'booked',receipt:q.key}),recover:()=>undefined})
  assert.equal(x.msg.publish({kind:'shift',source:'shifts',key:'till',revision:1,evidence:'e',speaker:B,audience:[A],site:'Plaza',job:'till',
    workers:[{id:A,eligible:true,qualified:true,available:true,freeAt:now}],observed:now,start:now+DAY/2,until:now+DAY/2,end:now+DAY/2+4*60*M}).status,'committed')
  x.advance(14*M)
  const shift=x.msg.save().lines.find(l=>l.intent==='shift')
  same([shift?.from,shift?.sent,invite().sent],[B,now+3604,undefined])
  // Nor does it stop them answering a question.
  x.command('send',A,B,{intent:'location'});x.advance(15*M)
  const asked=x.msg.save().lines.find(l=>l.intent==='location'&&l.from===A)
  assert.ok(x.msg.save().lines.find(l=>l.from===B&&l.parent===asked.id)?.sent)
})
