// Milestone 2 replay. Real taps run on the live service. Transactions run on isolated clocks.
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const gate=[-284.7180157543348,-263.9083796689867,1.32,.51]
const wide={gate:[[-282.71067554459586,7.15,-262.1933580124572],[-285.2090680367879,6.04,-264.26944566835186]],field:[[-600,48,-421],[-622.376,16.271,-472.477]]}
async function picture(page,out,name,view){
 const [chase,far]=await page.evaluate(([eye,look])=>{
  const w=walk,shot=()=>w.renderer.domElement.toDataURL('image/jpeg',.95).split(',')[1]
  w.render();const near=shot()
  const c=w.chase.camera.clone();c.position.set(...eye);c.lookAt(...look);c.updateMatrixWorld()
  w.renderer.render(w.scene,c);const away=shot()
  return [near,away]
 },wide[view])
 for(const [k,image] of [['near',chase],['wide',far]]){
  const bytes=Buffer.from(image,'base64')
  assert(bytes.length>20000,'Blank image '+name)
  writeFileSync(join(out,name+'-'+k+'.jpg'),bytes)
 }
}
// Counters for one draw, then the cost of a frame's worth of schedule work.
async function cost(page,view){
 return page.evaluate(async([eye,look])=>{
  const w=walk,qa=athleticsQA,c=w.chase.camera.clone()
  c.position.set(...eye);c.lookAt(...look);c.updateMatrixWorld()
  const draw=()=>{
   w.render();const {calls,triangles}=w.renderer.info.render
   w.renderer.render(w.scene,c);const far=w.renderer.info.render
   return [calls,triangles,far.calls,far.triangles]
  }
  const batch=()=>{const t=performance.now();for(let i=0;i<100;i++){qa.snapshot();qa.update()}return performance.now()-t}
  const idle=()=>{const t=performance.now();for(let i=0;i<100;i++){}return performance.now()-t}
  const off=qa.bind('cost',()=>{})
  w.update(0);const on=draw();batch();const busy=Array.from({length:100},batch);off()
  const before=performance.getEntriesByType('resource').length
  const minutes=Array.from({length:60},(_,i)=>{const at=qa.snapshot().instant+i*60000,t=performance.now();qa.queryAt(at);return performance.now()-t})
  return {on,busy,minutes,base:Array.from({length:100},idle),requests:before}
 },wide[view])
}
const p95=(busy,base)=>busy.map((t,i)=>Math.max(0,t-base[i])/100).sort((a,b)=>a-b)[94]
export async function gateReplay({page,out,ready,shut}){
 const rows={}
 const hold=(name,row)=>{rows[name]=row;writeFileSync(join(out,shut?'gate-closed.json':'gate-taps.json'),JSON.stringify(rows,null,2));return row}
 const install=()=>page.evaluate(()=>{
  const qa=athleticsQA,t=window.trial={card:{credential:'valid',paid:true},notices:[]}
  qa.bind('watcard',{credential:(actor,site)=>actor==='player'&&site==='pac'?t.card:actor.startsWith('p0')?{credential:'missing',paid:true}:undefined})
  qa.watch(e=>t.notices.push({...e,time:walk.p.elapsed-t.start}))
  t.to=end=>{
   const stop=performance.now()+60000
   while(end-(walk.p.elapsed-t.start)>1e-9){
    if(performance.now()>stop)throw Error('Replay stalled')
    walk.update(Math.min(1/120,end-(walk.p.elapsed-t.start)))
   }
   return t.read()
  }
  const lanes=()=>walk.doorQA.pose().leaves.filter(l=>l.grants)
  t.read=()=>{const s=walk.doorQA.pose();return {time:walk.p.elapsed-t.start,cards:s.cards,fare:s.fare,reader:s.reader,lanes:lanes().map(l=>({q:l.q,lamp:l.lamp,grants:l.grants,motion:l.motion})),
   visits:qa.visits('pac'),notices:t.notices.slice(),feet:s.feet,grounded:s.grounded,hint:document.querySelector('#hint')?.textContent??null}}
  t.reset=async([x,z,a,b])=>{
   const w=walk
   t.card={credential:'valid',paid:true};w.controls.clear();w.doorQA.obstruction('none');w.doorQA.power(true)
   w.chase.distance=2.7
   if(!await w.go(x,z,a,b))throw Error('travel')
   await w.rooms.active?.ready
   w.chase.place(a,b);w.update(0,true)
   for(let i=0;i<360;i++){w.update(1/120);if(i>12&&lanes().every(l=>!l.q&&l.lamp==='idle'&&!l.grants.length))break}
   const cam=w.chase.camera
   for(let i=0;i<16&&w.doorQA.pose().offered!=='Tap card';i++){
    cam.updateMatrixWorld()
    const p=cam.position.clone().set(-285.2090680367879,6.07704,-264.26944566835186).project(cam)
    w.chase.place(w.chase.yaw-.58*Math.atan(.95*p.x),w.chase.pitch-.58*Math.atan(.53*p.y))
    w.update(0,true);w.update(1/120)
   }
   if(w.doorQA.pose().offered!=='Tap card')throw Error('No offer '+w.doorQA.pose().offered)
   for(const v of qa.visits('pac'))qa.leave({receipt:'reset/'+w.p.elapsed+v.actor,expected:qa.snapshot().revision,instant:qa.snapshot().instant,actor:v.actor,subject:'pac'})
   t.start=w.p.elapsed;t.notices.length=0
   return t.read()
  }
 })
 const begin=()=>page.evaluate(p=>trial.reset(p),gate),to=t=>page.evaluate(t=>trial.to(t),t)
 const key=(down,touch)=>touch?page.evaluate(d=>walk.controls.arbitration.edge('interact',d,'touch','touch'),down):down?page.keyboard.down('e'):page.keyboard.up('e')
 const tap=async(touch,until=.05)=>{await key(true,touch);await to(until);await key(false,touch)}
 const events=(row,name)=>row.notices.filter(e=>e.event===name)
 // Each case starts from a fresh approach, so one failure need not hide the rest.
 const faults=[],step=async(name,fn)=>{try{await fn()}catch(error){faults.push(name+': '+error.message);console.error('gate case',name,error.stack)}
  for(const k of ['e','a','w'])await page.keyboard.up(k)}
 await install()
 // Over the winter break the reader refuses a good card and says when PAC opens again.
 if(shut){
  await step('closed',async()=>{
   await begin();await tap(false)
   const row=hold('closed',await to(.45)),words=await page.evaluate(()=>document.body.innerText)
   hold('words',words.split('\n').filter(x=>/PAC/.test(x)))
   await page.screenshot({path:join(out,'gate-closed-message.jpg'),quality:95})
   assert.equal(events(row,'refusal')[0]?.reason,'Access denied');assert(!row.lanes[0].grants.length&&row.lanes[0].lamp==='red'&&!row.visits.length)
   assert.match(words,/PAC closed · Opens .*4.*6:00/)
  })
  return {cases:Object.keys(rows),faults}
 }
 for(const touch of [false,true])await step(touch?'touch':'keyboard',async()=>{
  const name=touch?'touch':'keyboard',start=await begin()
  await tap(touch)
  const contact=hold(name+'-contact',await to(.36))
  assert.equal(events(contact,'commit').length,1);assert.equal(contact.visits.length,0)
  assert.equal(contact.lanes[0].lamp,'green');assert.equal(contact.lanes[0].grants.length,1)
  assert.deepEqual(events(contact,'sound').map(e=>[e.hz,e.pulses]),[[880,1]])
  if(!touch)await picture(page,out,'gate-contact','gate')
  assert.equal((await to(.71)).cards,0)
  await to(.8);await page.evaluate(()=>walk.chase.place(1.2798,.51))
  await page.keyboard.down('a');await to(1);await page.keyboard.up('a')
  await page.keyboard.down('w');const inside=hold(name+'-inside',await to(2.45));await page.keyboard.up('w')
  const crossed=events(inside,'crossed')
  assert.deepEqual(crossed.map(e=>[e.side,e.admitted,e.actor]),[[1,true,'player']])
  assert.equal(inside.visits.length,1);assert.equal(inside.visits[0].actor,'player')
  assert(inside.lanes.every(l=>!l.grants.length)&&inside.lanes[1].q===0&&inside.grounded)
  assert.equal(inside.fare,start.fare)
  if(!touch)await picture(page,out,'gate-inside','gate')
 })
 // The player really is past the strap, so a restart keeps the visit. Walking back out ends it.
 await step('restart',async()=>{
  const kept=await page.evaluate(async()=>{
   const before=athleticsQA.visits('pac').length
   walk.things.stop();await walk.things.restart();walk.update(0,true)
   for(let i=0;i<240&&!athleticsQA.visits('pac').length;i++)walk.update(1/60)
   return {before,after:athleticsQA.visits('pac').length,status:athleticsQA.status()}
  })
  hold('restart-inside',kept);assert.deepEqual([kept.before,kept.after],[1,1])
 })
 await install()
 await step('revoked',async()=>{
  await begin();await tap(false);await to(.25);await page.evaluate(()=>{trial.card={credential:'revoked',paid:true}})
  const revoked=hold('revoked',await to(.45))
  assert.deepEqual(events(revoked,'sound').map(e=>[e.hz,e.pulses]),[[220,2]]);assert.equal(revoked.lanes[0].grants.length,0);assert.equal(revoked.lanes[0].lamp,'red')
  await picture(page,out,'gate-revoked','gate');await page.screenshot({path:join(out,'gate-revoked-message.jpg'),quality:95})
 })
 await step('blur',async()=>{
  await begin();await tap(false);await to(.2);await page.evaluate(()=>dispatchEvent(new Event('blur')))
  const blur=hold('blur',await to(.5));await page.evaluate(()=>dispatchEvent(new Event('focus')))
  assert(!events(blur,'contact').length&&events(blur,'cancel').length===1&&!blur.lanes[0].grants.length)
 })
 await step('power',async()=>{
  await begin();await tap(false);await to(.3);await page.evaluate(()=>walk.doorQA.power(false))
  const dark=hold('power',await to(.45))
  assert(!events(dark,'sound').length&&dark.lanes[0].lamp==='dark'&&!dark.lanes[0].grants.length&&events(dark,'refusal')[0].reason==='Offline')
  await picture(page,out,'gate-dark','gate')
 })
 await step('obstructed',async()=>{
  await begin();await tap(false);await to(.3)
  await page.evaluate(()=>{const aim=walk.doorQA.pose().reader.aim;walk.doorQA.obstruction('crate',[aim[0],aim[1]+.25,aim[2]])})
  const blocked=hold('obstructed',await to(.45));await page.evaluate(()=>walk.doorQA.obstruction('none'))
  assert(events(blocked,'miss').length===1&&!blocked.lanes[0].grants.length&&blocked.lanes.every(l=>!l.q))
 })
 await step('missing',async()=>{
  await begin();await page.evaluate(()=>{trial.card={credential:'missing',paid:true}});await tap(false)
  const empty=hold('missing',await to(.45))
  assert(empty.cards===0&&!events(empty,'contact').length&&events(empty,'refusal')[0].reason==='No WatCard'&&!empty.lanes[0].grants.length)
 })
 await step('held',async()=>{
  await begin();await key(true);await to(1);await key(false)
  const held=hold('held',await to(5.33)),late=hold('expired',await to(5.37))
  assert.equal(events(held,'commit').length,1);assert.equal(held.lanes[0].grants.length,1)
  assert.equal(late.lanes[0].grants.length,0);assert.equal(events(late,'expired').length,1);assert.equal(late.visits.length,0)
 })
 await step('reload',async()=>{
  await page.reload();await ready();await install()
  const fresh=hold('reloaded',await page.evaluate(()=>({visits:athleticsQA.visits().length,grants:(walk.doorQA?.pose().leaves??[]).flatMap(l=>l.grants??[]).length})))
  assert.deepEqual(fresh,{visits:0,grants:0})
 })
 // Two desks ask at once for the same person. PAC goes first.
 await step('desk',async()=>{
  const desk=await page.evaluate(()=>{
   const qa=athleticsQA,{instant,revision:expected}=qa.snapshot(),actor='p0001',c=(receipt,subject,at,more)=>({receipt,expected,instant:at,actor,subject,...more})
   const both=qa.verifyAtDesk([c('desk/pac','pac',instant,{verified:true}),c('desk/cif','cif',instant,{verified:true})])
   const cross=qa.cross(c('desk/cross','pac',instant+1000,{side:1,admitted:true}))
   walk.update(1/60);walk.things.flush()
   return {both,cross,exceptions:qa.exceptions()}
  })
  assert.deepEqual(desk.both.map(r=>[r.status,r.reason??null]),[['accepted',null],['refused','exception']]);assert.equal(desk.cross.status,'accepted');assert.equal(desk.exceptions.length,1)
  await page.reload();await ready();await install()
  const after=await page.evaluate(()=>{
   const qa=athleticsQA,{instant,revision:expected}=qa.snapshot(),ask=(receipt,at)=>qa.verifyAtDesk({receipt,expected,instant:at,actor:'p0001',subject:'cif',verified:true})
   return {kept:qa.exceptions().length,again:ask('desk/later',instant+5000),term:ask('desk/winter',Date.parse('2027-01-12T18:00Z'))}
  })
  hold('desk',{...desk,after})
  assert.equal(after.kept,1);assert.equal(after.again.reason,'exception');assert.equal(after.term.status,'accepted')
 })
 // The reload left the player elsewhere. Measure the budget back at the reader.
 await begin()
 return {cases:Object.keys(rows),faults}
}
export async function fieldReplay({page,out}){
 const result=await page.evaluate(()=>{
  const at=s=>Date.parse(s),{replay,town,draw}=athleticsQA,court='2026-10-06/pac-main/basketball/720',t=at('2026-10-06T17:00Z')
  const fixture=(instant,options)=>{
   const clock=walk.clockQA.create(instant),r=replay(clock,options),{service:s}=r
   let n=0
   s.bind('watcard',{credential:()=>({credential:'valid',paid:true})})
   s.bind('routes',{route:()=>30})
   const ask=(actor,subject,when,more={})=>({receipt:'q/'+ ++n,expected:s.snapshot().revision,instant:when,actor,subject,...more})
   return {...r,clock,ask,row:(id,when)=>s.snapshot(when).sessions.find(r=>r.id===id)}
  }
  const fill=(tie)=>{
   const f=fixture(t),{service:s,ask,row,people}=f,ids=Array.from({length:20},(_,i)=>'adult-'+String(i+1).padStart(3,'0'))
   for(const id of [...ids,'player'])s.cross(ask(id,'pac',t,{side:1,admitted:true}))
   const first=ids.slice(0,19).map(id=>s.enterSession(ask(id,court,t)).status)
   const last=tie?s.enterSession([ask('player',court,t+250),ask(ids[19],court,t+250)]).reverse():[s.enterSession(ask(ids[19],court,t+250)),s.enterSession(ask('player',court,t+500))]
   const full=row(court,t+1000).present,leave=ask(ids[0],court,t+2000)
   const released=[s.leave(leave).status,s.leave(leave).status],less=row(court,t+2000).present
   const admitted=s.enterSession(ask('player',court,t+2000)).status
   const out={first,last:last.map(r=>[r.status,r.reason??null]),full,released,less,admitted,end:row(court,t+2000).present,serial:people.serial('warriors-athletics-schedule')}
   s.stop();return out
  }
  const course=()=>{
   const early=at('2026-10-06T15:00Z'),{service:s,ask,people,clock}=fixture(early),id='adult-001',key=court+'/'+id
   const reserve=s.reserve(ask(id,court,early)).status
   people.commit('uw-course-timetable',people.serial('uw-course-timetable')+1,{[id]:people.get(id).revision},[{kind:'assignment',id,value:{provider:'uw-course-timetable',key:'course',start:early/60000+40,end:early/60000+120,primary:true,duty:'class',place:'MC'}}])
   clock.skip({owner:'qa',id:'depart',reason:'wait',untilMs:at('2026-10-06T15:31Z')})
   const plans=Object.keys(people.get(id).values).filter(k=>k.includes('commitment')).length
   const out={reserve,released:s.released().map(r=>r.reason),plans,active:people.fact(id,'warriors-athletics-schedule',key,'commitment').active,holds:s.status().holds}
   s.stop();return out
  }
  const guest=()=>{
   const {service:s,ask,people}=fixture(t),before=people.serial('warriors-athletics-schedule'),game=s.league('2026-10-06').rows.find(r=>r.division.endsWith('/Basketball')&&r.round===4)
   const out={status:s.reserve(ask('guest/a/1',game.id,t,{team:'a'})).status,writes:people.serial('warriors-athletics-schedule')-before,known:!!people.get('guest/a/1')}
   s.stop();return out
  }
  const joint=()=>{
   const {service:s}=fixture(t),book=(expected,id,ground,capacity,start=t)=>s.amend({receipt:id,provider:'columbia-icefield',expected,instant:t,id,booking:{id,date:'2026-10-06',ground,sport:'volleyball',kind:'league',start,end:start+3600000,capacity,source:'qa',estimated:false}})
   const locks=()=>['cif-gym-1','cif-gym-2'].filter(g=>s.slots(g,t,t+60000).some(r=>r.id==='pair')).length
   book(0,'taken','cif-gym-2',18,t-1800000);book(1,'pair','cif-pair',38)
   const occupied=locks();s.amend({receipt:'free',provider:'columbia-icefield',expected:2,instant:t,id:'taken',cancel:'moved'})
   const out={occupied,free:locks()};s.stop();return out
  }
  const leagues=()=>{
   const c=walk.clockQA.create(t),rows=draw(c,2026,'fall',[]).rows,of=name=>rows.filter(r=>r.division.endsWith('/'+name))
   const winter=draw(c,2027,'winter',[]).rows
   return {templates:[...new Set(rows.map(r=>r.division.split('/')[1]))],basketball:of('Basketball').filter(r=>r.round<7).map(r=>r.date),
    pool:rows.concat(winter).filter(r=>r.ground==='pac-pool'&&r.date>='2026-11-16').length,indoor:winter.filter(r=>r.sport==='soccer'&&r.ground==='field-house').length}
  }
  const venues=()=>{
   const {service:s,log}=fixture(t),grounds=s.ready.grounds.map(g=>[g,s.slots(g,at('2026-10-05T04:00Z'),at('2026-10-12T04:00Z')).length]),amenities=s.ready.amenities.map(g=>[g,s.slots(g,at('2026-10-05T04:00Z'),at('2026-10-12T04:00Z')).length])
   const owners=[...new Set(log.map(r=>r.owner))]
   const ice=s.day('2026-10-07').accepted.filter(r=>r.ground==='icefield').map(r=>[r.sport,r.start,r.end])
   const pitch=s.snapshot().sessions.find(r=>r.ground==='playing-field-2')
   s.reportReady({receipt:'goals',provider:'feridun-hamdullahpur-field-house',expected:0,instant:t,id:'field-house',ready:{ready:false,reason:'equipment'}})
   const waiting=s.snapshot().sessions.find(r=>r.ground==='field-house')
   s.reportReady({receipt:'set',provider:'feridun-hamdullahpur-field-house',expected:1,instant:t,id:'field-house',ready:{ready:true}})
   const ready=s.snapshot().sessions.find(r=>r.ground==='field-house')
   const out={grounds,amenities,owners,ice,pickup:pitch&&[pitch.sport,pitch.open,pitch.release===pitch.end],equipment:[waiting?.reason,ready?.reason],bookings:log.filter(r=>r.kind==='booking').length,unbound:s.unbound()}
   s.stop();return out
  }
  const skip=()=>{
   const noon=at('2026-10-03T16:00Z'),{service:s,log,clock,people}=fixture(noon),request={owner:'qa',id:'afternoon',reason:'wait',untilMs:at('2026-10-03T21:00Z')}
   const first=clock.skip(request).status,again=clock.skip(request).status,sounds=()=>log.filter(r=>r.kind==='cue'&&r.value[0].id.startsWith('warriors-9409/')).length
   const receipts=x=>x.cues().filter(c=>c.id==='warriors-9409/2026-10-03/kickoff').length
   const before={first,again,receipts:receipts(s),sounds:sounds(),fans:s.session('warriors-9409').fans.target}
   const saved=s.save();s.stop()
   const next=replay(clock,{saved,people});next.service.update()
   const out={...before,restart:{receipts:receipts(next.service),sounds:next.log.filter(r=>r.kind==='cue').length,fans:next.service.session('warriors-9409').fans.target}}
   next.service.stop();return out
  }
  const faults=()=>{
   const base=town(t),{service:s,ask,clock}=fixture(t,{people:Object.create(base,{commit:{value:()=>({status:'invalid'})}})})
   const frame=()=>JSON.stringify(s.snapshot(t).sessions.map(r=>[r.id,r.present,r.confirmed,r.status]))
   const before=frame(),stale=s.cross({...ask('player','pac',t,{side:1,admitted:true}),expected:9}).status
   const same=before===frame()
   const later=at('2026-10-06T19:00Z')
   const refused=s.reserve(ask('adult-001','2026-10-06/pac-main/basketball/960',t)).status,kept=s.status()
   const final=frame();s.stop();const changes=[],last=final===frame()
   const off=s.bind('late',c=>changes.push(c)),late=s.cross(ask('player','pac',later,{side:1,admitted:true})).status
   clock.skip({owner:'qa',id:'after',reason:'wait',untilMs:later});off()
   return {stale,same,last,refused,kept,late,changes:changes.length,visits:s.visits().length,access:s.access('player','pac',t).credential,serial:base.serial('warriors-athletics-schedule')}
  }
  const cases={arrival:()=>fill(false),tie:()=>fill(true),course,guest,joint,leagues,venues,skip,faults,live:()=>athleticsQA.unbound()}
  return Object.fromEntries(Object.entries(cases).map(([name,run])=>{try{return [name,run()]}catch(error){return [name,{error:error.stack.slice(0,600)}]}}))
 })
 writeFileSync(join(out,'field-transactions.json'),JSON.stringify(result,null,2))
 const {arrival,tie,course,guest,joint,leagues,venues,skip,faults:bad}=result,faults=[]
 const step=(name,fn)=>{try{fn()}catch(error){faults.push(name+': '+(result[name]?.error??error.message))}}
 for(const name of ['arrival','tie'])step(name,()=>{
  const r=result[name]
  assert(r.first.every(s=>s==='accepted')&&r.first.length===19);assert.deepEqual(r.last,[['accepted',null],['refused','full']])
  assert.deepEqual([r.full,r.released,r.less,r.admitted,r.end],[20,['accepted','accepted'],19,'accepted',20])
 })
 step('course',()=>assert.deepEqual([course.reserve,course.released,course.plans,course.active,course.holds],['accepted',['unavailable'],1,false,0]))
 step('guest',()=>assert.deepEqual(guest,{status:'accepted',writes:0,known:false}))
 step('joint',()=>assert.deepEqual(joint,{occupied:0,free:2}))
 step('leagues',()=>{
  assert.equal(leagues.templates.length,19);assert.deepEqual(leagues.basketball,['2026-09-17','2026-09-24','2026-10-01','2026-10-08','2026-10-22','2026-10-29'])
  assert.equal(leagues.pool,0);assert(leagues.indoor>0)
 })
 step('venues',()=>{
  assert.equal(venues.grounds.length,26);assert(venues.grounds.every(([,n])=>n>0));assert.equal(venues.amenities.length,6);assert(venues.amenities.every(([,n])=>n>0))
  assert.equal(venues.owners.length,6);assert(venues.bookings>0);assert.deepEqual(venues.pickup,['pickup',true,true]);assert.deepEqual(venues.equipment,['equipment',null])
  const skate=venues.ice.find(r=>r[0]==='skate'),service=venues.ice.find(r=>r[0]==='resurface')
  assert.deepEqual([service[1],service[2]-service[1]],[skate[2],900000])
 })
 step('skip',()=>assert.deepEqual(skip,{first:'complete',again:'complete',receipts:1,sounds:0,fans:0,restart:{receipts:1,sounds:0,fans:0}}))
 step('faults',()=>{
  assert.deepEqual([bad.stale,bad.same,bad.last,bad.late,bad.changes,bad.visits,bad.access,bad.serial],['stale',true,true,'unavailable',0,0,'unrecognised',0])
  assert.equal(bad.kept.writes,1)
 })
 return {result,faults}
}
// Everything drawn in one frame, so a difference can be named.
const drawn=(page,view)=>page.evaluate(([eye,look])=>{
 const w=walk,seen=[],c=w.chase.camera.clone()
 c.position.set(...eye);c.lookAt(...look);c.updateMatrixWorld()
 w.update(0);w.render();const {calls,triangles}=w.renderer.info.render
 w.renderer.render(w.scene,c);const far=w.renderer.info.render
 w.scene.traverseVisible(o=>{if(o.isMesh||o.isPoints||o.isLine||o.isSprite)seen.push([o.name||o.parent?.name||o.type,o.material?.name||o.material?.type||'',o.geometry?.index?.count??o.geometry?.attributes.position?.count??0].join('|'))})
 return {counts:[calls,triangles,far.calls,far.triangles],seen}
},wide[view])
export async function budget({page,out,view,requests}){
 // Arriving somewhere streams its surroundings in. Wait for that before comparing.
 let still=0,last='',settling=[]
 for(let i=0;i<60&&still<8;i++){
  const now=JSON.stringify([(await drawn(page,view)).counts,requests().length])
  still=now===last?still+1:0;if(now!==last)settling.push(now);last=now
  await new Promise(done=>setTimeout(done,250))
 }
 const before=requests().length,start=await drawn(page,view),on=await cost(page,view),end=await drawn(page,view)
 const off=await page.evaluate(([eye,look])=>{
  athleticsQA.stop()
  const w=walk,c=w.chase.camera.clone();c.position.set(...eye);c.lookAt(...look);c.updateMatrixWorld()
  w.update(0);w.render();const {calls,triangles}=w.renderer.info.render;w.renderer.render(w.scene,c);const far=w.renderer.info.render
  return [calls,triangles,far.calls,far.triangles]
 },wide[view])
 // The second figure is one uncached reading, as happens once a minute. It has no budget of its own.
 const row={on:on.on,off,p95:p95(on.busy,on.base),minute:on.minutes.sort((a,b)=>a-b)[56],requests:requests().slice(before),settling,
  added:end.seen.filter(x=>!start.seen.includes(x)),removed:start.seen.filter(x=>!end.seen.includes(x))}
 writeFileSync(join(out,view+'-budget.json'),JSON.stringify(row,null,2))
 console.log(view,JSON.stringify(row))
 assert.deepEqual(row.on,row.off);assert.deepEqual(row.requests,[]);assert(row.p95<=1)
 return row
}
export {picture}
