// Run from source with a new sibling directory as the argument.
import {withViewBuild} from '../../../build.mjs'
import {select} from '../../../things/capture-harness/schema.mjs'
import {prime,settle,boundary,draw} from '../../../../src/things/capture-harness/browser.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve,join,sep} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const out=resolve(process.argv[2])
assert(!out.startsWith(process.cwd()+sep))
mkdirSync(out)
const c=select('design/specs/capture-harness.md','quad')
const pose=[-727,-688,0,-.18],at=[-729,34,-664],angles=[0,.43]
const cases=[
 ['summer',pose,at,angles,'2026-07-16T13:00:00-04:00','Clear',[0,0]],
 ['wind',pose,at,angles,'2026-07-16T13:00:00-04:00','Clear',[5,0]],
 ['winter',pose,at,angles,'2026-01-16T12:00:00-05:00','Snow',[10,0]],
 ['flight',pose,at,angles,'2026-07-16T13:00:00-04:00','Clear',[0,0]],
 ['street',[1072,-638,0,-.15],[1074,26,-625],[0,.6],'2026-07-16T13:00:00-04:00','Clear',[0,0]]
]
c.wait.push('environment-state/published')
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--disable-accelerated-2d-canvas','--disable-gpu-rasterization','--use-angle=metal']})
 for(const [name,pose,at,angles,when,sky,wind] of cases){
  if(process.argv[3]&&!process.argv.slice(3).includes(name))continue
  Object.assign(c,{ticks:1,seed:17,inputs:[],stills:[0],level:'ground',pose,when,sky,
   fixtures:{'game-clock':{instant:Date.parse(when)},'environment-state':{global:{sky,wind}}},
   cameras:[{id:'close',type:'player'},{id:'wide',type:'fixed',at,angles}]})
  if(name==='summer')c.cameras.push({id:'ring',type:'fixed',at:[-728.98,16.8445,-691.6],angles:[0,0]},
   {id:'fork',type:'fixed',at:[-728.98,21,-689],angles:[0,0]})
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto',reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
  await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
  await page.addInitScript(()=>{window.elapsedNow=performance.now.bind(performance);window.delayNative=setTimeout;window.clearNative=clearTimeout;})
  await page.addInitScript(prime,c)
  await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
  await page.waitForFunction(()=>{
   if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
   return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
  },null,{timeout:120000})
  try{
   const start=await page.evaluate(settle,c)
   const state=await page.evaluate(boundary,{views:c.cameras,tick:0})
   const info=await page.evaluate(()=>{
    const {p,woods,environmentQA:q}=walk
    const env=q.at({x:p.x,y:p.y+1,z:p.z})
    return {near:[...woods.grid.around(p.x,p.z,20)].filter(t=>Math.hypot(t.x-p.x,t.z-p.z)<10).map(({x,y,z,h,type,variant,sx,sz})=>({x,y,z,h,type,variant,sx,sz})),wind:env.wind,sky:env.sky,instant:env.instant}
   })
   console.log(name,JSON.stringify({start,info,player:state.player}))
   for(const view of c.cameras){
    const {png,...metrics}=await page.evaluate(draw,{view,tick:0})
    const path=join(out,name+'-'+view.id+'.png')
    if(png)writeFileSync(path,Buffer.from(png,'base64'))
    else await page.screenshot({path})
    console.log(name,view.id,JSON.stringify({...state.cameras[view.id],calls:metrics.calls,triangles:metrics.triangles}))
   }
   if(name==='flight'){
    await page.emulateMedia({reducedMotion:'no-preference'})
    const result=await page.evaluate(async()=>{
     window.setTimeout=delayNative
     window.clearTimeout=clearNative
     const {renderer,chase}=walk,draw=renderer.render,frames=[]
     renderer.render=function(scene,cam){
      const ret=draw.call(this,scene,cam)
      if(cam===chase.camera&&cam.position.y===545&&!renderer.getRenderTarget()&&!frames.length){
       frames.push({at:cam.position.toArray(),rotation:cam.quaternion.toArray(),png:renderer.domElement.toDataURL().split(',')[1]})
      }
      return ret
     }
     try{
      await walk.travel(-1,{x:1072,z:-638,yaw:0,pitch:-.15,label:'Hazel'})
      return {frames,landing:walk.info()}
     }finally{renderer.render=draw}
    })
    assert.equal(result.frames.length,1)
    const {png,...overhead}=result.frames[0]
    console.log('flight',overhead,result.landing)
    writeFileSync(join(out,'overhead.png'),Buffer.from(png,'base64'))
    assert.ok(Math.hypot(result.landing.x-1072,result.landing.z+638)<.1)
   }
   if(name==='summer'){
    console.log(name,'render',await page.evaluate(()=>{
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
   }
   assert.deepEqual(errors,[])
   await page.evaluate(()=>{__take.close();capture.dispose()})
  }catch(e){console.error(name,e,await page.evaluate(()=>walk.info()));process.exitCode=1}
  finally{await page.close()}
 }
 }finally{
  try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}}
 }
})
