import test from 'node:test'
import assert from 'node:assert/strict'
import town from '../public/assets/population.json' with {type:'json'}
import people from '../tools/things/personality-traits/people.json' with {type:'json'}
import {audit,catalogue,derive,offsets,personalities,sums} from '../src/things/personality-traits/index.ts'
import {schedule,triggers} from '../src/things/personality-traits/schedule.ts'
import {motions} from '../src/things/personality-traits/tells.ts'
import {traitMessages} from '../src/things/personality-traits/messages.ts'
import {Encounters,character} from '../src/encounters.ts'
import {offers} from '../src/things/events-calendar/attendance.ts'
import {createCalendar} from '../src/things/events-calendar/index.ts'
import {createClock} from '../src/things/game-clock/index.ts'
import {accepts,createResidents} from '../src/things/resident-model/index.ts'
import {ref,literal,resolve} from '../src/things/localized-text-system/index.ts'
import {count,habit} from '../tools/things/personality-traits/plan.mjs'

const reset=saved=>createResidents(1023,town,saved)
const fixture=(id,age)=>({id,age,personality:{resolve:.5,interest:.5}})
const row=(r,id,key,value)=>r.commit('test',r.serial('test')+1,{[id]:r.get(id).revision},[{kind:'trait',id,key,value}]).status

test('the population carries the catalogued counts',()=>{
  const r=reset(),a=audit(town.people.map(p=>r.get(p.id)))
  assert.deepEqual([a.ids,a.lines,a.hobbies,a.tells],[60,60,60,60])
  assert.deepEqual(a.sizes,{1:304,2:620,3:1198,4:371})
  assert.deepEqual(a.held,people)
  assert.deepEqual(a.problems,[])
  assert.equal(catalogue.reduce((n,t)=>n+t.weight,0),695)
  assert.deepEqual(new Set(catalogue.map(t=>t.motion)).size,12)
  assert.deepEqual(new Set(catalogue.map(t=>t.trigger)).size,15)
})
test('growing up adds traits and never replaces one',()=>{
  assert.deepEqual(derive(fixture('fixture-13',12)),['hot-headed'])
  assert.deepEqual(derive(fixture('fixture-13',13)),['hot-headed','gloomy'])
  assert.deepEqual(derive(fixture('fixture-13',18)),['hot-headed','gloomy','nerdy','dog-lover'])
  assert.deepEqual(derive(fixture('fixture-traits',2)),[])
  assert.deepEqual(derive(fixture('fixture-traits',3)),['outgoing'])
  for(let n=0;n<300;n++){
    const [a,b,c]=[3,13,18].map(age=>derive(fixture('grow-'+n,age)))
    assert.deepEqual([b.slice(0,1),c.slice(0,2)],[a,b])
  }
})
test('sums match the worked examples and stay inside their clamps',()=>{
  const alex=sums(['calm','foodie','flirty']),nora=sums(['bookish','easygoing','trusting'])
  assert.deepEqual([alex.courage,alex.composure,alex.talk,alex.social],[-5,20,30,90])
  assert.deepEqual([nora.courage,nora.talk,nora.call],[-20,10,30])
  assert.deepEqual([sums(['timid','anxious']).courage,sums(['timid','anxious']).composure],[-40,-40])
  assert.equal(sums(['scatterbrained','impatient']).lead,-6)
  assert.equal(sums(['dog-lover','timid','anxious']).dogs,10)
  assert.ok(Object.values(sums([])).every(n=>n===0))
})
test('requests are validated whole and survive a reload',()=>{
  const r=reset(),{service:s}=personalities(r),id='p0004',seen=[]
  s.subscribe(p=>seen.push(p))
  const first=r.get(id).revision
  assert.deepEqual(s.traits(id),['punctual','dog-lover','tidy'])
  assert.equal(s.change(id,{add:['messy']},first),'conflict')
  assert.equal(s.change(id,{add:['messy','kind'],remove:['tidy']},first),'changed')
  assert.deepEqual(s.traits(id),['messy','kind','punctual','dog-lover'])
  assert.equal(s.change(id,{add:['messy','kind'],remove:['tidy']},first),'stale')
  const next=r.get(id).revision
  assert.equal(s.change(id,{add:['brave']},next),'full')
  assert.equal(s.change(id,{add:['messy'],remove:['tidy']},next),'same')
  assert.equal(s.change(id,{add:['unheard-of']},next),'unknown')
  assert.equal(s.change('nobody',{add:['brave']},0),'unknown')
  assert.equal(r.get(id).revision,next)
  assert.deepEqual(seen,[id])
  const saved=r.save()
  assert.ok(accepts(saved))
  assert.deepEqual(personalities(reset(saved)).service.traits(id),['messy','kind','punctual','dog-lover'])
  const child=town.people.find(p=>p.age===4).id
  assert.equal(s.change(child,{add:['party-animal']},0),'too-young')
})
test('unknown trait IDs in a record are ignored and kept',()=>{
  const r=reset(),{service:s}=personalities(r)
  assert.equal(row(r,'p0004','personality-traits/from-the-future',1),'committed')
  assert.deepEqual(s.traits('p0004'),['punctual','dog-lover','tidy'])
  assert.equal(s.change('p0004',{remove:['tidy']},r.get('p0004').revision),'changed')
  assert.equal(r.get('p0004').values['["trait","personality-traits/from-the-future"]'],1)
})
test('a birthday is reported once and other edits are not',()=>{
  const age={v:12},seen=[]
  const r={get:id=>({...fixture(id,age.v),revision:0,values:{}}),serial:()=>0,subscribe:()=>()=>{}}
  const t=personalities(r)
  t.service.subscribe(id=>seen.push(id))
  t.service.traits('fixture-13');t.update();age.v=13
  assert.equal(t.service.traits('fixture-13').length,2)
  t.update();t.update()
  assert.deepEqual(seen,['fixture-13'])
})
test('told lines follow strength order and bad records start empty',()=>{
  const r=reset(),t=personalities(r),s=t.service
  assert.equal(s.line('p0003'),'bookish')
  s.told('p0003','bookish');s.told('p0003','bookish');s.told('p0003','brave')
  assert.equal(s.line('p0003'),'easygoing')
  assert.deepEqual(t.save(),{version:1,told:{p0003:['bookish']}})
  assert.equal(personalities(r,t.save()).service.line('p0003'),'easygoing')
  for(const bad of [undefined,null,{version:9},{version:1,told:[]},{version:1,told:{p0003:'bookish'}},{version:1,told:{p0003:[4]}}])
    assert.equal(personalities(r,bad).service.line('p0003'),'bookish')
})
test('nobody without a record has traits, and stopping clears everything',()=>{
  const r=reset(),t=personalities(r),s=t.service
  for(const id of ['player','nobody']){
    assert.deepEqual(s.traits(id),[])
    assert.ok(Object.values(s.modifiers(id)).every(n=>n===0))
    assert.equal(s.temper(id),undefined)
  }
  t.force('p0004',['brave'])
  assert.ok(s.has('p0004','brave'));t.update()
  assert.equal(r.serial('personality-traits'),0)
  t.force('p0004',null)
  assert.ok(!s.has('p0004','brave'))
  t.stop()
  assert.deepEqual(s.traits('p0004'),[])
  assert.equal(s.change('p0004',{add:['brave']},0),'disposed')
})
test('every line and hobby is registered in both languages, word for word',()=>{
  const rows=new Map(traitMessages.map(m=>[m.id,m]))
  for(const t of catalogue){
    const row=rows.get('personality-traits.line.'+t.id)
    assert.equal(row['en-CA'],t.line)
    assert.ok(row['fr-CA'].trim());assert.equal(row.channel,'speech')
    const hobby=rows.get('personality-traits.hobby.'+t.id)
    assert.equal(hobby['en-CA'],t.hobby);assert.ok(hobby['fr-CA'].trim())
    const said=ref('personality-traits.answer.line',{line:literal(t.line),hobby:literal(t.hobby)})
    assert.equal(resolve(said,'en-CA').text,t.line+" Lately it's mostly "+t.hobby+'.')
  }
  assert.equal(new Set(catalogue.map(t=>rows.get('personality-traits.hobby.'+t.id)['fr-CA'])).size,60)
  assert.equal(rows.size,123)
})
test('traits move 118 adults to fighting, 93 to running and 594 to another message voice',()=>{
  const r=reset(),{service:s}=personalities(r),band=n=>Math.min(2,Math.floor(n*3))
  let fight=0,run=0,up=0,down=0,before=0
  for(const p of town.people.filter(p=>p.age>=18)){
    const {resolve,interest}=r.get(p.id).personality,a=resolve>.47,b=s.temper(p.id)>.47,move=band(s.interest(p.id))-band(interest)
    before+=a;fight+=!a&&b;run+=a&&!b;up+=move>0;down+=move<0
  }
  assert.deepEqual([before,fight,run,up,down],[1039,118,93,394,200])
})
test('character is read at the first blow and kept for the whole encounter',()=>{
  const blow=(e,t)=>e.strike({id:100064,x:0,y:0,z:-.9,a:Math.PI,action:'walk'},t,false)
  const base=character(100064).resolve,delay=.55+base*.3
  const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,a+' '+b)
  const plain=blow(new Encounters(),0)
  assert.equal(plain.mode,'fight');near(plain.counter,delay)
  const e=new Encounters();let temper=.47,hot=false
  e.temper=()=>temper;e.hot=()=>hot
  assert.equal(blow(e,0).mode,'run')
  temper=.9;hot=true
  const f=blow(e,1)
  assert.equal(f.mode,'run');near(f.counter-1,delay)
  // Walking home ends the encounter, so the next blow asks again.
  f.mode='return';f.hits=0
  assert.equal(blow(e,3).mode,'fight');near(f.counter-3,.55)
  e.temper=()=>undefined;e.active.clear()
  near(blow(e,9).temper,base)
})
test('attendance takes a person’s taste, then an explicit option',()=>{
  const row={id:'fair',series:'fair',site:'park',admission:'free',open:36e6,close:43.2e6,setup:3e7,release:45e6,start:600,end:720,lead:0,cleanup:0}
  const r=reset(),{service:s}=personalities(r)
  const threshold=(options,taste)=>offers(r,row,1,options,new Set(),{},taste).guests.find(g=>g.id==='p0002').threshold
  const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,a+' '+b)
  near(threshold({}),.1+.5*r.get('p0002').personality.interest)
  near(threshold({},s.eventInterest),.1+.5*s.eventInterest('p0002'))
  near(threshold({p0002:{interest:1}},s.eventInterest),.6)
})
test('the calendar decides an evening with everyone’s own taste',()=>{
  const start=Date.parse('2026-09-17T21:03:00Z'),r=createResidents(Math.floor(start/60000),town),clock=createClock(start)
  const {service:s}=personalities(r),calendar=createCalendar(clock,undefined,undefined,1,{people:r,interest:s.eventInterest})
  clock.step(3900);calendar.drain()
  const [job]=calendar.save().ledger.jobs,rows=Object.values(job.declines).flat()
  assert.ok(job.decided&&rows.length>2000)
  for(const [id,,threshold] of rows){
    const extra=threshold-.1-.5*s.eventInterest(id)
    assert.ok(Math.abs(extra)<1e-9||Math.abs(extra-.25)<1e-9,id)
  }
  calendar.stop();clock.stop()
})
test('traits move activities between people and keep the city totals',()=>{
  const {people,activities}=count(town,personalities(reset()).service)
  assert.equal(people,2077)
  const pick=key=>Object.values(activities).map(row=>row[key])
  assert.deepEqual(pick('without'),[1433,570,670,428,532,1236])
  assert.deepEqual(pick('with'),[1431,568,683,433,547,1249])
  for(const {least,most,mean} of Object.values(activities))assert.ok(least>=20&&most<=980&&Number.isFinite(mean))
  // The offsets are the average sums, rounded.
  assert.deepEqual(pick('mean').map(Math.round),Object.values(offsets))
})
test('waking, leaving, clothes and hobbies follow the traits',()=>{
  const {service:s,force,stop}=personalities(reset()),wake=id=>s.wake(id,habit(id))
  assert.deepEqual(['p0004','p0161','p0269'].map(wake),[390,467,354])
  assert.deepEqual(s.styles('p0004'),['classic','outdoors'])
  assert.deepEqual(s.hobbies('p0004').map(h=>h.hobby),['train timetables','dog park visits','closet organizing'])
  assert.equal(s.hobby('p0004','active').hobby,'dog park visits')
  assert.equal(s.hobby('p0004','sport'),undefined)
  const lead=ids=>{force('p0004',ids);return [s.lead('p0004'),s.lead('p0004',true)]}
  assert.deepEqual(lead(['scatterbrained','impatient']),[-6,0])
  assert.deepEqual(lead(['punctual','anxious']),[12,12])
  assert.equal(420-30+(force('p0004',['early-bird','energetic','tidy']),s.modifiers('p0004').wake),300)
  assert.equal(s.cutoff('p0004','sport',199),199+30+140-27)
  force('p0004',['lazy','messy']);assert.equal(s.cutoff('p0004','sport',100),20)
  force('p0004',['homebody','lazy']);assert.equal(s.cutoff('p0004','passive',900),980)
  // Without a record, or once stopped, the planner keeps its own numbers.
  assert.deepEqual([s.cutoff('nobody','social',340),s.wake('nobody',420),s.lead('nobody'),s.hobby('nobody','social')],[340,420,0,undefined])
  stop()
  assert.deepEqual([s.cutoff('p0004','social',340),wake('p0004'),s.lead('p0004')],[340,405,0])
})
const alex=JSON.stringify(['seat',0]),started=(ids,eyes={})=>{
  const sets=new Map(Object.entries(ids)),log=[]
  const plays=schedule((id,n)=>[.5,.25,.75][n%3],id=>(sets.get(id)??[]).map(t=>catalogue.find(c=>c.id===t)),{
    free:()=>()=>true,sees:()=>false,at:id=>({x:20*[...sets.keys()].indexOf(id),z:0}),...eyes})
  const run=(from,to,people=[...sets.keys()])=>{for(let i=Math.round(from*60);i<=Math.round(to*60);i++)plays.step(i/60,people,s=>log.push(s))}
  return {plays,log,run}
}
test('gestures follow the table and fit their triggers',()=>{
  assert.deepEqual(Object.keys(motions).sort(),[...new Set(catalogue.map(t=>t.motion))].sort())
  assert.deepEqual([...triggers].sort(),[...new Set(catalogue.map(t=>t.trigger))].sort())
  assert.deepEqual(Object.entries(motions).filter(([,m])=>!m.seated).map(([n])=>n),['dance','stretch'])
  assert.equal(motions.palms.length,1.7)
  for(const m of Object.values(motions))if(m!==motions.wave){
    assert.equal(m.weight(0),0);assert.ok(m.weight(m.length)<1e-9);assert.ok(m.weight(m.length/2)>.9)
  }
})
test('a gesture comes when it is due, or ten seconds later without a reason',()=>{
  const seen=new Set(['traffic']),a=started({[alex]:['calm']},{sees:(id,t)=>seen.has(t)})
  a.run(0,60)
  // Due 5.5 s after entering, then 35 + 20 × 0.25 s after the start.
  assert.deepEqual(a.log.map(s=>[+s.time.toFixed(3),s.motion]),[[5.5,'palms'],[45.5,'palms']])
  const quiet=started({[alex]:['timid','calm']})
  quiet.run(0,20)
  assert.deepEqual(quiet.log.map(s=>[+s.time.toFixed(3),s.trait]),[[15.5,'calm']])
  const nobody=started({[alex]:['timid']})
  nobody.run(0,60);assert.equal(nobody.log.length,0)
})
test('the trait shown least recently wins, then the order of triggers',()=>{
  const {log,run}=started({[alex]:['night-owl','shy','brave']},{sees:(id,t)=>['late','crowd','bump'].includes(t)})
  run(0,220)
  assert.deepEqual(log.slice(0,4).map(s=>s.trait),['brave','shy','night-owl','brave'])
})
test('three gestures at once, and never the same one side by side',()=>{
  const all={sees:()=>true},people=n=>Object.fromEntries(Array.from({length:n},(_,i)=>['r'+i,[['stubborn'],['shy'],['hot-headed'],['lazy'],['tidy']][i%5]]))
  const {log,run,plays}=started(people(5),all)
  let most=0
  for(let i=0;i<=720;i++){run(i/60,i/60);most=Math.max(most,plays.running().length)}
  assert.equal(most,3);assert.equal(log.length,5)
  const near=started({a:['stubborn'],b:['stoic']},{...all,at:id=>({x:id==='a'?0:7.9,z:0})})
  near.run(0,14)
  assert.ok(near.log[1].time-near.log[0].time>=6-1e-6)
  const far=started({a:['stubborn'],b:['stoic']},{...all,at:id=>({x:id==='a'?0:8,z:0})})
  far.run(0,14);assert.equal(far.log[1].time,far.log[0].time)
})
test('an interrupted gesture fades, counts as shown and is not made up for',()=>{
  const {log,run,plays}=started({[alex]:['stubborn','brave']},{sees:(id,t)=>t==='bump'})
  run(0,6.5)
  assert.equal(plays.now(alex,6.5).share,1)
  plays.interrupt(alex,6.5)
  assert.ok(Math.abs(plays.now(alex,6.56).share-.5)<1e-6);assert.equal(plays.now(alex,6.63),undefined)
  run(6.6,46)
  assert.deepEqual(log.map(s=>s.trait),['stubborn','brave'])
  // Leaving drops the state. The next stay uses the next unused draw.
  run(46,47,[]);run(47,48);assert.equal(plays.due(alex),47+3+5*[.5,.25,.75][0])
  plays.restart(100);plays.step(100,[alex]);assert.equal(log.length,2)
})
test('a refused body keeps its turn',()=>{
  let free=false
  const {log,run}=started({[alex]:['calm']},{free:()=>free?()=>true:undefined,sees:()=>true})
  run(0,30);assert.equal(log.length,0)
  free=true;run(30,31);assert.ok(log.length===1&&log[0].time<=30.5+1e-6)
})
