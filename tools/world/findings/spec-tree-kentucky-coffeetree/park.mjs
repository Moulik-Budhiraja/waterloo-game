// Coffeetree setup and calendar probes. Based on spec-tree-linden-and-basswood/park.mjs
// and spec-tree-framework/baseline.mjs. Pass a fresh sibling of source.
import {withViewBuild} from '../../../build.mjs'
import {select} from '../../../things/capture-harness/schema.mjs'
import {prime,settle,draw} from '../../../../src/things/capture-harness/browser.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve,join,dirname} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

// Read only the park and its actors. An unrelated adapter at the baseline
// revision returns a value that the all-feature capture observer rejects.
async function boundary({views,tick}){
 await capture.region()
 await __take.drain()
 __take.animations(tick)
 const {p,chase,crowd,traffic}=walk
 for(const v of views)if(v.at)await __take.region(v.id,v.at[0],v.at[2])
 await __take.drain()
 return {player:{x:p.x,y:p.y,z:p.z,heading:p.heading,grounded:p.grounded},
  actors:{people:crowd.selected.map(({id,x,y,z,action,route})=>[id,x,y,z,action,route?.tag]),
   cars:traffic.visible.map(({id,x,z,segment,s})=>[id,x,z,segment,s])},
  cameras:{close:{at:chase.camera.position.toArray()},wide:{at:views[1].at}}}
}
const out=resolve(process.argv[2])
assert.equal(dirname(out),dirname(process.cwd()))
assert.notEqual(out,process.cwd())
mkdirSync(out)
const c=select('design/specs/capture-harness.md','quad')
const when='2026-07-04T12:00:00-04:00',sky='Clear'
Object.assign(c,{when,sky,ticks:1,seed:17,inputs:[],stills:[0],level:'ground',pose:[322,667,0,-.26],
 fixtures:{'seasonal-phenology':{march:0,september:0},'game-clock':{instant:Date.parse(when)},'environment-state':{global:{sky,wind:[0,0]}}},
 cameras:[{id:'close',type:'player'},{id:'wide',type:'fixed',at:[320.52,18,689],angles:[0,.45]},
  {id:'branch',type:'fixed',at:[320.52,8,667.71],angles:[0,0]}]})
c.wait.push('environment-state/published')
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Server failed')})])
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto',reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>{console.error('page error',e.message);errors.push(String(e))})
  await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(when),report:null}}))
  await page.addInitScript(()=>{window.sampleNow=performance.now.bind(performance);window.delayNative=setTimeout;window.clearNative=clearTimeout})
  await page.addInitScript(prime,c)
  await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
  await page.waitForFunction(()=>{
   if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
   return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
  },null,{timeout:120000})
  console.log('start',JSON.stringify(await page.evaluate(settle,c).catch(async e=>{console.log(await page.evaluate(()=>walk.info()));throw e})))
  const grade=await page.evaluate(()=>walk.plan.terrain.at(320.52,663.71))
  c.cameras[1].at[1]=grade+17
  c.cameras[2].at[1]=grade+4
  const state=await page.evaluate(boundary,{views:c.cameras,tick:0})
  console.log('player',state.player,'wait',c.wait)
  writeFileSync(join(out,'park.json'),JSON.stringify(state,null,2)+'\n')
  console.log('trees',await page.evaluate(()=>{
   const {p,woods}=walk
   return [...woods.grid.around(p.x,p.z,20)].filter(t=>Math.hypot(t.x-p.x,t.z-p.z)<20).map(({row,x,y,z,h,type,variant})=>({row,x,y,z,h,type,variant}))
  }))
  for(const date of ['07-04','05-12','06-04','10-15','11-15','11-25','12-05','01-16']){
   const epoch=Date.parse('2026-'+date+'T12:00:00'+(/^(01|11|12)/.test(date)?'-05:00':'-04:00'))
   const reading=await page.evaluate(instant=>{
    walk.clockQA.pin(instant,undefined)
    walk.environmentQA.replacePins('coffee-check',{wind:[0,0],celsius:15,humidityPct:60,sky:'Clear',precipitation:'none',rateMmH:0,cloud:0,storm:false})
    walk.update(0,true)
    const s=walk.phenologyQA.service,e=walk.environmentQA.current(),now=s.current()
    const summary=key=>{
     const {cover,K,flower,release,seeds,seedAvailable}=s.plant(key,now)
     return {cover,K,flower,release,seeds,seedAvailable}
    }
    return {instant:now.instant,sky:e.sky,wind:e.wind,spring:now.spring,autumn:now.autumn,
     plain:summary('kentucky-coffeetree'),espresso:summary('espresso')}
   },epoch)
   console.log(date,JSON.stringify(reading))
   assert.equal(reading.instant,epoch)
   assert.equal(reading.sky,sky)
   assert.equal(reading.plain.cover,reading.espresso.cover)
   assert.equal(reading.espresso.seedAvailable,false)
   assert.equal(reading.plain.seedAvailable,true)
   assert.equal(reading.spring,0)
   assert.equal(reading.autumn,0)
   await page.evaluate(boundary,{views:c.cameras,tick:0})
   for(const view of c.cameras){
    const {png,calls,triangles}=await page.evaluate(draw,{view,tick:0})
    const path=join(out,date+'-'+view.id+'.png')
    if(png)writeFileSync(path,Buffer.from(png,'base64'))
    else await page.screenshot({path})
    console.log(view.id,JSON.stringify({at:view.at??state.cameras.close.at,calls,triangles}))
   }
   if(date==='07-04')console.log('chase',await page.evaluate(()=>{
    const gl=walk.renderer.getContext(),pixel=new Uint8Array(4),times=[]
    for(let i=0;i<35;i++){
     const start=sampleNow()
     walk.render()
     gl.readPixels(480,270,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
     if(i>=5)times.push(sampleNow()-start)
    }
    times.sort((a,b)=>a-b)
    return {median:times[14],p95:times[28],error:gl.getError(),resolution:[gl.drawingBufferWidth,gl.drawingBufferHeight]}
   }))
  }
  if(process.argv.includes('--flight')){
   await page.evaluate(instant=>{walk.clockQA.pin(instant,undefined);walk.update(0,true)},Date.parse(when))
   await page.emulateMedia({reducedMotion:'no-preference'})
   await page.waitForFunction(()=>!matchMedia("(prefers-reduced-motion: reduce)").matches)
   const result=await page.evaluate(async()=>{
    window.setTimeout=delayNative
    window.clearTimeout=clearNative
    const {renderer,chase,skyQA}=walk,frames=[],cam=chase.camera
    const previous=skyQA.record.flight
    skyQA.record.flight=mix=>{
     if(Math.abs(cam.position.y-202)<.00001&&!frames.length){
      frames.push({mix,at:cam.position.toArray(),rotation:cam.quaternion.toArray(),png:renderer.domElement.toDataURL().split(',')[1]})
     }
    }
    try{
     await walk.travel(-1,{x:326,z:672,yaw:0,pitch:-.15,label:'Park'})
     return {frames,landing:walk.info()}
    }finally{skyQA.record.flight=previous}
   })
   console.log('landing',result.landing.x,result.landing.y,result.landing.z)
   assert.equal(result.frames.length,1)
   const {png,...overhead}=result.frames[0]
   console.log('flight',overhead,result.landing)
   writeFileSync(join(out,'overhead.png'),Buffer.from(png,'base64'))
   assert.ok(Math.hypot(result.landing.x-326,result.landing.z-672)<.1)
  }
  assert.deepEqual(errors,[])
  await page.evaluate(()=>{__take.close();capture.dispose()})
 }finally{
  try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}}
 }
})
