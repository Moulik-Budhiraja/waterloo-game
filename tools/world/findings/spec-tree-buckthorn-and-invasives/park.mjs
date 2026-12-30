// Run from source with a new sibling directory as the argument.
import {withViewBuild} from '../../../build.mjs'
import {select} from '../../../things/capture-harness/schema.mjs'
import {prime,settle,draw} from '../../../../src/things/capture-harness/browser.mjs'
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
const pose=[203,503,0,-.12],at=[205,26,521],angles=[0,.7]
const cases=[
 ['september',pose,at,angles,'2026-09-12T10:00:00-04:00','Clear',[0,0]],
 ['winter',pose,at,angles,'2026-01-16T12:00:00-05:00','Clear',[0,0]]]
c.wait.push('environment-state/published')
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--disable-accelerated-2d-canvas','--disable-gpu-rasterization']})
 for(const [name,pose,at,angles,when,sky,wind] of cases){
  if(process.argv[3]&&!process.argv.slice(3).includes(name))continue
  Object.assign(c,{ticks:1,seed:17,inputs:[],stills:[0],level:'ground',pose,when,sky,
   fixtures:{'seasonal-phenology':{march:0,september:0},'game-clock':{instant:Date.parse(when)},'environment-state':{global:{sky,wind}}},
   cameras:[{id:'close',type:'player'},{id:'wide',type:'fixed',at,angles}]})
  c.cameras.push({id:'detail',type:'fixed',at:[204,-1.45,501],angles:[0,.1]},{id:'high',type:'fixed',at:[203,145,500],angles:[0,Math.PI/2]})
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto',reducedMotion:'reduce'})
  const errors=[]
  page.on('console',m=>{if(m.type()==='error')console.error(name,m.text())})
  page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
  await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
  await page.addInitScript(()=>{window.elapsedNow=performance.now.bind(performance);})
  await page.addInitScript(prime,c)
  await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
  await page.waitForFunction(()=>{
   if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
   return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
  },null,{timeout:120000})
  try{
   const start=await page.evaluate(settle,c)
   // Only request camera and terrain data here. The global observer also serializes unrelated features.
   const state=await page.evaluate(async ({views})=>{
    await capture.region()
    await __take.drain()
    __take.animations(0)
    const cameras={}
    for(const v of views){
      if(v.at)await __take.region(v.id,v.at[0],v.at[2])
      cameras[v.id]={at:v.at??walk.chase.camera.position.toArray()}
    }
    await __take.drain()
    return {player:walk.info(),cameras}
   },{views:c.cameras,tick:0})
   const info=await page.evaluate(()=>{
    const {p,woods,environmentQA:q}=walk
    const env=q.at({x:p.x,y:p.y+1,z:p.z})
    const pts=[]
    for(let x=197;x<=209;x++)for(let z=495;z<=503;z++){
      const t=walk.terrain.ground,h=t.finished(x,z)
      pts.push([x,z,h,t.surface(x,z),walk.phys.wet(x,z),walk.phys.blocked(x,h+.2,z)])
    }
    const pad=[[204,500.45],[202.5,500.45],[204.42,500.45],[204,500],[202,500]]
    const sites=pad.map(([x,z])=>{
      const t=walk.terrain.ground,h=t.finished(x,z)
      return [x,z,h,t.surface(x,z),walk.phys.wet(x,z),walk.phys.blocked(x,h+.2,z)]
    })
    return {sites,pts,near:[...woods.grid.around(p.x,p.z,20)].filter(t=>Math.hypot(t.x-p.x,t.z-p.z)<10).map(({x,y,z,h,type,variant,sx,sz})=>({x,y,z,h,type,variant,sx,sz})),wind:env.wind,sky:env.sky,instant:env.instant}
   })
   console.log(name,JSON.stringify({start,info,player:state.player}))
   assert.equal(info.instant,Date.parse(when))
   assert.equal(info.sky,sky)
   assert.deepEqual(info.wind,wind)
   assert.ok(info.sites.every(([, ,h,s,wet,blocked])=>Number.isFinite(h)&&s===1&&!wet&&!blocked))
   const plot=info.pts.filter(([x,z])=>x>=200&&x<=205&&(z===499||z===500))
   assert.equal(plot.length,12)
   assert.ok(plot.every(([, ,h,s,wet,blocked])=>Number.isFinite(h)&&s===1&&!wet&&!blocked))
   assert.ok(info.pts.some(([x,z,,,,blocked])=>x===205&&z===498&&blocked))
   for(const view of c.cameras){
    const {png,...metrics}=await page.evaluate(draw,{view,tick:0})
    const path=join(out,name+'-'+view.id+'.png')
    if(png)writeFileSync(path,Buffer.from(png,'base64'))
    else await page.screenshot({path})
    console.log(name,view.id,JSON.stringify({...state.cameras[view.id],calls:metrics.calls,triangles:metrics.triangles}))
   }
   if(name==='september'){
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
