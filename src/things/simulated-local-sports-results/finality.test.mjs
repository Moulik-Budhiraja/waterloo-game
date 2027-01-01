import {test} from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {createRules,accepts as sportsSave} from '../sports-rules/index.ts'
import {createCalendar,squad} from '../sports-rules/fixtures.ts'
import {guard} from '../sports-rules/court.ts'
import {resolve} from '../localized-text-system/index.ts'
import {CityState} from '../../city-state.ts'
import {edition,matchId,project,through} from './edition.ts'
import {createResults,accepts} from './index.ts'
import {probe,outlets} from './qa.ts'
import {today,about} from './scores.ts'
import {compare,share,rank,form} from './standings.ts'
import {formats} from './formats.ts'
import {createFeed,kept} from './feed.ts'

const hooks=registerHooks({load(url,context,nextLoad){
  return url.endsWith('.css')?{format:'module',shortCircuit:true,source:''}:nextLoad(url,context)
}})
const {Connections}=await import('../../connections.ts').finally(()=>hooks.deregister())
const one='ohl-2026-5',two='ohl-2026-13',minute=60000,first=Date.parse('2026-09-18T19:00:00-04:00'),second=Date.parse('2026-09-19T19:00:00-04:00')
const winner=Date.parse('2026-09-18T21:31:54-04:00'),paced=m=>1.9*m*minute
const text=(lines,locale='en-CA')=>lines.map(l=>resolve(l,locale).text)
const rows=q=>q.service.standings('ohl',2026).rows,row=(q,team)=>rows(q).find(r=>r.team===team)
const line=r=>[r.played,r.won,r.lost,r.overtimeLosses,r.points,r.for,r.against,r.rank]
/** Two goals a side in the first period of the opening game, home first, and then its break at 2–2. */
function level(q,consumers=true){
  q.reset('pair',first-1000)
  if(consumers)q.bind(()=>{},'The Aud')
  q.advanceTo(first)
  for(const [m,side] of [[2,'a'],[4,'b'],[6,'a'],[8,'b']]){
    q.advanceTo(first+paced(m))
    assert.equal(q.feed(one,{goal:side}),'committed')
  }
  q.advanceTo(first+148*minute)
}
function opener(q,{admit=true}={}){
  level(q)
  const s=q.service.snapshot(one)
  assert.deepEqual([s.phase,s.score,s.winner],['break',[2,2],null])
  if(admit)assert.equal(q.feed(one,{gate:'admission'}),true)
  q.advanceTo(winner-1)
  assert.equal(q.service.snapshot(one).winner,null)
  q.advanceTo(winner)
  assert.equal(q.feed(one,{goal:'a'}),'committed')
}
function away(q){
  q.advanceTo(second)
  for(const m of [2,4]){q.advanceTo(second+paced(m));assert.equal(q.feed(two,{goal:'b'}),'committed')}
  q.advanceTo(second+148*minute)
}
const city=()=>Object.assign(Object.create(Connections.prototype),{state:new CityState({getItem:()=>null,setItem(){}})})

test('acceptance 4: one attended overtime final, its table and the return game',()=>{
  const seen=[]
  for(const admit of [true,false]){
    const q=probe({edition(){}})
    opener(q,{admit})
    let s=q.service.snapshot(one)
    assert.deepEqual([s.instant,s.phase,s.score,s.winner,s.decision,s.overtime],[winner,'final',[3,2],'a','overtime',true])
    assert.equal(s.attended,admit)
    if(admit)assert.equal(q.feed(one,{gate:'departure'}),true)
    assert.deepEqual(line(row(q,'kitchener')),[1,1,0,0,2,3,2,1])
    assert.deepEqual(line(row(q,'owen-sound')),[1,0,1,1,1,2,3,2])
    const form=t=>q.service.team('ohl/mens-ice-hockey/'+t).streak
    assert.deepEqual([form('kitchener'),form('owen-sound')],[{kind:'W',count:1},{kind:'L',count:1}])
    for(const name of Object.keys(outlets)){
      const count=type=>q.heard()[name].filter(c=>c.type===type).length
      assert.deepEqual(['play','final','table','correction'].map(count),[5,1,1,0],name)
      assert.deepEqual(q.heard()[name].slice(-4).map(c=>c.type),['play','final','table','publication'],name)
    }
    // Neither the goal that was already given nor a restored world is another result.
    const before=[q.service.plays(one),rows(q),q.heard().news.at(-1).sequence]
    assert.notEqual(q.feed(one,{goal:'a'}),'committed')
    q.reload();q.bind(()=>{},'The Aud')
    assert.deepEqual([q.service.plays(one),rows(q)],before.slice(0,2))
    assert.deepEqual(q.heard().news.filter(c=>c.sequence>before[2]),[])
    assert.equal(q.service.snapshot(one).attended,admit)
    away(q)
    s=q.service.snapshot(two)
    assert.deepEqual([s.instant,s.score,s.winner,s.decision,s.attended],[second+148*minute,[0,2],'b','regulation',false])
    assert.deepEqual(line(row(q,'kitchener')),[2,2,0,0,4,5,2,1])
    assert.deepEqual(line(row(q,'owen-sound')),[2,0,2,1,1,2,5,2])
    assert.deepEqual([form('kitchener'),form('owen-sound')],[{kind:'W',count:2},{kind:'L',count:2}])
    assert.equal(q.heard().news.filter(c=>c.type==='final').length,2)
    seen.push([rows(q),q.service.plays(one),q.service.plays(two),q.service.results(first,q.service.now())])
    q.stop()
  }
  assert.deepEqual(seen[0],seen[1])
})
test('acceptance 5: phone, outlets and a fan give the same facts, and none is offered without trust',()=>{
  const q=probe({edition(){}})
  opener(q);away(q)
  q.advanceTo(Date.parse('2026-09-19T22:00:00-04:00'))
  const list=today(q.service),team=about(q.service,'ohl/mens-ice-hockey/kitchener')
  assert.deepEqual(list.parts.map(p=>text(p)),[['Home team first'],['Final: Owen Sound 0, Kitchener 2']])
  assert.deepEqual(text(team.parts[0]),['League: 1 of 2','Midwest Division: 1 of 2','Record 2–0–0, 4 points','Scored 5, allowed 2','Streak W2','Last ten 2–0–0'])
  assert.deepEqual(text(team.parts[1]),['Latest, September 19, 2026','Final: Owen Sound 0, Kitchener 2'])
  assert(text(team.parts.flat(),'fr-CA').includes('Série V2'))
  for(const [id,score] of [[one,[3,2]],[two,[0,2]]])for(const r of Object.values(q.outlets(id)))
    assert.deepEqual([r.id,r.facts.score,r.status],[q.service.fixture(id).id,score,'final'])
  const {offered,shown}=q.converse(0,city())
  assert(offered);assert.equal(resolve(shown.at(-1).text,'en-CA').text,'I heard Kitchener beat Owen Sound 2–0.')
  const wary=q.converse(-1,city())
  assert.equal(wary.offered,false);assert.equal(wary.shown.length,1)
  // A replay keeps the score and the part of the game it is from, and gives how it ended apart from that.
  const replay=q.service.report(one,'television',first+149*minute)
  assert.deepEqual([replay.status,replay.facts.score,replay.facts.period,replay.final.score,replay.final.decision],['replay',[2,2],3,[3,2],'overtime'])
  assert.deepEqual(text(replay.text),['This is a replay.','Kitchener 2, Owen Sound 2, at the break after the 3rd'])
  assert.equal(replay.play,q.service.plays(one,0,first+149*minute).at(-1).id)
  q.stop()
})
test('acceptance 6: a stopped game goes on once, and a correction replaces its winner',async()=>{
  const q=probe({edition(){}})
  level(q)
  const decision=(action,receipt,extra={})=>q.feed(one,{amend:{provider:'ohl',receipt,expected:q.service.snapshot(one).revision,reason:'Ice',action,...extra}})
  const before=q.service.snapshot(one).revision
  assert.equal(decision('suspend','stop-1').status,'committed')
  const held=q.service.snapshot(one)
  assert.deepEqual([held.phase,held.score,held.reason],['suspended',[2,2],'Ice'])
  q.reload();q.bind(()=>{},'The Aud')
  // The engine has put its overtime line-up on the ice already when it comes back from a save.
  assert.deepEqual({...q.service.snapshot(one),line:held.line},held)
  q.advanceTo(first+168*minute)
  assert.deepEqual([q.service.snapshot(one).phase,q.service.snapshot(one).score],['suspended',[2,2]])
  // A restart that was decided on an older state of the game is refused, and so is the same one twice.
  assert.equal(decision('resume','go-0',{expected:before}).status,'stale')
  assert.equal(decision('resume','go-1').status,'committed')
  assert.equal(decision('resume','go-1').status,'duplicate')
  assert.notEqual(decision('resume','go-2').status,'committed')
  q.advanceTo(winner+20*minute)
  assert.equal(q.feed(one,{goal:'a'}),'committed')
  const final=q.service.snapshot(one),goal=q.service.plays(one).at(-1)
  assert.deepEqual([final.instant,final.score,final.winner,final.decision],[winner+20*minute,[3,2],'a','overtime'])
  assert.deepEqual([goal.type,goal.before,goal.after],['score',[2,2],[3,2]])
  away(q)
  assert.deepEqual(line(row(q,'kitchener')),[2,2,0,0,4,5,2,1])
  q.feed(one,{failing:'radio'})
  const error=console.error,log=[];console.error=(...x)=>log.push(x)
  const old=q.service.snapshot(one).revision,change={serial:goal.serial,event:{kind:'score',actor:q.match(one).line.b.active[0],data:{points:1}}}
  const fixed=decision('correct','fix-1',change)
  console.error=error
  assert.equal(log.length,1)
  assert.equal(fixed.status,'committed');assert(fixed.revision>old)
  const put=q.service.snapshot(one)
  assert.deepEqual([put.score,put.winner,put.decision,put.corrected],[[2,3],'b','overtime',true])
  const table=()=>[line(row(q,'kitchener')),line(row(q,'owen-sound'))]
  assert.deepEqual(table(),[[2,1,1,1,3,4,3,1],[2,1,1,0,2,3,4,2]])
  const streak=t=>q.service.team('ohl/mens-ice-hockey/'+t).streak
  assert.deepEqual([streak('kitchener'),streak('owen-sound')],[{kind:'W',count:1},{kind:'L',count:1}])
  for(const name of Object.keys(outlets)){
    const all=q.heard()[name]
    assert.equal(all.filter(c=>c.type==='correction').length,1,name)
    assert.deepEqual(all.slice(-3).map(c=>c.type),['correction','table','publication'],name)
  }
  assert.equal(q.service.results(first,q.service.now()).length,2)
  // What was said before the correction can still be quoted as of then.
  assert.deepEqual(q.service.snapshot(one,winner+21*minute).score,[3,2])
  assert.equal(decision('correct','fix-2',{...change,expected:old}).status,'stale')
  assert.equal(decision('correct','fix-1',change).status,'duplicate')
  assert.deepEqual(table(),[[2,1,1,1,3,4,3,1],[2,1,1,0,2,3,4,2]])
  assert.equal(new Set(Object.values(q.outlets(one)).map(r=>JSON.stringify([r.id,r.facts.score,r.revision,r.status]))).size,1)
  q.reload()
  assert.deepEqual(table(),[[2,1,1,1,3,4,3,1],[2,1,1,0,2,3,4,2]])
  assert.deepEqual(q.service.snapshot(one),put)
  q.stop()
})
test('acceptance 6: a witness knows the end after thirty seconds away and only the last score after more',async()=>{
  for(const [seconds,late,kind] of [[300,30000,'watched'],[300,30001,'left'],[298,0,null]]){
    const q=probe({edition(){}}),by='p900000'
    level(q,false)
    // The last look is so many milliseconds of play before the winning goal.
    q.advanceTo(first+150*minute+Math.ceil(1.9*(minute-late)))
    q.feed(one,{looked:seconds,by})
    const from=q.match(one).instant
    q.advanceTo(winner)
    assert.equal(q.match(one).instant-from,late)
    q.feed(one,{goal:'a'})
    await q.remember()
    const [topic]=q.talk(by)
    assert.equal(topic?.kind??null,kind)
    if(kind==='watched')assert.deepEqual(topic.score,[3,2])
    if(kind==='left')assert.deepEqual(topic.score,[2,2])
    q.stop()
  }
})

/** `kept` gets what the modules save of their own accord, which is all that is left when the page is lost. */
function trial(rows,at,{save,kept,...options}={}){
  const skill=()=>50
  let t=at
  const engine=createRules({now:()=>t,skill,saved:save?.sports,calendar:createCalendar({skill,rows:[]}),...(kept?{checkpoint(){kept.sports=structuredClone(engine.save())}}:{})})
  const owner=createResults(engine.service,()=>t,{rows,saved:save?.results,equal:true,...options})
  return {engine,...owner,step(time){t=time;engine.update(.05);owner.update(()=>{if(kept)kept.results=structuredClone(owner.save());return true})},dump(){
    const sports=engine.save(),results=owner.save()
    assert(sportsSave(sports));assert(accepts(results))
    return structuredClone({sports,results})
  }}
}
const find=row=>edition.games.find(g=>g.row===row),derby=find('warriors-9409')
/** A day with storms at these minutes after an instant. */
const storms=(zero,...spells)=>{
  const list=spells.map(([a,b])=>[zero+a*minute,zero+b*minute])
  return {simulated:()=>true,storm:t=>list.some(([a,b])=>t>=a&&t<b),next:(after,until)=>list.flat().sort((a,b)=>a-b).find(t=>t>after&&t<=until)??null}
}
test('a storm stops a game outdoors until thirty clear minutes have passed',()=>{
  const start=derby.start,plain=trial([derby],start-1000)
  plain.step(start+6*3600000)
  const end=plain.service.snapshot(derby.row).instant
  for(const skip of [false,true]){
    const t=trial([derby],start-1000,{weather:storms(start,[10,20],[49,50])})
    if(!skip){
      t.step(start+15*minute)
      const s=t.service.snapshot(derby.row)
      assert.deepEqual([s.phase,s.reason],['suspended','storm'])
      // The next storm comes a minute too soon, and the wait begins again.
      t.step(start+80*minute-1000)
      assert.equal(t.service.snapshot(derby.row).phase,'suspended')
      t.step(start+80*minute)
      assert.notEqual(t.service.snapshot(derby.row).phase,'suspended')
    }
    t.step(start+12*3600000)
    const s=t.service.snapshot(derby.row)
    assert.equal(s.phase,'final')
    assert(s.instant>end+60*minute&&s.instant<end+80*minute,String(s.instant-end))
  }
  const late=trial([derby],start-1000,{weather:storms(start,[-5,5])})
  late.step(start+minute)
  assert.deepEqual([late.service.snapshot(derby.row).phase,late.service.fixture(derby.row).reason],['delayed','storm'])
  late.step(start+35*minute)
  assert.deepEqual(late.service.snapshot(derby.row).score,[0,0])
  // Nobody plays hockey in the rain.
  const game=find(one),indoors=trial([game],game.start-1000,{weather:storms(game.start,[10,20])}),dry=trial([game],game.start-1000)
  for(const t of [indoors,dry])t.step(game.start+5*3600000)
  assert.deepEqual(indoors.service.plays(one),dry.service.plays(one))
})
test('a stopped game comes back from a save and ends as it would have',()=>{
  const start=derby.start,weather=storms(start,[10,20]),whole=trial([derby],start-1000,{weather})
  whole.step(start+12*3600000)
  let t=trial([derby],start-1000,{weather})
  for(const at of [5,15,45,60]){t.step(start+at*minute);t=trial([derby],start+at*minute,{weather,save:t.dump()})}
  t.step(start+12*3600000)
  assert.deepEqual(t.service.plays(derby.row),whole.service.plays(derby.row))
  assert.equal(t.engine.service.finals().length,1)
})
test('a game that was stopped after the results were saved goes on, and frees its ground',()=>{
  const start=derby.start,other={...derby,id:derby.id+'0',row:'warriors-9409-b',aliases:[],start:start+4*3600000}
  for(const older of [true,false]){
    const t=trial([derby,other],start-1000)
    t.step(start+5*minute)
    const {results}=t.dump()
    assert.equal(t.engine.service.match(derby.row+'/2026-10-03').suspend('danger'),'committed')
    t.step(start+11*minute)
    const {sports,results:{version,fingerprint,seed,cursor,model,finals,inputs,aliases}}=t.dump()
    // Before this milestone a save did not say which games were on.
    const back=trial([derby,other],start+11*minute,{save:{sports,results:older?{version,fingerprint,seed,cursor,model,finals,inputs,aliases}:results}})
    back.step(start+11*minute)
    assert.equal(back.service.snapshot(derby.row).phase,'suspended')
    back.step(start+12*3600000)
    assert.deepEqual([derby.row,other.row].map(id=>back.service.snapshot(id).phase),['final','final'],older?'older save':'newer match')
  }
})
/** A game like another one. */
const like=(f,n,patch={})=>({...f,id:f.id+'-'+n,row:f.row+'-'+n,aliases:[],...patch})
test('two games do not share a ground, whoever plays there',()=>{
  const game=find(one)
  for(const [a,b] of [[derby,like(derby,'b',{home:derby.away,away:derby.home,names:[...derby.names].reverse()})],[game,like(game,'b',{away:'erie',names:[game.names[0],'Erie Otters']})]]){
    const t=trial([a,b],a.start-1000)
    t.step(a.start+minute)
    const [f,g]=[a,b].map(x=>t.service.snapshot(x.id))
    assert.deepEqual([f.score,g.score,g.phase,t.service.fixture(b.id).reason],[[0,0],null,'delayed','venue'])
    t.step(a.start+9*3600000)
    assert.equal(t.service.plays(b.id)[0].at,t.service.snapshot(a.id).instant)
    assert.equal(t.service.snapshot(b.id).phase,'final')
  }
  // The schools only name a town for a ground that is not here, and a town has more than one.
  const away=edition.games.find(f=>f.competition==='oua'&&f.venue==='Toronto'),two=like(away,'b',{home:'somebody-else'}),t=trial([away,two],away.start-1000)
  t.step(away.start+minute)
  assert.deepEqual([away,two].map(f=>t.service.snapshot(f.id).score),[[0,0],[0,0]])
})
test('an award while a game waits for its ground does not hold up the game behind it or let it in early',()=>{
  const rows=[derby,like(derby,'b',{start:derby.start+minute}),like(derby,'c',{start:derby.start+2*minute}),like(derby,'d',{start:derby.start+10*minute})],[a,b,c,d]=rows.map(f=>f.id)
  const t=trial(rows,derby.start-1000),{service}=t
  t.step(derby.start+5*minute)
  assert.equal(t.amend({provider:'oua',receipt:'a',expected:service.snapshot(b).revision,id:b,reason:'No show',action:'forfeit',side:'b'}).status,'committed')
  t.step(derby.start+11*minute)
  assert.deepEqual([a,b,c,d].map(id=>service.snapshot(id).phase),['live','defaulted','delayed','delayed'])
  t.step(derby.start+12*3600000)
  assert.equal(service.plays(c)[0].at,service.snapshot(a).instant)
  assert.equal(service.plays(d)[0].at,service.snapshot(c).instant)
  assert.equal(service.snapshot(d).phase,'final')
})
test('games of the same minute begin in the same order in one long skip and in small steps',()=>{
  const day=86400000,drawn=through(2026),pair=['warriors-9325','warriors-9695'].map(row=>drawn.find(g=>g.row.startsWith(row)&&g.date==='2026-09-27')),{start}=pair[0]
  assert.equal(pair[1].start,start)
  // The day before, one game waits for the other. Its start is news in the middle of the skip.
  const rows=[...pair.map((f,i)=>like(f,'a',{date:'2026-09-26',start:start-day+i*minute})),...pair],seen=[]
  for(const stops of [[],[start-day/2,start-1000,start]]){
    const t=trial(rows,start-day-1000)
    t.step(start-day-1000)
    for(const at of [...stops,start+day/2])t.step(at)
    seen.push(rows.map(f=>[f.row,t.service.plays(f.id)[0].at,t.service.snapshot(f.id).instant]))
  }
  assert.deepEqual(seen[0],seen[1])
})
test('whoever waits behind a game that is called off in a storm gets the ground',()=>{
  const start=derby.start,rows=[derby,like(derby,'b',{start:start+minute}),like(derby,'c',{start:start+2*minute})],[a,b,c]=rows.map(f=>f.id),weather=storms(start,[30,300])
  for(const extra of [{action:'postpone'},{action:'cancel'},{action:'move',date:'2026-10-09',minute:900}]){
    const t=trial(rows,start-1000,{weather}),{service}=t
    const decide=(id,x)=>t.amend({provider:'oua',receipt:id+x.action,expected:service.snapshot(id).revision,id,reason:'Weather',...x}).status
    t.step(start+60*minute)
    assert.equal(decide(a,{action:'abandon'}),'committed')
    t.step(start+120*minute)
    assert.deepEqual([b,c].map(id=>[service.snapshot(id).phase,service.fixture(id).reason]),[['delayed','storm'],['delayed','venue']])
    assert.equal(decide(b,extra),'committed')
    t.step(start+12*60*minute)
    // Thirty clear minutes after the storm.
    assert.equal(service.plays(c)[0]?.at,start+330*minute,extra.action)
    assert.equal(service.snapshot(c).phase,'final')
  }
})
test('a goal put in by hand counts the same after the page is lost',()=>{
  const game=find(one),kept={},intervene=()=>true,t=trial([game],first-1000,{kept,intervene})
  for(const at of [first-1000,first,first+minute])t.step(at)
  const match=t.engine.service.match(one),s=match.snapshot()
  assert.equal(match.event({source:'hand',serial:1,instant:s.instant,kind:'score',actor:s.line.a.active[0],data:{points:1}}),'committed')
  t.step(first+minute+1000)
  const back=trial([game],first+minute+1000,{save:structuredClone(kept),intervene})
  for(const x of [t,back])x.step(first+6*3600000)
  assert.equal(t.service.snapshot(one).phase,'final')
  assert.deepEqual(back.service.plays(one),t.service.plays(one))
  assert.deepEqual(back.service.snapshot(one),t.service.snapshot(one))
})
test('a change that the rules refuse leaves the rest of the game as it was',()=>{
  const games=[find(one),derby,...edition.games.filter(g=>g.sport==='womens-volleyball').slice(0,6)],refused={resume:0,substitute:0,umpire:0}
  for(const game of games)for(const what of Object.keys(refused))for(const m of [12,34,45,56]){
    const at=x=>game.start+x*minute,status={},seen=[],worlds=[false,true].map(no=>{
      const t=trial([game],game.start-1000),match=()=>t.engine.service.match(matchId(game))
      for(const x of [game.start-1000,game.start,at(m)])t.step(x)
      const s=match().snapshot()
      if(no&&['live','dead','break'].includes(s.phase)){
        const umpire=what==='umpire'&&t.engine.service.officiate('job',s.id)
        status[what]=what==='resume'?match().resume():umpire?umpire.call(s.line.a.active[0],'foul').status:match().substitute('nobody')
        if(umpire)umpire.release()
      }
      t.step(at(m)+1000)
      // Something that counts comes after it.
      t.step(at(m+9))
      const {line}=match().snapshot()
      seen.push(match().substitute(line.a.active[0]))
      t.step(at(m+9)+1000)
      return t
    })
    // A call that an umpire may make changes the game, of course.
    if(!status[what]||status[what]==='committed')continue
    refused[what]++
    worlds.push(trial([game],at(m+9)+1000,{save:worlds[1].dump()}))
    for(const t of worlds)t.step(at(12*60))
    assert.equal(seen[0],seen[1])
    const [plain,...others]=worlds.map(t=>[t.service.plays(game.id),t.service.snapshot(game.id)])
    assert(plain[0].length>2)
    for(const x of others)assert.deepEqual(x,plain,[game.id,what,m].join())
  }
  assert(Object.values(refused).every(Boolean),JSON.stringify(refused))
})
test('a ground that was closed before the world was saved opens again, but not for a game that the league has stopped',()=>{
  const game=find(one),at=m=>game.start+m*minute,end=at(12*60)
  const bind=t=>{let gate;const stop=t.service.bindVenue('owner',{venue:game.venue,connect(g){gate=g}});return {...gate,stop}}
  const league=(t,action)=>t.amend({provider:'ohl',receipt:action+t.service.now(),expected:t.service.snapshot(one).revision,id:one,reason:'Ice',action}).status
  const start=()=>{const t=trial([game],game.start-1000);for(const x of [game.start-1000,game.start,at(20)])t.step(x);return t}
  const load=(t,m)=>{const back=trial([game],at(m),{save:t.dump()});back.step(at(m));return back}
  const phase=t=>t.service.snapshot(one).phase
  for(const how of ['clearance','owner goes away']){
    let t=start()
    assert.equal(bind(t).closure('Flood'),true)
    t.step(at(25));t=load(t,25);t.step(at(200))
    const gate=bind(t)
    assert.equal(phase(t),'suspended')
    if(how==='clearance'){assert.equal(gate.clearance(),true);assert.equal(gate.clearance(),false)}else gate.stop()
    t.step(end)
    assert.equal(phase(t),'final',how)
  }
  for(const loaded of [false,true]){
    let t=start(),gate=bind(t)
    assert.equal(league(t,'suspend'),'committed')
    assert.equal(gate.closure('Flood'),true)
    t.step(at(25))
    if(loaded){t=load(t,25);gate=bind(t)}
    assert.equal(gate.clearance(),!loaded)
    gate.stop()
    t.step(at(26));t.step(end)
    assert.equal(phase(t),'suspended','the league has not let it go on')
    assert.equal(league(t,'resume'),'committed')
    t.step(end+12*60*minute)
    assert.equal(phase(t),'final')
  }
  // It was closed before the start, and nobody says so after the load. What stops the game later is another matter.
  let t=trial([game],game.start-1000)
  t.step(game.start-1000)
  assert.equal(bind(t).closure('Flood'),true)
  t.step(at(5));t=load(t,5);t.step(at(10))
  assert.equal(t.engine.service.match(one).suspend('danger'),'committed')
  t.step(end)
  assert.equal(phase(t),'final')
})
test('people at the court do not let a game go on that its league or the ground has stopped',()=>{
  const game=edition.games.find(g=>g.sport==='mens-basketball'),id=matchId(game)
  for(const who of ['league','ground','nobody']){
    const t=trial([game],game.start-1000),match=()=>t.engine.service.match(id)
    for(const x of [game.start-1000,game.start,game.start+20*minute])t.step(x)
    let gate
    t.service.bindVenue('owner',{venue:game.venue,connect(g){gate=g}})
    if(who==='league')assert.equal(t.amend({provider:'oua',receipt:'s',expected:t.service.snapshot(game.id).revision,id:game.id,reason:'Floor',action:'suspend'}).status,'committed')
    else if(who==='ground')assert.equal(gate.closure('Flood'),true)
    else assert.equal(match().suspend('danger'),'committed')
    const safe=guard({physics:{}},()=>false)
    for(let s=0;s<180;s++){t.step(t.service.now()+500);safe(match(),.5)}
    assert.equal(match().snapshot().phase==='suspended',who!=='nobody',who)
  }
})
test('a game that is awarded before its start keeps its only play',()=>{
  for(const game of [edition.games.filter(g=>g.competition==='ohl')[30],derby]){
    const older=edition.games.filter(g=>g.competition==='ohl'&&g.start<game.start-86400000).slice(0,14),rows=[...older,game],t=trial(rows,older[0].start-1000)
    t.step(older[0].start-1000);t.step(game.start-3600000)
    assert.equal(t.amend({provider:'league',receipt:'x',expected:0,id:game.id,reason:'No show',action:'forfeit',side:'b'}).status,'committed')
    t.step(game.start)
    const look=t=>[t.service.snapshot(game.id),t.service.plays(game.id),t.service.report(game.id,'radio')],was=look(t)
    assert.deepEqual([was[0].decision,was[0].serial,was[1].length,was[2].play],['default',1,1,was[1][0].id])
    const back=trial(rows,game.start,{save:t.dump()})
    assert.deepEqual(look(back),was)
    // Only the last twelve games that were read stay in memory.
    for(const f of older)t.service.plays(f.id)
    assert.deepEqual(look(t),was)
  }
})
test('an abandoned attempt can be read after the game is booked again',()=>{
  const day=86400000
  for(const game of [find(one),derby]){
    const {id,start}=game,at=m=>start+m*minute,t=trial([game],start-1000),date=new Date(start+3*day).toISOString().slice(0,10)
    const decide=(t,x)=>t.amend({provider:'league',receipt:x.action+t.service.now(),expected:t.service.snapshot(id).revision,id,reason:'Ice',...x}).status
    const look=(t,report=true)=>[30,60,90].map(m=>[t.service.snapshot(id,at(m)),t.service.plays(id,0,at(m)),report&&t.service.report(id,'radio',at(m))])
    t.step(start-1000)
    t.engine.sighted(t.engine.service.match(id)?.snapshot().id??(game===derby?derby.row+'/2026-10-03':id))
    t.step(at(20));t.engine.sighted(null)
    t.step(at(60))
    assert.equal(decide(t,{action:'abandon'}),'committed')
    t.step(at(120))
    const was=look(t),then=look(t,false)
    assert.deepEqual(was.map(([s])=>[s.attempt,s.phase,s.attended,s.fixture.start]),[[1,was[0][0].phase,true,start],[1,'abandoned',true,start],[1,'abandoned',true,start]])
    assert(was[0][1].length>1&&was[1][1].length>was[0][1].length)
    assert.equal(decide(t,{action:'replay',date,minute:game.minute}),'committed')
    assert.deepEqual(look(t),was)
    assert.deepEqual([t.service.snapshot(id).attempt,t.service.snapshot(id).phase,t.service.snapshot(id).attended],[2,'scheduled',false])
    const save=t.dump(),back=trial([game],at(120),{save})
    assert.deepEqual(look(back),was)
    for(const x of [t,back])x.step(start+4*day)
    assert.deepEqual(look(back,false),then)
    assert.deepEqual([back.service.snapshot(id).attempt,back.service.snapshot(id).phase],[2,'final'])
    assert.deepEqual(back.service.plays(id),t.service.plays(id))
    // A save that kept only the last score of the attempt, or nothing of it, still opens.
    for(const voided of [[[1,at(60),0,0]],undefined]){
      const old=structuredClone(save)
      for(const [,l] of old.results.ledger)if(voided)l.voided=voided;else delete l.voided
      assert(accepts(old.results))
      const t=trial([game],at(120),{save:old})
      t.step(start+4*day)
      assert.deepEqual(t.service.plays(id),back.service.plays(id))
    }
    // One that is damaged costs nothing but itself.
    for(const harm of [v=>{v.tape[0]=v.tape[0].slice(0,3)},v=>{delete v.size},v=>{delete v.final},v=>{v.fixture.date=null},v=>{v.seen={}},()=>null]){
      const hurt=structuredClone(save),l=hurt.results.ledger.find(l=>l[0]===id)[1],copy=structuredClone(l.voided[0])
      l.voided=[harm(copy)===null?null:copy,l.voided[0]]
      assert(accepts(hurt.results),String(harm))
      assert.deepEqual(look(trial([game],at(120),{save:hurt})),was)
    }
  }
})
test('a game that was put off, stopped for good, played again and put right reads at each instant as it did then',()=>{
  const day=86400000,game=find(two),{id,start,minute:hour}=game,t=trial([game],start-5*day),{service}=t,was=[],on=n=>new Date(start+n*day).toISOString().slice(0,10)
  const read=(s,at)=>[s.snapshot(id,at),s.report(id,'phone',at).facts,s.plays(id,0,at),s.team('ohl/mens-ice-hockey/kitchener',at)]
  const look=()=>{const at=service.now();was.push([at,structuredClone(read(service,at))])}
  const decide=(action,x={})=>{assert.equal(t.amend({provider:'ohl',receipt:action+service.now(),expected:service.snapshot(id).revision,id,reason:'Ice',action,...x}).status,'committed',action);look()}
  const to=at=>{t.step(at);look()}
  to(start-5*day)
  to(start-4*day);decide('postpone')
  to(start-3*day);decide('move',{date:on(1),minute:hour})
  to(start+day);to(start+day+40*minute);decide('abandon')
  to(start+2*day);decide('replay',{date:on(3),minute:hour})
  t.step(start+3*day);t.engine.sighted(t.engine.service.match(id+'/replay').snapshot().id)
  to(start+3*day+40*minute);t.step(start+3*day+50*minute);t.engine.sighted(null);to(start+4*day)
  assert.deepEqual(was.at(-1)[1][0].attendance.last[1],start+3*day+50*minute)
  const final=service.snapshot(id),first=read(service,final.instant),goal=service.plays(id).findLast(p=>p.type==='score'),side=goal.after[0]>goal.before[0]?'b':'a'
  was.push([final.instant,structuredClone(first)])
  t.step(start+5*day);decide('correct',{serial:goal.serial,event:{kind:'score',actor:final.line[side].active[0],data:{points:1}}})
  const put=service.snapshot(id)
  assert.deepEqual([final.attempt,put.corrected,put.instant],[2,true,final.instant]);assert.notDeepEqual(put.score,final.score)
  // The last state is asked for first, so that it is the one at hand.
  assert.deepEqual(service.snapshot(id,final.instant),final)
  const back=trial([game],service.now(),{save:t.dump()})
  back.step(service.now())
  // Of several reads at one instant the last one holds.
  const held=[...new Map(was)]
  assert.deepEqual([...new Set(held.map(([,[s]])=>s.phase))],['scheduled','postponed','live','abandoned','break','final'])
  for(const s of [service,back.service])for(const [at,then] of held){s.snapshot(id);assert.deepEqual(read(s,at),then,new Date(at).toISOString())}
  // An earlier state that is damaged costs nothing but itself.
  for(const harm of [b=>{b.fixture.status=null},b=>{delete b.fixture},b=>{b.until='x'},()=>null]){
    const hurt=t.dump(),l=hurt.results.ledger[0][1],copy=structuredClone(l.before[0])
    l.before=[harm(copy)===null?null:copy,...l.before]
    assert(accepts(hurt.results),String(harm))
    assert.deepEqual(read(trial([game],service.now(),{save:hurt}).service,held[0][0]),held[0][1])
  }
})
test('a school game that is moved again and again is one game, under every day that it has had',()=>{
  const day=86400000,{id,row,start,minute:hour}=derby,on=n=>new Date(start+n*day).toISOString().slice(0,10),t=trial([derby],start-5*day)
  const decide=(action,x)=>assert.equal(t.amend({provider:'oua',receipt:action+t.service.now(),expected:t.service.snapshot(id).revision,id,reason:'Ice',action,...x}).status,'committed',action)
  const check=(t,days)=>{
    assert.deepEqual(t.service.schedule(0,Infinity).map(f=>[f.id,f.date]),[[id,on(days.at(-1))]])
    for(const n of days)assert.equal(t.service.fixture(row+'/'+on(n)),t.service.fixture(id),on(n))
  }
  t.step(start-5*day);decide('move',{date:on(1),minute:hour});t.step(start-4*day);decide('move',{date:on(2),minute:hour})
  check(t,[0,1,2]);assert.equal(t.service.team('oua/football/waterloo-warriors').next.date,on(2))
  t.step(start+2*day);t.step(start+2*day+30*minute);decide('abandon');t.step(start+2*day+60*minute);decide('replay',{date:on(4),minute:hour})
  const back=trial([derby],t.service.now(),{save:t.dump()})
  for(const x of [t,back]){
    check(x,[0,1,2,4]);x.step(start+5*day)
    assert.deepEqual(x.engine.service.finals().map(f=>[f.id,f.phase]),[[row+'/'+on(4)+'/replay','final']])
  }
  assert.deepEqual(back.service.snapshot(id),t.service.snapshot(id))
})
test('why a game waits and what is still to come are told of the time at which it was so',()=>{
  const t=trial([find(one),find(two)],first-1000),{service}=t,read=(s,at)=>[s.snapshot(one,at).reason,s.standings('ohl',2026,'regular',at).provisional]
  const decide=(id,action,reason='Ice')=>assert.equal(t.amend({provider:'ohl',receipt:id+action+reason,expected:service.snapshot(id).revision,id,reason,action}).status,'committed')
  const at=[20,40,60,80,300].map(m=>first+m*minute)
  t.step(first-1000);t.step(at[0]);assert.deepEqual(read(service,at[0]),[null,true])
  t.step(at[1]);decide(one,'suspend')
  assert.deepEqual([at[0],at[1]].map(x=>read(service,x)),[[null,true],['Ice',true]])
  // Of a stop that is over nothing is kept but that it was one, and the next has a reason of its own.
  t.step(at[2]);decide(one,'resume');t.step(at[3]);decide(one,'suspend','Lights')
  assert.deepEqual([at[1],at[3]].map(x=>[service.snapshot(one,x).phase,...read(service,x)]),[['suspended',null,true],['suspended','Lights',true]])
  decide(one,'resume','Lights');t.step(at[4]);assert(service.snapshot(one).winner);decide(two,'cancel')
  for(const s of [service,trial([find(one),find(two)],at[4],{save:t.dump()}).service])assert.deepEqual([at[0],at[4]-1,at[4]].map(x=>read(s,x)),[[null,true],[null,true],[null,false]])
})
test('a game that is booked again keeps its plays while older games are read',()=>{
  const day=86400000,all=edition.games.filter(g=>g.competition==='ohl'),game=all[40],older=all.slice(0,14),t=trial([...older,game],older[0].start-1000),{service}=t
  const decide=x=>t.amend({provider:'ohl',receipt:x.action,expected:service.snapshot(game.id).revision,id:game.id,reason:'Ice',...x}).status
  for(const x of [older[0].start-1000,game.start+20*minute])t.step(x)
  assert.equal(decide({action:'abandon'}),'committed')
  t.step(game.start+40*minute)
  assert.equal(decide({action:'replay',date:new Date(game.start+2*day).toISOString().slice(0,10),minute:game.minute}),'committed')
  const {start}=service.fixture(game.id)
  t.step(start);t.step(start+45*minute)
  const was=[service.plays(game.id),service.snapshot(game.id)]
  assert(was[0].length>1)
  for(const f of older)service.plays(f.id)
  t.step(start+45*minute)
  assert.deepEqual([service.plays(game.id),service.snapshot(game.id)],was)
})
test('whoever waits gets the ground when the next in line is called off before it has begun',()=>{
  const start=derby.start,rows=[derby,...['b','c','d'].map((n,i)=>like(derby,n,{start:start+(i+1)*minute}))],[a,b,c,d]=rows.map(f=>f.id)
  for(const extra of [{action:'postpone'},{action:'cancel'},{action:'move',date:'2026-10-09',minute:900}]){
    const t=trial(rows,start-1000),{service}=t
    const decide=(id,x)=>t.amend({provider:'oua',receipt:id+x.action,expected:service.snapshot(id).revision,id,reason:'Injury',...x}).status
    for(const x of [start-1000,start+60*minute])t.step(x)
    assert.deepEqual([decide(a,{action:'abandon'}),decide(b,extra)],['committed','committed'])
    t.step(start+24*60*minute)
    assert.equal(service.plays(c)[0]?.at,start+60*minute,extra.action)
    assert.equal(service.plays(d)[0]?.at,service.snapshot(c).instant)
  }
  // One that still stands in line has no turn to give away, whatever the games are called.
  const line=[derby,...['z','y','x'].map((n,i)=>like(derby,n,{start:start+(i+1)*minute}))],[one,two,three,four]=line.map(f=>f.id),t=trial(line,start-1000),{service}=t
  for(const x of [start-1000,start+60*minute])t.step(x)
  for(const [id,action] of [[one,'abandon'],[three,'cancel']])
    assert.equal(t.amend({provider:'oua',receipt:id,expected:service.snapshot(id).revision,id,reason:'Injury',action}).status,'committed')
  t.step(start+24*60*minute)
  assert.deepEqual([two,four].map(id=>service.plays(id)[0].at),[one,two].map(id=>service.snapshot(id).instant))
})
test('what is kept of abandoned attempts has an end',()=>{
  const day=86400000,game=find(one),years=[game,project([game],2027)[0],project([game],2028)[0]].map(f=>({...f,status:'scheduled'})),t=trial(years,first-1000),{service}=t
  const voided=()=>t.save().ledger.find(([id])=>id===game.id)[1].voided,decide=(n,x)=>t.amend({provider:'ohl',receipt:n+x.action,expected:service.snapshot(one).revision,id:one,reason:'Ice',...x}).status
  t.step(first-1000)
  for(let n=0;n<8;n++){
    const {start}=service.fixture(one),date=new Date(first+(n+1)*2*day).toISOString().slice(0,10)
    t.step(start);t.step(start+minute)
    // What is done by hand takes more room than a script.
    const match=t.engine.service.match(game.id+'/replay'.repeat(n))
    for(let i=0;i<9;i++)assert.equal(match.substitute(match.snapshot().line.a.active[1]),'committed')
    t.step(start+60*minute)
    const was=service.plays(one)
    assert.equal(decide(n,{action:'abandon'}),'committed')
    t.step(start+70*minute)
    assert.equal(decide(n,{action:'replay',date,minute:1140}),'committed')
    assert.deepEqual(service.plays(one,0,start+60*minute-1),was.filter(p=>p.at<start+60*minute))
    assert(JSON.stringify(voided()).length<=40000)
  }
  assert(voided().length>1&&voided().length<8,voided().length+' attempts')
  t.step(Date.parse('2028-11-01T12:00Z'))
  assert.equal(voided(),undefined)
})
test('moves, postponements, awards and replays count once and only against what they were decided on',()=>{
  const game=find(one),back=find(two),t=trial([game,back],first-7*86400000),{service}=t
  t.step(first-7*86400000)
  const decide=(id,receipt,action,extra={})=>t.amend({provider:'ohl',receipt,expected:service.snapshot(id).revision,id,reason:'League',action,...extra}).status
  assert.equal(decide(one,'a','postpone'),'committed')
  assert.equal(decide(one,'a','postpone'),'duplicate')
  assert.equal(decide(one,'b','move',{date:'2026-09-20',minute:1140,expected:0}),'stale')
  t.step(first+3600000)
  assert.deepEqual([service.snapshot(one).phase,service.snapshot(one).score],['postponed',null])
  assert.equal(decide(one,'c','move',{date:'2026-09-20',minute:1140}),'committed')
  assert.equal(service.fixture(one).id,game.id)
  t.step(second+3600000)
  assert.equal(decide(two,'d','abandon'),'committed')
  assert.deepEqual([service.snapshot(two).decision,service.standings('ohl',2026).rows.map(r=>r.played)],['abandoned',[0,0]])
  assert.equal(decide(two,'e','replay',{date:'2026-09-22',minute:1140}),'committed')
  t.step(Date.parse('2026-09-23T04:00Z'))
  assert.equal(service.snapshot(two).attempt,2)
  assert.deepEqual(service.standings('ohl',2026).rows.map(r=>r.played),[2,2])
  assert.equal(service.results(0,Date.parse('2026-09-23T04:00Z')).length,2)
  const again=trial([game,back],Date.parse('2026-09-23T04:00Z'),{save:t.dump()})
  again.step(Date.parse('2026-09-23T04:00Z'))
  assert.deepEqual(again.service.standings('ohl',2026),service.standings('ohl',2026))
  assert.deepEqual(again.service.plays(two),service.plays(two))
  const f=trial([game],first-3600000)
  f.step(first-3600000)
  assert.equal(f.amend({provider:'ohl',receipt:'x',expected:0,id:one,reason:'No show',action:'forfeit',side:'b'}).status,'committed')
  const s=f.service.snapshot(one)
  assert.deepEqual([s.winner,s.decision],['a','default'])
  f.step(first+5*3600000)
  assert.equal(f.engine.service.finals().length,1)
})
test('the score strip attends a game that it shows, and not through a floor',()=>{
  for(const level of [true,false]){
    const t=trial([derby],derby.start-1000,{level:()=>level}),id=derby.row+'/2026-10-03'
    t.step(derby.start-1000)
    t.engine.sighted(id)
    t.step(derby.start+5*minute)
    assert.equal(t.service.snapshot(derby.row).attended,level)
    t.step(derby.start+20*minute);t.engine.sighted(null)
    t.step(derby.start+5*3600000)
    const {attendance:a,winner}=t.service.snapshot(derby.row)
    if(level)assert.deepEqual([a.first[1],a.last[1]],[derby.start,derby.start+20*minute]);else assert.equal(a,null)
    assert(winner)
  }
})
test('a school has its record but no place, because only its own games are known',()=>{
  const q=probe({edition:()=>({})}),page='oua/mens-ice-hockey/waterloo-warriors'
  q.reset('schools',Date.parse('2026-12-05T20:10:00-05:00'))
  const {rows,partial}=q.service.standings('oua/mens-ice-hockey',2026),t=q.service.team(page),all=rows.map(r=>r.played)
  // Everybody else has only met the two schools here.
  assert(Math.min(...all)<5&&t.row.played>15)
  assert.equal(partial,true);assert(rows.every(r=>r.rank===null));assert.deepEqual([t.partial,t.rank,t.inferred],[true,null,false])
  const keys=about(q.service,page).parts.flat().map(l=>l.key.split('.').at(-1))
  assert(keys.includes('hockey')&&keys.includes('streak'))
  assert(!keys.some(k=>['rank','unranked','division','inferred'].includes(k)),keys.join())
  const said=squad('waterloo-warriors','mens-ice-hockey',true).flatMap(id=>q.talk(id))
  assert(!said.some(t=>t.kind==='table'),JSON.stringify(said[0]))
  q.stop()
  q.reset('ohl',Date.parse('2026-12-05T20:10:00-05:00'))
  assert.equal(q.service.standings('ohl',2026).partial,false)
  assert.equal(about(q.service,'ohl/mens-ice-hockey/kitchener').parts[0][0].key.split('.').at(-1),'rank')
  q.stop()
})
test('rows, fractions, ties and form',()=>{
  assert.equal(share(0,0,0),'–');assert.equal(share(0,0,1),'.000');assert.equal(share(1,0,1),'1.000');assert.equal(share(1,0,3),'.333')
  assert(compare([1,0],[9,1])>0);assert.equal(compare([0,0],[1,1]),0);assert(compare([2,3],[5,8])>0)
  const game=(id,a,b,x,y,decision='regulation')=>({id,a,b,score:[x,y],winner:x===y?'draw':x>y?'a':'b',at:Number(id),decision})
  const results=[game('1','x','y',2,1),game('2','y','x',0,1),game('3','x','z',0,1),game('4','z','x',4,0),game('5','x','w',1,1)]
  assert.deepEqual(form('x',results),{streak:{kind:'D',count:1},lastTen:['W','W','L','L','D']})
  const order=(teams,list,format=formats.ohl)=>rank(teams,list,{...format,divisions:undefined,conferences:undefined},t=>t)
  // Level on points, one of them won in normal time and the other after a shootout.
  const level=order(['p','q','r','s'],[game('1','p','r',3,2,'shootout'),game('2','q','s',1,0)])
  assert.deepEqual(level.slice(0,2).map(r=>[r.team,r.points,r.rank,!!r.inferred]),[['q',2,1,false],['p',2,2,false]])
  // Everything up to their own games is level, and no rule of the league says that those come next.
  const met=order(['p','q','r'],[game('1','p','q',2,1),game('2','q','r',5,0)])
  assert.deepEqual(met.map(r=>[r.team,r.points,!!r.inferred]),[['p',2,true],['q',2,true],['r',0,false]])
  // With a third team among them that has not met both, goals decide instead.
  const three=order(['p','q','r','s'],[game('1','p','q',2,1),game('2','q','r',5,0),game('3','s','r',1,0)])
  assert.deepEqual(three.map(r=>r.team),['q','p','s','r'])
  assert.deepEqual(order(['b','a'],[]).map(r=>[r.team,r.rank]),[['a',null],['b',null]])
  const ball=order(['m','n','o'],[game('1','m','n',3,1)],formats.cbl)
  assert.deepEqual(ball.map(r=>[r.team,r.share]),[['m','1.000'],['n','.000'],['o','–']])
})
test('a consumer resumes after what it has dealt with, or starts again from the whole',()=>{
  const source={matches:()=>true,full:()=>({instant:0,games:[]})},row=n=>({type:'play',fixture:'f',revision:n,instant:n,receipt:'r'+n})
  const feed=createFeed(undefined,source),got=[]
  const off=feed.subscribe('a',{},null,c=>got.push(c))
  assert.equal(got[0].type,'snapshot')
  for(let i=1;i<=3;i++){feed.stage(row(i));feed.commit()}
  assert.equal(feed.ack('a',9),false);assert.equal(feed.ack('a',2),true);assert.equal(feed.ack('a',1),false)
  assert.throws(()=>feed.subscribe('a',{},null,()=>{}))
  off();off()
  const again=createFeed(structuredClone(feed.save()),source),more=[]
  again.subscribe('a',{},null,c=>more.push(c))
  assert.deepEqual(more.map(c=>[c.sequence,c.receipt]),[[3,'r3']])
  const late=createFeed(structuredClone(feed.save()),source),whole=[]
  for(let i=0;i<=kept;i++)late.stage(row(i))
  late.commit()
  late.subscribe('a',{},null,c=>whole.push(c))
  assert.deepEqual(whole.map(c=>c.type),['snapshot'])
})
const season=(competition,year)=>edition.games.filter(g=>g.competition===competition&&g.season===year)
for(const [competition,year,until,pairs] of [['ohl',2026,'2027-07-31T12:00Z',15],['cbl',2026,'2026-12-01T12:00Z',4]])test(competition+' playoffs follow from the table and end with one champion',()=>{
  const all=season(competition,year),t=trial(all,all[0].start-1000)
  t.step(Date.parse(until))
  const table=t.service.standings(competition,year),{playoffs}=table,open=all.filter(g=>g.status==='postponed')
  assert.equal(table.provisional,open.length>0)
  assert.equal(playoffs.series.length,pairs);assert.equal(playoffs.status,'decided')
  const seed=new Map(table.rows.map(r=>[r.team,r.rank]))
  for(const s of playoffs.series){
    assert.equal(Math.max(s.won.high,s.won.low),(s.best+1)/2)
    const rows=s.games.map(id=>t.service.snapshot(id))
    assert.equal(rows.filter(r=>r.winner).length,s.won.high+s.won.low)
    assert(rows.filter(r=>!r.winner).every(r=>r.phase==='cancelled'&&r.score===null))
    assert(rows.every(r=>!r.fixture.counts&&r.fixture.inferred))
    if(competition==='cbl')assert(seed.get(s.high)<seed.get(s.low))
  }
  assert(playoffs.series.some(s=>s.winner===playoffs.champion))
  // Nothing of it is in the season's table.
  assert.equal(table.rows.reduce((n,r)=>n+r.played,0),all.filter(g=>g.counts&&t.service.snapshot(g.id).winner).length*2-(competition==='ohl'?8:0))
  // The same playoffs come out of a world that was saved on the way.
  const half=trial(all,all[0].start-1000)
  half.step(t.service.fixture(playoffs.series.at(-1).games[1]).start+30*minute)
  const back=trial(all,half.service.now(),{save:half.dump()})
  back.step(Date.parse(until))
  assert.deepEqual(back.service.standings(competition,year),table)
  assert.equal(back.service.edition().fixtures,t.service.edition().fixtures)
})
test('the playoffs of an earlier instant are those that were known then',()=>{
  const all=season('cbl',2026),begin=all[0].start-1000,end=Date.parse('2026-12-01T12:00Z'),whole=trial(all,begin);whole.step(end)
  const {series,champion}=whole.service.standings('cbl',2026).playoffs,of=(s,n)=>whole.service.snapshot(s.games[n]).instant
  const last=s=>Math.max(...s.games.map(id=>whole.service.snapshot(id)).filter(s=>s.winner).map(s=>s.instant))
  const regular=Math.max(...all.filter(g=>g.counts).map(g=>whole.service.snapshot(g.id)).filter(s=>s.winner).map(s=>s.instant))
  // The same season in steps, with what was said at each of them.
  const t=trial(all,begin),was=[],teams=['kitchener','guelph'].map(n=>'cbl/baseball/'+n),read=(s,at)=>[s.standings('cbl',2026,'regular',at),...teams.map(n=>s.team(n,at))]
  const times=[begin,all[40].start+minute,regular-1,regular,of(series[0],0),of(series[0],0)+1,...series.flatMap(s=>[last(s)-1,last(s)]),end]
  for(const at of [...new Set(times)].sort((a,b)=>a-b)){t.step(at);was.push([at,structuredClone(read(t.service,at))])}
  assert.deepEqual(was.at(-1)[1][0].playoffs,whole.service.standings('cbl',2026).playoffs)
  // The first saves with playoffs did not say when a pairing was decided.
  const save=whole.dump(),older=structuredClone(save)
  for(const [,b] of older.results.brackets)for(const s of b.series)delete s.known
  for(const {service} of [whole,t,...[save,older].map(save=>trial(all,end,{save}))]){
    const at=x=>{const {playoffs:p}=service.standings('cbl',2026,'regular',x);return [p.status,p.series.length,p.champion]}
    assert.deepEqual([begin,regular-1,regular].map(at),[['waiting',0,null],['waiting',0,null],['playing',2,null]])
    assert.deepEqual([last(series[3])-1,last(series[3]),end].map(at),[['playing',4,null],['decided',4,champion],['decided',4,champion]])
    for(const [at,then] of was)assert.deepEqual(read(service,at),then,new Date(at).toISOString())
    // Nobody has heard of a final before it is known who plays in it.
    const [game]=series[3].games,known=Math.max(...series[3].after.map(n=>last(series.find(s=>s.slot===n))))
    assert.deepEqual([service.snapshot(game,known-1),service.report(game,'phone',known-1)],[null,null])
    assert.equal(service.snapshot(game,known).phase,'provisional')
  }
})
test('a correction opens a decided pairing again, unless the next round has begun',()=>{
  const all=season('ohl',2026),series=(t,slot)=>t.service.standings('ohl',2026).playoffs.series.find(s=>s.slot===slot)
  const whole=trial(all,all[0].start-1000)
  whole.step(Date.parse('2027-04-01T12:00Z'))
  // Brampton has won four games to one, the third of them 4–3 in overtime. With that goal at the other end it is three to two.
  const save=whole.dump(),{games,won}=series(whole,3),[third,,,sixth,seventh]=games.slice(2),{score,decision,revision,line}=whole.service.snapshot(third)
  assert.deepEqual([won,score,decision],[{high:1,low:4},[4,3],'overtime'])
  const goal=whole.service.plays(third).findLast(p=>p.type==='score')
  const dates=t=>[sixth,seventh].map(id=>[t.service.fixture(id).status,t.service.fixture(id).date])
  // What was said of the pairings before, and that it is still said of then. One that was taken back has no games any more.
  const told=(t,at)=>{const {status,series}=t.service.standings('ohl',2026,'regular',at).playoffs;return [status,series.map(({games:_,...s})=>s)]}
  let before
  const earlier=(t,at)=>assert.deepEqual(told(t,at-1),before)
  const correct=at=>{
    const t=trial(all,at,{save:structuredClone(save)})
    t.step(at-1);before=told(t,at-1)
    t.step(at)
    assert.deepEqual(dates(t),[['cancelled','2027-04-02'],['cancelled','2027-04-04']])
    assert.equal(t.amend({provider:'ohl',receipt:'goal',expected:revision,id:third,reason:'Scoring change',action:'correct',serial:goal.serial,
      event:{kind:'score',actor:line.b.active[0],data:{points:1}}}).status,'committed')
    assert.deepEqual([t.service.snapshot(third).score,series(t,3).won],[[3,4],{high:2,low:3}])
    earlier(t,at)
    return t
  }
  for(const [at,due] of [['2027-04-01T13:00Z',['2027-04-02','2027-04-04']],['2027-04-03T13:00Z',['2027-04-05','2027-04-07']]]){
    // The second time the next round is already drawn, and the sixth game's day has gone by.
    let t=correct(Date.parse(at))
    assert.deepEqual(dates(t),due.map(d=>['provisional',d]))
    assert.equal(t.service.standings('ohl',2026).playoffs.series.some(s=>s.round>1),false)
    t=trial(all,Date.parse(at),{save:t.dump()})
    assert.deepEqual(dates(t),due.map(d=>['provisional',d]));earlier(t,Date.parse(at))
    t.step(Date.parse('2027-07-31T12:00Z'))
    assert.equal(Math.max(...Object.values(series(t,3).won)),4)
    assert.equal(t.service.standings('ohl',2026).playoffs.status,'decided')
  }
  const at=Date.parse('2027-04-06T13:00Z'),late=correct(at)
  late.step(Date.parse('2027-07-31T12:00Z'))
  assert.equal(late.service.standings('ohl',2026).playoffs.status,'disputed')
  for(const t of [late,trial(all,late.service.now(),{save:late.dump()})]){
    const then=[at-1,at].map(x=>t.service.standings('ohl',2026,'regular',x).playoffs)
    assert.deepEqual(then.map(p=>[p.status,'gap' in p]),[['playing',false],['disputed',true]])
    earlier(t,at)
  }
  assert.deepEqual(dates(late).map(d=>d[0]),['cancelled','cancelled'])
})
test('a correction that decides a pairing during its next game does not begin the next round at once',()=>{
  const all=season('ohl',2026),t=trial(all,all[0].start-1000,{seed:22}),{service}=t,playoffs=()=>service.standings('ohl',2026).playoffs,at=Date.parse('2027-04-04T22:40Z')
  t.step(at)
  // Erie has lost the sixth game in overtime, so that the seventh is on. With that goal at the other end it needs none.
  const {games,won}=playoffs().series.find(s=>s.slot===5),[sixth,seventh]=games.slice(5),{revision,line,decision}=service.snapshot(sixth)
  assert.deepEqual([won,decision,service.snapshot(seventh).winner,service.plays(seventh).length>0],[{high:3,low:3},'overtime',null,true])
  const goal=service.plays(sixth).findLast(p=>p.type==='score'),side=goal.after[0]>goal.before[0]?'b':'a'
  assert.equal(t.amend({provider:'ohl',receipt:'goal',expected:revision,id:sixth,reason:'Scoring change',action:'correct',serial:goal.serial,
    event:{kind:'score',actor:line[side].active[0],data:{points:1}}}).status,'committed')
  const next=playoffs().series.find(s=>s.after.includes(5)&&[s.high,s.low].includes('erie'))
  assert.equal(service.fixture(next.games[0]).date,'2027-04-06')
  t.step(at+4*86400000)
  assert(service.plays(next.games[0])[0].at>service.snapshot(seventh).instant)
})
test('an older world has its playoffs on the days on which they would have been',()=>{
  const all=season('cbl',2026),end=Date.parse('2026-12-01T12:00Z'),whole=trial(all,all[0].start-1000),regular=f=>!(f.id??f[0]).includes('/playoffs/')
  whole.step(end)
  const {sports,results:{version,fingerprint,seed,cursor,model,finals,inputs,aliases}}=whole.dump()
  const old=trial(all,end,{save:{sports:{...sports,finals:sports.finals.filter(regular)},results:{version,fingerprint,seed,cursor,model,finals:finals.filter(regular),inputs,aliases}}})
  old.step(end+1000)
  const {playoffs}=whole.service.standings('cbl',2026)
  assert.equal(playoffs.status,'decided')
  assert.deepEqual(old.service.standings('cbl',2026).playoffs,playoffs)
  for(const id of playoffs.series.flatMap(s=>s.games))assert.equal(old.service.fixture(id).start,whole.service.fixture(id).start)
})
test('an older world gets its tables, and older seasons keep theirs without the games',()=>{
  const pair=[find(one),find(two)],end=Date.parse('2026-10-01T12:00Z')
  const t=trial(pair,first-1000);t.step(end)
  const {sports,results:{version,fingerprint,seed,cursor,model,finals,inputs,aliases}}=t.dump()
  const old=trial(pair,end,{save:{sports,results:{version,fingerprint,seed,cursor,model,finals,inputs,aliases}}})
  old.step(end)
  assert.deepEqual(old.service.standings('ohl',2026),t.service.standings('ohl',2026))
  const years=[pair,project(pair,2027),project(pair,2028)].flat().map(f=>({...f,status:'scheduled'})),long=trial(years,first-1000)
  long.step(end)
  const then=long.service.standings('ohl',2026).rows
  long.step(Date.parse('2028-11-01T12:00Z'))
  assert.deepEqual(long.service.standings('ohl',2026).rows,then)
  assert.equal(long.service.snapshot(one).phase,'archived');assert.deepEqual(long.service.plays(one),[])
  assert(long.service.snapshot(two+'@2028').winner)
  const back=trial(years,Date.parse('2028-11-01T12:00Z'),{save:long.dump()})
  back.step(Date.parse('2028-11-01T12:00Z'))
  assert.deepEqual(back.service.standings('ohl',2026).rows,then)
  // Of the time before its end only the games could have told, so that nothing is said of it.
  for(const {service} of [long,back]){
    const over=Math.max(...[one,two].map(id=>t.service.snapshot(id).instant)),at=x=>{const s=service.standings('ohl',2026,'regular',x);return [s.rows.length,s.provisional]}
    assert.deepEqual([first,over-1,over].map(at),[[0,true],[0,true],[2,false]])
  }
  assert.equal(back.engine.service.finals().length,long.engine.service.finals().length)
})
