import test from 'node:test'
import assert from 'node:assert/strict'
import {createShell,reach,withdraw,flight,thinking} from './index.ts'
import {lastKnock,targetPractice,fiveStep} from './rules.ts'
import {at,hit,steer,facing} from './patch.ts'
import {seed,sample} from './draws.ts'
import {Matrix4,PerspectiveCamera,Vector3} from 'three'

const patch=x=>({corner:{x,y:1,z:0},across:{x:.24,y:0,z:0},away:{x:0,y:0,z:-.24}})
const close=(a,b,e=1e-9)=>assert(Math.abs(a-b)<=e,a+' is not '+b)
function setup({skill=1,q=.1,lost,rank}={}){
  const asked=[],shell=createShell({skill:()=>skill,draw:question=>{asked.push(question);return q}}),log=[]
  const held=new Set()
  let refuse=false,gone=lost
  shell.registerGame(rank?{...lastKnock,rank}:lastKnock);shell.registerGame(targetPractice);shell.registerGame(fiveStep)
  shell.registerStation({id:'counter',generation:3,level:2,at:{x:0,y:1,z:0},games:['last-knock','target-practice','five-step'],
    places:[0,1,2].map(i=>({id:'s'+i,patch:patch(i)})),pairs:[[0,1],[1,2]],
    reserve:match=>{if(refuse)return;held.add(match);return ()=>held.delete(match)},lost:()=>gone})
  shell.subscribe(n=>log.push(n))
  let serial=0
  const send=(kind,more={})=>{
    const r=shell.read()
    return shell.input({kind,match:r?.match??'none',generation:r?.generation??0,station:3,turn:r?.turn??0,actor:'player',serial:++serial,...more})
  }
  // Steps of a 120 Hz frame, with the physical owner confirming each knock as it falls due.
  function run(seconds,gap=0){
    const until=shell.now()+seconds
    while(until-shell.now()>1e-9){
      shell.advance(Math.min(1/120,until-shell.now()))
      for(const who of ['player','partner']){
        const h=shell.hand(who),r=shell.read()
        if(h?.stage==='touch'&&gap!==null)shell.observeContact({match:r.match,generation:r.generation,actor:who,move:h.move,stroke:h.stroke,gap})
      }
    }
  }
  function ready(game='last-knock'){
    const m=shell.invite({station:'counter',game,places:game==='last-knock'?{player:0,partner:1}:{player:0}}).match
    assert(shell.enter(m).accepted);assert(shell.occupied(m).accepted);assert(shell.framed(m).accepted)
    return m
  }
  const knock=v=>{send('begin',{at:{u:.5,v}});run(.05);return send('release',{at:{u:.5,v}})}
  return {shell,log,held,asked,send,run,ready,knock,names:()=>log.map(n=>n.event),refuse:v=>{refuse=v},lose:v=>{gone=v}}
}

test('one knock contacts 16/30 s after release, withdraws 8/30 s later and passes the turn',()=>{
  const t=setup();t.ready()
  const start=t.shell.now()
  assert(t.send('begin',{at:{u:.5,v:.25}}).accepted);t.run(.1)
  assert(t.send('release',{at:{u:.5,v:.25}}).accepted);t.run(1)
  const one=t.log.filter(n=>n.event==='contact')
  assert.equal(one.length,1);close(one[0].time-start,.1+16/30);assert.deepEqual(one[0].shown,{count:1,target:7})
  const done=t.log.find(n=>n.event==='finish')
  close(done.time-start,.9)
  assert.deepEqual(t.names().slice(-7),['release','contact','commit','recovery','finish','turn','ready'])
  assert.equal(t.shell.read().actor,'partner')
})
test('a skilled partner thinks for 0.4 s, shows its hand for 0.1 s and knocks twice',()=>{
  const t=setup({skill:1});t.ready();t.knock(.25);t.run(reach+withdraw)
  const turn=t.log.findLast(n=>n.event==='turn')
  assert.equal(turn.actor,'partner')
  t.run(.4+.1+2*(reach+withdraw)+.01)
  const begin=t.log.findLast(n=>n.event==='begin'),release=t.log.findLast(n=>n.event==='release')
  close(begin.time-turn.time,.4);close(release.time-begin.time,.1)
  const taps=t.log.filter(n=>n.event==='contact'&&n.actor==='partner').map(n=>n.time-release.time)
  assert.equal(taps.length,2);close(taps[0],16/30);close(taps[1],24/30+16/30)
  assert.equal(t.shell.read().shown.count,3);assert.equal(t.shell.read().actor,'player')
})
test('thinking time and the lower choice follow skill, and equality is not enough',()=>{
  for(const [s,w] of [[0,1.2],[.5,.8],[1,.4]])close(thinking(s),w)
  const t=setup({skill:0,q:.25});t.ready();t.knock(.25);t.run(reach+withdraw+1.2+.1+reach+withdraw+.02)
  assert.equal(t.shell.read().shown.count,2)
})
test('the partner takes seven, then leaves six or three, then knocks more',()=>{
  const rank=count=>lastKnock.rank({count,turn:0,players:['a','b']},'a')[0]
  assert.deepEqual([0,1,2,3,4,5,6].map(rank),[1,2,2,1,2,2,1])
})
test('seven ends the game at its contact and names the winner once',()=>{
  const t=setup({skill:0,q:.9})
  const match=t.ready()
  for(const v of [.75,.75]){t.knock(v);t.run(2*(reach+withdraw)+1.3+reach+withdraw+.01)}
  assert.equal(t.shell.read().shown.count,6)
  // Two knocks would pass seven. Nothing lands and the turn stays.
  t.knock(.75);t.run(.01)
  assert.equal(t.log.findLast(n=>n.event==='miss').reason,'illegal');assert.equal(t.shell.read().shown.count,6)
  assert.deepEqual(t.shell.legal(match,'player'),[1])
  t.knock(.25);t.run(reach+.01)
  assert.equal(t.log.filter(n=>n.event==='result').length,1)
  t.run(1)
  const r=t.shell.receipt(match)
  assert.equal(r.winner,'player');assert.equal(r.shown.count,7);assert.equal(r.cause,'result')
  assert.equal(t.shell.read(),undefined);assert.equal(t.held.size,0)
  assert.equal(t.shell.leave(match),r);assert.equal(t.names().at(-1),'released')
})
test('the partner can land the seventh, and then they win',()=>{
  const t=setup({skill:1}),match=t.ready(),halves=[.25,.75]
  // One makes one, they make three, two makes five and they take the last two.
  for(let i=0;i<40&&t.shell.read();i++){if(t.shell.read().actor==='player'&&t.shell.read().phase==='ready')t.knock(halves.shift());t.run(.5)}
  const r=t.shell.receipt(match),taps=t.log.filter(n=>n.event==='contact')
  assert.equal(taps.length,7);assert.equal(r.contacts,7);assert.equal(r.cause,'result')
  assert.equal(taps.at(-1).actor,'partner');assert.equal(r.winner,'partner')
})
test('exactly half way counts as the far half',()=>{
  const t=setup();t.ready();t.knock(.5);t.run(2*(reach+withdraw)+.01)
  assert.equal(t.shell.read().shown.count,2)
  assert.deepEqual([.4999,.5].map(v=>lastKnock.pick({u:0,v})),[1,2])
})
test('a partner whose knock missed asks the same question again and cannot fish for a better answer',()=>{
  const t=setup(),match=t.ready();t.knock(.25);t.run(1)
  t.run(3,null);assert(t.log.some(n=>n.event==='miss'&&n.actor==='partner'));assert(t.asked.length>1)
  for(const q of t.asked)assert.deepEqual(q,[match,'partner',1,'choice'])
})
test('a partner with nothing to play stops the game instead of the page',()=>{
  const t=setup({rank:()=>[]}),match=t.ready();t.knock(.25);t.run(3)
  assert.equal(t.shell.read(),undefined);assert.equal(t.shell.receipt(match).cause,'provider');assert.equal(t.held.size,0)
})
test('looking away after the first of two knocks holds the second until the game is back',()=>{
  // On the way back, just off again, half way down and about to touch.
  for(const after of [.1,withdraw+.02,withdraw+reach/2,withdraw+reach-.001])for(const who of ['player','partner']){
    const t=setup(),match=t.ready();t.knock(who==='player'?.75:.25)
    while(t.log.findLast(n=>n.event==='contact')?.actor!==who)t.run(1/120)
    t.run(after)
    const count=t.shell.read().shown.count,turn=t.shell.read().turn,before=t.shell.hand(who).weight,name=who+' '+after
    t.shell.suspend(match,true)
    // The hand goes back from where it was. It does not jump.
    assert(Math.abs(t.shell.hand(who).weight-before)<1e-6,name+' jumped');t.run(5)
    assert.equal(t.shell.read().shown.count,count,name);assert.equal(t.shell.read().turn,turn,name);assert.equal(t.shell.hand(who).weight,0,name)
    const back=t.shell.now(),taps=()=>t.log.filter(n=>n.event==='contact'&&n.actor===who)
    t.shell.suspend(match,false);t.run(reach+.02)
    assert.equal(t.shell.read().shown.count,count+1,name);assert.equal(taps().length,2,name);close(taps()[1].time-back,reach)
    t.run(withdraw);assert.equal(t.shell.read().turn,turn+1,name)
  }
})
test('leaving after the first of two knocks keeps one and never invents the second',()=>{
  const t=setup(),match=t.ready();t.knock(.75);t.run(reach+withdraw/2)
  const r=t.shell.leave(match)
  assert.equal(r.shown.count,1);assert.equal(r.winner,'partner');assert.equal(r.cause,'quit')
  t.run(3);assert.equal(t.log.filter(n=>n.event==='contact').length,1);assert.equal(t.held.size,0)
  assert.equal(t.shell.leave(match),r)
})
test('leaving is accepted in every phase and gives both places back',()=>{
  const stops={
    invited:t=>t.shell.invite({station:'counter',game:'last-knock',places:{player:0,partner:1}}).match,
    approaching:t=>{const m=stops.invited(t);t.shell.enter(m);return m},
    framing:t=>{const m=stops.approaching(t);t.shell.occupied(m);return m},
    ready:t=>t.ready(),
    acting:t=>{const m=t.ready();t.send('begin',{at:{u:.5,v:.2}});return m},
    resolving:t=>{const m=t.ready();t.knock(.2);t.run(.1);return m},
    recovering:t=>{const m=t.ready();t.knock(.2);t.run(reach+.05);return m}
  }
  for(const [phase,enter] of Object.entries(stops)){
    const t=setup(),match=enter(t)
    assert.equal(t.shell.read().phase,phase)
    assert(t.shell.leave(match),phase)
    assert.equal(t.shell.read(),undefined,phase);assert.equal(t.held.size,0,phase)
    t.run(2);assert.equal(t.names().at(-1),'released',phase)
  }
  // And while the other player is thinking.
  const t=setup(),match=t.ready();t.knock(.2);t.run(1)
  assert.equal(t.shell.read().actor,'partner');t.shell.leave(match);assert.equal(t.shell.read(),undefined)
})
test('a knock further than 5 mm away, or that nobody saw, misses without using the turn',()=>{
  for(const gap of [.0051,-.0021,NaN,null]){
    const t=setup();t.ready();t.knock(.2);t.run(reach+withdraw+.02,gap)
    assert.equal(t.shell.read().shown.count,0);assert.equal(t.shell.read().actor,'player');assert.equal(t.shell.read().phase,'ready')
    assert.equal(t.log.filter(n=>n.event==='miss').length,1);assert(!t.names().includes('commit'))
  }
  // Nor does a hand that is still on its way.
  const early=setup();early.ready();early.knock(.2);early.run(reach/2)
  const h=early.shell.hand('player'),r=early.shell.read()
  assert(!early.shell.observeContact({match:r.match,generation:r.generation,actor:'player',move:h.move,stroke:h.stroke,gap:0}).accepted)
  const t=setup();t.ready();t.knock(.2);t.run(reach+.01,.005);assert.equal(t.shell.read().shown.count,1)
})
test('an invitation lasts 30 s and has expired at exactly 30',()=>{
  const ask=t=>t.shell.invite({station:'counter',game:'last-knock',places:{player:0,partner:1}}).match
  const a=setup(),m=ask(a);a.shell.advance(29.999);assert(a.shell.enter(m).accepted)
  const b=setup(),n=ask(b);b.shell.advance(30);assert(!b.shell.enter(n).accepted);assert.equal(b.held.size,0)
  assert.equal(b.log.find(x=>x.event==='declined').reason,'expired')
})
test('a start that hears nothing for 10 s gives its places back',()=>{
  const t=setup(),m=t.shell.invite({station:'counter',game:'last-knock',places:{player:0,partner:1}}).match
  t.shell.enter(m);assert.equal(t.held.size,1);t.shell.advance(10)
  assert.equal(t.held.size,0);assert.equal(t.shell.receipt(m).cause,'timeout');assert(!t.shell.occupied(m).accepted)
})
test('only adjacent places pair, and only one game runs',()=>{
  const t=setup()
  assert(!t.shell.invite({station:'counter',game:'last-knock',places:{player:0,partner:2}}).accepted)
  assert(!t.shell.invite({station:'counter',game:'last-knock',places:{player:1,partner:1}}).accepted)
  assert(!t.shell.invite({station:'counter',game:'last-knock',places:{player:0}}).accepted)
  t.refuse(true)
  const m=t.shell.invite({station:'counter',game:'last-knock',places:{player:2,partner:1}}).match
  assert(!t.shell.invite({station:'counter',game:'last-knock',places:{player:0,partner:1}}).accepted)
  assert(!t.shell.enter(m).accepted);assert.equal(t.shell.read(),undefined)
})
test('stale, repeated, forged and nonfinite commands change nothing',()=>{
  const t=setup(),match=t.ready(),r=t.shell.read(),base={match,generation:r.generation,station:3,turn:0,actor:'player',serial:900,kind:'begin',at:{u:.5,v:.2}}
  for(const bad of [{match:'other'},{generation:0},{station:2},{turn:1},{actor:'partner'},{actor:'x'},{serial:NaN},{at:{u:NaN,v:.2}},{at:{u:1.01,v:.2}},{at:undefined}])
    assert(!t.shell.input({...base,...bad}).accepted,JSON.stringify(bad))
  assert.equal(t.shell.read().phase,'ready')
  const fresh={...base,serial:901}
  assert(t.shell.input(fresh).accepted);assert(!t.shell.input(fresh).accepted)
  const other=setup(),old=t.shell.read();t.shell.leave(match)
  assert(!t.shell.input({...fresh,serial:950}).accepted)
  assert(!other.shell.observeContact({match,generation:old.generation,actor:'player',move:1,stroke:0,gap:0}).accepted)
})
test('looking away cancels a hand that has not landed, and the partner does not think meanwhile',()=>{
  const t=setup(),match=t.ready();t.knock(.2);t.run(.2)
  t.shell.suspend(match,true);assert.equal(t.names().at(-1),'ready');assert(!t.send('begin',{at:{u:.5,v:.2}}).accepted)
  t.run(3);assert.equal(t.shell.read().shown.count,0)
  t.shell.suspend(match,false);t.knock(.2);t.run(1)
  assert.equal(t.shell.read().shown.count,1);assert.equal(t.shell.read().actor,'partner')
  t.shell.suspend(match,true);t.run(20);assert.equal(t.shell.read().shown.count,1)
  t.shell.suspend(match,false);t.run(3);assert.equal(t.shell.read().shown.count,3)
})
test('the target needs half a second and the middle of the square',()=>{
  const score=(held,at)=>{
    const t=setup();t.ready('target-practice')
    t.send('begin',{at:{u:.5,v:.5}});t.run(held);const from=t.shell.now()
    t.send('release',at===null?{}:{at:at??{u:.5,v:.5}});t.run(.3)
    close(t.log.find(n=>n.event==='contact').time-from,flight);close(t.log.findLast(n=>n.event==='ready').time-from,2*flight)
    return t.shell.read().shown
  }
  assert.deepEqual(score(.499),{score:0,tries:1});assert.deepEqual(score(.5),{score:1,tries:1})
  assert.equal(score(.7,{u:.4,v:.6}).score,1);assert.equal(score(.7,{u:.399,v:.6}).score,0);assert.deepEqual(score(.7,null),{score:0,tries:1})
  close(flight,.1001)
  const t=setup(),m=t.ready('target-practice');t.send('begin',{at:{u:.5,v:.5}});t.run(.4)
  close(t.shell.read().effort,.4);t.shell.suspend(m,true);assert(!t.send('release',{at:{u:.5,v:.5}}).accepted)
  t.shell.suspend(m,false);t.run(1);assert(!t.names().includes('contact'));assert.equal(t.shell.read().shown.tries,0)
  assert(!t.send('release',{at:{u:.5,v:.5}}).accepted);assert(t.send('begin',{at:{u:.5,v:.5}}).accepted)
})
test('the five steps start at one, count fresh presses and stop at the ends',()=>{
  const t=setup();t.ready('five-step')
  const place=()=>t.shell.read().shown.place
  t.send('step',{right:-1});assert.equal(place(),1)
  for(const wait of [0,4/30,5/30]){t.run(wait);assert(t.send('step',{right:1}).accepted)}
  assert.equal(place(),4)
  t.send('step',{right:1});t.send('step',{right:1});assert.equal(place(),5)
  assert(!t.send('step',{right:.5}).accepted);assert(!t.send('begin',{at:{u:.5,v:.5}}).accepted)
})
test('rules that throw stop their own game and no other',()=>{
  const t=setup()
  t.shell.registerGame({...targetPractice,id:'broken',grade(){throw Error('no')}})
  t.shell.registerStation({id:'bench',generation:1,level:2,at:{x:9,y:1,z:0},games:['broken'],places:[{id:'b',patch:patch(9)}],pairs:[],reserve:()=>()=>{},lost:()=>undefined})
  const m=t.shell.invite({station:'bench',game:'broken',places:{player:0}}).match
  t.shell.enter(m);t.shell.occupied(m);t.shell.framed(m)
  const r=t.shell.read()
  for(const [i,kind] of ['begin','release'].entries())t.shell.input({kind,match:m,generation:r.generation,station:1,turn:0,actor:'player',serial:i+1,at:{u:.5,v:.5}})
  t.shell.advance(1)
  assert.equal(t.shell.receipt(m).cause,'provider');assert.equal(t.shell.read(),undefined)
  assert(!t.shell.invite({station:'bench',game:'broken',places:{player:0}}).accepted);t.ready()
})
test('removing a station, a lost place and a second stop each end a game once',()=>{
  const t=setup(),m=t.ready();t.lose('support');t.shell.advance(.01)
  assert.equal(t.shell.receipt(m).cause,'support');assert.equal(t.held.size,0);assert.equal(t.shell.receipt(m).winner,undefined)
  t.lose(undefined);t.ready();t.shell.dispose();t.shell.dispose();assert.equal(t.held.size,0)
  assert.equal(t.names().filter(n=>n==='released').length,2)
})
test('one faulty observer and a nested command keep the order of events',()=>{
  const t=setup(),seen=[]
  t.shell.subscribe(()=>{throw Error('observer')})
  t.shell.subscribe(n=>{seen.push(n.serial);if(n.event==='ready'&&seen.length<20)t.send('begin',{at:{u:.5,v:.2}})})
  t.ready()
  assert.deepEqual(seen,[...seen].sort((a,b)=>a-b));assert.equal(t.shell.read().phase,'acting')
  assert(Object.isFrozen(t.log[0]));assert(Object.isFrozen(t.shell.read()))
})
test('a pointer meets the surface or misses it, and is never pulled to an edge',()=>{
  const p=patch(-.12),c=new PerspectiveCamera(52,16/9,.05,50)
  c.position.set(0,1.8,.3);c.lookAt(0,1,-.12);c.updateMatrixWorld();c.updateProjectionMatrix()
  const inverse=new Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse).invert().elements
  const cast=(u,v)=>{const q=at(p,u,v),n=new Vector3(q.x,q.y,q.z).project(c);return hit(p,c.position,inverse,n.x,n.y)}
  for(const [u,v] of [[.5,.5],[.001,.001],[.999,.999],[.25,.75]]){const q=cast(u,v);close(q.u,u,1e-6);close(q.v,v,1e-6)}
  for(const [u,v] of [[-.001,.5],[1.001,.5],[.5,-.001],[.5,1.001]])assert.equal(cast(u,v),undefined)
  assert.equal(hit(p,{x:0,y:.5,z:.3},inverse,0,0),undefined)
  close(facing(p).y,1)
  const level=new PerspectiveCamera(52,1,.05,50);level.position.set(0,1,2);level.updateMatrixWorld()
  assert.equal(hit(p,level.position,new Matrix4().multiplyMatrices(level.projectionMatrix,level.matrixWorldInverse).invert().elements,0,0),undefined)
})
test('a steered cursor crosses half the surface in half a second and no faster on a diagonal',()=>{
  close(steer({u:.5,v:.5},1,0,.5).u,1);close(steer({u:.5,v:.5},-1,0,2).u,0)
  const d=steer({u:0,v:0},1,1,.5);close(Math.hypot(d.u,d.v),.5);close(steer({u:0,v:0},.5,0,.5).u,.25)
})
test('draws hash the UTF-8 question with FNV-1a and repeat',()=>{
  const fnv=s=>{let h=2166136261n;for(const b of Buffer.from(s))h=((h^BigInt(b))*16777619n)%4294967296n;return Number(h)}
  const q=['m','Zoë',3,'choice'];assert.equal(seed(q),fnv(JSON.stringify(q)))
  assert.equal(sample(q),sample(q));assert.notEqual(sample(q),sample(['m','Zoë',4,'choice']));assert(sample(q)>=0&&sample(q)<1)
})
