import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import town from '../public/assets/population.json' with {type:'json'}
import {createResidents} from '../src/things/resident-model/index.ts'
import {calendarBook} from '../src/things/game-clock/calendar.ts'
import {resolve} from '../src/things/game-clock/calendar.ts'
import {exams,normal,novelty,origin,pleasant,revision,student,warmth} from '../src/things/moods-and-emotions/background.ts'
import {events,feelings,leader,moods,readEntry,readWarmDays} from '../src/things/moods-and-emotions/index.ts'
import {Bone,Vector3} from 'three'
import {motion,movement,posture} from '../src/things/moods-and-emotions/posture.ts'
import {producers} from '../src/things/moods-and-emotions/producers.ts'
import {greeting,remark,together,voice} from '../src/things/moods-and-emotions/lines.ts'
import {moodMessages} from '../src/things/moods-and-emotions/messages.ts'
import {english,fixed as literalLine,mount} from '../src/things/localized-text-system/screen.ts'
import {resolve as resolveText} from '../src/things/localized-text-system/index.ts'
import {coverage} from '../tools/things/moods-and-emotions/coverage.mjs'

const book=calendarBook(),calendar={at:t=>book.at(t),calendar:book.calendar,resolve}
const H=3600000,T=Date.parse('2026-09-17T17:03:00-04:00')
const near=(a,b,e=1e-6)=>assert.ok(Math.abs(a-b)<=e,a+' is not '+b)
function world(options={},saved,record){
  const r=createResidents(Math.floor(T/60000),town,saved),w={now:T,weather:undefined,outdoors:true}
  const make=(from=r,own=record)=>moods(from,{now:()=>w.now,calendar,weather:()=>w.weather,outdoors:()=>w.outdoors,...options},own)
  return {r,w,make,m:make()}
}
const factor=(r,id)=>1.2-.4*r.get(id).personality.resolve

test('feelings fade by the square and never before they start',()=>{
  const {r,m}=world(),id='p0010',f=factor(r,id),s=m.service
  assert.equal(s.feel(id,'struck',{instant:T,cause:'player'}),'recorded')
  const peak=Math.min(1,.8*f)
  near(s.readMood(id,T).angry,peak);near(s.readMood(id,T+6*H).angry,peak*.75**2);near(s.readMood(id,T+12*H).angry,peak/4)
  for(const [n,t] of [['angry',24*H],['scared',H],['angry',-1],['scared',-1]])assert.equal(s.readMood(id,T+t)[n],0)
  assert.equal(s.feel(id,'struck',{instant:T,cause:'player'}),'merged')
  near(s.readMood(id,T).angry,1-(1-peak)**2)
  assert.equal(Object.keys(m.entries(id)).length,1)
})
test('nine events leave the eight strongest',()=>{
  const {m}=world(),id='p0010'
  for(const e of events.slice(0,9))assert.equal(m.service.feel(id,e,{instant:T}),'recorded')
  const held=Object.keys(m.entries(id))
  assert.equal(held.length,8)
  assert.ok(held.includes(events[8]))
})
test('bad requests change nothing',()=>{
  const {r,m}=world(),s=m.service
  assert.equal(s.feel('nobody','struck'),'unknown');assert.equal(s.feel('p0010','sneezed'),'unknown')
  assert.equal(s.feel('p0010','struck',{scale:2}),'refused');assert.equal(s.feel('p0010','struck',{cause:'nobody'}),'refused')
  assert.equal(s.feel('p0010','struck',{instant:NaN}),'refused')
  r.commit('test',1,{p0011:0},[{kind:'death',id:'p0011'}])
  assert.equal(s.feel('p0011','struck'),'refused')
  for(const id of ['nobody','p0010','p0011'])assert.ok(feelings.every(n=>s.readMood(id)[n]===0))
  assert.ok(Object.isFrozen(s.readMood('p0010')))
})
test('an accepted apology halves the anger and fear of that cause only',()=>{
  const {m}=world(),id='p0010',s=m.service
  s.feel(id,'struck',{cause:'player'});s.feel(id,'mugged',{cause:'p0012'})
  const before=structuredClone(m.entries(id))
  assert.equal(s.soothe(id,'player'),true)
  const after=m.entries(id)
  for(const n of ['angry','scared'])near(after.struck.peaks[n],before.struck.peaks[n]/2)
  assert.deepEqual(after.mugged,before.mugged)
  assert.equal(s.soothe(id,'p0013'),false)
})
test('one commit holds a frame and a reload returns it',async()=>{
  const {r,w,m,make}=world(),id='p0003'
  m.service.feel(id,'breakup');m.service.feel(id,'helped',{cause:'player'})
  await Promise.resolve()
  const kinds=r.save().events
  assert.equal(kinds.length,1)
  assert.deepEqual(kinds[0].kinds.toSorted(),['fact','fact','mood','mood','mood'])
  for(let n=0;n<10000;n++)m.service.readMood(id)
  m.update()
  assert.equal(r.save().events.length,1)
  const saved=JSON.parse(JSON.stringify(r.save())),next=createResidents(Math.floor(T/60000),town,saved)
  const again=make(next)
  assert.deepEqual(again.entries(id),m.entries(id))
  // Nora is over 1 before the clamp.
  near(again.service.readMood(id,T+60*H).sad,.25)
  // A damaged entry is ignored and the others stay.
  const key=JSON.stringify(['fact','moods-and-emotions','breakup'])
  saved.rows[id].values[key].value.peaks.sad=7
  assert.deepEqual(Object.keys(make(createResidents(0,town,saved)).entries(id)),['helped'])
  // A finished entry becomes null at the next write.
  w.now=T+3*H
  m.service.feel(id,'kept-waiting');m.flush()
  assert.equal(r.fact(id,'moods-and-emotions','helped'),null)
  assert.deepEqual(Object.keys(m.entries(id)).toSorted(),['breakup','kept-waiting'])
})
test('a refused write keeps the feeling and says so once',()=>{
  const {r,m}=world(),id='p0010',commit=r.commit
  const warn=console.warn;console.warn=()=>{}
  try{
    let calls=0
    r.commit=()=>{calls++;return {status:'stale'}}
    m.service.feel(id,'helped');m.flush()
    assert.equal(calls,2)
    m.service.feel(id,'big-night');m.flush()
  }finally{console.warn=warn;r.commit=commit}
  near(m.service.readMood(id).happy,.45)
  assert.equal(m.trace().filter(n=>n.kind==='diagnostic').length,1)
  assert.deepEqual(r.facts(id,'moods-and-emotions'),[])
})
test('listeners hear jumps, leader changes and nothing else',()=>{
  const {w,m}=world(),id='p0010',heard=[],s=m.service
  const off=s.watchMood(id,e=>heard.push([e.step,e.revision])),gone=s.watchMood(id,()=>assert.fail('Removed listener'))
  gone()
  // Vehicle fear leads, then the anger outlasts it.
  s.feel(id,'hit-by-vehicle')
  for(let n=0;n<120;n++){w.now+=60000;m.update()}
  assert.deepEqual(heard,[[true,1],[false,1]])
  assert.equal(s.expression(id).leading,'angry')
  const release=s.modify(id,'test',{angry:0})
  assert.equal(s.readMood(id).angry,0)
  release();off()
  s.feel(id,'helped')
  assert.deepEqual(heard.slice(2),[[true,2],[true,3]])
})
test('a leader needs a clear margin and ties follow the shared order',()=>{
  const v=o=>({...Object.fromEntries(feelings.map(n=>[n,0])),...o})
  assert.equal(leader(v({angry:.5,sad:.5})),'sad')
  assert.equal(leader(v({angry:.52,sad:.5}),'sad'),'sad')
  assert.equal(leader(v({angry:.54,sad:.5}),'sad'),'angry')
  assert.equal(leader(v({})),undefined)
  assert.equal(posture('sad',.15).e,0);near(posture('sad',.475).e,.5);near(posture('sad',.8).angles.head,-.28)
  near(posture('scared',.9).speed,1.15)
})
test('the calendar, weather and shifts give the written numbers',()=>{
  assert.deepEqual(coverage(),['2493 people 168 students',
    'last exam by day from 10 December 0 0 0 17 11 20 11 11 15 13 16 18 11 25 still writing at 14:00 on 15 December 140',
    'on shift at 14:00 893 bored at 0.15 or more 256','Nora last exam 9'])
  ;[[15,0],[14,0],[9,.131195],[7,.225],[1,.44344],[0,.45]].forEach(([d,n])=>near(revision(d),n))
  ;[[8,0],[12,.5],[16,1],[19,1],[29,.5],[32,0]].forEach(([c,n])=>near(warmth(c),n))
  assert.equal(pleasant(20,'Clear','rain'),0);near(pleasant(20,'Fog','none'),.6)
  near(normal('2027-04-06'),3.955,.0005);near(novelty('2027-05-15',[]),.081,.0005)
  assert.equal(novelty('2027-07-01',[]),0);assert.equal(novelty('2027-02-28',[]),0)
  near(novelty('2027-04-07',['2026-04-06','2027-04-06','2027-04-07']),.7)
})
test('exam stress follows the period, the fallback day and a known timetable',()=>{
  const at=s=>exams(calendar,'p0003',Date.parse(s))
  assert.deepEqual([at('2026-12-01T12:00-05:00').state,at('2026-11-25T12:00-05:00').state],['revision','none'])
  near(at('2027-04-06T14:00-04:00').stress,.131195)
  // The first exam day itself belongs to the period.
  assert.equal(at('2026-12-10T00:00-05:00').stress,.7)
  assert.equal(at('2026-12-19T17:59-05:00').stress,.7)
  const done=at('2026-12-19T18:00-05:00')
  assert.deepEqual([done.stress,done.ended],[0,Date.parse('2026-12-19T18:00-05:00')])
  const own=[{start:Date.parse('2026-12-10T09:00-05:00'),end:Date.parse('2026-12-10T11:30-05:00')},
    {start:Date.parse('2026-12-14T09:00-05:00'),end:Date.parse('2026-12-14T11:30-05:00')}]
  const known=s=>exams(calendar,'p0003',Date.parse(s),(_,a,b)=>own.filter(e=>e.end>a&&e.start<=b))
  assert.deepEqual(['2026-12-09T17:59','2026-12-09T18:00','2026-12-10T11:30','2026-12-13T18:00','2026-12-14T11:29','2026-12-14T11:30']
    .map(s=>known(s+'-05:00').state),['revision','eve','exams','eve','eve','after'])
})
test('only placeholder residents of student age near campus stand in as students',()=>{
  const id=JSON.stringify(['walk',JSON.stringify([JSON.stringify([0,4657,4216,5000,5000]),0])])
  const p={id,age:20,duty:'office',work:'offsite',shift:null,assignments:[]}
  assert.deepEqual(origin(id),{x:46.57,z:42.16})
  assert.equal(student(p),true)
  assert.equal(student({...p,age:30}),false);assert.equal(student({...p,assignments:[{duty:'office'}]}),false)
  assert.equal(student({...p,id:'p0100'}),false);assert.equal(student({...p,duty:'school',age:16}),false)
  assert.equal(origin('["walk","broken"]'),undefined)
})
test('warm days are counted once, lose their novelty and survive a damaged save',()=>{
  const {w,m}=world(),id='p0010',s=m.service
  const april=n=>{w.now=Date.parse('2027-04-0'+n+'T14:00-04:00');m.update()}
  w.weather={apparent:19,sky:'Clear',precipitation:'none'}
  april(6);near(s.readMood(id).happy,.65);m.update()
  april(7);near(s.readMood(id).happy,.53)
  assert.deepEqual(m.save(),{version:1,warmDays:['2027-04-06','2027-04-07']})
  w.outdoors=undefined;m.refresh();near(s.readMood(id).happy,.265)
  w.weather={...w.weather,precipitation:'rain'};m.update();assert.equal(s.readMood(id).happy,0)
  w.now=Date.parse('2028-03-01T14:00-05:00');m.update();assert.deepEqual(m.save().warmDays,[])
  for(const bad of [undefined,7,{version:2,warmDays:[]},{version:1,warmDays:['soon']}])assert.deepEqual(readWarmDays(bad),[])
  for(const bad of [null,3,{},{at:1.5,cause:null,peaks:{sad:1},hours:{sad:1}},{at:1,cause:null,peaks:{sad:7},hours:{sad:1}},
    {at:1,cause:null,peaks:{glum:1},hours:{glum:1}},{at:1,cause:null,peaks:{sad:1},hours:{}}])assert.equal(readEntry(bad),undefined)
})
test('sources, stopping and disabling',()=>{
  const {w,m}=world(),id='p0003',s=m.service
  w.now=Date.parse('2026-12-15T14:00-05:00')
  assert.ok(s.readMood(id).stressed>.8)
  m.source('calendar',false);assert.equal(s.readMood(id).stressed,0);m.source('calendar',true)
  m.enable(false);assert.equal(s.readMood(id).stressed,0);assert.equal(s.feel(id,'helped'),'refused');m.enable(true)
  m.force(id,{sad:.8});assert.deepEqual([s.readMood(id).sad,s.readMood(id).stressed],[.8,0])
  m.reset();assert.ok(s.readMood(id).stressed>.8)
  assert.equal(s.define({id:'struck',feelings:{sad:[1,1]}}),false)
  assert.equal(s.define({id:'lost-cat',feelings:{sad:[.5,3]}}),true)
  assert.equal(s.feel(id,'lost-cat'),'recorded')
  m.stop();assert.equal(s.feel(id,'helped'),'refused');assert.equal(s.readMood(id).stressed,0)
})
test('producers read encounters, records and receipts',()=>{
  const {r,m}=world(),active=new Map(),felt=[],eased=[]
  const ids=new Map([[1,'p0010'],[2,'p0011'],[3,'p0012']]);for(const [n,id] of ids)r.alias(n,id)
  const player={elapsed:10,x:0,y:0,z:0,heading:0},data={incidents:[]}
  const ctx={city:{state:{data}},people:{encounters:{active},selected:[{id:3,x:1,y:0,z:0,a:0}]},player}
  let witnesses=true,visible={}
  const live=producers(ctx,r,{probe:()=>({visible})},(id,event,o)=>felt.push([id,event,o?.cause]),(id,cause)=>eased.push([id,cause]),()=>witnesses)
  const base={x:0,y:0,z:0,hits:0,impact:0}
  const commit=(producer,rows)=>assert.equal(r.commit(producer,r.serial(producer)+1,
    Object.fromEntries(rows.map(o=>[o.id,r.get(o.id).revision])),rows).status,'committed')
  const saw=(id,facts)=>({kind:'observation',id,subject:id,actor:null,source:id,event:'perception',place:'unknown',outcome:JSON.stringify(facts),objects:[],channel:'sight'})
  const step=()=>{live.update();player.elapsed+=1/60;return felt.splice(0)}
  // A blow, its witnesses and the swing before it.
  const strike={visible:{action:'strike',points:[{role:'face'}]}},thump={heard:{kind:'impact',subtype:'thump'}}
  commit('perception',[saw('p0012',{visible:{action:'swing',points:[]}})])
  assert.deepEqual(step(),[])
  const alex={...base,mode:'fight',hits:1,impact:player.elapsed};active.set(1,alex)
  commit('perception',[saw('p0010',strike),saw('p0011',thump),saw('p0012',strike)])
  assert.deepEqual(step(),[['p0010','struck','player'],['p0011','saw-violence',undefined],['p0012','saw-violence','player']])
  alex.hits=2;alex.mode='run'
  assert.deepEqual(step(),[['p0010','struck','player'],['p0010','fled','player']])
  assert.deepEqual(step(),[])
  // A vehicle, a fall in view and a restored fall that is not a new hit.
  const down={...base,mode:'down',impact:player.elapsed};active.set(2,down);data.incidents.push({victim:2})
  assert.deepEqual(step(),[['p0011','hit-by-vehicle','player']])
  down.mode='return'
  assert.deepEqual(step(),[['p0011','fell-in-public',undefined]])
  active.set(3,{...base,mode:'down',impact:player.elapsed-1})
  assert.deepEqual(step(),[])
  visible=undefined;active.get(3).mode='return'
  assert.deepEqual(step(),[])
  // Without perception nobody witnesses anything.
  witnesses=false
  commit('perception',[saw('p0011',strike)]);assert.deepEqual(step(),[])
  const line=(id,outcome)=>({kind:'observation',id,event:'conversation',outcome,place:'city/offsite',source:id,actor:'player',channel:'direct',subject:id,objects:[]})
  commit('city',[line('p0010','apology'),line('p0011','handoff'),line('p0012','share')])
  commit('household',[{...line('p0003','delivered'),event:'books',objects:['books']}])
  assert.deepEqual([felt,eased],[[['p0011','helped','player'],['p0003','helped','player']],[['p0010','player']]])
  live.stop();m.stop()
})

// Milestone 2: the same rules on a small rig, without a page.
const frame=1/60
function rig(){
  const bones={},make=(name,parent,y,x=0)=>{
    const b=bones[name]=new Bone()
    b.position.set(x,y,0)
    if(parent)bones[parent].add(b)
  }
  make('Hips',undefined,.95);make('Spine','Hips',.1);make('Chest','Spine',.25);make('Head','Chest',.4)
  for(const [s,x] of [['L',-.2],['R',.2]]){make('Arm'+s,'Chest',.3,x);make('Fore'+s,'Arm'+s,-.28);make('Hand'+s,'Fore'+s,-.25)}
  const reset=(arm=-.1,fore=.145)=>{
    for(const b of Object.values(bones))b.rotation.set(0,0,0)
    for(const s of ['L','R']){bones['Arm'+s].rotation.x=arm;bones['Fore'+s].rotation.x=fore}
  }
  reset()
  return {bones,reset}
}
const free={seated:false,walking:false,strides:true}
function stage(leading,strength=.8){
  const row={lead:{leading,strength}},npc=rig(),m=motion(()=>row.lead,()=>2**31)
  let n=0
  return {m,npc,force(leading,strength=.8){row.lead={leading,strength}},
    step(count=1,s=free,arm,fore){
      for(let i=0;i<count;i++){npc.reset(arm,fore);m.draw('a',npc,s,++n*frame)}
      return npc.bones
    },at:()=>n*frame}
}
test('a new feeling eases from the angles on the body and never snaps',()=>{
  const w=stage(undefined,0)
  w.step(2);w.force('sad');near(w.step(27).Head.rotation.x,-.14);near(w.step(27).Head.rotation.x,-.28)
  w.force(undefined,0);near(w.step(27).Head.rotation.x,-.14)
  const names=['Spine','Chest','Head','ArmL','ForeL','ArmR','ForeR'],read=b=>names.map(k=>b[k].rotation.x)
  let old=read(w.step()),largest=0
  for(const next of [...feelings,...feelings.toReversed()]){
    w.force(next)
    for(let i=0;i<13;i++){const now=read(w.step(1,{...free,walking:true}));largest=Math.max(largest,...now.map((v,j)=>Math.abs(v-old[j])));old=now}
  }
  assert.ok(largest<.05&&largest>.01,String(largest))
})
test('people who come into view already hold their feeling',()=>{
  const w=stage('sad')
  near(w.step().Head.rotation.x,-.28)
  w.force('angry');w.step(3)
  const {m,npc}=w
  npc.reset();m.draw('a',npc,free,9);near(npc.bones.ForeL.rotation.x,.145+.45)
})
test('a yielded body starts again from neutral',()=>{
  const w=stage('angry')
  w.step(3);w.m.release('a',w.at()+frame)
  assert.equal(w.m.read('a').yielded,true);assert.equal(w.m.read('a').angles.fore,0)
  const {npc,m}=w
  npc.reset();m.draw('a',npc,free,w.at()+2*frame);assert.ok(npc.bones.ForeL.rotation.x-.145<.01)
  npc.reset();for(let i=3;i<28;i++){npc.reset();m.draw('a',npc,free,w.at()+i*frame)}
  near(npc.bones.ForeL.rotation.x,.145+.45,1e-3)
})
test('movements keep the counted times and wait for a clear feeling',()=>{
  const at=(k,t)=>movement(k,t)
  near(at('scared',.18)[0],.5);near(at('scared',1.38)[0],.5);near(at('scared',1.74)[0],-.5)
  near(at('scared',2.94)[0],-.5);near(at('scared',3.12)[0],0);near(at('scared',5)[0],0)
  near(at('angry',.425)[2],.45);near(at('angry',1.275)[2],.45);assert.equal(at('angry',2)[2],0);assert.equal(at('angry',.4)[1],0)
  near(at('excited',.4)[1],.6);near(at('excited',1.2)[2],.6)
  const w=stage('scared',.3)
  w.step(200);assert.equal(w.m.cycle('a'),undefined)
  w.force('angry');w.step(60,{...free,walking:true});assert.equal(w.m.cycle('a'),undefined)
  w.step(60);assert.equal(w.m.cycle('a').kind,'angry')
})
test('an embarrassed person looks away and lets the ordinary look go',()=>{
  const w=stage('embarrassed')
  w.step(3);near(w.m.look('a'),1)
  assert.ok(w.step(30,{...free,toward:.4}).Head.rotation.y<-.349);near(w.m.look('a'),0)
  // Walking round the person never swings the head across.
  assert.ok(w.step(5,{...free,toward:-.4}).Head.rotation.y<-.349)
  near(w.step(30).Head.rotation.y,0)
})
test('seated hands stay where they rest',()=>{
  const w=stage(undefined,0),s={...free,seated:true,strides:false}
  const place=()=>['L','R'].flatMap(k=>{
    w.npc.bones.Hips.updateWorldMatrix(false,true)
    return w.npc.bones['Hand'+k].getWorldPosition(new Vector3()).toArray()
  })
  w.step(1,s,.63,1.03)
  const before=place()
  w.force('sad');w.step(60,s,.63,1.03)
  near(w.npc.bones.Chest.rotation.x,-.14);near(w.npc.bones.Spine.rotation.x,0)
  place().forEach((v,i)=>near(v,before[i],1e-9))
})
test('pace adds route time and leaves a held route alone',()=>{
  const w=stage('sad'),route={time:5}
  const go=(i,held=0)=>{const extra=w.m.pace('a',route,frame,i*frame);route.time+=extra+held;return extra}
  assert.equal(go(1),0);near(go(2),-.18*frame);near(go(3,-frame),-.18*frame)
  assert.equal(go(4),0);near(go(5),-.18*frame)
  const back=w.m.claim('a','speed','gait')
  assert.equal(w.m.claim('a','speed','other'),undefined)
  near(go(6),0);back();assert.ok(Math.abs(go(7))<.18*frame/5)
})
test('expression is eased, and a claim stops the drawing only',()=>{
  const {m,w}=world(),id='p0010',s=m.service
  m.force(id,{sad:.8});near(s.expression(id).angles.head,-.28);near(s.expression(id).speed,.82)
  const npc=rig()
  m.body.draw(id,npc,free,1);m.force(id,{angry:.8})
  for(let i=1;i<14;i++){npc.reset();m.body.draw(id,npc,free,1+i*frame)}
  assert.ok(s.expression(id).angles.fore>.1&&s.expression(id).angles.fore<.44)
  const back=s.claim(id,'posture','gait')
  npc.reset();m.body.draw(id,npc,free,1+14*frame);near(npc.bones.Head.rotation.x,0);assert.ok(s.expression(id).angles.fore>.2)
  back();m.stop();assert.equal(s.expression(id).e,0);assert.equal(s.claim(id,'posture','x'),undefined)
  assert.equal(w.now,T)
})
test('every line is registered in both languages, word for word from the spec',()=>{
  const spec=readFileSync(new URL('../design/specs/moods-and-emotions.md',import.meta.url),'utf8').split('### Speech')[1].split('**Texts.**')[0]
  const quoted=[...spec.matchAll(/^\|.*$/gm)].flatMap(m=>[...m[0].matchAll(/"([^"]+)"/g)].map(q=>q[1]))
  const said=moodMessages.filter(m=>m.id!=='moods-and-emotions.answer.both')
  assert.equal(said.length,21)
  assert.deepEqual(said.map(m=>m['en-CA']).toSorted(),quoted.toSorted())
  assert.equal(new Set(said.map(m=>m['fr-CA'])).size,21)
  for(const m of said)assert.deepEqual([m.channel,m.status],['speech','translated'])
  for(const row of spec.matchAll(/^\|(\w+)\|"([^"]+)"\|"([^"]+)"\|([\d.]+)\|([+−]?)(\d+)\|$/gm)){
    const [,leading,hello,more,pace,sign,level]=row,mood={leading,strength:.8}
    assert.equal(english(greeting(mood)),hello);assert.equal(english(remark(mood)),more)
    assert.deepEqual(voice(leading,.8),{pace:+pace,loudness:(sign==='−'?-1:1)*level})
  }
  const {speech,text}=together(literalLine('connections.speech.waiting'),remark({leading:'sad',strength:.8}))
  for(const r of [speech,text()])assert.equal(resolveText(r,'en-CA').text,"Waiting for a friend. They should be here any minute. I'm just getting through today.")
  // A French reader gets the feeling in French, and the voice keeps English.
  const off=mount({read:()=>({revision:1,text:1}),resolve:r=>resolveText(r,'fr-CA')})
  try{assert.ok(resolveText(text(),'fr-CA').text.endsWith(' J’essaie juste de passer à travers la journée.'))}finally{off()}
  assert.ok(resolveText(speech,'en-CA').text.endsWith("I'm just getting through today."))
})
test('a faint feeling changes no line and asks nothing of the voice',()=>{
  const {m}=world(),s=m.service,id='p0010'
  m.force(id,{sad:.34})
  assert.deepEqual(s.speech(id),{leading:'sad',strength:.34,pace:1,loudness:0})
  assert.equal(greeting(s.speech(id)),undefined);assert.equal(remark(s.speech(id)),undefined)
  m.force(id,{sad:.35})
  assert.deepEqual(s.speech(id),{leading:'sad',strength:.35,pace:.9,loudness:-3})
  assert.deepEqual(s.speech('nobody'),{leading:undefined,strength:0,pace:1,loudness:0})
  assert.ok(Object.isFrozen(s.speech(id)))
})
test('a breakup or robbery is told to friends and partners only',()=>{
  let stage='stranger'
  const {m}=world({stage:(_,listener)=>listener==='player'?stage:'friend'}),s=m.service,id='p0010'
  for(const event of ['breakup','mugged']){
    s.feel(id,event)
    for(const [now,expected] of [['stranger'],['acquaintance'],['rival'],['friend',event],['close friend',event],['partner',event]]){
      stage=now;assert.equal(s.reason(id,'player'),expected,event+' '+now)
    }
    stage='stranger';assert.equal(s.reason(id,'p0012'),event)
    m.reset()
  }
  // Any other event stays untold, and so does a feeling with no source.
  stage='partner'
  s.feel(id,'struck');assert.equal(s.reason(id,'player'),undefined)
  s.feel(id,'breakup',{scale:.1});assert.equal(s.reason(id,'player'),undefined)
  m.force(id,{sad:.8});assert.equal(s.reason(id,'player'),undefined)
  assert.equal(s.reason('nobody','player'),undefined)
})
test('the exam period, the last exam and three warm days are told to anyone',()=>{
  const {w,m}=world(),s=m.service,id='p0003',why=t=>{w.now=Date.parse(t);m.update();return s.reason(id,'player')}
  assert.equal(why('2026-12-07T14:00-05:00'),undefined)
  assert.equal(why('2026-12-15T14:00-05:00'),'exam-period')
  assert.equal(why('2026-12-19T18:00-05:00'),'last-exam')
  assert.equal(why('2026-12-20T14:00-05:00'),undefined)
  w.weather={apparent:19,sky:'Clear',precipitation:'none'}
  assert.deepEqual([6,7,8,9].map(d=>why('2027-04-0'+d+'T14:00-04:00')),['first-warm-days','first-warm-days','first-warm-days',undefined])
  assert.equal(s.speech(id).leading,'happy')
})
test('stress reaches a text at the moment it is written',()=>{
  const {m}=world(),at=t=>m.service.readMood('p0003',Date.parse(t)).stressed>=.5
  assert.equal(at('2026-12-15T14:00-05:00'),true);assert.equal(at('2027-04-06T14:00-04:00'),false)
})
