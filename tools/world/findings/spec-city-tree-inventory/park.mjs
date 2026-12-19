// Reproduce the park control using the same harness as spec-tree-framework/baseline.mjs.
import {withViewBuild} from '../../../build.mjs'
import {select} from '../../../things/capture-harness/schema.mjs'
import {prime,settle,boundary,draw} from '../../../../src/things/capture-harness/browser.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve,join,dirname} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const out=resolve(process.argv[2])
assert.equal(dirname(out),dirname(process.cwd()))
assert.notEqual(out,process.cwd())
mkdirSync(out)
const c=select('design/specs/capture-harness.md','quad')
const when='2026-07-16T13:00:00-04:00',sky='Clear'
Object.assign(c,{when,sky,ticks:1,seed:17,inputs:[],stills:[0],level:'ground',pose:[203,503,0,-.12],
 fixtures:{'game-clock':{instant:Date.parse(when)},'environment-state':{global:{sky,wind:[0,0]}}},
 cameras:[{id:'close',type:'player'},{id:'wide',type:'fixed',at:[205,26,521],angles:[0,.7]}]})
c.wait.push('environment-state/published')
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Server failed')})])
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--disable-accelerated-2d-canvas','--disable-gpu-rasterization','--use-angle=metal']})
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto',reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>errors.push(String(e)))
  await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(when),report:null}}))
  await page.addInitScript(prime,c)
  await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
  await page.waitForFunction(()=>{
   if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
   return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
  },null,{timeout:120000})
  console.log('start',JSON.stringify(await page.evaluate(settle,c)))
  const state=await page.evaluate(boundary,{views:c.cameras,tick:0})
  console.log('player',state.player,'wait',c.wait)
  console.log('trees',await page.evaluate(()=>{
   const {p,woods}=walk
   return [...woods.grid.around(p.x,p.z,20)].filter(t=>Math.hypot(t.x-p.x,t.z-p.z)<14).map(({x,y,z,h,type,variant})=>({x,y,z,h,type,variant}))
  }))
  for(const view of c.cameras){
   const {png,calls,triangles}=await page.evaluate(draw,{view,tick:0})
   const path=join(out,view.id+'.png')
   if(png)writeFileSync(path,Buffer.from(png,'base64'))
   else await page.screenshot({path})
   console.log(view.id,JSON.stringify({at:state.cameras[view.id].at,calls,triangles}))
  }
  assert.deepEqual(errors,[])
  await page.evaluate(()=>{__take.close();capture.dispose()})
 }finally{
  try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}}
 }
})
