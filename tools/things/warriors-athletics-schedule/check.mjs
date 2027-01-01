import {withViewBuild} from '../../build.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {isAbsolute,join,relative} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {budget,fieldReplay,gateReplay,picture} from './attendance.mjs'
const [, ,stage,out]=process.argv
assert(['1','2'].includes(stage)&&isAbsolute(out)&&relative('.',out).startsWith('../'))
mkdirSync(out,{recursive:true})
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  async function open(epoch){
   const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1}),log=[]
   page.on('pageerror',e=>console.error(e.message))
   page.on('console',m=>{if(m.type()==='error'&&log.length<5){log.push(m.text().slice(0,450));console.error(log.at(-1))}})
   await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
   await page.clock.setFixedTime(new Date(epoch))
   await page.addInitScript(()=>{
    window.__take={}
    let s=12345
    Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
    const raf=requestAnimationFrame.bind(window)
    window.requestAnimationFrame=f=>raf(t=>{window.walk?.freeze();f(t)})
   })
   await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
   const ready=()=>page.waitForFunction(()=>window.walk?.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:120000})
   await ready()
   return {page,log,ready}
  }
  for(const field of process.env.ONLY?[process.env.ONLY==='field']:[true,false]){
   const {page,log,ready}=await open(Date.parse('2026-10-06T17:00Z'))
   if(stage==='2'){
    const prepare=(target=page)=>target.evaluate(async legacy=>{
     const w=walk
     await w.things.ready;await document.fonts.ready
     if(!window.athleticsQA?.ready)throw Error(JSON.stringify(w.things.trace().filter(r=>r.error)).slice(0,1100))
     w.freeze();w.chase.distance=2.7
     if(legacy){w.materialQA.mode({legacy:true});w.renderer.shadowMap.enabled=false}
    },!!process.env.LEGACY)
    await prepare()
    await page.evaluate(async({field,t})=>{
     const w=walk,[x,z,a,b]=field?[-612.273,-451.815,.45477,.09]:[-284.7180157543348,-263.9083796689867,1.32,.51]
     w.clockQA.pin(t,'Clear')
     if(!await w.go(x,z,a,b))throw Error('travel')
     await w.rooms.active?.ready
     w.chase.place(a,b);w.update(0,true)
     for(let i=0;i<12;i++)w.update(1/120)
    },{field,t:Date.parse(field?'2026-10-03T17:00Z':'2026-10-06T17:00Z')})
    const requests=[]
    page.on('request',r=>{requests.push(new URL(r.url()).pathname)})
    const view=field?'field':'gate',input={page,out,view,requests:()=>requests,ready:async()=>{await ready();await prepare()}}
    // Measure the budget even when a case fails, then report the failure.
    const faults=[]
    if(field){
     await picture(page,out,'field','field')
     const {result,faults:found}=await fieldReplay(input)
     console.log('field',JSON.stringify([result.arrival.last,result.tie.last,result.joint,result.skip,result.live]));faults.push(...found)
    }else{
     const gate=await gateReplay(input)
     console.log('gate',gate.cases.join(' '));faults.push(...gate.faults)
     const winter=await open(Date.parse('2026-12-26T18:00Z'))
     await prepare(winter.page)
     const shut=await gateReplay({...input,page:winter.page,shut:true})
     faults.push(...shut.faults,...winter.log);await winter.page.close()
    }
    await budget(input)
    assert.deepEqual(faults,[])
    assert.deepEqual(log,[]);await page.close();continue
   }
   const result=await page.evaluate(async({field,legacy})=>{
    const w=walk
    await w.things.ready;await document.fonts.ready
    const qa=window.athleticsQA
    if(!qa?.ready)throw Error(JSON.stringify(w.things.trace().filter(r=>r.error)).slice(0,1100))
    w.freeze();w.chase.distance=2.7
    if(legacy){w.materialQA.mode({legacy:true});w.renderer.shadowMap.enabled=false}
    const [x,z,a,b]=field?[-612.273,-451.815,.45477,.09]:[-284.7180157543348,-263.9083796689867,1.32,.51]
    const t=Date.parse(field?'2026-10-03T17:00Z':'2026-10-06T17:00Z')
    w.clockQA.pin(t,'Clear')
    if(!await w.go(x,z,a,b))throw Error('travel')
    await w.rooms.active?.ready
    w.chase.place(a,b);w.update(0,true)
    for(let i=0;i<12;i++)w.update(1/120)
    const cam=w.chase.camera
    if(!field){
     for(let i=0;i<16&&w.doorQA.pose().offered!=='Tap card';i++){
      cam.updateMatrixWorld()
      const p=cam.position.clone().set(-285.2090680367879,6.07704,-264.26944566835186).project(cam)
      w.chase.place(w.chase.yaw-.58*Math.atan(.95*p.x),w.chase.pitch-.58*Math.atan(.53*p.y))
      w.update(0,true);w.update(1/120)
     }
    }
    w.render()
    const records=[],consumer=[]
    const off=qa.bind('replay',e=>consumer.push({instant:e.instant,count:e.next.sessions.length,cause:e.cause}))
    const read=(s,instant,env={})=>{
     // These checks pin the estimated timetable. Posted sessions have their own tests.
     const result=qa.queryAt(instant,{inferred:true,...env}).sessions
     records.push({seconds:s,instant,rows:result})
     return result
    }
    const at=iso=>Date.parse(iso+'Z')
    const find=(rows,id)=>rows.find(r=>r.fixtureId===id)
    const opened=(rows,g)=>rows.find(r=>r.ground===g&&r.open)
    let evidence
    if(field){
     const ledger=qa.season(2026)
     const football=read(1,t).filter(r=>r.fixtureId==='warriors-9409')
     const home=read(2,at('2026-09-19T17:00')).filter(r=>r.fixtureId==='warriors-9407')
     const id='warriors-9409',ends={[id]:t+180*60000}
     const targets=[-30,-15,0,195,210].map((m,i)=>find(read(i,t+m*60000,{ends}),id)?.fans.target??0)
     const sold=find(read(2,t,{ends,peaks:{[id]:5701}}),id)
     const extra=[{id:'skate',date:'2026-10-03',ground:'icefield',resources:['icefield'],sport:'skate',kind:'drop-in',
      start:t-3600000,end:t+3600000,capacity:60,source:'qa',estimated:false}]
     const storm=read(5,t,{storm:true,extra}),clear=read(6,t,{storm:false,extra})
     evidence={ledger,football,home,targets,sold,storm:find(storm,id),ice:opened(storm,'icefield'),clear:clear.filter(r=>r.fixtureId===id&&r.open)}
    }else{
     const pair=(rows,g='pac-pool',h='pac-main')=>[opened(rows,g)?.target??null,opened(rows,h)?.target??null]
     const nov=read(2,at('2026-11-16T18:00')),fitness=['19:59','20:00'].map(h=>pair(read(3,at('2027-01-04T'+h)),'pac-fitness','cif-fitness'))
     const york=find(read(4,at('2026-10-10T00:00')),'warriors-9547')
     const early=find(read(5,at('2026-10-30T22:30')),'warriors-9481')
     const ends={'warriors-9481':at('2026-10-30T23:36')}
     const delayed=read(5,at('2026-10-30T23:33'),{ends}).filter(r=>r.ground==='pac-main')
     evidence={offer:w.doorQA.pose().offered,first:pair(read(0,t)),end:pair(read(1,t+3600000)),nov:pair(nov),
      closure:nov.find(r=>r.ground==='pac-pool')?.reason,fitness,york,early,delayed}
    }
    off()
    return {evidence,records,consumer,ready:qa.ready,pose:w.info(),legacy}
   },{field,legacy:!!process.env.LEGACY})
   const name=field?'field':'gate'
   writeFileSync(join(out,name+'.json'),JSON.stringify({...result,log},null,2))
   console.log(name,result.pose,result.evidence.offer)
   await page.screenshot({path:join(out,name+'.jpg'),quality:95})
   const wide=await page.evaluate(field=>{
    const w=walk,c=w.chase.camera.clone()
    c.position.set(...(field?[-600,48,-421]:[-282.71067554459586,7.15,-262.1933580124572]))
    c.lookAt(...(field?[-622.376,16.271,-472.477]:[-285.2090680367879,6.04,-264.26944566835186]))
    c.updateMatrixWorld()
    w.renderer.render(w.scene,c)
    return w.renderer.domElement.toDataURL('image/jpeg',.95).split(',')[1]
   },field)
   writeFileSync(join(out,name+'-wide.jpg'),Buffer.from(wide,'base64'))
   await page.close()
   const e=result.evidence
   if(field){
    assert.equal(result.ready.edition,'2026-12-19')
    assert.equal(new Set(result.ready.grounds).size,26)
    assert.equal(new Set(e.ledger.map(r=>r.fixtureId)).size,132)
    assert.deepEqual(['pac-main','pac-pool','icefield','warrior-field','playing-field-1','cif-grounds'].map(g=>e.ledger.filter(r=>r.ground===g).length),[47,2,30,25,10,1])
    assert.equal(e.ledger.filter(r=>r.roster.length===2).length,131)
    assert.equal(e.ledger.length,132);assert.equal(e.ledger.filter(r=>r.kind==='external').length,17)
    assert.deepEqual(e.ledger.filter(r=>r.kind==='gathering').map(r=>r.resources),[[]])
    assert.equal(e.football.length,1)
    const [r]=e.football
    assert.equal(r.kickoff,Date.parse('2026-10-03T17:00Z'));assert.deepEqual(r.roster.map(a=>a.length),[22,22])
    assert.equal(r.fans.present,0);assert.equal(r.fans.peak,600)
    assert.deepEqual(e.home.map(r=>r.kickoff),[Date.parse('2026-09-19T17:00Z')])
    assert.deepEqual(e.targets,[0,300,600,300,0]);assert.deepEqual(e.sold.fans.areas,[1700,3000,1000]);assert.equal(e.sold.fans.excess,1)
    assert.equal(e.storm.status,'suspended');assert.equal(e.storm.remaining,0);assert.equal(e.ice.sport,'skate');assert.equal(e.clear.length,1)
   }else{
    assert.equal(e.offer,'Tap card')
    assert.deepEqual(e.first,[18,15]);assert.deepEqual(e.end,[null,null]);assert.deepEqual(e.nov,[null,15]);assert.equal(e.closure,'mechanical')
    assert.deepEqual(e.fitness,[[60,null],[60,60]])
    assert.equal(e.york.kickoff,Date.parse('2026-10-09T23:03Z'));assert.equal(e.york.fans.peak,200);assert.equal(e.york.end,Date.parse('2026-10-10T01:16Z'))
    assert.equal(e.early.end-e.early.start,90*60000)
    assert.deepEqual(e.delayed.filter(r=>r.open).map(r=>r.fixtureId),['warriors-9481'])
    assert.equal(e.delayed.find(r=>r.fixtureId==='warriors-9501').delay,360000)
   }
  }
 }finally{try{await browser?.close()}finally{server.kill()}}
})
