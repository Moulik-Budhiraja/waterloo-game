import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {basketball} from '../../park-plan.ts'
import {random} from '../../geo.ts'
import {accepts,createRules} from './index.ts'
import {captainPart,clean,playoffs,rating} from './spirit.ts'
import {allowed,longest,newShifts,turns} from './bench.ts'
import {possession,playOn} from './model.ts'
import {initial} from './families.ts'
import {rulesets} from './rulesets.ts'
import {leagueGame} from './game.ts'

const league=rulesets.find(r=>r.id==='basketball-league'),start=Date.parse('2026-06-16T12:00:00-04:00')
const c=Math.cos(basketball.yaw),s=Math.sin(basketball.yaw)
const at=(u,v)=>({x:basketball.x+u*c+v*s,z:basketball.z-u*s+v*c})
const place={world:'waterloo',x:basketball.x,y:0,z:basketball.z,yaw:basketball.yaw,length:basketball.length,width:basketball.width}
const team=(k,n)=>Array.from({length:n},(_,i)=>k+(i+1))
/** A match and nobody drawn. */
function plain({a=team('a',5),b=team('b',5),rules='basketball-league',begin=start,saved,now=start}={}){
  const w={now},engine=createRules({now:()=>w.now,saved})
  if(!saved)assert.equal(engine.service.open('t',{id:'g',rules,start:begin,place,sides:{a:{name:'A',players:a},b:{name:'B',players:b}}}).status,'committed')
  const match=engine.service.match('g');let serial=match.snapshot().serials.page??0
  return Object.assign(w,{engine,match,snap:()=>match.snapshot(),run(seconds,dt=.05){for(let i=0;i<Math.round(seconds/dt);i++)engine.update(dt)},
    feed(kind,actor,data,target){const x=match.event({source:'page',serial:serial+1,instant:match.snapshot().instant,kind,actor,...(target?{target}:{}),...(data?{data}:{})});if(x!=='stale'&&x!=='duplicate')serial++;return x}})
}
/** A league game on the park court, on flat empty ground. */
function drawn({a=['player',...team('a',6)],b=team('b',7),clock=true,sub,give=true}={}){
  const w={now:start-5000,free:true,said:[],storm:false,state:{travelling:false,down:false},cars:null,elapsed:[]},player={x:0,y:0,z:0,heading:0}
  const residents={get:id=>({id,name:id.toUpperCase()+' Someone',age:25,values:{}}),alias(){},loadIdentity:async()=>null}
  const ctx={player,scene:new T.Scene(),signal:{aborted:false},ground:{at:()=>0},avatar:{body:{controlled:true}},
    city:{elapse(minutes,reason){const ms=w.now+minutes*60000-w.now;w.elapsed.push([ms,reason]);if(!w.free)return false;w.now+=sub?Math.min(sub,ms):ms;return !sub||sub>=ms}},
    physics:{move:(x,z,y,dx,dz)=>[x+dx,z+dz],blocked:()=>false,vehicles:{blocked:(x,y,z,r)=>!!w.cars&&Math.hypot(x-w.cars.x,z-w.cars.z)<r+1}},
    people:{uniforms:new Map(),guidance:new Map(),encounters:{active:new Map()},outfit:()=>({}),appearance:()=>({scale:1}),hold:null}}
  const engine=createRules({now:()=>w.now})
  assert.equal(engine.service.open('t',{id:'g',rules:'basketball-league',start,place,sides:{a:{name:'A',players:a},b:{name:'B',players:b}}}).status,'committed')
  const match=engine.service.match('g')
  Object.assign(player,at(0,0))
  const game=leagueGame(ctx,engine,residents,match,{judges:[{id:'r1',skill:50},{id:'r2',skill:50}],now:()=>w.now,say:e=>w.said.push(e),storm:()=>w.storm,status:()=>w.state})
  return Object.assign(w,{ctx,engine,match,game,player,snap:()=>match.snapshot(),go(u,v){Object.assign(player,at(u,v))},
    step(seconds,each){for(let i=0;i<Math.round(seconds*20);i++){if(clock)w.now+=50;engine.update(.05);game.update(.05)
      // The player gives up the ball whenever they get it.
      const [c]=give?w.choices():[];if(c?.verb==='pass'||c?.verb==='check'||c?.verb==='shoot')game.visit.act(c)
      if(each?.())return i*.05}return seconds},
    choices(u=0,v=0){const to=at(u,v),dx=to.x-player.x,dz=to.z-player.z,d=Math.hypot(dx,dz)||1;return game.visit.choices({x:dx/d,z:dz/d})}})
}

test('acceptance 15: a side of five with nobody on its bench plays on with four and defaults with three',()=>{
  const w=plain();w.run(.1);w.feed('restart','a1')
  assert.equal(w.match.leave('b1','hurt'),'committed');assert.deepEqual([w.snap().phase,w.snap().line.b.active.length],['live',4])
  assert.equal(w.match.leave('b2','hurt'),'committed')
  assert.deepEqual([w.snap().phase,w.snap().score,w.snap().winner],['defaulted',{a:1,b:0},'a'])
})
test('acceptance 15: three people wait until ten minutes after the start, and a side that fills up late has started late',()=>{
  const w=plain({b:team('b',3)})
  w.now=start+599000;w.run(.1);assert.equal(w.snap().phase,'gathering')
  w.now=start+600000;w.run(.1);assert.deepEqual([w.snap().phase,w.snap().score],['defaulted',{a:1,b:0}])
  const v=plain({b:team('b',3)});v.now=start+1000;v.run(.1)
  assert.equal(v.match.join('b4','b'),'committed');v.run(.1)
  assert.deepEqual([v.snap().phase,v.snap().spirit],['dead',{a:8,b:6}])
})
test('acceptance 15: the spirit of a side',()=>{
  const w=plain({b:team('b',7)});w.run(.1);w.feed('restart','a1');assert.deepEqual(w.snap().spirit,{a:8,b:8})
  w.feed('contact','a1',{foul:'technical'});assert.deepEqual(w.snap().spirit,{a:6,b:8})
  w.feed('contact','b1',{foul:'flagrant'},'a1');assert.deepEqual([w.snap().spirit,w.snap().out],[{a:6,b:1},['b1']])
  const saved=w.engine.save();assert(accepts(saved));assert.deepEqual(plain({saved}).snap().spirit,{a:6,b:1},'kept with the match')
  assert(!accepts({...saved,matches:[{...saved.matches[0],cards:{a:1}}]}))
  const one={...clean().a,technical:4,flagrant:1};assert.equal(rating(one),0);assert.equal(captainPart({...clean().a,late:true}),1)
  assert(playoffs([5,5,5]));assert(playoffs([4,6]));assert(!playoffs([4.9]));assert(!playoffs([5,5,5,5,5,5,5,5,5,4]));assert(!playoffs([]))
})
test('acceptance 15: fifteen minutes of danger replay a first half and end a second',()=>{
  const w=plain();w.run(.1);w.feed('restart','a1');w.run(1199);w.feed('score','a1',{points:2})
  while(w.snap().clock>1000)w.run(.05)
  const {clock}=w.snap();assert.equal(w.match.suspend('storm'),'committed');w.run(899);assert.deepEqual([w.snap().phase,w.snap().clock],['suspended',clock])
  w.run(1.1);assert.equal(w.snap().phase,'abandoned')
  const again=w.engine.service.match('g/replay').snapshot()
  assert.deepEqual([again.phase,again.start-start,again.score,again.line],['planned',7*86400000,{a:0,b:0},{a:{active:team('a',5),bench:[]},b:{active:team('b',5),bench:[]}}])
  assert.equal(w.engine.service.finals()[0].spirit,undefined)
  const v=plain();v.run(.1);v.feed('restart','a1');v.run(100);v.feed('score','a1',{points:3})
  while(v.snap().phase!=='break')v.run(.05)
  assert.equal(v.match.suspend('storm'),'committed');v.run(900.1)
  assert.deepEqual([v.snap().phase,v.snap().score,v.snap().winner,v.engine.service.finals()[0].spirit],['final',{a:3,b:0},'a',[8,8]])
  assert.equal(v.engine.service.match('g/replay'),null)
})
test('the captain has a minute after the final to rate the other side',()=>{
  const end=w=>{w.run(.1);w.feed('restart','a1');w.run(1);w.feed('score','a1',{points:2});for(const p of ['b1','b2'])w.match.leave(p,'x')}
  const w=plain({a:['player',...team('a',4)]});assert.equal(w.match.rate('player',1),'invalid');end(w)
  assert.deepEqual(w.snap().captains,{a:'player',b:'b3'});assert.equal(w.match.rate('a1',1),'invalid');assert.equal(w.match.rate('player',3),'invalid')
  assert.equal(w.match.rate('player',1),'committed');assert.deepEqual([w.snap().spirit,w.engine.service.finals()[0].spirit],[{a:8,b:7},[8,7]])
  w.run(59.8);assert.equal(w.match.rate('player',0),'committed');w.run(.4);assert.equal(w.match.rate('player',2),'late')
  assert.deepEqual(w.engine.service.finals()[0].spirit,[8,6]);assert(accepts(w.engine.save()))
})
test('a request to come off waits for a whistle, and a second one takes it back',()=>{
  const w=plain({a:team('a',7),b:team('b',7)});w.run(.1);w.feed('restart','a1')
  assert.equal(w.match.ask('a2'),'waiting');assert.deepEqual(w.snap().asks,['a2']);w.run(5);assert(w.snap().line.a.active.includes('a2'))
  assert.equal(w.match.ask('a2'),'cancelled');w.feed('out','a1');w.run(.1);assert(w.snap().line.a.active.includes('a2'))
  assert.equal(w.match.ask('a2'),'waiting');w.run(.1)
  assert.deepEqual(w.snap().line.a,{active:['a1','a6','a3','a4','a5'],bench:['a7','a2']});assert.deepEqual(w.snap().asks,[])
  assert.equal(w.match.ask('a7'),'invalid')
  // Ultimate changes only after a point, and football on the fly.
  for(const [rules,scoring] of [['ultimate',1],['soccer-small',1]]){
    const v=plain({rules,a:team('a',8),b:team('b',8)});v.run(.1);v.feed('restart','a1');v.match.ask('a2');v.run(.1)
    assert.equal(v.snap().line.a.active.includes('a2'),rules==='ultimate');if(rules!=='ultimate')continue
    v.feed('out','a1');v.run(1);assert(v.snap().line.a.active.includes('a2'));v.run(3);v.feed('restart','b1');v.run(1)
    v.feed('score','b1',{points:scoring});v.run(.1);assert(!v.snap().line.a.active.includes('a2'))
  }
})
test('when a side may change, and who sits next',()=>{
  const row=changes=>({changes}),state=(phase,more={})=>({phase,begun:true,closing:null,stopped:5,...more})
  const may=(changes,phase,beside=true,scored=-1,more)=>allowed(row(changes),state(phase,more),scored,beside)
  assert.deepEqual([may('dead','dead'),may('dead','live'),may('dead','break'),may('dead','dead',true,-1,{closing:9})],[true,false,true,false])
  assert.deepEqual([may('fly','live'),may('fly','live',false),may('fly','dead',false)],[true,false,true])
  assert.deepEqual([may('point','dead'),may('point','dead',true,5),may('none','break')],[false,true,false])
  const line={active:['player','p','q'],bench:['r']},shifts={since:{a:turns.shift,b:0},on:{p:9}}
  assert.equal(longest(line,shifts,'a',()=>true),'q');assert.equal(longest(line,shifts,'a',()=>false),undefined)
  assert.equal(longest(line,{...shifts,since:{a:turns.shift-1,b:0}},'a',()=>true),undefined)
})
test('the bench model: possessions, points and the same game from the same dice',()=>{
  const line=k=>({active:team(k,5),bench:[k+6,k+7]}),from={...initial({a:line('a'),b:line('b')}),phase:'dead',clock:league.periods.ms}
  const play=(seed,rate=()=>50,until=Infinity)=>playOn(league,from,newShifts(),{rng:random(seed),until,rate})
  assert.deepEqual(play(5),play(5))
  let points=0,home=0,n=300,time=0,calls=0
  for(let i=0;i<n;i++){const {state:s}=play(i);assert.equal(s.phase,'final');assert.notEqual(s.score.a,s.score.b);points+=s.score.a+s.score.b;time+=s.at;home+=s.score.a>s.score.b;calls+=s.team.a}
  // Forty minutes hold 72 possessions a side of .95 points.
  const mean=points/n/2;assert(mean>62&&mean<73,String(mean));assert(home/n>.42&&home/n<.58,String(home/n))
  let better=0;for(let i=0;i<n;i++)better+=play(i,p=>p[0]==='a'?70:40).state.winner==='a'
  assert(better/n>.85,String(better/n))
  const part=play(9,undefined,600000);assert.equal(part.state.at,600000);assert(possession.least<possession.most)
})
test('acceptance 14: the player comes off at a whistle, and the next shift is a minute away',()=>{
  const w=drawn();w.step(6);assert.equal(w.game.part.active,true)
  w.go(-6,8.5);assert(w.step(60,()=>w.snap().phase==='live'&&w.choices()[0]?.verb==='off')<60)
  assert.deepEqual(w.choices(),[{verb:'off'}]);assert(w.game.visit.act({verb:'off'}))
  assert.deepEqual([w.said.at(-1).kind,w.choices()],['waiting',[{verb:'stay'}]])
  assert(w.game.visit.act({verb:'stay'}));assert.equal(w.said.at(-1).kind,'staying')
  w.game.visit.act({verb:'off'});w.step(200,()=>!w.game.part.active);w.step(.1)
  assert.deepEqual([w.said.at(-1),w.snap().line.a.bench],[{kind:'benched',name:'A5'},['a6','player']])
  assert(!w.game.court.field.bodies.some(b=>b.self),'the player is only a guest now');assert.deepEqual(w.choices(),[{verb:'skip'}])
  // Refused: no time passes and nothing changes.
  w.free=false;const old=w.snap();assert(w.game.visit.act({verb:'skip'}));assert.deepEqual([w.snap(),w.said.at(-1).kind],[old,'unskipped']);w.free=true
  const from=w.now;assert(w.game.visit.act({verb:'skip'}));const s=w.snap()
  assert.deepEqual([s.instant-old.instant,w.said.at(-1).kind,s.line.a.bench[0]],[w.now-from,'skipped','player'])
  assert(Number.isInteger(w.elapsed.at(-1)[0])&&w.elapsed.at(-1)[1]==='sports');assert(s.score.a>=old.score.a&&s.score.b>=old.score.b&&s.score.a+s.score.b>old.score.a+old.score.b)
  assert(Math.abs(turns.shift-w.engine.desk('g').shifts.since.a-60000)<=1);assert(w.snap().instant-old.instant>60000)
  const wait=w.step(180,()=>w.game.part.active);assert(wait>=59&&wait<100,`on after ${wait} s`);assert.equal(w.said.at(-1).kind,'on')
  assert.deepEqual([w.player.x,w.player.z],[at(-6,8.5).x,at(-6,8.5).z]);assert(w.game.court.field.bodies.some(b=>b.self))
  w.game.stop();assert.equal(w.ctx.people.guidance.size,0)
})
test('a skip stops at the end of a period, and where the world was interrupted',()=>{
  const w=drawn();w.step(6);w.go(-6,8.5);w.step(60,()=>w.snap().phase==='live');w.game.visit.act({verb:'off'});w.step(200,()=>!w.game.part.active)
  const seen=[];for(let i=0;i<200&&w.snap().phase!=='break';i++){if(w.game.part.active){w.game.visit.act({verb:'off'});w.step(200,()=>!w.game.part.active||w.snap().phase==='break');continue}
    if(w.choices()[0]?.verb==='skip'){w.game.visit.act({verb:'skip'});seen.push(w.said.at(-1).kind)}else w.step(5)}
  assert.deepEqual([w.snap().phase,w.snap().period,w.snap().clock,seen.at(-1)],['break',1,300000,'period'],JSON.stringify(seen))
  assert(w.game.visit.act({verb:'skip'}));assert.deepEqual([w.snap().phase,w.snap().period],['dead',2])
  const v=drawn({sub:20000});v.step(6);v.go(-6,8.5);v.step(60,()=>v.snap().phase==='live');v.game.visit.act({verb:'off'});v.step(200,()=>!v.game.part.active)
  const {instant}=v.snap();v.game.visit.act({verb:'skip'});assert.deepEqual([v.snap().instant-instant,v.said.at(-1).kind],[20000,'unskipped'])
})
test('sides change by themselves, everybody plays, and the whole game ends with a winner',()=>{
  const w=drawn({a:team('a',7)}),on={};w.step(6);w.go(0,30);let changes=0,least=9,longest=0,dead=0
  w.engine.service.subscribe('t',e=>{changes+=e.type==='substitution'})
  w.step(3600,()=>{
    const s=w.snap();if(s.phase==='live')for(const k of ['a','b'])for(const p of s.line[k].active)on[p]=(on[p]??0)+.05
    dead=s.phase==='dead'?dead+.05:0;longest=Math.max(longest,dead)
    const {bodies}=w.game.court.field;if(s.phase==='live'&&Math.round(s.instant/50)%20===0)for(const x of bodies)for(const y of bodies)if(x!==y)least=Math.min(least,Math.hypot(x.u-y.u,x.v-y.v))
    return ['final','defaulted','abandoned'].includes(s.phase)
  })
  const s=w.snap();assert.equal(s.phase,'final',JSON.stringify(s));assert.notEqual(s.score.a,s.score.b)
  assert(changes>=20,String(changes));assert(Object.keys(on).length===14-0&&Math.min(...Object.values(on))>400,JSON.stringify(on))
  assert(longest<40,String(longest));assert(least>.449,String(least))
  w.step(20);const near=w.game.court.field.bodies.filter(b=>Math.abs(b.v)>6);assert.equal(near.length,14,'both sides walk off')
})
test('storms and vehicles stop a game, and it goes on after a clear minute',()=>{
  const w=drawn();w.step(6);w.step(60,()=>w.snap().phase==='live')
  for(const [on,off] of [[()=>w.storm=true,()=>w.storm=false],[()=>w.cars=at(4,2),()=>w.cars=null]]){
    on();w.step(.6);assert.equal(w.snap().phase,'suspended');const {clock}=w.snap()
    w.step(30);off();w.step(59);assert.deepEqual([w.snap().phase,w.snap().clock],['suspended',clock]);w.step(1.6);assert.notEqual(w.snap().phase,'suspended')
    assert(w.step(60,()=>w.snap().phase==='live')<60)
  }
  w.cars=at(20,2);w.step(2);assert.notEqual(w.snap().phase,'suspended')
})
test('leaving a league game, coming back to the bench, and coming late',()=>{
  const w=drawn();w.step(6);w.go(0,23.5);w.step(9.8);assert(w.game.part.active);w.step(.4)
  assert.equal(w.game.part,null);assert.deepEqual([w.said.at(-1).kind,w.snap().line.a.active.length],['left',5]);assert.deepEqual(w.snap().spirit,{a:8,b:8})
  w.go(-6,8.5);w.step(.2);assert.deepEqual([w.game.part.active,w.said.at(-1).kind],[false,'seat'])
  const v=drawn();v.go(0,30);v.step(6);assert.deepEqual([v.game.part,v.snap().line.a.active.length,v.said],[null,5,[]])
  v.go(0,0);v.step(.2);assert.deepEqual([v.snap().line.a.bench.at(-1),v.said.at(-1).kind],['player','seat'])
  v.state.down=true;v.step(.1);assert.equal(v.game.part,null)
})
test('a skip past the first restart leaves no check to be played',()=>{
  const w=drawn({a:team('a',7),b:['player',...team('b',6)],give:false});w.go(0,8.14);w.step(5.2)
  for(let i=0;i<400&&w.snap().phase!=='live';i++)w.engine.skip('g',500)
  assert.equal(w.snap().phase,'live');assert(!w.game.court.field.marks.some(m=>m.kind==='restart'))
  w.step(.1);w.match.event({source:'level',serial:1,instant:w.snap().instant,kind:'contact',actor:'a1',target:'b1',data:{foul:'common',shooting:true,points:2}})
  assert(w.snap().throws,'two free throws')
  const t=w.step(60,()=>!w.snap().throws);assert(t<45,'thrown after '+t+' s')
})
test('a dead ball behind the player and a marker beside them still gets back into play',()=>{
  for(const n of [0,8,34,36,39]){
    const w=drawn({a:team('a',7),b:['player',...team('b',6)],give:false});w.go(11,0);w.step(12+.35*n)
    // The unseen game runs on to 45 seconds before the end.
    for(let i=0;i<400;i++){
      const s=w.snap(),left=s.period===2&&s.phase!=='break'?s.clock-45000:s.clock+1000
      if(s.period===2&&left<=0)break
      w.engine.skip(s.id,Math.max(1,Math.min(20000,Math.round(left))))
    }
    let dead=0,most=0
    w.step(150,()=>{
      const s=w.snap(),d=s.score.a-s.score.b,side=d>0?'b':'a'
      if(s.phase==='live'&&d&&s.clock<40000)w.match.event({source:'level',serial:(s.serials.level??0)+1,instant:s.instant,kind:'score',actor:s.line[side].active[1],data:{points:Math.abs(d)%2?3:2}})
      most=Math.max(most,dead=s.phase==='dead'?dead+.05:0)
      return s.period===3||s.phase==='final'
    })
    assert(most<25,n+': dead for '+most.toFixed(1)+' s')
  }
})
