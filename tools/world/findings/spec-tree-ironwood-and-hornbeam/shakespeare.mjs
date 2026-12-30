// Adapted from the Lester Street probe. Run from source with a fresh sibling path.
// The fixture checks the current map. It does not establish species or survival.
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
const when='2026-10-15T12:00:00-04:00',sky='Clear'
const pose=[-470.4,753.3,0,-.12]
Object.assign(c,{ticks:1,seed:17,inputs:[],stills:[0],level:'ground',pose,when,sky,
 fixtures:{'game-clock':{instant:Date.parse(when)},'environment-state':{global:{sky,wind:[0,0]}},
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
  await page.addInitScript(()=>{window.elapsedNow=performance.now.bind(performance)})
  await page.addInitScript(prime,c)
  await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
  await page.waitForFunction(()=>{
   if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
   return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
  },null,{timeout:110000})
  const start=await page.evaluate(settle,c)
  const near=await page.evaluate(()=>[...walk.woods.grid.around(-471.85,749.61,20)]
   .filter(t=>Math.hypot(t.x+471.85,t.z-749.61)<16)
   .map(({row,x,y,z,h,type,variant,sx,sz})=>({row,x,y,z,h,type,variant,sx,sz})))
  console.log({start,near})
  const {x,y,z}=near.find(t=>t.x===-471.85&&t.z===749.61)
  c.cameras.push({id:'wide',type:'fixed',at:[x,y+11,z+7.5],angles:[0,.82]},
   {id:'ring',type:'fixed',at:[x,y+1.3,z+.55],angles:[0,0]},
   {id:'high',type:'fixed',at:[x,545,z],angles:[0,Math.PI/2]})
  // Freeze the same actor and traffic snapshot for every camera.
  const state=await page.evaluate(async views=>{
   await capture.region()
   await __take.drain()
   __take.animations(0)
   const seed=__take.seed
   for(const v of views)if(v.at)await __take.region(v.id,v.at[0],v.at[2])
   await __take.drain()
   __take.seed=seed
   const {p,chase,crowd,traffic,environmentQA,phenologyQA}=walk
   const {instant,sky,wind}=environmentQA.at({x:p.x,y:p.y+1,z:p.z})
   return {seed,instant,sky,wind,season:phenologyQA.service.current(),
    player:[p.x,p.y,p.z,p.heading,chase.yaw,chase.pitch],camera:chase.camera.position.toArray(),
    people:crowd.selected.map(({id,x,y,z,a,action,route})=>[id,x,y,z,a,action,route?.tag,route?.phase,route?.time]),
    vehicles:traffic.visible.map(({id,x,z,segment,s,velocity})=>[id,x,z,segment,s,velocity])}
  },c.cameras)
  assert.equal(state.instant,Date.parse(when))
  assert.equal(state.sky,sky)
  console.log('conditions',state.instant,state.wind,state.sky,state.season)
  writeFileSync(join(out,'state.json'),JSON.stringify(state))
  console.log('player',state.player)
  for(const view of c.cameras){
   const {png,calls,triangles}=await page.evaluate(draw,{view,tick:0})
   const path=join(out,view.id+'.png')
   if(png)writeFileSync(path,Buffer.from(png,'base64'))
   else await page.screenshot({path})
   console.log(view.id,view.at??state.camera,calls,triangles)
  }
  console.log('timing',await page.evaluate(()=>{
   const gl=walk.renderer.getContext(),px=new Uint8Array(4),ms=[]
   for(let i=0;i<35;i++){
    const t=elapsedNow()
    walk.render()
    gl.readPixels(480,270,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
    if(i>=5)ms.push(elapsedNow()-t)
   }
   ms.sort((a,b)=>a-b)
   return {median:ms[14],p95:ms[28],resolution:[gl.drawingBufferWidth,gl.drawingBufferHeight],error:gl.getError()}
  }))
  console.log('season',JSON.stringify(await page.evaluate(()=>{
   const p=walk.phenologyQA.service
   return ['01-15','05-15','05-20','07-15','10-15','10-22','11-02','11-20'].map(md=>{
    const at=p.at(Date.parse('2026-'+md+'T12:00:00'+(md==='01-15'||md.startsWith('11-')?'-05:00':'-04:00')))
    return [md,['ironwood','american-hornbeam','european-hornbeam','pyramidal-hornbeam'].map(key=>{
     const {cover,K,flower,release,seeds}=p.plant(key,at)
     return {key,cover,K,flower,release,seeds,juvenile:p.plant(key,at,{juvenile:true}).seedAvailable}
    })]
   })
  })))
  await page.evaluate(()=>{__take.close();capture.dispose()})
  assert.deepEqual(errors,[])
 }finally{
  try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}}
 }
})
