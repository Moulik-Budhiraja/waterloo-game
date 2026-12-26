// Adapted from the tree-framework and beech view probes. Run from source.
// Supply a fresh sibling output directory and optionally a staged diagnostic game.
import {withStagedViews,withViewBuild} from '../../../build.mjs'
import {select} from '../../../things/capture-harness/schema.mjs'
import {prime,settle,draw} from '../../../../src/things/capture-harness/browser.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve,join,dirname} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const out=resolve(process.argv[2])
assert.equal(dirname(out),dirname(process.cwd()))
mkdirSync(out)
const c=select('design/specs/capture-harness.md','quad')
const pose=[1072,-638,0,-.15],at=[1074,26,-625],angles=[0,.6]
const cases=[
 ['cold','2026-01-16T12:00:00-05:00','Clear',[0,0],-5],
 ['gust','2026-01-16T12:00:00-05:00','Clear',[10,0],-5],
 ['storm','2026-01-16T12:00:00-05:00','Snow',[0,0],-5],
 ['thaw','2026-01-16T12:00:00-05:00','Clear',[0,0],2]
]
const staged=process.argv[3]
if(staged)console.error('Diagnostic only. Using supplied existing view root.')
const run=fn=>staged?withStagedViews(resolve(staged),()=>withViewBuild(out,fn)):withViewBuild(out,fn)
c.wait.push('environment-state/published')
await run(async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
  const [,when,sky,wind,celsius]=cases[0]
  Object.assign(c,{ticks:1,seed:17,inputs:[],stills:[0],level:'ground',pose,when,sky,
   fixtures:{'game-clock':{instant:Date.parse(when)},'environment-state':{global:{sky,wind,celsius,precipitation:'none',rateMmH:0,snowDepthM:.1}},'seasonal-phenology':{march:0,september:0}},
   cameras:[{id:'close',type:'player'},{id:'wide',type:'fixed',at,angles}]})
  c.cameras.push({id:'fork',type:'fixed',at:[1074,6,-640],angles:[0,-.3]},
   {id:'above',type:'fixed',at:[1072,120,-638],angles:[0,Math.PI/2]})
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto',reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
  await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
  await page.addInitScript(()=>{window.elapsedNow=performance.now.bind(performance)})
  await page.addInitScript(prime,c)
  await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
  await page.waitForFunction(()=>{
   if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
   return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
  },null,{timeout:120000})
  try{
   const start=await page.evaluate(settle,c)
   // Use site-local readings. The aggregate capture observer rejected a value at tick zero.
   const state=await page.evaluate(async views=>{
    await capture.region()
    await __take.drain()
    __take.animations(0)
    const seed=__take.seed
    for(const v of views)if(v.at)await __take.region(v.id,v.at[0],v.at[2])
    await __take.drain()
    __take.seed=seed
    const {p,chase,crowd,traffic}=walk
    return {seed,player:[p.x,p.y,p.z,p.heading,chase.yaw,chase.pitch],camera:chase.camera.position.toArray(),
     people:crowd.selected.map(({id,x,y,z,a,action,route})=>[id,x,y,z,a,action,route?.tag,route?.phase,route?.time]),
     vehicles:traffic.visible.map(({id,x,z,segment,s,velocity})=>[id,x,z,segment,s,velocity])}
   },c.cameras)
   writeFileSync(join(out,'state.json'),JSON.stringify(state))
   for(const [name,when,sky,wind,celsius] of [...cases,['return',...cases[0].slice(1)]]){
    const snow=sky==='Snow'
    await page.evaluate(async pins=>{
     walk.environmentQA.capture(pins)
     walk.environmentQA.refresh()
     walk.update(0,true)
     await __take.drain()
    },{sky,wind,celsius,precipitation:snow?'snow':'none',rateMmH:snow?2:0,snowDepthM:.1})
    const info=await page.evaluate(()=>{
     const {p,woods,environmentQA:q}=walk
     const env=q.at({x:p.x,y:p.y+1,z:p.z})
     return {near:[...woods.grid.around(p.x,p.z,20)].filter(t=>Math.hypot(t.x-p.x,t.z-p.z)<10).map(({x,y,z,h,type,variant,sx,sz})=>({x,y,z,h,type,variant,sx,sz})),wind:env.wind,sky:env.sky,instant:env.instant,celsius:env.celsius,rate:env.rateMmH,depth:env.snowDepthM}
    })
    console.log(name,JSON.stringify({start,info,player:state.player}))
    assert.equal(info.instant,Date.parse(when))
    assert.equal(info.sky,sky)
    assert.deepEqual(info.wind,wind)
    assert.equal(info.celsius,celsius)
    assert.equal(info.rate,snow?2:0)
    assert.equal(info.depth,.1)
    if(name==='cold')console.log('calendar',await page.evaluate(()=>{
     const service=walk.phenologyQA.service
     return ['2026-01-16T17','2026-05-15T16','2026-07-16T16','2026-11-10T17'].map(date=>
      ['sugar-maple','beech','red-oak','tamarack','white-spruce'].map(key=>{
       const {dry,green,coloured,cover}=service.plant(key,service.at(Date.parse(date+':00:00Z')))
       return [key,dry,green,coloured,cover]
      }))
    }))
    for(const view of c.cameras){
     const {png,...metrics}=await page.evaluate(draw,{view,tick:0})
     const path=join(out,name+'-'+view.id+'.png')
     if(png)writeFileSync(path,Buffer.from(png,'base64'))
     else await page.screenshot({path})
     console.log(name,view.id,JSON.stringify({at:view.at??state.camera,angles:view.angles,calls:metrics.calls,triangles:metrics.triangles}))
    }
    if(name==='cold'){
     console.log(name,'render',await page.evaluate(()=>{
      const gl=walk.renderer.getContext(),px=new Uint8Array(4),ms=[]
      for(let i=0;i<35;i++){
       const t=elapsedNow()
       walk.render()
       gl.readPixels(480,270,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
       if(i>=5)ms.push(elapsedNow()-t)
      }
      ms.sort((a,b)=>a-b)
      const {calls,triangles}=walk.renderer.info.render
      return {calls,triangles,median:ms[14],p95:ms[28],resolution:[gl.drawingBufferWidth,gl.drawingBufferHeight],error:gl.getError()}
     }))
    }
   }
   console.log('walk',await page.evaluate(()=>{
    const {controllerTest,p,chase,controls}=walk
    const events=[],poses=[]
    const off=controllerTest.controller.onMotion(e=>{
     if(e.kind==='contact')events.push([e.time,e.contact.body.id,e.contact.part,e.contact.speed,p.x,p.z])
    })
    try{
     chase.yaw=-Math.atan2(2,5.57)
     controls.keys.add('KeyW')
     for(let i=1;i<=270;i++){
      if(i===241)controls.keys.delete('KeyW')
      __take.advance(i)
      if(i%30===0)poses.push([i,p.x,p.y,p.z,chase.yaw])
     }
     return JSON.stringify({poses,events})
    }finally{controls.clear();off()}
   }))
   assert.deepEqual(errors,[])
   await page.evaluate(()=>{__take.close();capture.dispose()})
  }catch(e){console.error(await page.evaluate(()=>walk.info()));throw e}
  finally{await page.close()}
 }finally{
  try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}}
 }
})
