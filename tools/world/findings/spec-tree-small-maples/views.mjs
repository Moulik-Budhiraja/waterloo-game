// Adapted from the city inventory park probe. Run from source with a new sibling output path.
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
const when='2026-07-16T12:00:00-04:00',sky='Clear'
Object.assign(c,{when,sky,ticks:1,seed:17,inputs:[],stills:[0],level:'ground',pose:[284,559,0,-.25],
 fixtures:{'game-clock':{instant:Date.parse(when)},'environment-state':{global:{sky,wind:[0,0]}},'seasonal-phenology':{march:0,september:0,liquidMm:28}},
 cameras:[{id:'close',type:'player'},{id:'wide',type:'fixed',at:[285,24,577],angles:[0,.68]},{id:'flight',type:'fixed',at:[285,545,553],angles:[0,Math.PI/2]}]})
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
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
  await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(when),report:null}}))
  await page.addInitScript(prime,c)
  await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
  await page.waitForFunction(()=>{
   if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
   return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
  },null,{timeout:120000})
  console.log('start',JSON.stringify(await page.evaluate(settle,c)))
  // Read only the inputs to this take. The global capture observer rejects a
  // non-serializable observation on the diagnostic map.
  const state=await page.evaluate(async views=>{
   await capture.region()
   await __take.drain()
   __take.animations(0)
   const {p,chase,waterloo,crowd,traffic}=walk
   const {x,y,z,heading,grounded,swimming}=p
   const {year,month,day,minute,offset,sky}=waterloo.value
   const seed=__take.seed,cameras={}
   const actors={people:crowd.selected.map(({id,x,y,z,a,action,route})=>[id,x,y,z,a,action,route?.tag,route?.phase,route?.time]),
    traffic:traffic.visible.map(({id,x,z,segment,s,velocity})=>[id,x,z,segment,s,velocity]),seed}
   for(const v of views){
    if(v.at)await __take.region(v.id,v.at[0],v.at[2])
    cameras[v.id]={at:v.at??chase.camera.position.toArray()}
   }
   await __take.drain()
   __take.seed=seed
   return {cameras,actors,player:{x,y,z,heading,grounded,swimming},environment:{year,month,day,minute,offset,sky}}
  },c.cameras)
  writeFileSync(join(out,'state.json'),JSON.stringify(state,null,2)+'\n')
  console.log('player',state.player,'clock',state.environment,'wait',c.wait)
  console.log('calendar',await page.evaluate(()=>{
   const {service}=walk.phenologyQA
   const keys=['hedge-maple','amur-maple','flame','tatarian-maple','rugged-charm','paperbark-maple','japanese-maple','state-street-maple','manitoba-maple']
   const snap=service.current()
   return {instant:snap.instant,shifts:[snap.spring,snap.autumn],summer:keys.map(k=>[k,service.plant(k).cover]),
    probes:['05-15','10-15','11-20'].map(day=>{
     const s=service.at(Date.parse('2026-'+day+'T12:00:00'+(day==='11-20'?'-05:00':'-04:00')))
     const {cover,K,D,release}=service.plant('manitoba-maple',s)
     return [day,cover,K,D,release,service.plant('manitoba-maple',s,{sex:'male'}).release]
    })}
  }))
  console.log('trees',await page.evaluate(()=>{
   const {p,woods}=walk
   return [...woods.grid.around(p.x,p.z,20)].filter(t=>Math.hypot(t.x-p.x,t.z-p.z)<14).map(({row,x,y,z,h,type,variant,turn})=>({row,x,y,z,h,type,variant,turn}))
  }))
  for(const view of c.cameras){
   const {png,calls,triangles}=await page.evaluate(draw,{view,tick:0})
   const path=join(out,view.id+'.png')
   if(png)writeFileSync(path,Buffer.from(png,'base64'))
   else await page.screenshot({path})
   console.log(view.id,JSON.stringify({at:state.cameras[view.id].at,calls,triangles}))
  }
  console.log('diagnostic errors',errors)
  assert.deepEqual(errors,[])
  await page.evaluate(()=>{__take.close();capture.dispose()})
 }finally{
  try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}}
 }
})
