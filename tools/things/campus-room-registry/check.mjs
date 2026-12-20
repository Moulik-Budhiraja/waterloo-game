import {mkdirSync,realpathSync,writeFileSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {build} from 'esbuild'
import {withViewBuild} from '../../build.mjs'
import {prime,settle,boundary} from '../../../src/things/capture-harness/browser.mjs'
import {difference} from '../capture-harness/compare.mjs'
import {heapBytes,percentile} from '../performance-budget/passes.mjs'
import {consumers,squares} from './consumer-cases.mjs'
import {verifyCensus} from './replays.mjs'
import {roomProbe} from './roomProbe.mjs'
import {frozen} from './observations.mjs'
import {parents,reconcile} from './import.mjs'
import {install} from './release.mjs'

const [dest,profile,mode,diagnostic]=process.argv.slice(2)
assert(!diagnostic||diagnostic==='--pair'&&['player','wide'].includes(mode),'Unknown diagnostic')
assert(!profile||['desktop','phone','both'].includes(profile),'Unknown device')
assert(!mode||['travel','unavailable','cases','memory','performance','budget','player','wide','verify','final'].includes(mode),'Unknown mode')
const out=resolve(dest)
assert(!(out+sep).startsWith(realpathSync('.')+sep))
mkdirSync(out,{recursive:true})
assert(!(realpathSync(out)+sep).startsWith(realpathSync('.')+sep))
const payload=reconcile(await parents(),frozen())
const draft=join(out,'draft')
const reader=install(draft,payload,{test:true})
const {revision,report}=reader
const proof=(!mode||['cases','verify','final'].includes(mode))?await verifyCensus(payload,reader,draft):null
assert.deepEqual(report.observations.matches,{equal:104,different:11,unmatched:18})
assert.equal(report.observations.indoor,127)
const meter=(await build({entryPoints:['tools/things/performance-budget/meter.mjs'],bundle:true,write:false,
 format:'iife',globalName:'budget'})).outputFiles[0].text
const save=(key,value)=>writeFileSync(join(out,key+'.json'),JSON.stringify(value)+'\n')

async function enter({pose}){
 const [x,z,yaw,pitch]=pose
 const r=walk.rooms.load(walk.plan.layouts.find(l=>l.b.ref==='DC'),1)
 await r.ready
 walk.rooms.enter(r)
 walk.p.teleport(x,3.965,z,yaw)
 walk.chase.place(yaw,pitch)
 walk.update(0,true)
 await __take.drain()
 walk.render()
 await document.fonts.ready
 const {blocked,wet}=walk.info()
 const screen=r.screens.map(s=>s.owner).sort()
 const camera=walk.chase.camera.position.toArray()
 const title=walk.rooms.title(walk.p),prompt=document.querySelector('#act')?.innerText
 const gl=walk.renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
 const gpu=ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
 const result={gpu,blocked,wet,screen,camera,title,prompt,level:r.level,coarse:matchMedia('(pointer:coarse)').matches,
  viewport:[gl.drawingBufferWidth,gl.drawingBufferHeight],trace:probe.trace()}
 if(blocked||wet||!walk.things.ready||!walk.p.grounded||title!=='DC 1350'||!screen.includes('DC 1350')||
    !screen.includes('DC 1351')||walk.rooms.active!==r||walk.life.seat)throw Error('Bad pose '+JSON.stringify(result))
 window.wide=tick=>{
  const c=walk.chase.camera,backup=c.clone()
  c.fov=93
  c.position.set(x+.44665*tick/120,7.065,z+.89471*tick/120)
  c.lookAt(9.19947,3.965,-338.78755)
  c.updateProjectionMatrix();c.updateMatrixWorld()
  try{walk.render()}finally{c.copy(backup)}
 }
 return result
}
async function timed({query,wide}){
 const h=query?await probe.query.open(await probe.id('DC')):null
 const before=probe.trace().live.requests
 const times=[],cost=[],draws=[]
 let tick=0,reads=0
 try{
  await new Promise((resolve,reject)=>{
   function frame(){
    times.push(realNow())
    try{
     if(tick===120){resolve();return}
     if(document.hidden||!document.hasFocus())throw Error('Lost focus')
     const start=realNow()
     if(h){
      if(h.find('1350').status!=='found')throw Error('Missing room')
      reads++
     }
     cost.push(realNow()-start)
     if(wide){walk.update(1/60);window.wide(tick+1)}
     else walk.step(1/60)
     const {calls,triangles}=walk.info()
     draws.push([calls,triangles])
     tick++
     requestAnimationFrame(frame)
    }catch(e){reject(e)}
   }
   requestAnimationFrame(frame)
  })
 }finally{h?.release()}
 if(probe.trace().live.requests!==before||probe.trace().live.pages!==0)throw Error('Per-frame request or retention')
 return {times,cost,draws,reads}
}

async function trial(browser,url,c,key,baseline,job,memory=false){
 const phone=c.device==='phone',[width,height]=c.viewport
 const context=await browser.newContext({viewport:{width,height},hasTouch:phone,isMobile:phone,deviceScaleFactor:1,
  timezoneId:'America/Toronto',locale:'en-CA'})
 const errors=[]
 let timer
 const gate=async promise=>{
  clearTimeout(timer)
  return Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Timeout '+key)),90000)})])
 }
 try{
  const page=await context.newPage()
  page.setDefaultTimeout(90000)
  page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,180))})
  await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null,stale:false}}))
  const production=key.endsWith('-unavailable')
  if(!production)await page.route('**/assets/things/campus-room-registry/**',r=>{
   const path=new URL(r.request().url()).pathname.split('/campus-room-registry/')[1]
   assert(/^(release|[a-f0-9]{64}\/(manifest|index|[a-f0-9]{64}))\.json$/.test(path))
   return r.fulfill({path:join(draft,path),contentType:'application/json'})
  })
  function fallbackProbe(){
   window.roomProbe=({run})=>{
    window.probe={query:run.service,trace:()=>({live:run.inspect()})}
    return ()=>{delete window.probe}
   }
  }
  await page.addInitScript({content:'window.realNow=performance.now.bind(performance);\n('+prime+')('+JSON.stringify(c)+');\n('+(production?fallbackProbe:roomProbe)+')();\n'+
   (memory?meter+';budget.install("rooms",true)':'')})
  await gate(page.goto(url))
  await gate(page.waitForFunction(()=>{
   if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
   return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
  }))
  await gate(page.evaluate(settle,c))
  const placed=await gate(page.evaluate(enter,c))
  assert(Math.hypot(...placed.camera.map((v,i)=>v-[-3.764,5.589,-332.316][i]))<.002)
  assert.equal(placed.coarse,phone)
  assert.deepEqual(placed.viewport,c.viewport)
  assert(placed.gpu&&!/swiftshader|llvmpipe|software/i.test(placed.gpu))
  const start=await gate(page.evaluate(boundary,{tick:0,views:[]}))
  if(!baseline.initial){
   baseline.initial=start.actors
   save(c.device+(production?'-unavailable':'')+'-initial',start)
   console.log(c.device,JSON.stringify(placed))
  }
  if(!production)await gate(page.evaluate(actors=>probe.replay(actors),baseline.initial))
  const replay=await gate(page.evaluate(boundary,{tick:0,views:[]}))
  assert.equal(difference(replay.actors,baseline.initial),undefined)
  const result=await gate(job(page,gate))
  const final=await gate(page.evaluate(async()=>{
   await __take.drain()
   const {x,y,z,blocked,wet}=walk.info()
   return {x,y,z,blocked,wet,title:walk.rooms.title(walk.p),seat:!!walk.life.seat,
    prompt:document.querySelector('#act')?.innerText,trace:probe.trace()}
  }))
  assert.equal(final.title,'DC 1350')
  assert.equal(final.prompt,placed.prompt)
  assert(!final.blocked&&!final.wet&&!final.seat)
  assert(Math.hypot(final.x-c.pose[0],final.z-c.pose[1])<.001)
  assert.equal(final.trace.live.handles+final.trace.live.pages+final.trace.live.reads,0)
  assert.deepEqual(errors,[])
  save(key,{revision:production?null:revision,placed,result,final})
  return result
 }finally{clearTimeout(timer);await context.close()}
}
// An additional diagnostic in a settled game, outside timed frames. Include
// a stale generation, two pages, held response bytes and a detached result.
// Heap deltas can include other game allocations and garbage collection.
async function overlap(page,gate){
 const cdp=await page.context().newCDPSession(page),samples=[]
 const sample=async phase=>{
  const bytes=heapBytes(await gate(cdp.send('Runtime.getHeapUsage')))
  const trace=await gate(page.evaluate(()=>probe.trace().isolated))
  samples.push({phase,bytes,trace})
 }
 try{
  await gate(page.evaluate(async()=>{
   window.work={a:await probe.id('DC'),b:await probe.id('MC')}
  }))
  await sample('start')
  await gate(page.evaluate(async()=>{
   await probe.restart()
   const {revision,buildings}=probe.current.coverage()
   work.hold=probe.hold(revision+'/'+buildings.find(b=>b.id===work.a).digest+'.json')
   work.stale=probe.current.open(work.a).catch(e=>e.name)
   await work.hold.ready
  }))
  await sample('pending')
  await gate(page.evaluate(async()=>{
   await probe.restart()
   if(await work.stale!=='AbortError')throw Error('Stale open')
   const start=realNow()
   work.dc=await probe.current.open(work.a)
   work.cold=realNow()-start
   work.mc=await probe.current.open(work.b)
   work.result=await probe.current.locate('DC','1350')
  }))
  await sample('overlap')
  assert.equal(samples.at(-1).trace.pages,2)
  const cold=await gate(page.evaluate(async()=>{
   await work.hold.complete()
   const {cold,dc,mc,result}=work
   dc.release();mc.release()
   if(result.record.capacity.normal!==252)throw Error('Detached result lost')
   delete window.work
   return cold
  }))
  await sample('released')
  assert.equal(samples.at(-1).trace.pages,0)
  const delta=Math.max(...samples.map(r=>r.bytes))-samples[0].bytes
  return {cold,delta,samples}
 }finally{
  await page.evaluate(()=>probe.invalidate())
  await cdp.detach()
 }
}

async function cases(browser,url,c,baseline){
 for(const n of (mode==='final'?[3,4,5,6,8]:[1,2,3,4,5,6,8])){
  const key=c.device+'-'+n
  console.log('case',key)
  await trial(browser,url,c,key,baseline,async(page,gate)=>{
   async function expose(tick){
    for(const view of ['player','wide']){
     await gate(page.evaluate(({view,tick})=>view==='player'?walk.render():wide(tick),{view,tick}))
     await gate(page.screenshot({quality:90,path:join(out,key+'-'+view+'-'+tick+'.jpg')}))
    }
   }
   if(n>=4){
    const {ids,audit,fixture}=proof
    await page.exposeFunction('repeatCensus',async()=> (await verifyCensus(payload,reader,draft)).audit)
    await page.evaluate(args=>{window.roomCases=args},{ids,audit,fixture})
    await page.evaluate('window.consumerQueries=('+consumers+');window.checkSquares=('+squares+');true')
   }
   await expose(0)
   const result=await gate(page.evaluate(async n=>{
    let answer
    for(let t=0;t<=120;t++){
     if(t)__take.advance(t)
     if(t%30===0)answer=await probe.task(n,t)
     if(t)wide(t)
    }
    await __take.drain()
    return answer
   },n))
   await expose(120)
   if(n===5)assert.deepEqual(result,proof.expected,'Offline/online consumer disagreement')
   if(n===1||n===5&&mode==='final'){
    const changed=await gate(page.evaluate(async()=>{
     const before=await probe.query.locate('DC','1350')
     walk.waterloo.set({sky:'Rain',minute:1260})
     walk.update(0,true)
     const {sky,minute}=walk.waterloo.value
     if(sky!=='Rain'||Math.floor(minute)!==1260)throw Error('Wrong changed conditions '+sky+' '+minute)
     const after=await probe.query.locate('DC','1350')
     if(before.record.id!==after.record.id||after.record.capacity.normal!==252)throw Error('Weather changed survey')
     walk.waterloo.set({sky:'Clear',minute:720})
     walk.update(0,true)
     return {sky,minute,id:after.record.id,capacity:after.record.capacity.normal}
    }))
    return {rooms:result,changed}
   }
   if(n===3)return {...result,overlap:await overlap(page,gate)}
   return result
  })
 }
}

// Keep the production pointer intact for the unavailable startup check.
async function unavailable(browser,url,c){
 await trial(browser,url,c,c.device+'-unavailable',{},async(page,gate)=>{
  const result=await gate(page.evaluate(async()=>{
   let rejected=false
   try{await probe.query.locate('DC','1350')}catch{rejected=true}
   for(let t=1;t<=120;t++)__take.advance(t)
   walk.render()
   return {status:probe.query.status,reason:probe.query.reason,rejected}
  }))
  assert.equal(result.status,'unavailable')
  assert.match(result.reason,/survey incomplete/)
  assert(result.rejected)
  return result
 })
}
// Separate from the stationary acceptance views. Use actual walking input
// and the game's travel path to check lookup after leaving a streamed floor.
async function travel(browser,url,c,baseline){
 await trial(browser,url,c,c.device+'-travel',baseline,async(page,gate)=>{
  const before=await gate(page.evaluate(async()=>({
   origin:[walk.p.x,walk.p.z],room:(await probe.query.locate('DC','1350')).record
  })))
  const unavailable=await gate(page.evaluate(async()=>{
   await probe.restart('invalid')
   const {status,reason}=probe.current
   let refused=false
   try{await probe.current.open(await probe.id('DC'))}catch{refused=true}
   return {status,reason,refused}
  }))
  assert.equal(unavailable.status,'unavailable')
  assert(unavailable.refused)
  await page.keyboard.down('w')
  try{
   await gate(page.evaluate(()=>{for(let t=1;t<=24;t++)__take.advance(t);walk.render()}))
  }finally{await page.keyboard.up('w')}
  const moved=await gate(page.evaluate(async()=>{
   await probe.restart()
   const h=await probe.current.open(await probe.id('DC'))
   try{return {position:[walk.p.x,walk.p.z],inside:h.at(1,walk.p.x,walk.p.z).record?.id,
    title:walk.rooms.title(walk.p),blocked:walk.info().blocked}}finally{h.release()}
  }))
  assert(Math.hypot(...moved.position.map((v,i)=>v-before.origin[i]))>.1)
  assert(!moved.blocked)
  assert.equal(moved.title,'DC 1350')
  assert.equal(moved.inside,before.room.id)
  const away=await gate(page.evaluate(async()=>{
   if(!await walk.go(57.8,58.1,1.438))throw Error('Away travel rejected')
   await __take.drain()
   const dc=(await probe.current.locate('DC','1350')).record
   return {position:[walk.p.x,walk.p.z],active:walk.rooms.active?.level??null,id:dc.id,
    places:dc.capacity.normal,pages:probe.trace().isolated.pages}
  }))
  assert.deepEqual([away.id,away.places,away.pages],[before.room.id,252,0])
  assert(Math.hypot(...away.position.map((v,i)=>v-before.origin[i]))>350)
  await gate(page.evaluate(async pose=>{
   if(!await walk.go(...pose))throw Error('Return rejected')
  },c.pose))
  await gate(page.evaluate(enter,c))
  const returned=await gate(page.evaluate(async()=>(await probe.query.locate('DC','1350')).record.id))
  assert.equal(returned,before.room.id)
  await gate(page.evaluate(()=>probe.invalidate()))
  return {origin:before.origin,unavailable,moved,away,returned}
 })
}

async function performanceRuns(browser,url,c,baseline){
 const views=mode==='player'||mode==='wide'?[mode]:['player','wide']
 for(const view of views){
  const pairs=[]
  for(let i=0;i<(diagnostic?1:3);i++){
   const pair={}
   for(const full of (i===1?[false,true]:[true,false])){
    const name=full?'full':'idle',key=[c.device,view,i,name].join('-')
    const r=await trial(browser,url,c,key,baseline,async(page,gate)=>{
     const data=await gate(page.evaluate(timed,{query:full,wide:view==='wide'}))
     const end=await gate(page.evaluate(boundary,{tick:0,views:[]}))
     return {...data,actors:end.actors}
    })
    assert.equal(r.reads,full?120:0)
    const intervals=r.times.slice(1).map((v,j)=>v-r.times[j])
    assert.equal(intervals.length,120)
    const stats={p95:percentile(intervals),max:Math.max(...intervals),queryMax:Math.max(...r.cost),query95:r.cost.toSorted((a,b)=>a-b)[113],
     calls:Math.max(...r.draws.map(a=>a[0])),triangles:Math.max(...r.draws.map(a=>a[1]))}
    console.log(key,JSON.stringify(stats))
    pair[name]={...r,stats}
   }
   assert.equal(difference(pair.full.actors,pair.idle.actors),undefined)
   assert.deepEqual(pair.full.draws,pair.idle.draws)
   pairs.push({full:pair.full.stats,idle:pair.idle.stats})
  }
  // A single recheck can detect changed draws or requests, but must
  // never produce a budget verdict or overwrite a three-pair summary.
  if(diagnostic){
   save(c.device+'-'+view+'-diagnostic',pairs[0])
   continue
  }
  const limits=c.device==='phone'?[35,70,1200,4000000,2]:[20,50,1500,5000000,1]
  const median=fn=>pairs.map(fn).sort((a,b)=>a-b)[1]
  const paired=median(p=>Math.max(0,p.full.p95-p.idle.p95)),direct=median(p=>p.full.query95)
  const ownerMs=Math.max(paired,direct)
  const values=[median(p=>p.full.p95),...['max','calls','triangles'].map(k=>Math.max(...pairs.map(p=>p.full[k]))),ownerMs]
  const summary={pairs,limits,values,paired,direct,ownerMs,pass:values.every((v,i)=>v<=limits[i])}
  console.log('budget',c.device,view,JSON.stringify(summary))
  save(c.device+'-'+view+'-budget',summary)
 }
}
async function memoryRun(browser,url,c,baseline){
 const key=c.device+'-memory'
 const result=await trial(browser,url,c,key,baseline,async(page,gate)=>{
  const cdp=await page.context().newCDPSession(page)
  const samples=[]
  async function sample(){samples.push(heapBytes(await gate(cdp.send('Runtime.getHeapUsage'))))}
  await sample()
  // Keep heap diagnostics out of callback timing. Three interleaved
  // controls estimate drift from the game and CDP independently of the
  // delayed generation, pending bytes, two pages and retained summary.
  const pairs=[]
  for(let i=0;i<3;i++){
   const pair={}
   for(const full of (i===1?[false,true]:[true,false])){
    if(full)pair.full=await overlap(page,gate)
    else{
     const idle=[]
     for(let j=0;j<4;j++){
      idle.push(heapBytes(await gate(cdp.send('Runtime.getHeapUsage'))))
      await gate(page.evaluate(()=>probe.trace().isolated))
     }
     pair.control={idle,delta:Math.max(...idle)-idle[0]}
    }
   }
   pair.increment=Math.max(0,pair.full.delta-pair.control.delta)
   pairs.push(pair)
  }
  const increment=Math.max(...pairs.map(p=>p.increment))
  const owner=await gate(page.evaluate(()=>probe.ownerSample()))
  await sample()
  for(let t=1;t<=120;t++){
   await gate(page.evaluate(t=>{budgetMeter.storage.tick=t;__take.advance(t);walk.render()},t))
   await sample()
  }
  await gate(page.evaluate(()=>__take.drain()))
  await sample()
  const graphics=await gate(page.evaluate(()=>budgetMeter.storage.peak))
  await cdp.detach()
  const peak=Math.max(...samples,...pairs.flatMap(p=>p.full.samples.map(s=>s.bytes)))+graphics
  return {samples,owner,graphics,peak,pairs,increment,
   withinOwnerSample:increment<=(c.device==='phone'?16:32)*1048576,
   withinSceneSample:peak<=(c.device==='phone'?1536:2048)*1048576}
 },true)
 console.log(key,JSON.stringify({owner:result.owner,graphics:result.graphics,peak:result.peak,increment:result.increment}))
}
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
  env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data',{signal:AbortSignal.timeout(90000)})
  const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
  browser=await chromium.launch({channel:'chrome',headless:true,timeout:90000,
   args:['--mute-audio','--enable-gpu','--use-angle=metal','--disable-accelerated-2d-canvas','--disable-gpu-rasterization']})
  for(const device of ['desktop','phone']){
   if(profile&&profile!=='both'&&profile!==device)continue
   const c={device,viewport:device==='phone'?[844,390]:[1280,720],when:'2026-12-19T12:00:00-05:00',sky:'Clear',seed:12345,
    pose:[-3.501784542,-332.446846123,-1.107774076,.12],wait:['game','fonts','terrain','pose']}
   const baseline={}
   if(!mode||mode==='cases'||mode==='final'||mode==='verify')await cases(browser,url,c,baseline)
   const moving=mode==='travel'||(mode==='verify'||mode==='final')&&device==='desktop'
   if(moving)await travel(browser,url,c,baseline)
   if(moving||mode==='unavailable')await unavailable(browser,url,c)
   if(!mode||mode==='memory'||mode==='budget'||mode==='player')await memoryRun(browser,url,c,baseline)
   if(!mode||mode==='performance'||mode==='budget'||mode==='player'||mode==='wide')await performanceRuns(browser,url,c,baseline)
  }
 }finally{
  try{await browser?.close()}finally{
   if(server.exitCode===null&&!server.signalCode){const done=once(server,'exit');server.kill();await done}
  }
 }
})
