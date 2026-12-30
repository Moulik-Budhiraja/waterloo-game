// Use the municipal park harness and ash observer setup at the pending sugar maple. No tree is changed.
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
assert.notEqual(out,process.cwd())
mkdirSync(out)
const c=select('design/specs/capture-harness.md','quad')
const when='2026-07-16T13:00:00-04:00',sky='Clear'
Object.assign(c,{when,sky,ticks:1,seed:17,inputs:[],stills:[0],level:'ground',pose:[202.3,496.8,0,.24],
 fixtures:{'game-clock':{instant:Date.parse(when)},'environment-state':{global:{sky,wind:[0,0]}}},
 cameras:[{id:'close',type:'player'},{id:'wide',type:'fixed',at:[204,24,514],angles:[0,.89]},
  {id:'detail',type:'fixed',at:[204.16,-1.5,494.31],angles:[0,.52]},
  {id:'above',type:'fixed',at:[204.16,145,492.71],angles:[0,Math.PI/2]}]})
c.wait.push('environment-state/published')
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Server failed')})])
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--disable-accelerated-2d-canvas','--disable-gpu-rasterization',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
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
  await page.evaluate(()=>{walk.phenologyQA.setDepartures(0,0);walk.phenologyQA.setWater(20)})
  // Prepare the local observers at tick zero. Sample only this site's data so
  // unrelated capture adapters do not need to serialize their own observations.
  const state=await page.evaluate(async views=>{
   await capture.region()
   await __take.drain()
   __take.animations(0)
   const {p,chase,waterloo}=walk
   const seed=__take.seed,cameras={}
   for(const view of views){
    if(view.at)await __take.region(view.id,view.at[0],view.at[2])
    cameras[view.id]={at:view.at??chase.camera.position.toArray()}
   }
   await __take.drain()
   __take.seed=seed
   const {x,y,z,heading,grounded}=p
   const {sky,year,month,day,minute,offset}=waterloo.value
   return {player:{x,y,z,heading,grounded},environment:{sky,year,month,day,minute,offset},cameras}
  },c.cameras)
  console.log('player',state.player,'wait',c.wait,'environment',state.environment)
  console.log('site',await page.evaluate(()=>{
   const {phys,plan:{terrain:g},phenologyQA:{service:s}}=walk
   const x=204.16,z=492.71,y=g.finished(x,z)
   const samples=[]
   for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
    const a=x+i/4,b=z+j/4
    samples.push([g.finished(a,b),g.surface(a,b),phys.wet(a,b),g.surfaces?.rootClear(a,b)])
   }
   return {x,y,z,known:g.known(x,z),blocked:phys.outdoor.blocked(x,y+.01,z,.9,.25),
    cover:[...new Set(samples.map(a=>a.slice(1).join()))],min:Math.min(...samples.map(a=>a[0])),
    max:Math.max(...samples.map(a=>a[0])),sod:s.ground('sod'),dry:s.ground('sod',s.current(),{liquidMm:5}).growth,
    winter:s.ground('sod',s.at(Date.parse('2026-01-15T12:00:00-05:00'))).V,coverAfterCut:s.plant('sugar-maple',s.current(),{removed:true}).cover}
  }))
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
  await page.evaluate(()=>{walk.phenologyQA.clearOverrides();__take.close();capture.dispose()})
 }finally{
  try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}}
 }
})
