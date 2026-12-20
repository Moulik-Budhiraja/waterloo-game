import {withViewBuild} from '../../build.mjs'
import {prime,settle} from '../../../src/things/capture-harness/browser.mjs'
import {amber} from '../../../src/things/junction-control-and-signal-timing/fixed.ts'
import {owner} from '../../../src/things/junction-control-and-signal-timing/plan.ts'
import {position,benchmark,compare} from './frames.mjs'
import {prepare,verify2} from './replay.mjs'
import {cases3,prepare3,verify3} from './priority.mjs'
import {stage} from './cases.mjs'
import {chromium} from 'playwright-core'
import {execFileSync,spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,realpathSync,writeFileSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import assert from 'node:assert/strict'

const [flag,n,opt,path]=process.argv.slice(2)
assert(flag==='--through'&&['1','2','3'].includes(n)&&opt==='--out'&&path)
const out=resolve(path)
assert(!out.startsWith(realpathSync('.')+sep))
mkdirSync(out)
const poses=[[430,-208,-Math.atan(2),.22],[498,-247,Math.PI-Math.atan(2),.22]]
const c={seed:713,when:'2026-10-06T13:00:00-04:00',sky:'Clear',pose:poses[0],
 fixtures:{'game-clock':{instant:Date.parse('2026-10-06T17:00:00Z')},'ground-surfaces':{},[owner]:{}},
 wait:['ground-surfaces/ready',owner+'/ready']}
const save=(name,value)=>writeFileSync(join(out,name+'.json'),JSON.stringify(value,null,1))
const image=(name,{jpg,...info})=>{
 writeFileSync(join(out,name+'.jpg'),Buffer.from(jpg,'base64'));return info
}
const near=(v,w,t=.000001)=>assert(Math.abs(v-w)<t,v+' expected '+w)
const audit=JSON.parse(execFileSync(process.execPath,['tools/world/findings/spec-junction-control-and-signal-timing/audit.mjs','--inventory']))
save('legacy',audit)
for(const q of audit.ladder.filter(q=>q.departure===0||q.departure===27)){
 assert.deepEqual(q.wait,[q.departure?0:27,0]);assert.deepEqual(q.override,[0,0])
 assert.equal(q.along,q.departure?'red':'green')
}
assert.deepEqual(audit.hits.filter(x=>x.row===1356).map(x=>x.lane),[8,9,10,11])
assert.deepEqual(audit.hits.find(x=>x.row===1356&&x.lane===9).at,[471.516351,-238.060138])
assert.deepEqual(audit.drivers.slice(0,3).map(x=>x.tick),[1620,1620,1620])
if(n!=='1'){
 assert.equal(audit.westTurns,0)
 assert.deepEqual(audit.westRoutes.map(r=>r.metres),[...Array(8).fill(42.958),null,null,null])
 save('detached',execFileSync(process.execPath,['--test','--test-concurrency=1','tools/things/'+owner+'/demand.test.mjs','tools/things/'+owner+'/live.test.mjs'],{encoding:'utf8'}))
}
if(n==='3'){
 assert.deepEqual(audit.drivers.slice(-4).map(d=>d.tick),[480,600,1,2460])
 assert.deepEqual(audit.rail.map(t=>t.d),[2797.892232,2960.151852,2791.766324])
 save('rail-tests',execFileSync(process.execPath,['--test','--test-concurrency=1','tools/things/'+owner+'/coverage.test.mjs','tools/things/'+owner+'/rail.test.mjs'],{encoding:'utf8'}))
}
const probes=[[7.029,7.62,1.084],[7.03,7.62,1.084],[0,0,4],[0,7.62,.084]].map(q=>amber(...q))
assert.deepEqual(probes,[true,false,false,false])
const cases={
 phase:[38,42,43,44,45,54,54.5,65,66,74,78,80],
 walk:[9,10,11,30,34,36,37,52.94,55.2],cancel:[8,9,10],
 9:[30,34,36,37,46],10:[30,34,36,37,46]
}
function verify(kind,{state,result:r,ms:t}){
 const {A,B}=state.view
 const ids={green:0,amber:1,red:2}
 assert.deepEqual(state.lens.map(q=>q[1]),[A,A,A,A,A,A,B,B].map(q=>ids[q]))
 if(kind==='phase'){
  assert.deepEqual(r.waits,[[44,0],[44,0]])
  const a=t<38000||t===80000?'green':t<42000?'amber':'red'
  const b=t<44000||t>=78000?'red':t<74000?'green':'amber'
  assert.deepEqual([A,B,r.ride],[a,b,b])
  assert.equal(r.drive,A==='green')
  assert.equal(r.unknown.status,'unknown');assert(!r.unknown.allowed)
  near(r.bike.at,1305.807855)
  const walk=t<44000||t>=66000?'hand':t<54000?'walk':'flash'
  assert.equal(state.walks[0].walk,walk)
  assert.equal(state.walks[0].digits,walk==='flash'?Math.ceil((66000-t)/1000):null)
  assert.equal(r.entry,walk==='walk'&&t>=45000)
  assert.equal(r.gate.walk,walk==='walk')
  assert.equal(r.action,r.entry?'follow':'wait')
  if(t===44000)assert(r.gate.conflict)
  if(t===43000||t===45000)assert.equal(r.cycleEntry,t===45000)
 }else if(kind==='walk'){
  if(t===0)assert.equal(state.walks[0].walk,'walk')
  if(t===9000)assert.equal(r.decision,'follow')
  if(t===10000)assert(!r.second)
  if(t>=11000&&t<=37000)near(r.travel,2.5)
  if(t>=36000&&t<52940)assert(!r.main&&r.reserved&&A==='red')
  if(t>=52940)assert(r.main&&!r.reserved&&A==='green')
  if(t===55200){assert(r.driver>0);assert.equal(r.events.filter(e=>e==='cleared').length,1)}
 }else if(kind==='cancel'){
  if(t>=8000)assert.equal(r.status,'cancelled')
  assert(!r.events.includes('entered'))
 }else{
  near(r.start,kind==='9'?868.434:1849.335931)
  if(t<37000){assert.equal(r.s,r.start);assert(!r.allowed)}
  if(t===36000)assert.equal(r.lamp,'green')
  if(t>=37000){assert.equal(r.first[0],2220);near(r.first[1],1.5/3600)}
  if(t===46000)assert.equal(r.entries,1)
 }
}
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,PORT:'0',HOST:'127.0.0.1'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const url=(await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Server stopped')})]))[0].toString().match(/http:.+\//)[0]
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal']})
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:'America/Toronto'})
  const errors=[]
  page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
  await page.addInitScript(()=>window.realNow=performance.now.bind(performance))
  await page.addInitScript(prime,c)
  async function evaluate(fn,arg){
   let timeout
   try{return await Promise.race([page.evaluate(fn,arg),new Promise((_,fail)=>timeout=setTimeout(()=>fail(Error('Stalled asset')),180000))])}
   finally{clearTimeout(timeout)}
  }
  await page.goto(url+'?qa',{timeout:180000})
  await page.waitForFunction(()=>{
   if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
   return window.walk?.navigation?.ready&&walk.junctionQA?.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
  },null,{timeout:180000})
  console.log('Ready',await evaluate(settle,c))
  const bench=await evaluate(benchmark)
  console.log(bench);assert.deepEqual(bench.before,bench.after);assert(bench.p95<=1)
  save('stats',{probes,bench})
  for(const [index,pose] of [...poses,poses[0]].entries()){
   const setup=await evaluate(position,{pose,index})
   console.log('pose',index,setup)
   const {off,on,full,aspects}=await evaluate(compare)
   const draws=[off,on,full].map((v,k)=>image(index+'-detail-'+k,v))
   save(index+'-draws',{setup,draws,aspects})
   console.log('cost',draws)
   for(const v of [on,full]){
    assert.equal(v.calls,off.calls);assert.equal(v.triangles,off.triangles);assert(v.max<=2)
   }
   for(const [kind,stamps] of Object.entries(cases)){
    await evaluate(stage,kind)
    const frames=[]
    for(const ms of [0,...stamps.flatMap(s=>[Math.round(s*1000)-1,Math.round(s*1000)])]){
     const row=image([index,kind,ms].join('-'),await evaluate(ms=>sample(ms),ms))
     frames.push(row);verify(kind,row)
    }
    const trace=await evaluate(()=>walk.junctionQA.trace())
    save(index+'-'+kind,{frames,trace});console.log(index,kind,'passed')
    assert.deepEqual(errors,[])
   }
  }
  if(n!=='1'){
   for(const district of ['phillip','rain','west',...n==='3'?['caroline']:[]]){
    const west=district==='west',rain=district==='rain',when=Date.parse(rain?'2026-10-06T17:00:00-04:00':c.when)
    const caroline=district==='caroline',site=caroline?'caroline':west
    const both=caroline?[[1349.6,640.77,-2.14,.2],[1377.6,629.04,1.35,.2]]:west?[[37.79,678.37,-.395,.22],[51.32,602.14,Math.PI-.395,.22]]:poses
    const cases=caroline?cases3:west?{fixed:[38,42,44,74,78,80],peak:[50,54,56,94,98,100],
     channel0:[1,2],channel1:[1,2],channel2:[1,2],advance:[5,8,9],front:[1,5],protected:[5,9,11],lead:[5,9,11,16],
     damage:[1,1.5,2,3,4,6],occupied:[1,2,3,4,6,7,9]}:rain?{side:[1,50,54,56,64,68,70]}:
     {rest:[44,70],side:[1,38,42,44,52,56,58],withdraw:[1,2,44,70],miss:[1,44,70],bike:[1,44,52,58],full:[1,8,12,14],failed:[44,74,80,124]}
    const bench=await evaluate(benchmark,site)
    assert.deepEqual(bench.before,bench.after);assert(bench.p95<=1)
    save(district+'-stats',bench)
    for(const [index,pose] of [...both,both[0]].entries()){
     const label=district+'-'+index
     await evaluate(({when,rain})=>{
      walk.clockQA.pin(when,rain?'Rain':'Clear')
      walk.junctionQA.pin(when);walk.junctionQA.west.pin(when)
     },{when,rain})
     const setup=await evaluate(position,{pose,index,west,caroline})
     if(caroline){
      const rows=await evaluate(()=>walk.junctionQA.audit())
      assert.equal(rows.flatMap(r=>r.heads).length,198)
      assert.equal(rows.flatMap(r=>r.roads).length,125)
      save(label+'-sites',rows)
     }
     console.log(label,setup)
     const observed=await evaluate(()=>[walk.waterloo.value.sky,walk.waterloo.value.minute])
     assert.deepEqual(observed,rain?['Rain',1020]:['Clear',780])
     for(let run=0;run<2;run++){
      const {off,on,full,aspects}=await evaluate(compare,site)
      const draws=[off,on,full].map((v,k)=>image(label+'-detail-'+run+'-'+k,v))
      save(label+'-draws-'+run,{setup,draws,aspects,observed})
      for(const v of [on,full]){
       assert.equal(v.calls,off.calls);assert.equal(v.triangles,off.triangles);assert(v.max<=2)
      }
     }
     for(const [kind,stamps] of Object.entries(cases)){
      const peak=rain||kind==='peak'
      await evaluate(caroline?prepare3:prepare,{kind,west,peak,when})
      const frames=[]
      for(const ms of [0,...stamps.flatMap(s=>[s*1000-1,s*1000])]){
       const row=image([label,kind,ms].join('-'),await evaluate(ms=>sample(ms),ms))
       frames.push(row);if(caroline)verify3(assert,kind,row);else verify2(assert,kind,row,west,peak)
      }
      const trace=await evaluate(site=>(site==='caroline'?walk.junctionQA.caroline:site?walk.junctionQA.west:walk.junctionQA).trace(),site)
      save(label+'-'+kind,{frames,trace});console.log(label,kind,'passed')
      assert.deepEqual(errors,[])
     }
    }
   }
  }
  // Repeat the same free-roam control against both indications, then leave
  // the area. These are actual keyboard events and ordinary game updates.
  for(const [group,rain] of [[0,false],[1,false],[0,true]]){
   const when=Date.parse(rain?'2026-10-06T17:00:00-04:00':c.when),name='input-'+group+(rain?'-rain':'')
   await evaluate(async({group,rain,when,actuated})=>{
    const j=walk.junctionQA
    walk.clockQA.pin(when,rain?'Rain':'Clear')
    const before=actuated&&group?44000:0
    j.pin(when-before)
    if(actuated)j.setPlan(0,{mode:j.service.plan.mode,peak:rain})
    else j.reset(group)
    j.request('cross:1356','player')
    if(before)j.advanceTo(before)
    j.freezeActors(false)
    if(!await walk.go(468.41,-244.42,Math.atan2(-9.71,-19.88),.22))throw Error('Rejected approach')
    walk.update(0,true)
   },{group,rain,when,actuated:n!=='1'})
   await page.keyboard.down('w')
   const held=await evaluate(()=>{
    for(let i=0;i<60;i++)walk.update(1/60)
    return {x:walk.p.x,z:walk.p.z,events:walk.junctionQA.trace(),state:walk.junctionQA.inspect(),minute:walk.waterloo.value.minute,sky:walk.waterloo.value.sky}
   })
   await page.keyboard.up('w')
   assert(Math.hypot(held.x-468.41,held.z+244.42)>1)
   assert.equal(held.events.filter(e=>e.event==='violation').length,group?0:1)
   if(n!=='1'){
    assert.equal(held.state.view.mode,'semi')
    assert.equal(held.state.view.band,rain?'peak':'off')
    assert.equal(held.state.walks[0].walk,group?'walk':'hand')
   }
   assert.equal(held.minute,rain?1020:780)
   assert.equal(held.sky,rain?'Rain':'Clear')
   assert.equal(held.state.view.instant,when+1000)
   image(name,await evaluate(()=>{
    walk.render()
    return {jpg:walk.renderer.domElement.toDataURL('image/jpeg',.95).split(',')[1]}
   }))
   const away=await evaluate(async pose=>{
    if(!await walk.go(...pose))throw Error('Relocation failed')
    walk.update(0,true)
    return walk.junctionQA.inspect()
   },poses[group])
   assert.equal(away.occupied.length,0)
   save(name,{held,away})
  }
  assert.deepEqual(errors,[])
  await evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pagehide')))
  await page.close()
 }finally{
  try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill('SIGTERM');await done}}
 }
})
