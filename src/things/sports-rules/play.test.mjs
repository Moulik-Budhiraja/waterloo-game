import test from 'node:test'
import assert from 'node:assert/strict'
import {accepts,createRules} from './index.ts'
import {rulesets} from './rulesets.ts'
import {gather,initial,names,other,pastHalf,reduce,reopened} from './families.ts'
import {lie,places,validExtra} from './play.ts'
import {offside} from './offside.ts'
import {finishTime,serve,winsRally} from './scripts.ts'
import {playOn} from './model.ts'
import {newShifts} from './bench.ts'
import {reading} from './line.ts'
import {random} from '../../geo.ts'
import {ref,resolve} from '../localized-text-system/index.ts'

const start=Date.parse('2026-06-16T16:00:00Z'),place={world:'waterloo',x:0,y:10,z:0,yaw:0,length:28,width:15},min=60000
const team=(k,n)=>Array.from({length:n},(_,i)=>k+(i+1)),row=id=>rulesets.find(r=>r.id===id)
function world(rules,n=row(rules).players[1],o={}){
  const w={now:o.start??start,notices:[],serial:0}
  w.engine=createRules({now:()=>w.now,saved:o.saved});w.service=w.engine.service;w.service.subscribe('t',e=>w.notices.push(e.type))
  w.def={id:'m',rules,start:o.start??start,place,sides:{a:{name:'Home',players:team('a',n)},b:{name:'Away',players:team('b',o.b??n)}}}
  if(!o.saved)assert.equal(w.service.open('t',w.def).status,'committed')
  w.match=w.service.match('m');w.s=()=>w.match.snapshot();w.serial=w.match?.snapshot().serials.s??0
  w.feed=(kind,actor,data,target,instant=w.s().instant)=>{
    const answer=w.match.event({source:'s',serial:w.serial+1,instant,kind,actor,...(target?{target}:{}),...(data?{data}:{})})
    if(['committed','late','invalid'].includes(answer))w.serial++
    return answer
  }
  w.do=(...e)=>assert.equal(w.feed(...e),'committed',JSON.stringify(e)+' '+JSON.stringify({...w.s(),line:0,place:0}))
  w.run=ms=>{for(let left=ms;left>0;left-=20)w.engine.update(Math.min(20,left)/1000)}
  /** Wait for the restart, and take it. */
  w.start=by=>{
    if(w.s().phase==='break')w.run(w.s().clock+20)
    if(w.s().phase!=='dead')return
    const s=w.s();if(s.ready>s.instant)w.run(s.ready-s.instant)
    w.do('restart',by??(s.ball??'a')+'1')
  }
  w.rally=(side,times=1)=>{for(let i=0;i<times&&!done(w);i++){w.start();w.do('score',side+'1')}}
  return w
}
const done=w=>['final','defaulted','abandoned'].includes(w.s().phase),points=w=>w.s().extra.points
/** Points in turn up to so many each. */
const level=(w,n)=>{for(let i=0;i<n;i++){w.rally('a');w.rally('b')}}

test('24: volleyball-league at 29-29 ends its set with the next point, and a decider goes to 15',()=>{
  const w=world('volleyball-league');level(w,29)
  assert.deepEqual([points(w),w.s().score,w.s().phase],[{a:29,b:29},{a:0,b:0},'dead'])
  w.rally('a');assert.deepEqual([w.s().score,w.s().phase,w.s().extra.sets],[{a:1,b:0},'break',[[30,29]]])
  // The rest between sets is a minute, and the other side serves first.
  w.run(59900);assert.equal(w.s().phase,'break');w.run(200);assert.deepEqual([w.s().phase,w.s().period,w.s().ball],['dead',2,'b'])
  w.rally('b',25);assert.deepEqual(w.s().score,{a:1,b:1})
  level(w,14);assert.equal(done(w),false);w.rally('a');assert.equal(done(w),false);w.rally('a')
  assert.deepEqual([w.s().phase,w.s().score,w.s().winner],['final',{a:2,b:1},'a']);assert.deepEqual(w.s().extra.sets,[[30,29],[0,25],[16,14]])
})
test('24: varsity volleyball has no cap, needs three sets, and only the winner of a rally serves',()=>{
  const w=world('volleyball-varsity');level(w,31);assert.equal(w.s().score.a,0);w.rally('a',2);assert.deepEqual(w.s().extra.sets,[[33,31]])
  w.rally('a',25);w.start();assert.equal(w.s().period,3);w.do('out',w.s().ball+'1');const k=w.s().ball
  assert.equal(points(w)[k],1);w.run(3000);assert.equal(w.feed('restart',other(k)+'1'),'invalid');w.do('restart',k+'1');w.do('down',other(k)+'2')
  assert.equal(points(w)[k],2);w.rally('a',25);assert.deepEqual([w.s().phase,w.s().score],['final',{a:3,b:0}])
})
test('24: badminton at 29-29, and from 4 January 2027 at 15-14 and 20-20',()=>{
  const w=world('badminton',1);level(w,29);assert.equal(w.s().score.a,0);w.rally('b');assert.deepEqual([w.s().score,w.s().extra.sets],[{a:0,b:1},[[29,30]]])
  const v=world('badminton',1,{start:Date.parse('2027-01-04T18:00:00-05:00')});assert.equal(v.s().rules,'badminton-2027')
  level(v,14);v.rally('a');assert.deepEqual([points(v),v.s().score.a],[{a:15,b:14},0]);v.rally('b')
  for(let i=15;i<20;i++){v.rally('a');v.rally('b')}
  assert.deepEqual([points(v),v.s().score.a],[{a:20,b:20},0]);v.rally('a');assert.deepEqual(v.s().extra.sets,[[21,20]])
  // The winner of a game serves first in the next.
  v.start();assert.equal(v.s().ball,'a')
})
test('24: tennis at 6-6 plays a tie-break to seven by two, and its serve changes after one point and then every two',()=>{
  const w=world('tennis',1),game=side=>{for(let i=0;i<4;i++)w.rally(side)}
  w.rally('a',3);w.rally('b',3);w.rally('a');assert.equal(w.s().extra.games.a,0);w.rally('a');assert.deepEqual(w.s().extra.games,{a:1,b:0})
  game('b');for(let i=1;i<6;i++){game('a');game('b')}
  assert.deepEqual([w.s().extra.games,w.s().score],[{a:6,b:6},{a:0,b:0}])
  const served=[];for(let i=0;i<6;i++)for(const k of names){w.start();served.push(w.s().ball);w.do('score',k+'1')}
  assert.deepEqual(served.join(''),'abbaabbaabba');assert.deepEqual(points(w),{a:6,b:6})
  w.rally('a');assert.equal(w.s().score.a,0);w.rally('a');assert.deepEqual([w.s().score,w.s().extra.sets],[{a:1,b:0},[[7,6]]])
  // Thirteen games were played, so the other side opens the second set.
  w.start();assert.equal(w.s().ball,'b');for(let i=0;i<6;i++)game('a');assert.deepEqual([w.s().phase,w.s().score,w.s().winner],['final',{a:2,b:0},'a'])
})
test('24: pickleball gives points to the serving side alone, and doubles have two servers',()=>{
  const w=world('pickleball',2);w.start('a1');w.do('score','b1');assert.deepEqual([points(w),w.s().ball],[{a:0,b:0},'b'])
  w.rally('a');assert.deepEqual([w.s().ball,w.s().extra.hand],['b',2]);w.rally('a');assert.deepEqual([w.s().ball,points(w)],['a',{a:0,b:0}])
  w.rally('a',10);assert.equal(done(w),false);w.rally('a');assert.deepEqual([w.s().phase,w.s().score],['final',{a:11,b:0}])
  const one=world('pickleball',1);one.start('a1');one.do('score','a1');one.rally('b');assert.deepEqual([one.s().ball,points(one)],['b',{a:1,b:0}])
})
test('24: table tennis serves in twos and then in ones, squash runs to 11 by two and roundnet to 21',()=>{
  const w=world('table-tennis',1),served=[];for(let i=0;i<11;i++)for(const k of names){w.start();served.push(w.s().ball);w.do('score',k+'1')}
  assert.equal(served.join(''),'aabbaabbaabbaabbaabbab');assert.equal(w.s().score.a,0);w.rally('b',2);assert.deepEqual(w.s().extra.sets,[[11,13]])
  const q=world('squash',1);for(let i=0;i<3;i++)q.rally('b',11);assert.deepEqual([q.s().phase,q.s().score],['final',{a:0,b:3}])
  const r=world('roundnet');level(r,20);r.rally('a');assert.equal(done(r),false);r.rally('a');assert.deepEqual([r.s().phase,r.s().score],['final',{a:22,b:20}])
  for(const id of ['volleyball-beach','volleyball-beach-league']){const b=world(id);b.rally('a',42);assert.deepEqual([b.s().phase,b.s().score],['final',{a:2,b:0}],id)}
})
test('24: a tennis tie has one point for three doubles and six for the singles, and a squash tie six matches',()=>{
  const w=world('tennis-varsity');w.start();for(const k of ['a','b','a'])w.do('finish',k+'1',{games:[1,0]});assert.deepEqual(w.s().score,{a:1,b:0})
  for(const k of ['b','b','a','b','b'])w.do('finish',k+'2',{games:[2,1]});assert.equal(done(w),false);w.do('finish','a3');assert.deepEqual([w.s().phase,w.s().score,w.s().winner],['final',{a:3,b:4},'b'])
  const q=world('squash-varsity');q.start();for(const k of ['a','a','a'])q.do('finish',k+'1',{games:[3,0]});for(const k of ['b','b','b'])q.do('finish',k+'1',{games:[3,2]})
  assert.deepEqual([q.s().phase,q.s().score,q.s().winner,q.s().extra.games],['final',{a:3,b:3},'a',{a:15,b:9}])
})

/** One half inning: so many runs, one at a time, and three outs unless something else ends it. */
function half(w,runs,outs=3){
  const s=w.s(),k=s.ball??'b',was=s.period+k
  const now=()=>done(w)||w.s().period+(w.s().ball??'b')!==was
  for(let i=0;i<runs&&!now();i++){w.start('a1');w.do('run',k+'1')}
  for(let i=0;i<outs&&!now();i++){w.start('a1');w.do('out',k+'2')}
}
/** Runs of a and b in each inning, with b at bat first. */
const play=(w,innings)=>{for(const [b,a] of innings){half(w,b);if(done(w))return;half(w,a);if(done(w))return}}
test('24: a slo-pitch lead of 12 after five ends the game, one of 11 plays on, and a sixth run ends the inning',()=>{
  const w=world('slo-pitch');half(w,0);w.start('b1');for(let i=0;i<5;i++){w.do('run','a1');w.start('b1')}
  assert.deepEqual([w.s().ball,w.s().extra.runs],['a',5]);w.do('run','a1',{points:2});assert.deepEqual([w.s().score,w.s().period,w.s().ball],[{a:6,b:0},2,'b'])
  play(w,[[0,5],[0,0],[0,0]]);half(w,0);assert.deepEqual([w.s().phase,w.s().score],['dead',{a:11,b:0}]);half(w,0);assert.equal(w.s().period,6);assert.equal(done(w),false)
  // Four and a half innings are enough for a home side that leads by twelve.
  const v=world('slo-pitch');play(v,[[0,6],[0,6],[0,0],[0,0]]);assert.equal(done(v),false);half(v,0);assert.deepEqual([v.s().phase,v.s().score,v.s().period],['final',{a:12,b:0},5])
  // The visitors need the whole inning, and twenty after four.
  const u=world('slo-pitch');play(u,[[6,0],[6,0],[0,0],[0,0]]);half(u,0);assert.equal(done(u),false);half(u,0);assert.deepEqual([u.s().phase,u.s().winner],['final','b'])
  const t=world('slo-pitch');play(t,[[6,0],[6,0],[6,0]]);half(t,2);assert.equal(done(t),false);half(t,0);assert.deepEqual([t.s().phase,t.s().score,t.s().period],['final',{a:0,b:20},4])
})
test('24: a side far behind may pass six runs until it is back inside the margin, and nothing holds the seventh inning',()=>{
  const w=world('slo-pitch');play(w,[[6,0],[6,0]]);half(w,6);assert.equal(w.s().score.b,18);assert.equal(w.s().extra.limit,6);half(w,0)
  const x=world('slo-pitch');play(x,[[6,0],[6,0],[6,0]]);half(x,1);assert.equal(x.s().extra.limit,7);half(x,9);assert.deepEqual([x.s().score.a,x.s().period],[7,5])
  const y=world('slo-pitch');play(y,[[1,1],[0,0],[0,0],[0,0],[0,0],[0,0]]);half(y,9);assert.equal(y.s().score.b,10);half(y,3);assert.deepEqual([y.s().phase,y.s().score],['final',{a:4,b:10}])
})
test('24: a tie after seven starts the eighth with a runner on second, the winning run ends it, and nine people lose 7-0',()=>{
  const w=world('slo-pitch',11);play(w,Array(7).fill([0,0]));assert.deepEqual([w.s().period,w.s().extra.bases,w.s().phase],[8,[false,true,false],'dead'])
  half(w,1);assert.deepEqual(w.s().extra.bases,[false,true,false]);w.start('b1');w.do('run','a1',{points:1,bases:[true,false,true]});assert.deepEqual(w.s().extra.bases,[true,false,true])
  w.start('b1');w.do('run','a1');assert.deepEqual([w.s().phase,w.s().score,w.s().overtime],['final',{a:2,b:1},{a:0,b:0}])
  // Ten may play, and the last of the bench goes on for whoever leaves first.
  const v=world('slo-pitch',11);assert.equal(v.match.leave('a1','hurt'),'committed');assert.equal(v.s().line.a.active.length,10);assert.equal(v.s().phase,'dead')
  assert.equal(v.match.leave('a2','hurt'),'committed');assert.deepEqual([v.s().phase,v.s().score,v.s().winner],['defaulted',{a:0,b:7},'b'])
})
test('24: baseball has nine innings and no ninth for a home side that leads, and softball ends at seven or on its leads',()=>{
  const w=world('baseball-varsity');play(w,[[0,1],...Array(7).fill([0,0])]);assert.equal(done(w),false);half(w,0);assert.deepEqual([w.s().phase,w.s().period,w.s().score],['final',9,{a:1,b:0}])
  const v=world('baseball-varsity');play(v,Array(9).fill([0,0]));assert.deepEqual([v.s().period,v.s().extra.bases[1]],[10,true]);half(v,2);half(v,1);assert.deepEqual([v.s().phase,v.s().score],['final',{a:1,b:2}])
  const s=world('softball-varsity');play(s,Array(7).fill([0,0]));assert.equal(s.s().period,8);half(s,0);half(s,1);assert.deepEqual([s.s().phase,s.s().score],['final',{a:1,b:0}])
  for(const [n,each] of [[5,[[7,0],[0,0],[0,0],[0,0],[0,0]]],[4,[[10,0],[0,0],[0,0],[0,0]]],[3,[[15,0],[0,0],[0,0]]]]){const x=world('softball-varsity');play(x,each);assert.deepEqual([x.s().phase,x.s().period],['final',n])}
  const six=world('softball-varsity');play(six,[[6,0],[0,0],[0,0],[0,0],[0,0]]);assert.equal(done(six),false)
  // An out in the same play as a run still counts, and nothing does after the third.
  const o=world('baseball-varsity');o.start('a1');o.do('out','b1');o.do('out','b2');o.do('out','b3');assert.equal(o.s().ball,'a');o.run(20);assert.equal(o.feed('run','b4'),'invalid')
})
test('24: a cricket side bats for 120 balls or ten wickets, and a chase ends with the winning run',()=>{
  const w=world('cricket'),ball=(kind,by,data)=>{w.start((w.s().ball==='a'?'b':'a')+'1');w.do(kind,by,data)}
  ball('run','b1',{points:1,extra:true});assert.equal(w.s().extra.balls,0)
  for(let i=0;i<119;i++)ball(i%6?'down':'run','b1',i%6?undefined:{points:4});assert.equal(w.s().ball,'b');ball('run','b2',{points:6});assert.deepEqual([w.s().ball,w.s().score.b,w.s().extra.balls],['a',87,0])
  for(let i=0;i<9;i++)ball('wicket','a2');assert.equal(done(w),false);for(let i=0;i<14;i++)ball('run','a1',{points:6});ball('run','a1',{points:3});assert.equal(w.s().score.a,87)
  assert.equal(done(w),false);ball('run','a1',{points:1});assert.deepEqual([w.s().phase,w.s().winner],['final','a'])
  const v=world('cricket');v.start('a1');v.do('run','b1');for(let i=0;i<10;i++){v.start('a1');v.do('wicket','b1')}
  v.start('b1');v.do('run','a1');for(let i=0;i<10;i++){v.start('b1');v.do('wicket','a1')}assert.deepEqual([v.s().phase,v.s().winner],['final','draw'])
})

const end=(w,side,n)=>{w.start();w.do('finish',(side??'a')+'1',n?{points:n}:undefined)}
test('24: a tied curling game goes on after eight ends, and a blank end leaves the same side to start',()=>{
  const w=world('curling');end(w,'a',2);assert.equal(w.s().ball,'a');end(w,'a');assert.deepEqual([w.s().period,w.s().ball],[3,'a']);end(w,'b',2)
  for(let i=0;i<5;i++)end(w,'a');assert.deepEqual([w.s().phase,w.s().period,w.s().score,w.s().overtime],['dead',9,{a:2,b:2},{a:2,b:2}]);end(w,'b',1);assert.deepEqual([w.s().phase,w.s().winner],['final','b'])
  const v=world('curling');v.start('b1');v.do('piece','b1');assert.deepEqual([v.s().ball,v.s().extra.thrown],['a',1]);v.start();v.do('piece','a1');v.start()
  v.do('finish','b1',{pieces:[['b',.2],['b',.9],['a',1.1],['b',1.5],['a',2.4]]});assert.deepEqual([v.s().score,v.s().ball],[{a:0,b:2},'b']);v.start();assert.equal(v.feed('finish','b1',{pieces:[['c',1]]}),'invalid')
  v.do('finish','b1',{pieces:[['b',2.3]]});assert.deepEqual([v.s().score.b,v.s().period],[2,3])
})
test('24: bowls singles run to 21 shots and others 21 ends, horseshoes win by two and boards cancel',()=>{
  const w=world('bowls',1);for(let i=0;i<5;i++)end(w,'a',4);assert.equal(done(w),false);end(w,'b',1);end(w,'a',1);assert.deepEqual([w.s().phase,w.s().score],['final',{a:21,b:1}])
  const v=world('bowls',4);for(let i=0;i<20;i++)end(v,'a',2);assert.equal(done(v),false);end(v,'b',1);assert.deepEqual([v.s().phase,v.s().score],['final',{a:40,b:1}])
  const h=world('horseshoes',1);for(let i=0;i<20;i++)end(h,i%2?'a':'b',i%2?2:2);end(h,'a',1);assert.deepEqual([h.s().score,done(h)],[{a:21,b:20},false]);end(h,'a',1);assert.equal(h.s().phase,'final')
  const c=world('cornhole',1);for(let i=0;i<20;i++)end(c,i%2?'a':'b',2);end(c,'a',1);assert.deepEqual([c.s().phase,c.s().score],['final',{a:21,b:20}])
  const shoes=row('horseshoes'),board=row('cornhole')
  assert.deepEqual(lie(shoes,[['a',0],['a',.1],['b',.3],['b',.12]]),{side:'a',points:4});assert.deepEqual(lie(shoes,[['a',0],['b',0],['b',.1],['a',.4]]),{side:'b',points:1})
  assert.deepEqual(lie(shoes,[['a',0],['a',0],['b',.1],['b',.2]]),{side:'a',points:6});assert.equal(lie(shoes,[['a',0],['b',0],['a',.5],['b',.6]]),null)
  assert.deepEqual(lie(board,[['a',3],['a',1],['b',3],['b',3]]),{side:'b',points:2});assert.equal(lie(board,[['a',3],['b',3]]),null)
})
test('24: a dodgeball catch puts the thrower out and brings a teammate back, heads do not count, and time leaves one more out',()=>{
  const w=world('dodgeball');w.start();w.do('out','a1',{head:true});assert.equal(w.s().extra.in.a.length,8);w.do('out','a1');w.do('out','a2');assert.deepEqual(w.s().extra.out.a,['a1','a2'])
  assert.equal(w.feed('caught','a1',undefined,'b1'),'invalid');w.do('caught','a3',undefined,'b1')
  assert.deepEqual([w.s().extra.in.a,w.s().extra.in.b.includes('b1'),w.s().extra.out.a],[['a3','a4','a5','a6','a7','a8','a1'],false,['a2']])
  for(const p of ['b2','b3','b4','b5','b6','b7','b8'])w.do('out',p);assert.deepEqual([w.s().score,w.s().phase],[{a:1,b:0},'break'])
  w.start();assert.deepEqual([w.s().period,w.s().clock,w.s().extra.in.b.length],[2,480000,8])
  w.do('out','b1');w.do('out','b2');w.run(480100);assert.deepEqual([w.s().phase,w.s().clock,w.s().extra.sudden,w.s().extra.in.a.length],['dead',null,true,6])
  w.start();w.do('out','a3');assert.deepEqual([w.s().score,w.s().phase],[{a:1,b:1},'break'])
  const out=k=>{w.start();for(let i=0;i<8&&w.s().phase==='live';i++)w.do('out',other(k)+(i+1))}
  assert(!pastHalf(row('dodgeball'),w.s()));out('a');assert(pastHalf(row('dodgeball'),w.s()));out('a');assert.equal(done(w),false);out('a');assert.deepEqual([w.s().phase,w.s().score],['final',{a:4,b:1}])
})
test('24: equal milliseconds share a place, and a false start puts one runner out and calls the others back',()=>{
  const w=world('footrace',2);w.start();w.run(40);w.do('out','b2',{early:true});assert.deepEqual([w.s().phase,w.s().extra.gone],['dead',{b2:'early'}]);assert.equal(w.feed('finish','a1'),'invalid')
  w.start();assert.deepEqual(w.s().extra.field,['a1','a2','b1']);w.run(11000);const at=w.s().instant;w.do('finish','a1',undefined,undefined,at);w.do('finish','b1',undefined,undefined,at);w.run(200);assert.equal(done(w),false);w.do('finish','a2')
  assert.deepEqual([w.s().phase,w.s().winner,w.s().score],['final','draw',{a:1,b:1}]);assert.deepEqual(places(w.s().extra.times).map(p=>[p.person,p.place]),[['a1',1],['b1',1],['a2',3]])
  const v=world('footrace',1);v.start();v.do('finish','b1',{ms:11001});assert.equal(v.feed('finish','b1',{ms:1}),'invalid');v.do('finish','a1',{ms:11002});assert.equal(v.s().winner,'b')
  // Whoever leaves the race does not hold it up.
  const u=world('footrace',2);u.start();u.do('finish','a1',{ms:9000});u.do('finish','b1',{ms:9100});u.do('finish','b2',{ms:9200});u.match.leave('a2','hurt');u.run(100);assert.deepEqual([u.s().phase,u.s().winner],['final','a'])
})
test('24: a swim meet adds the points of seventeen races, and its rest is three minutes',()=>{
  const w=world('swimming-varsity',8),field=['a1','a2','a3','b1','b2','b3'];assert.equal(row('swimming-varsity').race.events,17)
  for(let i=0;i<17;i++){
    if(w.s().phase==='break'){assert.equal(w.s().clock,180000);w.run(180020)}
    w.do('restart','a1',{field});field.forEach((p,n)=>w.do('finish',p,{ms:60000+n*10}))
  }
  assert.deepEqual([w.s().phase,w.s().score],['final',{a:16*17,b:3*17}])
})
test('24: the lower total wins in golf and the higher in bowling, and one judged turn is a routine',()=>{
  for(const [id,turns,winner] of [['golf',18,'b'],['bowling',10,'a'],['routine',1,'a']]){
    const w=world(id,1);w.start();for(let i=0;i<turns;i++){assert.equal(w.s().period,i+1);w.do('card','a1',{points:5});w.do('card','b1',{points:i?5:4})}
    assert.deepEqual([w.s().phase,w.s().winner,w.s().score.a-w.s().score.b],['final',winner,1],id)
  }
  const w=world('golf',2);w.start();w.do('card','a1',{points:4});assert.equal(w.feed('card','a1',{points:-1}),'invalid');assert.equal(w.s().period,1)
})
test('24: three rounds of a bout are scored by five judges, a count of ten ends it, and so does the referee',()=>{
  const w=world('boxing'),card=(a,b=5-a)=>w.do('card','a1',{marks:[...Array(a).fill([10,9]),...Array(b).fill([9,10])]})
  w.start();w.run(180020);assert.deepEqual([w.s().phase,w.s().clock>59000],['break',true]);assert.equal(w.feed('card','a1',{marks:[[10,10]]}),'invalid');card(5);w.start();assert.equal(w.s().period,2)
  w.do('down','a1');assert.equal(w.s().phase,'dead');w.run(7900);assert.equal(w.feed('restart','b1'),'invalid');w.run(100);w.do('restart','b1');w.run(180020);card(0)
  w.start();w.run(180020);assert.equal(w.s().phase,'dead');card(3);assert.deepEqual([w.s().phase,w.s().score,w.s().winner],['final',{a:3,b:2},'a'])
  const v=world('boxing');v.start();v.do('down','b1');v.run(10020);assert.deepEqual([v.s().phase,v.s().winner],['final','a'])
  const u=world('boxing');u.start();u.do('finish','b1');assert.deepEqual([u.s().phase,u.s().winner],['final','b'])
  const t=world('boxing');for(let i=0;i<3;i++){t.start();t.do('contact','a1',{foul:'common'})}assert.deepEqual([t.s().phase,t.s().winner],['final','b'])
})
test('24: each campus row plays at its minimum and defaults 1-0 at one fewer',()=>{
  const rows={'basketball-league':4,'soccer-small':4,'flag-football':4,ultimate:4,'volleyball-league':4,'volleyball-beach-league':3,dodgeball:5}
  for(const [id,n] of Object.entries(rows)){
    assert.equal(row(id).minimum,n);const w=world(id,n);assert.equal(w.s().phase,'dead',id);w.start();assert.equal(w.s().phase,'live',id)
    const v=world(id,n,{b:n-1});v.now+=600000;v.run(20);assert.deepEqual([v.s().phase,v.s().score,v.s().winner],['defaulted',{a:1,b:0},'a'],id)
    assert.equal(w.match.leave('b1','hurt'),'committed');assert.deepEqual([w.s().phase,w.s().score],['defaulted',{a:1,b:0}],id)
  }
})
test('every ruleset of the other families plays by itself to a sound end, the same each time, and no game takes two milliseconds',()=>{
  let worst=0
  for(const r of rulesets.filter(r=>r.family!=='possession')){
    const line=k=>({active:team(k,r.players[1]),bench:r.changes==='none'?[]:team(k+'s',4)}),begin=gather(r,initial({a:line('a'),b:line('b')},r),0,0),times=[]
    const go=(i,until=Infinity,steps=[])=>playOn(r,begin,newShifts(),{rng:random(i),until,rate:p=>p[0]==='a'?70:50,steps})
    let won=0
    for(let i=0;i<60;i++){
      const steps=[],t=performance.now(),{state:s}=go(i,Infinity,steps);times.push(performance.now()-t)
      assert.equal(s.phase,'final',r.id);assert(steps.every((x,n)=>!n||x.at>=steps[n-1].at)&&steps.every(x=>Number.isSafeInteger(x.at)&&(x.state.extra===undefined||validExtra(x.state.extra))),r.id)
      if(i<3)assert.deepEqual(go(i).state,s,r.id)
      won+=s.winner==='a'
    }
    worst=Math.max(worst,times.sort((a,b)=>a-b)[15])
    assert(won>=(r.id==='footrace'||r.id==='swimming-varsity'?45:28),r.id+' '+won);assert(go(1,30000).state.at<=30000)
  }
  assert(worst<2,String(worst))
})
test('a caught throw counts in a background game of dodgeball, and nobody changes while a game of it is on',()=>{
  const r=rulesets.find(r=>r.id==='dodgeball'),people=k=>Array.from({length:11},(_,i)=>k+(i+1)),line=k=>({active:people(k).slice(0,8),bench:people(k).slice(8)})
  let caught=0,back=0
  for(let i=0;i<300;i++){
    const steps=[],{state:s}=playOn(r,gather(r,initial({a:line('a'),b:line('b')},r),0,0),newShifts(),{rng:random(i),until:Infinity,rate:()=>50,home:null,steps});assert.equal(s.phase,'final',String(i))
    for(const [n,x] of steps.entries()){
      const was=steps[n-1]?.state,y=x.state.extra;if(was&&was.period===x.state.period&&was.extra.in&&y.in)assert.deepEqual(x.state.line,was.line)
      if(x.event?.kind!=='caught')continue
      caught++;const k=x.event.actor[0],o=k==='a'?'b':'a'
      if(x.state.phase==='live'&&!y.sudden){assert.equal(y.in[o].length,was.extra.in[o].length-1);assert(!y.in[o].includes(x.event.target));back+=y.in[k].length>was.extra.in[k].length}
    }
  }
  assert(caught>300&&back>100,JSON.stringify([caught,back]))
})
test('the background serve and the time of a race follow the spec',()=>{
  assert(Math.abs(winsRally(0,serve.tennis)-.6)<.003);assert(Math.abs(winsRally(0,serve.volleyball)-.443)<.002);assert.equal(winsRally(0),.5)
  const rng=random(4),all=Array.from({length:4000},()=>finishTime(12000,75,rng)/12000);assert(Math.abs(all.reduce((a,b)=>a+b)/4000-1)<.002);assert(all.every(n=>n>=.94&&n<=1.06))
})
test('a save in the middle of a set, a game of dodgeball or an inning goes on, and a race is run again',()=>{
  for(const [id,play,same] of [['volleyball-league',w=>{level(w,3);w.rally('a')},s=>[s.extra.points,s.score]],['slo-pitch',w=>{half(w,3);w.start('b1');w.do('out','a1')},s=>[s.extra,s.score,s.ball]],
    ['dodgeball',w=>{w.start();w.do('out','a1')},s=>s.extra.in],['curling',w=>{end(w,'a',2);end(w,'b',1)},s=>[s.score,s.period,s.ball]],['golf',w=>{w.start();w.do('card','a1',{points:4})},s=>s.extra.cards],['boxing',w=>{w.start();w.do('down','b1');w.run(8000);w.start()},s=>s.extra.downs]]){
    const w=world(id);play(w);w.run(10020);const saved=w.engine.save();assert(accepts(saved),id);assert(saved.matches[0].state.extra)
    const v=world(id,undefined,{saved});assert.deepEqual(same(v.s()),same(w.s()),id);v.run(5000);assert.equal(v.s().phase,'dead',id);assert.equal(v.feed('restart',(v.s().ball??'a')+(id==='boxing'?'1':'2')),'committed',id)
    // A record that makes no sense is refused.
    const bad=structuredClone(saved);bad.matches[0].state.extra.kind='chess';assert.equal(accepts(bad),false)
  }
  const w=world('footrace',2);w.start();w.do('finish','a1',{ms:5000});const s=reopened({...w.s(),at:0});assert.deepEqual([s.extra.gun,s.extra.times],[null,{}])
})

test('25: an attacker level with the second-last opponent, or 0.04 m ahead, is onside, and one 0.06 m ahead is offside',()=>{
  const mates=['a1','a2'],others=['b1','b2','b3'],at=(u,o={})=>offside({ball:o.ball??5,people:{a1:5,a2:u,b1:o.keeper??48,b2:o.last??30,b3:o.last===undefined?12:-10},...(o.from?{from:o.from}:{})},'a1',mates,others,1)
  assert.deepEqual([at(30),at(30.04),at(30.05),at(30.06)],[[],[],[],['a2']])
  // Not in one's own half, not behind the ball, and not from a throw-in, a goal kick or a corner.
  assert.deepEqual(at(-1,{last:-5,ball:-20}),[]);assert.deepEqual(at(.2,{last:-5,ball:-20}),['a2']);assert.deepEqual(at(33,{ball:34}),[])
  for(const from of ['throw','goal','corner'])assert.deepEqual(at(40,{from}),[])
  // The keeper need not be the last one.
  assert.deepEqual(at(47,{keeper:20}),['a2'])
  const w=world('soccer-youth'),spots=u=>({ball:5,people:{a1:5,a2:u,b1:48,b2:30,b3:12}});w.start('a1')
  w.do('pass','a1',{spots:spots(30.04)});assert.equal(w.s().flagged,undefined);w.do('touch','a2');assert.equal(w.s().phase,'live')
  w.do('pass','a1',{spots:spots(30.06)});assert.deepEqual(w.s().flagged,['a2']);assert(accepts(w.engine.save()))
  // An opponent who plays it makes everybody onside again.
  w.do('touch','b3');assert.equal(w.s().flagged,undefined);w.do('touch','a1');w.do('pass','a1',{spots:spots(30.06)});w.do('touch','a2');assert.deepEqual([w.s().phase,w.s().ball,w.s().flagged],['dead','b',undefined])
  // After half time side a attacks the other way.
  const v=world('soccer-youth');v.start('a1');v.run(1800040);v.run(300100);v.start('a1');v.do('pass','a1',{spots:{ball:-5,people:{a1:-5,a2:-31,b1:-48,b2:-30,b3:0}}});assert.deepEqual(v.s().flagged,['a2'])
  const small=world('soccer-small');small.start('a1');small.do('pass','a1',{spots:spots(40)});assert.equal(small.s().flagged,undefined)
})
test('the strip names the set, inning, end, game, race, turn or round in play',()=>{
  const says=(w,lang='en-CA')=>resolve(reading({ref},w.service.rules(w.s().rules),w.s()).name,lang).text
  const w=world('volleyball-varsity');w.rally('a',2);assert.match(says(w),/S1 · 2–0/)
  const v=world('slo-pitch');half(v,1);assert.match(says(v),/Bottom 1/);assert.match(says(v,'fr-CA'),/Fin 1/)
  const c=world('curling');end(c,'a',1);assert.match(says(c),/End 2/)
  const d=world('dodgeball');d.start();assert.match(says(d),/G1 · 8:00/)
  const b=world('boxing');b.start();b.run(1000);assert.match(says(b),/R1 · 2:59/)
})

test('a driver draws its sport, hears of restarts and changes, and one that throws is let go',()=>{
  const w=world('volleyball-league'),log=[],driver={start:s=>log.push(['start',s.match.snapshot().id]),restart:m=>log.push(['restart',m.snapshot().id]),perform:t=>log.push(['perform',t.person,t.act]),stop:id=>log.push(['stop',id]),clear:()=>log.push(['clear'])}
  const off=w.service.drive('t','volleyball',driver),{drivers}=w.engine;assert.throws(()=>w.service.drive('u','volleyball',driver));assert.throws(()=>w.service.drive('u','tennis',{}))
  assert(drivers.start(w.engine.stage('m'),w.s()));w.run(3000);drivers.update();assert.deepEqual(log.slice(0,2),[['start','m'],['restart','m']]);assert.equal(log.filter(l=>l[0]==='perform').length,12)
  assert.deepEqual(new Set(log.filter(l=>l[0]==='perform').map(l=>l[2])),new Set(['receive']));const n=log.length;drivers.update();assert.equal(log.length,n)
  w.start('a1');drivers.update();assert(log.slice(n).some(l=>l[1]==='a1'&&l[2]==='serve'));off();assert.deepEqual(log.slice(-2),[['stop','m'],['clear']]);off();assert.equal(log.filter(l=>l[0]==='clear').length,1)
  const {error}=console;console.error=()=>{}
  try{w.service.drive('t','volleyball',{...driver,start(){throw Error('broken')}});assert.equal(drivers.start(w.engine.stage('m'),w.s()),false);assert.equal(drivers.has('volleyball'),false)}finally{console.error=error}
  assert.equal(w.s().phase,'live')
})
test('everybody in a match of any family has a place near its ground',()=>{
  for(const r of rulesets){
    const w=world(r.id,r.players[1]),ids=[...w.s().line.a.active,...w.s().line.b.active];w.start((w.s().ball??'a')+'1')
    const all=ids.map(p=>w.match.intent(p));assert(all.every(i=>i&&i.match==='m'&&i.y===10&&Math.abs(i.x)<=28&&Math.abs(i.z)<=15),r.id)
    assert.equal(new Set(all.map(i=>i.x.toFixed(3)+','+i.z.toFixed(3))).size,ids.length,r.id);assert.equal(w.match.intent('nobody'),null)
  }
})
test('somebody else can referee: calls are judged, truth waits for the end, and fouls that go unseen count',()=>{
  const w=world('basketball-league'),u=w.service.officiate('job','m');assert(u);assert.equal(w.service.officiate('other','m'),null);assert.equal(w.service.officiate('job','nothing'),null)
  w.start();const hit=(speed,by='b2',shooting=true)=>w.do('contact',by,{speed,shooting,points:2},'a1')
  hit(3);w.run(1000);assert.equal(w.s().team.b,0)
  const first=u.call('b2','foul');assert.equal(first.status,'committed');assert.deepEqual([w.s().team.b,w.s().phase,w.s().throws.side],[1,'dead','a']);assert.equal(u.truth(first.call),null)
  w.run(3000);w.do('shot','a1',{free:true});w.run(3000);w.do('score','a1',{free:true});w.start();
  const wrong=u.call('b3','common');assert.equal(wrong.status,'committed');assert(w.engine.desk('m').temper.grievance.b3>.3)
  w.start();hit(3,'b4');w.run(3200);assert(w.engine.desk('m').temper.grievance.a1>0);assert.equal(w.s().team.b,2)
  hit(3,'b5');assert.equal(u.advantage(),'committed');assert.equal(u.call('nobody','foul').status,'invalid');assert.equal(u.time(),'committed');assert.equal(w.s().phase,'dead');assert.equal(u.file().status,'invalid')
  assert.equal(u.caution('a2'),'committed');assert.equal(w.s().out.length,0);assert.equal(u.caution('a2'),'committed');assert.deepEqual(w.s().out,['a2'])
  w.run(100);assert.equal(u.eject('a3'),'committed');for(const p of ['a4'])w.match.leave(p,'hurt');assert.equal(w.s().phase,'defaulted')
  assert.deepEqual([u.truth(first.call),u.truth(wrong.call),u.truth('x')],[true,false,null]);assert.deepEqual(u.file(),{status:'committed',right:1,wrong:1,missed:1});assert.equal(u.file().status,'duplicate')
  assert.equal(world('basketball-pickup').service.officiate('job','m'),null)
  const v=world('basketball-league'),x=v.service.officiate('job','m');x.release();assert(v.service.officiate('job','m'));assert.equal(x.call('a1','foul').status,'disposed')
})
