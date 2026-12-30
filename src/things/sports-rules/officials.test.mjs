import test from 'node:test'
import assert from 'node:assert/strict'
import {random} from '../../geo.ts'
import {accepts,createRules} from './index.ts'
import {accepts as admits,callsIt,grade,judge,patience,stage} from './officials.ts'

const close=(a,b,by)=>assert(Math.abs(a-b)<=by,`${a} is not within ${by} of ${b}`)
const place={world:'w',x:0,y:0,z:0,yaw:0,length:28.04,width:14.91}
const team=(k,n,first)=>[...(first?[first]:[]),...Array.from({length:first?n-1:n},(_,i)=>k+(i+1))]
/** A live match with officials who see everything, or a pickup game with nobody. */
function match(rules='basketball-league',{a,b,resolve=()=>.5,age=()=>20,clear=true,skill=50,saved,id='g'}={}){
  const n=rules==='basketball-pickup'?3:7,said=[]
  const engine=createRules({now:()=>1e12,saved,person:id=>({resolve:resolve(id),age:age(id)})})
  if(!saved)assert.equal(engine.service.open('t',{id,rules,start:1e12,place,sides:{a:{name:'A',players:a??team('a',n)},b:{name:'B',players:b??team('b',n)}}}).status,'committed')
  engine.officials(id,()=>[{id:'r1',skill,metres:8,clear},{id:'r2',skill,metres:12,clear}])
  const m=engine.service.match(id),w={engine,m,said,snap:()=>m.snapshot(),desk:()=>engine.desk(id)}
  let serial=m.snapshot().serials.page??0
  w.feed=(kind,actor,data,target)=>{
    const s=m.event({source:'page',serial:serial+1,instant:m.snapshot().instant,kind,actor,...(target?{target}:{}),...(data?{data}:{})})
    if(s!=='stale'&&s!=='duplicate')serial++
    return s
  }
  w.pass=s=>{for(let i=0;i<Math.round(s*100);i++)engine.update(.01)}
  /** Wait for the ball, take what is owed, and start again. */
  w.live=(side='a')=>{
    for(let i=0;i<9000&&w.snap().phase!=='live';i++){
      const s=w.snap(),k=s.throws?.side??s.ball??side,who=s.line[k].active.find(p=>p!=='player')
      if(s.phase==='dead'&&s.at===undefined&&s.instant>=s.ready)w.feed(s.throws?'shot':'restart',who,s.throws&&{free:true})
      w.pass(.05)
    }
    assert.equal(w.snap().phase,'live')
  }
  engine.service.subscribe('t',e=>said.push(e))
  w.pass(.1)
  return w
}
const hit=(speed,more={})=>({speed,shooting:true,set:false,...more})

test('acceptance 11: the grade of a contact comes from the offender’s own speed',()=>{
  assert.deepEqual([1.49,1.5,6,6.01].map(speed=>grade({speed,shooting:true,set:false})),[null,'common','common','hard'])
  assert.deepEqual([3,6.01].map(speed=>grade({speed,shooting:false,set:false})),[null,'hard'])
  assert.equal(grade({speed:3,shooting:false,set:true}),'common')
})
test('acceptance 12: an official of skill 50 calls 0.83 of clear fouls and 0.498 of blocked ones',()=>{
  const rng=random(4),share=(real,o,home)=>{let n=0;for(let i=0;i<10000;i++)n+=judge(real,[{id:'r',skill:50,metres:8,clear:true,...o}],rng,home).called;return n/10000}
  close(share(true,{}),.83,.015);close(share(true,{clear:false}),.498,.02);close(share(true,{metres:30}),.83,.015)
  assert.equal(share(true,{metres:30.01}),0);close(share(false,{}),.01,.004);close(share(true,{},true),.8,.015)
  // Somebody further off with a clear line judges before a nearer one without.
  assert.equal(judge(true,[{id:'near',skill:50,metres:3,clear:false},{id:'far',skill:50,metres:20,clear:true}],rng).by,'far')
  assert.equal(judge(true,[],rng).by,null)
})
test('acceptance 12: the whistle comes at 0.25 s and the restart is ready at 3.00 s, to the millisecond',()=>{
  const w=match('basketball-league',{skill:106})
  w.live()
  const at=w.snap().instant
  assert.equal(w.feed('contact','b1',hit(4,{shooting:false,set:true}),'a1'),'committed')
  w.pass(.24);assert.equal(w.snap().phase,'live');assert.equal(w.snap().foul,null)
  w.pass(.01)
  const s=w.snap()
  assert.deepEqual([s.phase,s.ball,s.ready-at,s.stopped-at,s.team,s.foul],['dead','a',3000,250,{a:0,b:1},{person:'b1',kind:'common',at}])
  w.pass(2.74);assert.equal(w.feed('restart','a1'),'invalid')
  w.pass(.01);assert.equal(w.feed('restart','a1'),'committed')
})
test('a foul on a shot gives its points in throws, and one after a basket that went in first',()=>{
  for(const scored of [false,true]){
    const w=match('basketball-league',{skill:106})
    w.live();w.feed('shot','a1');w.feed('contact','b1',hit(4,{points:3}),'a1');w.pass(.1)
    if(scored)assert.equal(w.feed('score','a1',{points:3}),'committed')
    w.pass(.2)
    assert.deepEqual([w.snap().throws.side,w.snap().throws.left,w.snap().score.a],['a',scored?1:3,scored?3:0])
  }
  const w=match('basketball-league',{skill:106})
  w.live();w.feed('contact','b1',hit(6.5,{shooting:false}),'a1');w.pass(.25)
  assert.deepEqual([w.snap().throws.left,w.snap().foul.kind],[2,'hard'])
})
test('people grow angry over wrong and missed calls, argue, and are sent off',()=>{
  assert.deepEqual([.39,.4,.7,1].map(g=>stage(g,0)),[0,1,2,3]);close(patience(1),.9,1e-12)
  // An official who never calls anything.
  const w=match('basketball-league',{skill:-230,resolve:id=>id==='a1'?0:1})
  const missed=()=>{w.live();w.feed('contact','b1',hit(4,{shooting:false,set:true}),'a1');w.pass(.3)}
  const stop=()=>{w.live();w.feed('out','b1');w.pass(.05)}
  missed();close(w.desk().temper.grievance.a1,.25,.001);stop();assert.equal(w.desk().quarrels.length,0)
  missed();stop();assert.deepEqual(w.desk().quarrels.map(q=>q.person),['a1'])
  assert(w.snap().ready-w.snap().instant>3900);w.pass(4);assert.equal(w.desk().quarrels.length,0)
  missed();stop();assert.deepEqual([w.snap().foul.kind,w.snap().fouls.a1,w.snap().throws.side],['technical',1,'b'])
  missed();missed();stop();w.pass(5)
  const s=w.snap()
  assert.deepEqual([s.out,s.line.a.active.length,s.line.a.active.includes('a1'),w.desk().temper.leaving.person],[['a1'],5,false,'a1'])
  assert.equal(w.feed('restart',s.line[s.ball??'a'].active[0]),'invalid','play waits');w.engine.gone('g','a1');w.live()
  assert.equal(w.said.filter(e=>e.type==='argument').length,3)
  const g=w.desk().temper.grievance.a1;w.pass(60);close(g-w.desk().temper.grievance.a1,.1,.002)
})
test('children never argue, and nobody is sent off from a match that is not drawn for a minute',()=>{
  const w=match('basketball-league',{skill:-230,resolve:()=>0,age:()=>12})
  for(let i=0;i<5;i++){w.live();w.feed('contact','b1',hit(4),'a1');w.pass(.3)}
  w.live();w.feed('out','b1');w.pass(1);assert(w.desk().temper.grievance.a1>1);assert.equal(w.desk().quarrels.length,0)
})
test('acceptance 13: the player is heard, given a technical foul and sent off, and the side defaults after 60 s',()=>{
  for(const leaves of [false,true]){
    const w=match('basketball-league',{skill:106,a:team('a',7,'player')}),answers=[]
    assert.equal(w.m.argue('player'),'ignored')
    for(let i=0;i<3;i++){
      w.live();w.feed('contact','b1',hit(3),'a1');w.pass(.3)
      answers.push(w.m.argue('player'));assert.equal(w.m.argue('player'),'ignored','once for each whistle')
      if(i===0){w.pass(5.1);assert.equal(w.m.argue('player'),'ignored')}
    }
    assert.deepEqual(answers,['heard','technical','out'])
    const s=w.snap()
    assert.deepEqual([s.out,s.phase,s.line.a.active.length],[['player'],'dead',5])
    w.pass(59.5);assert.equal(w.snap().phase,'dead')
    if(leaves)w.engine.gone('g','player')
    w.pass(1)
    if(leaves){w.live();continue}
    assert.deepEqual([w.snap().phase,w.snap().winner,w.snap().score],['defaulted','b',{a:0,b:1}])
  }
})
test('in a campus league an official first tells anybody but the captain that only captains speak',()=>{
  for(const [rules,want] of [['basketball-league',['ignored','heard','technical']],['basketball-varsity',['heard','technical','out']]]){
    const w=match(rules,{skill:106,a:['a1','player','a2','a3','a4','a5','a6']}),got=[]
    for(let i=0;i<3;i++){w.live();w.feed('contact','b'+(i+1),hit(3),'a1');w.pass(.3);got.push(w.m.argue('player'))}
    assert.deepEqual(got,want)
  }
})
test('acceptance 13: in pickup the fouled person calls it within three seconds',()=>{
  const roll={committed:0,disputed:0}
  for(const [wait,ok] of [[2.9,true],[3,true],[3.1,false]])for(let i=0;i<(ok?20:1);i++){
    const w=match('basketball-pickup',{a:['a1','a2','player'],resolve:()=>i/20,id:'g'+wait+i})
    w.live();w.feed('contact','b1',hit(4),'player');w.pass(wait)
    assert.equal(w.snap().phase,'live','nobody whistles')
    const answer=w.m.call('player','b1','foul')
    if(!ok){assert.equal(answer,'late');continue}
    roll[answer]++;assert.equal(w.m.call('player','b1','foul'),'late','once')
    assert.deepEqual([w.snap().phase,w.snap().ball],['dead','a'])
    assert.equal(w.snap().fouls.b1??0,answer==='committed'?1:0)
  }
  assert(roll.committed>20&&roll.disputed>0,JSON.stringify(roll))
  close(admits(true,.5),.7,1e-12);assert.equal(admits(false,.5),.1);close(callsIt(.5),.55,1e-12)
})
test('a disputed play starts again once, and the second time it goes to the defence',()=>{
  let seen=0
  for(let seed=0;seed<40&&seen<3;seed++){
    // Ordinary contact is hardly ever admitted.
    const w=match('basketball-pickup',{a:['a1','a2','player'],id:'g'+seed})
    w.live();w.feed('contact','b1',hit(1),'player');w.pass(.5)
    if(w.m.call('player','b1','foul')!=='disputed')continue
    const {instant,ready,ball}=w.snap()
    assert.deepEqual([ready-instant,ball,w.desk().quarrels.length],[4000,'a',2])
    w.live();w.feed('contact','b1',hit(1),'player');w.pass(.5)
    if(w.m.call('player','b1','foul')!=='disputed')continue
    assert.equal(w.snap().ball,'b');seen++
  }
  assert(seen>0)
})
test('residents call fouls themselves after a quarter of a second, and a call against the player stands',()=>{
  let called=0
  for(let i=0;i<60;i++){
    const w=match('basketball-pickup',{b:['player','b2','b3'],id:'g'+i})
    w.live();w.feed('contact','player',hit(4),'a1');w.pass(.24);assert.equal(w.snap().phase,'live');w.pass(.02)
    if(w.snap().phase==='dead'){called++;assert.equal(w.snap().fouls.player,1)}
  }
  assert(called>22&&called<44,called+' of 60, for a chance of 0.55')
})
test('a blow is flagrant even at a dead ball, and tempers are saved with the match',()=>{
  const w=match('basketball-league',{skill:106,a:team('a',7,'player')})
  w.live();w.feed('contact','b1',hit(3),'a1');w.pass(.3);w.m.argue('player')
  assert.equal(w.feed('contact','b2',{foul:'flagrant'},'a1'),'committed')
  assert.deepEqual([w.snap().out,w.desk().temper.leaving.person],[['b2'],'b2'])
  const saved=JSON.parse(JSON.stringify(w.engine.save()))
  assert(accepts(saved));const old=structuredClone(saved);delete old.matches[0].temper;assert(accepts(old))
  old.matches[0].temper={at:0};assert(!accepts(old))
  const again=match('basketball-league',{saved})
  assert.deepEqual([again.desk().temper.heard,again.snap().out],[{player:1},['b2']])
})
