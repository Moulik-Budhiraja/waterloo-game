// The acceptance checks of milestone 2, in the page that check.mjs has set up. Everything but the phone and the field runs on a detached replay.
import assert from 'node:assert/strict'

const one='ohl-2026-5',two='ohl-2026-13',minute=60000
const first=Date.parse('2026-09-18T19:00:00-04:00'),second=Date.parse('2026-09-19T19:00:00-04:00'),winner=Date.parse('2026-09-18T21:31:54-04:00')
const strip=()=>[...document.querySelectorAll('.readout-extra')].map(x=>x.innerText).filter(Boolean)
/** Put the steps of a replay in the page once, so that each check is one call. */
const install=({one,two,minute,first,second})=>{
  const q=walk.resultsQA,ok=(x,what)=>{if(x!=='committed')throw Error(what+' '+JSON.stringify(x))}
  window.replay={
    level(from=first-1000){
      q.reset('pair',from);q.bind(()=>{},'The Aud');q.advanceTo(first)
      for(const [m,side] of [[2,'a'],[4,'b'],[6,'a'],[8,'b']]){q.advanceTo(first+1.9*m*minute);ok(q.feed(one,{goal:side}),'goal '+m)}
      q.advanceTo(first+148*minute)
      return q.service.snapshot(one)
    },
    win(at){
      q.advanceTo(at-1)
      const before=q.service.snapshot(one)
      q.advanceTo(at);ok(q.feed(one,{goal:'a'}),'winner')
      return {before:[before.winner,before.score,before.instant],after:q.service.snapshot(one)}
    },
    away(){
      q.advanceTo(second)
      for(const m of [2,4]){q.advanceTo(second+1.9*m*minute);ok(q.feed(two,{goal:'b'}),'goal '+m)}
      q.advanceTo(second+148*minute)
      return q.service.snapshot(two)
    },
    decide:(action,receipt,extra={})=>q.feed(one,{amend:{provider:'ohl',receipt,expected:q.service.snapshot(one).revision,reason:'Ice',action,...extra}}),
    table:()=>Object.fromEntries(q.service.standings('ohl',2026).rows.map(r=>{
      const {streak}=q.service.team('ohl/mens-ice-hockey/'+r.team)
      return [r.team,[r.played,r.won,r.lost,r.overtimeLosses,r.points,r.for,r.against,r.rank,streak.kind+streak.count]]
    })),
    heard:()=>Object.fromEntries(Object.entries(q.heard()).map(([name,all])=>[name,Object.fromEntries(['play','phase','final','table','correction','publication'].map(t=>[t,all.filter(c=>c.type===t).length]))])),
    last:()=>Object.fromEntries(Object.entries(q.heard()).map(([name,all])=>[name,all.slice(-4).map(c=>c.type)])),
    said:(id,at)=>Object.fromEntries(Object.entries(q.outlets(id,at)).map(([name,r])=>[name,[r.id,r.status,r.facts.score,r.facts.winner,r.revision,r.play]]))
  }
}
const opened={kitchener:[1,1,0,0,2,3,2,1,'W1'],'owen-sound':[1,0,1,1,1,2,3,2,'L1']}
const both={kitchener:[2,2,0,0,4,5,2,1,'W2'],'owen-sound':[2,0,2,1,1,2,5,2,'L2']}
const mended={kitchener:[2,1,1,1,3,4,3,1,'W1'],'owen-sound':[2,1,1,0,2,3,4,2,'L1']}

async function finals(page,tick){
  const out={}
  for(const admit of [true,false]){
    await tick(60)
    const level=await page.evaluate(()=>replay.level())
    assert.deepEqual([level.phase,level.score,level.winner],['break',[2,2],null])
    await tick(60)
    const run=await page.evaluate(({admit,one,winner})=>{
      if(admit&&walk.resultsQA.feed(one,{gate:'admission'})!==true)throw Error('Gate')
      return replay.win(winner)
    },{admit,one,winner})
    // Nothing is over a thousandth of a second before the goal.
    assert.deepEqual(run.before,[null,[2,2],winner-1])
    const {instant,phase,score,decision,attended}=run.after
    assert.deepEqual([instant,phase,score,decision,attended],[winner,'final',[3,2],'overtime',admit])
    assert.deepEqual(await page.evaluate(()=>replay.table()),opened)
    const once={play:5,final:1,table:1,correction:0}
    for(const [name,n] of Object.entries(await page.evaluate(()=>replay.heard())))
      assert.deepEqual(Object.fromEntries(Object.keys(once).map(k=>[k,n[k]])),once,name)
    for(const order of Object.values(await page.evaluate(()=>replay.last())))assert.deepEqual(order,['play','final','table','publication'])
    await tick(60)
    const again=await page.evaluate(({admit,one})=>{
      const q=walk.resultsQA,plays=q.service.plays(one),end=q.heard().news.at(-1).sequence
      if(admit&&q.feed(one,{gate:'departure'})!==true)throw Error('Gate')
      const repeated=q.feed(one,{goal:'a'})
      q.reload();q.bind(()=>{},'The Aud')
      return {repeated,same:JSON.stringify(plays)===JSON.stringify(q.service.plays(one)),table:replay.table(),attended:q.service.snapshot(one).attended,
        more:q.heard().news.filter(c=>c.sequence>end).length,finals:q.service.results(0,q.service.now()).length}
    },{admit,one})
    assert.notEqual(again.repeated,'committed')
    assert.deepEqual({...again,repeated:0},{repeated:0,same:true,table:opened,attended:admit,more:0,finals:1})
    await tick(60)
    const back=await page.evaluate(()=>replay.away())
    assert.deepEqual([back.instant,back.score,back.winner,back.decision,back.attended],[second+148*minute,[0,2],'b','regulation',false])
    assert.deepEqual(await page.evaluate(()=>replay.table()),both)
    out[admit]=await page.evaluate(({one,two})=>({table:replay.table(),plays:[one,two].map(id=>walk.resultsQA.service.plays(id)),finals:replay.heard().news.final}),{one,two})
  }
  assert.deepEqual(out.true,out.false)
  return out.true
}
async function accounts(page,tick,shoot){
  const field=await page.evaluate(strip)
  await page.evaluate(({winner})=>{
    replay.level();replay.win(winner);replay.away()
    walk.resultsQA.advanceTo(Date.parse('2026-09-19T22:00:00-04:00'))
  },{winner})
  const button=name=>page.locator('#phonePanel button',{hasText:name}),panel=()=>page.evaluate(()=>{
    const p=document.querySelector('#phonePanel')
    return {open:!p.hidden,owner:walk.ui.read().owner,title:p.querySelector('strong')?.textContent??'',lines:[...p.querySelectorAll('p')].flatMap(x=>x.innerText.split('\n')),buttons:[...p.querySelectorAll('div button')].map(b=>b.textContent)}
  })
  const pocket=async()=>{
    await page.keyboard.down('p');await page.evaluate(()=>walk.ui.seek(40));await page.keyboard.up('p')
    await page.evaluate(()=>walk.ui.seek(400))
    const home=await panel()
    assert.equal(home.owner,'phone');assert.equal(home.buttons.filter(b=>b==='Local scores').length,1)
    assert(await button('Local scores').isEnabled())
    return home
  }
  const leave=async()=>{
    await page.keyboard.press('Escape');await page.evaluate(()=>walk.ui.seek(200));await tick(12)
    const p=await panel()
    assert.equal(p.open,false);assert.equal(p.owner,'play')
    assert.deepEqual(await page.evaluate(strip),field)
  }
  // Without a connection and with nothing kept there is nothing to claim.
  await page.evaluate(()=>{walk.resultsQA.phone('replay');walk.phoneQA.phone.airplane(true)})
  await pocket();await button('Local scores').click()
  const empty=await panel();assert.deepEqual(empty.lines,['Scores unavailable']);await leave()
  await page.evaluate(()=>walk.phoneQA.phone.airplane(false))
  const home=await pocket()
  assert.equal(home.buttons.length>6,true)
  const used=()=>page.evaluate(()=>walk.phoneQA.phone.plan().used),spent=await used()
  await button('Local scores').click()
  const list=await panel(),request=await used()-spent
  assert(request>0)
  assert.equal(list.title,'Local scores')
  assert.deepEqual(list.lines,['As of September 19, 2026, 10:00 PM','Home team first','Final: Owen Sound 0, Kitchener 2'])
  await shoot('scores')
  await button('Kitchener Rangers').click()
  const team=await panel()
  assert.deepEqual(team.lines,['As of September 19, 2026, 10:00 PM','League: 1 of 2','Midwest Division: 1 of 2','Record 2–0–0, 4 points','Scored 5, allowed 2','Streak W2','Last ten 2–0–0',
    'Latest, September 19, 2026','Final: Owen Sound 0, Kitchener 2'])
  await shoot('team')
  // To go back to the list costs nothing.
  const cost=await used();await button('Local scores').click();assert.equal(await used(),cost)
  assert.deepEqual((await panel()).lines,list.lines)
  await tick(36)
  const said=await page.evaluate(({one,two,first,minute})=>{
    const q=walk.resultsQA,{status,facts,final,play,text}=q.service.report(one,'television',first+149*minute)
    return {outlets:[one,two].map(id=>replay.said(id)),fan:q.converse(0),wary:q.converse(-1),replay:{status,score:facts.score,period:facts.period,final,play,keys:text.map(t=>t.key)},
      at:q.service.plays(one,0,first+149*minute).at(-1).id}
  },{one,two,first,minute})
  for(const [i,score] of [[0,[3,2]],[1,[0,2]]]){
    const all=Object.values(said.outlets[i])
    assert.equal(all.length,5);assert.equal(new Set(all.map(x=>JSON.stringify(x))).size,1)
    assert.deepEqual(all[0].slice(1,3),['final',score])
  }
  const {text}=said.fan.shown.at(-1)
  assert(said.fan.offered);assert.equal(text.key,'sports-rules.talk.heard')
  assert.deepEqual([text.args.winner.literal,text.args.loser.literal,text.args.a,text.args.b],['Kitchener','Owen Sound',2,0])
  assert.equal(said.wary.offered,false)
  assert.deepEqual([said.replay.status,said.replay.score,said.replay.period,said.replay.final.score,said.replay.final.decision],['replay',[2,2],3,[3,2],'overtime'])
  assert.equal(said.replay.play,said.at)
  await tick(60);await leave()
  // Refused now, the page keeps what was confirmed and says so.
  await page.evaluate(()=>walk.phoneQA.phone.airplane(true))
  await pocket();await button('Local scores').click()
  const stale=await panel();assert.deepEqual(stale.lines,['No connection. Last confirmed September 19, 2026, 10:00 PM',...list.lines.slice(1)])
  await shoot('stale');await leave()
  await page.evaluate(()=>{walk.phoneQA.phone.airplane(false);walk.resultsQA.phone('slow')})
  const waiting=await pocket();await button('Local scores').click()
  assert.deepEqual((await panel()).title,waiting.title)
  await leave()
  await page.evaluate(()=>walk.resultsQA.phone('late'));await tick(6)
  assert.equal((await panel()).open,false)
  // The field's own game is on the same page of the running world.
  await page.evaluate(()=>walk.resultsQA.phone('live'))
  await pocket();await button('Local scores').click();const live=await panel()
  assert.equal(live.lines.filter(l=>l==='Live: Waterloo Warriors 0, Laurier Golden Hawks 0').length,1)
  await shoot('live');await leave()
  return {empty,home:home.buttons,list,team,said,stale,live}
}
async function correction(page,tick){
  const held=await page.evaluate(({one})=>{
    const before=replay.level().revision,stop=replay.decide('suspend','stop-1'),then=walk.resultsQA.service.snapshot(one)
    walk.resultsQA.reload();walk.resultsQA.bind(()=>{},'The Aud')
    const now=walk.resultsQA.service.snapshot(one)
    return {stop,then:[then.phase,then.score,then.reason,then.revision],now:[now.phase,now.score,now.reason,now.revision],stale:replay.decide('resume','go-0',{expected:before})}
  },{one})
  assert.equal(held.stop.status,'committed');assert.deepEqual(held.then.slice(0,3),['suspended',[2,2],'Ice'])
  assert.deepEqual(held.now,held.then);assert.equal(held.stale.status,'stale')
  await tick(60)
  const run=await page.evaluate(({first,minute,winner})=>{
    walk.resultsQA.advanceTo(first+168*minute)
    const go=replay.decide('resume','go-1').status,twice=[replay.decide('resume','go-1').status,replay.decide('resume','go-2').status]
    const end=replay.win(winner+20*minute).after,goal=walk.resultsQA.service.plays('ohl-2026-5').at(-1),back=replay.away()
    return {go,twice,end:[end.instant,end.score,end.winner,end.decision],goal:[goal.type,goal.before,goal.after],serial:goal.serial,back:back.score,table:replay.table()}
  },{first,minute,winner})
  assert.equal(run.go,'committed');assert(run.twice.every(s=>s!=='committed'))
  assert.deepEqual(run.end,[winner+20*minute,[3,2],'a','overtime']);assert.deepEqual(run.goal,['score',[2,2],[3,2]]);assert.deepEqual(run.back,[0,2])
  assert.deepEqual(run.table,both)
  await tick(60)
  const fix=await page.evaluate(({one,serial})=>{
    const q=walk.resultsQA,old=q.service.snapshot(one).revision,error=console.error,broken=[]
    const change={serial,event:{kind:'score',actor:q.match(one).line.b.active[0],data:{points:1}}}
    q.feed(one,{failing:'radio'});console.error=(...x)=>broken.push(String(x[1]))
    const {status}=replay.decide('correct','fix-1',change)
    console.error=error
    const s=q.service.snapshot(one)
    window.superseded={old,change}
    return {status,broken,newer:s.revision>old,state:[s.score,s.winner,s.decision,s.corrected],table:replay.table(),heard:replay.heard(),said:replay.said(one),finals:q.service.results(0,q.service.now()).length}
  },{one,serial:run.serial})
  assert.equal(fix.status,'committed');assert(fix.newer);assert.equal(fix.broken.length,1);assert.match(fix.broken[0],/radio$/)
  assert.deepEqual(fix.state,[[2,3],'b','overtime',true]);assert.deepEqual(fix.table,mended);assert.equal(fix.finals,2)
  for(const [name,n] of Object.entries(fix.heard))assert.equal(n.correction,1,name)
  assert.equal(new Set(Object.values(fix.said).map(x=>JSON.stringify(x))).size,1)
  await tick(60)
  const again=await page.evaluate(({one})=>{
    const {old,change}=superseded,status=replay.decide('correct','fix-2',{...change,expected:old}).status
    return {status,table:replay.table(),heard:replay.heard(),said:replay.said(one)}
  },{one})
  assert.deepEqual(again,{status:'stale',table:mended,heard:fix.heard,said:fix.said})
  const witness=await page.evaluate(async({first,minute,winner})=>{
    const q=walk.resultsQA,out=[]
    for(const [seconds,late] of [[300,30000],[300,30001],[298,0]]){
      replay.level();q.advanceTo(first+150*minute+Math.ceil(1.9*(minute-late)))
      q.feed('ohl-2026-5',{looked:seconds,by:'p900000'})
      const from=q.match('ohl-2026-5').instant
      q.advanceTo(winner)
      const gap=q.match('ohl-2026-5').instant-from
      q.feed('ohl-2026-5',{goal:'a'});await q.remember()
      const t=q.talk('p900000')[0]
      out.push([gap,t?.kind??null,t?.score??null])
    }
    return out
  },{first,minute,winner})
  assert.deepEqual(witness,[[30000,'watched',[3,2]],[30001,'left',[2,2]],[0,null,null]])
  return {held,run,fix,again,witness}
}
export async function finality(page,code,tick,shoot){
  await page.evaluate(install,{one,two,minute,first,second})
  const start=await page.evaluate(()=>walk.clockQA.live().now().instant)
  await tick(6)
  const before=await page.evaluate(strip)
  assert.equal(before.length>0,true)
  const result=await(code[0]==='4'?finals:code[0]==='5'?accounts:correction)(page,tick,shoot)
  // None of it has moved the running world.
  assert.equal(await page.evaluate(()=>walk.clockQA.live().now().instant),start)
  await tick(12)
  assert.deepEqual(await page.evaluate(strip),before)
  return result
}
