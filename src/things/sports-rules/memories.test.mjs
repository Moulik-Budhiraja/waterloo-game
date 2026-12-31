import test from 'node:test'
import assert from 'node:assert/strict'
import town from '../../../public/assets/population.json' with {type:'json'}
import {accepts,createRules} from './index.ts'
import {createCalendar} from './fixtures.ts'
import {createMemories,follows,lineOf,trained} from './memories.ts'
import {skillOf} from './skills.ts'
import {createResidents} from '../resident-model/index.ts'
import {moods} from '../moods-and-emotions/index.ts'
import {calendarBook,resolve} from '../game-clock/calendar.ts'
import {resolve as words} from '../localized-text-system/index.ts'

const start=Date.parse('2026-06-16T12:00:00-04:00'),hour=3600000,book=calendarBook()
const place={world:'waterloo',x:0,y:0,z:0,yaw:0,length:28,width:15}
const near=(a,b)=>assert(Math.abs(a-b)<=5e-4,a+' is not '+b)
/** Adults of the town who are on no varsity team. */
const [a1,a2,a3,b1,b2,b3,w1,w2,w3,other]=['p0010','p0012','p0013','p0014','p0015','p0016','p0017','p0018','p0019','p0020']
const sides={a:[a1,a2,a3],b:[b1,b2,b3]},six=[...sides.a,...sides.b]
/** A park game between six real residents, with real feelings and the real resident records. */
function world({saved={},rows=[],load,news,skill}={}){
  const w={now:start,seen:new Set(),fed:0,loads:[],checkpoints:0,rows:[]}
  w.residents=createResidents(Math.floor(start/60000),town,saved.residents)
  const own=w.residents.loadIdentity
  w.residents.loadIdentity=async id=>{w.loads.push(id);return load?load(id,own):own(id)}
  w.moods=moods(w.residents,{now:()=>w.now,calendar:{at:t=>book.at(t),calendar:book.calendar,resolve},weather:()=>undefined,outdoors:()=>true})
  w.feel=w.moods.service.feel
  w.calendar=createCalendar({rows,skill:(p,k)=>skillOf(w.residents,p,k)})
  w.engine=createRules({now:()=>w.now,saved:saved.sports,calendar:w.calendar,skill:skill??((p,k)=>skillOf(w.residents,p,k)),checkpoint:()=>{w.checkpoints++}})
  w.service=w.engine.service
  w.memory=createMemories({engine:w.engine,residents:w.residents,calendar:w.calendar,now:()=>w.now,moods:{define:w.moods.service.define,feel:(...x)=>w.feel(...x)},news,
    perception:{prepare:sample=>{w.sample=sample;return {facts:new Map([...w.seen].map(id=>[id,{visible:{points:[{role:'ball'}]}}]))}}},
    games:()=>{const m=w.service.match('m');return m&&!['final','forfeit','abandoned'].includes(m.snapshot().phase)?[{match:m,x:3,z:4}]:[]}})
  w.open=(players=sides,extra={})=>assert.equal(w.service.open('t',{id:'m',rules:'basketball-pickup',start:w.now,place,
    sides:{a:{name:'Home',players:players.a},b:{name:'Away',players:players.b}},...extra}).status,'committed')
  w.s=()=>w.service.match('m').snapshot()
  w.run=(seconds,step=.1)=>{for(let i=0;i<Math.round(seconds/step);i++){w.now+=step*1000;w.engine.update(step);w.memory.update(step)}}
  w.feed=(kind,actor,data)=>w.service.match('m').event({source:'s',serial:(w.s().serials.s??0)+1,instant:w.s().instant,kind,actor,...(data?{data}:{})})
  w.point=side=>{
    if(w.s().phase!=='live')assert.equal(w.feed('restart',w.s().line[w.s().ball??side].active[0]),'committed')
    assert.equal(w.feed('score',w.s().line[side].active[0],{points:1}),'committed')
    if(w.s().phase!=='final')w.run(2)
  }
  w.win=(side='a',other=3)=>{for(let i=0;i<other;i++)w.point(side==='a'?'b':'a');while(w.s().phase!=='final')w.point(side)}
  /** Let promises and frames pass until nobody waits for a memory. */
  w.settle=async(most=60)=>{for(let i=0;i<most&&w.engine.owed().length;i++){w.run(.5);await new Promise(r=>setImmediate(r))}}
  w.memories=id=>w.residents.get(id).memories?.filter(m=>m.source==='sports-rules')??w.residents.save().rows[id]?.memories.filter(m=>m.source==='sports-rules')??[]
  w.save=()=>({residents:w.residents.save(),sports:w.engine.save()})
  return w
}

test('acceptance 22: players and those who watched for five minutes remember a game once, and nobody else',async()=>{
  const w=world();w.open()
  w.moods.service.define({id:'sunny',feelings:{happy:[.125,1e9]}})
  w.seen=new Set([w1,w2,a1]);w.point('a');w.run(61)
  w.seen.add(w3);w.run(240);assert.deepEqual([w.sample.points[0].y,w.sample.points[0].x],[1.2,3])
  w.win('a',3)
  assert.deepEqual(w.s().score,{a:11,b:3})
  await w.settle()
  for(const id of [...six,w1,w2])assert.equal(w.memories(id).length,1,id)
  for(const id of [w3,other])assert.equal(w.memories(id).length,0,id)
  const [m]=w.memories(a1)
  assert.deepEqual([m.id,m.subject,m.actor,m.source,m.channel,m.event,m.place,m.outcome,m.objects,m.consequential],
    [a1,a1,null,'sports-rules','direct','match/m','waterloo/0,0','won a 11-3',[],undefined])
  assert.deepEqual([w.memories(b1)[0].outcome,w.memories(w1)[0].outcome,w.memories(w1)[0].channel],['lost b 11-3','saw 11-3','sight'])
  // One result is one commit.
  assert.equal(w.residents.save().events.filter(e=>e.producer==='sports-rules').length,1)
  const [t]=w.service.talk(b1)
  assert.deepEqual([t.kind,t.score,t.side,t.winner],['played',[11,3],'b','a'])
  assert.equal(words(lineOf(t),'en-CA').text,'We lost 3–11.')
  assert.equal(words(lineOf(w.service.talk(a1)[0]),'en-CA').text,'We won 11–3.')
  assert.equal(words(lineOf(w.service.talk(w2)[0]),'en-CA').text,'I watched them play. It ended 11–3.')
  assert.deepEqual([w.service.talk(w3),w.service.talk(other),w.service.talk('player'),w.service.talk('')],[[],[],[],[]])
  assert.deepEqual(w.service.results(0,w.now,{person:a1}).map(r=>r.id),['m'])
  assert.deepEqual(w.service.results(0,w.now,{person:w1}),[],'to watch is not to play')
})
test('acceptance 22: winners are happier and losers sadder by the sizes in the spec',async()=>{
  const w=world();w.open()
  w.moods.service.define({id:'sunny',feelings:{happy:[.125,1e9]}})
  w.win('a');const at=w.now
  assert.equal(w.moods.service.feel(a1,'sunny',{instant:at}),'recorded')
  const before=w.moods.service.readMood(a1,at).happy,told=[]
  const {feel}=w;w.feel=(...x)=>{const r=feel(...x);told.push([x[0],x[1],r]);return r}
  await w.settle()
  assert.deepEqual(told,[...sides.a.map(p=>[p,'match-won','recorded']),...sides.b.map(p=>[p,'match-lost','recorded'])])
  near(w.moods.service.readMood(a1,at).happy,1-(1-before)*.65)
  near(1-(1-.125)*.65,.431)
  for(const p of sides.b)near(w.moods.service.readMood(p,at).sad,.25*(1.2-.4*w.residents.get(p).personality.resolve))
  near(.25*(1.2-.4*.586),.241)
})
test('somebody who left before the end only knows the score they saw',async()=>{
  const w=world();w.open();w.point('b')
  w.seen=new Set([w1]);w.run(302);w.seen.clear();w.run(40);w.win('a',2);await w.settle()
  const [t]=w.service.talk(w1)
  assert.deepEqual([t.kind,t.score],['left',[0,1]]);assert.equal(w.memories(w1)[0].outcome,'left 0-1')
  assert.equal(words(lineOf(t),'en-CA').text,'I saw part of it. It was 0–1 when I left.')
})
test('those who watched a game that goes on by itself are kept over a reload',async()=>{
  const names=k=>Array.from({length:10},(_,i)=>`guest/${k}/${i}`)
  const one=world();one.seen=new Set([w1]);one.open({a:names('home'),b:names('away')},{rules:'basketball-varsity',background:'a',start:one.now+1000})
  one.run(340);assert.equal(one.s().phase==='final',false)
  const saved=structuredClone(one.save()),[m]=saved.sports.matches
  assert(m.list&&m.people.saw[w1][0]>=300,JSON.stringify(m.people?.saw))
  const again=world({saved});again.now=one.now;again.run(1)
  assert.deepEqual(again.s().score,one.s().score)
  assert(again.engine.save().matches[0].people.saw[w1][0]>=300)
})

test('acceptance 23: stale once, a reload before the retry, and one memory each',async()=>{
  const w=world();w.open()
  assert.equal(w.residents.commit('t',1,{[a1]:0,[a2]:0},[{kind:'skill',id:a1,key:'sport/basketball',value:64.9},{kind:'skill',id:a2,key:'sport/basketball',value:40}]).status,'committed')
  const commit=w.residents.commit;let refused=0
  w.residents.commit=(owner,...x)=>owner==='sports-rules'&&!refused++?{status:'stale'}:commit(owner,...x)
  w.win('a')
  for(let i=0;i<40&&!refused;i++){w.run(.1);await new Promise(r=>setImmediate(r))}
  assert.equal(refused,1);assert.equal(w.engine.owed().length,1);assert.equal(w.memories(a1).length,0)
  const saved=w.save();assert(accepts(saved.sports))
  const v=world({saved});v.now=w.now;await v.settle()
  assert.equal(v.engine.owed().length,0)
  for(const id of six)assert.equal(v.memories(id).length,1)
  assert.equal(skillOf(v.residents,a1,'sport/basketball'),65);near(skillOf(v.residents,a2,'sport/basketball'),40.2)
  // The commit went through, but its receipt was lost with the page.
  const u=world({saved:{residents:v.residents.save(),sports:saved.sports}});u.now=w.now
  assert.equal(u.engine.owed().length,1)
  let feelings=0;u.feel=()=>{feelings++}
  await u.settle()
  assert.equal(u.engine.owed().length,0);assert.equal(feelings,0)
  for(const id of six)assert.equal(u.memories(id).length,1)
  assert.equal(skillOf(u.residents,a1,'sport/basketball'),65);near(skillOf(u.residents,a2,'sport/basketball'),40.2)
})
test('acceptance 23: a dead player costs the others nothing',async()=>{
  const w=world();w.open();w.win('b')
  assert.equal(w.residents.commit('t',1,{[a2]:0},[{kind:'death',id:a2}]).status,'committed')
  await w.settle()
  assert.equal(w.memories(a2).length,0)
  for(const id of six.filter(p=>p!==a2))assert.equal(w.memories(id).length,1)
})
test('a refused commit is tried person by person, and a town that cannot be read is asked again',async()=>{
  const w=world();w.open();w.win('a')
  const commit=w.residents.commit
  w.residents.commit=(owner,serial,expected,changes)=>changes.some(c=>c.id===b2)?{status:'invalid'}:commit(owner,serial,expected,changes)
  await w.settle();assert.equal(w.engine.owed().length,0)
  for(const id of six)assert.equal(w.memories(id).length,id===b2?0:1)
  let failures=0
  const v=world({load:async()=>{failures++;throw Error('offline')}});v.open({a:['x1',a2],b:[b1,b2]})
  v.win('a');const warn=console.warn;console.warn=()=>{}
  await v.settle(100);console.warn=warn
  assert.equal(failures,3);assert.equal(v.engine.owed().length,0);assert.equal(v.memories(a2).length,1)
})
test('a result waits for a dead ball for ten seconds at most',async()=>{
  const w=world();w.open();w.win('a')
  // Another game goes on beside it, always live.
  w.service.open('t',{id:'n',rules:'basketball-pickup',start:w.now,place:{...place,x:100},sides:{a:{name:'Home',players:[w1,w2]},b:{name:'Away',players:[w3,other]}}})
  const n=w.service.match('n'),v=world()
  assert.equal(n.event({source:'s',serial:1,instant:n.snapshot().instant,kind:'restart',actor:w1}),'committed')
  const memory=createMemories({engine:w.engine,residents:w.residents,calendar:v.calendar,now:()=>w.now,games:()=>[{match:n,x:0,z:0}]})
  for(let i=0;i<9;i++){memory.update(1);await new Promise(r=>setImmediate(r))}
  assert.equal(n.snapshot().phase,'live');assert.equal(w.engine.owed().length,1)
  for(let i=0;i<4;i++){memory.update(1);await new Promise(r=>setImmediate(r))}
  assert.equal(w.engine.owed().length,0)
})
test('the player’s own game is kept in this save, and those who were in it never forget it',async()=>{
  const w=world();w.open({a:['player',a2,a3],b:sides.b});w.win('a');await w.settle()
  assert.deepEqual(w.engine.own(),[{id:'m',side:'a'}])
  for(const id of [a2,a3,...sides.b]){const [m]=w.memories(id);assert.deepEqual([m.subject,m.consequential,m.retained],['player',true,true])}
  assert.deepEqual(w.service.results(0,w.now,{person:'player'}).map(r=>r.id),['m'])
  const v=createRules({now:()=>w.now,saved:w.engine.save()})
  assert.deepEqual(v.service.results(0,w.now,{person:'player'}).map(r=>r.id),['m'])
})
test('a whole game teaches 0.2, three a week, up to 65 or on for a varsity athlete',()=>{
  assert.equal(trained(40,0,false),40.2);assert.equal(trained(40,.4,false),40.2);assert.equal(trained(40,.6,false),40)
  assert.equal(trained(64.9,0,false),65);assert.equal(trained(70,0,false),70);assert.equal(trained(90,0,true),90.2);assert.equal(trained(99.9,0,true),100)
})
test('games of one week add up, and somebody who comes late learns nothing',async()=>{
  const w=world(),key='sport/basketball'
  assert.equal(w.residents.commit('t',1,{[a1]:0,[a2]:0},[a1,a2].map(id=>({kind:'skill',id,key,value:30}))).status,'committed')
  const games=async(n,at)=>{for(let i=0;i<n;i++){
    w.now=at+i*hour;const id='m'+w.now,open=w.service.open('t',{id,rules:'basketball-pickup',start:w.now,place,sides:{a:{name:'Home',players:[a1,w1]},b:{name:'Away',players:[b1,b2]}}})
    assert.equal(open.status,'committed');const m=w.service.match(id);let s=0
    const say=(kind,actor,data)=>assert.equal(m.event({source:'s',serial:++s,instant:m.snapshot().instant,kind,actor,...(data?{data}:{})}),'committed')
    for(let k=0;k<11;k++){if(m.snapshot().phase!=='live')say('restart',m.snapshot().line[m.snapshot().ball??'a'].active[0]);say('score',a1,{points:1});if(k<10)w.run(2)
      if(!i&&!k)assert.equal(m.join(a2,'a'),'committed')}
    assert.equal(m.snapshot().phase,'final');await w.settle()
  }}
  await games(4,start);near(skillOf(w.residents,a1,key),30.6)
  assert.equal(skillOf(w.residents,a2,key),30);assert.equal(w.memories(a2).length,1)
  await games(1,start+7*24*hour);near(skillOf(w.residents,a1,key),30.8)
})
test('talk is at most three things, newest first, and followers hear on the next full hour',()=>{
  const day='2026-10-15',w=world(),members=['waterloo-warriors','laurier-golden-hawks'].flatMap(t=>town.people.map(p=>p.id).filter(id=>follows(id,t+'/mens-basketball')))
  const all=Array.from({length:2493},(_,i)=>'p'+String(i).padStart(4,'0')),fans=all.filter(id=>follows(id,'waterloo-warriors/mens-basketball'))
  assert(fans.length>25&&fans.length<75);assert(members.length<town.people.length)
  const row=['warriors','mens-basketball',9001,day+' 19:00','Carl Totzke Court','Guelph Gryphons']
  const calendar=createCalendar({rows:[row],skill:()=>50}),f=calendar.year(2026).matches[0]
  assert(f,'the row is a game')
  let now=f.start-hour
  const residents={...w.residents,participant:()=>true}
  const engine=createRules({now:()=>now,calendar,skill:()=>50})
  createMemories({engine,residents,calendar,now:()=>now})
  for(let i=0;i<5;i++)engine.update(1)
  now=f.start+4*hour;for(let i=0;i<20;i++)engine.update(1)
  const {service}=engine,[{at}]=service.finals()
  const fan=fans.find(id=>!['p0785','p0652'].includes(id)),not=all.find(id=>!follows(id,'waterloo-warriors/mens-basketball')&&!follows(id,f.away+'/mens-basketball'))
  now=Math.ceil(at/hour)*hour-1000;assert.deepEqual(service.talk(fan),[],'not before the full hour')
  now+=2000;const [t]=service.talk(fan)
  assert.deepEqual([t.kind,t.game],['heard',f.id]);assert.match(words(lineOf(t),'en-CA').text,/^I heard .+ beat .+ \d+–\d+\.$/)
  assert.deepEqual(service.talk(not),[])
  // A varsity athlete knows where the team stands.
  const own=service.talk('p0785').find(t=>t.kind==='table')
  assert(own&&own.of>=2);assert.match(words(lineOf(own),'en-CA').text,/number [12] of 2 in the table/)
  now+=15*24*hour;assert.deepEqual(service.talk(fan),[],'two weeks later it is no news')
})
test('teams are registered with the living members who are here, once for each change',async()=>{
  const calls=[],kept={registries:[]},news={save:()=>kept,groups(owner,revision,rows){
    if(rows.some(g=>g.members.some(m=>m.id.startsWith('guest/')||w.residents.get(m.id)?.death!==undefined||!w.residents.get(m.id))))return 'invalid'
    calls.push(rows);kept.registries=[{owner,revision,rows:structuredClone(rows)}];return 'committed'}}
  const w=world({news}),go=async()=>{for(let i=0;i<400;i++){w.run(.5,.5);await new Promise(r=>setImmediate(r))}}
  assert.equal(w.service.league('t',{id:'fall',rules:'basketball-league',first:'2026-09-17',
    teams:[['red',[a1,a2,'guest/fall-red/campus/1']],['blue',[b1,b2]]].map(([id,players])=>({id,name:id,players}))}).status,'committed')
  await go();assert.equal(calls.length,1)
  const red=()=>calls.at(-1).find(g=>g.key==='fall/red')
  assert.deepEqual(red(),{kind:'team',key:'fall/red',members:[a1,a2].map(id=>({id,read:true,post:true}))})
  await go();assert.equal(calls.length,1)
  w.residents.commit('t',1,{[a2]:0},[{kind:'death',id:a2}]);await go()
  assert.equal(calls.length,2);assert.equal(kept.registries[0].revision,2);assert.deepEqual(red().members.map(m=>m.id),[a1])
})
test('settling a restored receipt leaves previous saves intact and shares only frozen rows',()=>{
  const row={id:'first',at:start,place:'court',sport:'basketball',a:[a1],b:[],full:[],saw:[{id:w1,score:[1,2]}]}
  const saved={matches:[],due:[row,{...row,id:'next'}],mine:[{id:'first',side:'a'}],finals:[]}
  const bytes=JSON.stringify(saved)
  const engine=createRules({now:()=>start,saved})
  const before=engine.save()
  assert.equal(JSON.stringify(before),bytes)
  row.saw[0].score[0]=42
  assert.equal(before.due[1].saw[0].score[0],1)
  assert.throws(()=>{before.due[1].saw[0].score[0]=5},TypeError)
  engine.settled('first')
  const after=engine.save()
  assert.deepEqual(after.due,[before.due[1]])
  assert.equal(after.due[0],before.due[1])
  assert.equal(JSON.stringify(before),bytes)
  after.due.length=0
  after.mine[0].side='b'
  assert.equal(engine.owed().length,1)
  assert.equal(engine.save().mine[0].side,'a')
  engine.settled('next')
  assert(!('due' in engine.save()))
  engine.stop()
})
test('records from before this milestone load, and damaged ones do not',()=>{
  const w=world();w.open();w.seen=new Set([w1]);w.point('a');w.run(12)
  const s=w.engine.save()
  assert(accepts(s));assert.deepEqual(s.matches[0].people.a,sides.a);assert(s.matches[0].people.saw[w1][0]>=10)
  const {people,...old}=s.matches[0];assert(accepts({...s,matches:[old]}))
  assert(!accepts({...s,matches:[{...old,people:{...people,a:[7]}}]}))
  const due={id:'x',at:1,place:'p',sport:'basketball',a:[a1],b:[],full:[],saw:[{id:w1,score:[1,2]}]}
  assert(accepts({...s,due:[due],mine:[{id:'x',side:'a'}]}))
  for(const bad of [{due:[{...due,a:'x'}]},{due:[{...due,saw:[{id:w1,score:[1]}]}]},{mine:[{id:'x',side:'c'}]},{mine:{}}])assert(!accepts({...s,...bad}))
  // The people of a reloaded game keep the minutes they have watched.
  const v=createRules({now:()=>w.now,saved:s});assert.deepEqual(v.save().matches[0].people,people)
})
