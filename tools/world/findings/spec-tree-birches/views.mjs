// Birch camera and calendar audit adapted from ../spec-tree-white-spruce/views.mjs.
// Run from source with a new sibling output path. Uses the project's staged-view binding.
import {withViewBuild} from '../../../build.mjs'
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
const summer=!process.argv.includes('--winter')
const when=summer?'2026-07-16T12:00:00-04:00':'2026-01-16T12:00:00-05:00',sky=summer?'Clear':'Snow'
const pose=[683.5,546,0,-.14]
Object.assign(c,{ticks:1,seed:17,inputs:[],stills:[0],level:'ground',pose,when,sky,
 fixtures:{'game-clock':{instant:Date.parse(when)},'environment-state':{global:{sky,wind:[0,0],snowDepthM:summer?0:.05}},
 'seasonal-phenology':{march:0,september:0}},
 cameras:[{id:'close',type:'player'}]})
c.wait.push('environment-state/published')
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto',reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>errors.push(String(e)))
  await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
  await page.addInitScript(prime,c)
  await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
  await page.waitForFunction(()=>{
   if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
   return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
  },null,{timeout:110000})
  const start=await page.evaluate(settle,c)
  const near=await page.evaluate(()=>[...walk.woods.grid.around(685.36,541.32,20)]
   .filter(t=>Math.hypot(t.x-685.36,t.z-541.32)<16)
   .map(({row,x,y,z,h,type,variant,sx,sz})=>({row,x,y,z,h,type,variant,sx,sz})))
  console.log(JSON.stringify({start,near}))
  const {x,y,z}=near.find(t=>t.x===685.36&&t.z===541.32)
  c.cameras.push({id:'wide',type:'fixed',at:[x,y+14,z+19],angles:[0,.48]},
   {id:'ring',type:'fixed',at:[x,y+1.3,z+.9],angles:[0,0]},
   {id:'high',type:'fixed',at:[x,545,z],angles:[0,Math.PI/2]})
  // Preserve the random state and actor snapshot across all independent views.
  const state=await page.evaluate(async views=>{
   await capture.region()
   await __take.drain()
   __take.animations(0)
   const seed=__take.seed
   for(const v of views)if(v.at)await __take.region(v.id,v.at[0],v.at[2])
   await __take.drain()
   __take.seed=seed
   const {p,chase,crowd,traffic,environmentQA,phenologyQA}=walk
   const {instant,sky,wind}=environmentQA.current()
   const local=[{x:p.x,y:p.y+1,z:p.z},{x:685.36,y:p.y+1,z:541.32}].map(point=>{
    const {sky,snowDepthM,exposure}=environmentQA.at(point)
    return {sky,snowDepthM,exposure}
   })
   return {seed,instant,sky,wind,local,season:phenologyQA.service.current(),
    player:[p.x,p.y,p.z,p.heading,chase.yaw,chase.pitch],camera:chase.camera.position.toArray(),
    people:crowd.selected.map(({id,x,y,z,a,action,route})=>[id,x,y,z,a,action,route?.tag,route?.phase,route?.time]),
    vehicles:traffic.visible.map(({id,x,z,segment,s,velocity})=>[id,x,z,segment,s,velocity])}
  },c.cameras)
  assert.equal(state.instant,Date.parse(when))
  assert.equal(state.sky,sky)
  console.log('conditions',state.instant,state.wind,state.sky,state.local,state.season)
  writeFileSync(join(out,'state.json'),JSON.stringify(state))
  console.log('player',state.player)
  const records=await page.evaluate(()=>{
   const s=walk.phenologyQA.service
   const snap=s.current()
   const samples=['birch','paper-birch','european-white-birch','weeping-birch','yellow-birch','river-birch'].map(key=>{
    const {state,cover,green,K,D,showy}=s.plant(key,snap)
    return {key,state,cover,green,K,D,showy}
   })
   const env=walk.environmentQA.current()
   return {instant:snap.instant,spring:snap.spring,autumn:snap.autumn,wind:env.wind,sky:env.sky,samples}
  })
  assert.equal(records.instant,Date.parse(when))
  assert.equal(records.spring,0)
  assert.equal(records.autumn,0)
  for(const sample of records.samples)assert.equal(sample.cover,summer?1:0)
  console.log('calendar',JSON.stringify(records))
  console.log('depth',await page.evaluate(()=>walk.environmentQA.current().snowDepthM))
  for(const view of c.cameras){
   const {png,calls,triangles}=await page.evaluate(draw,{view,tick:0})
   const path=join(out,view.id+'.png')
   if(png)writeFileSync(path,Buffer.from(png,'base64'))
   else await page.screenshot({path})
   console.log(view.id,view.at??state.camera,calls,triangles)
  }
  await page.evaluate(()=>{__take.close();capture.dispose()})
  assert.deepEqual(errors,[])
 }finally{
  try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}}
 }
})
