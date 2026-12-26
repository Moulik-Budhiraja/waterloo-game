// Diagnostic measurements only. Supply a fresh output directory outside the checkout.
import {withViewBuild} from '../../../build.mjs'
import {prime,settle,draw} from '../../../../src/things/capture-harness/browser.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {join,sep} from 'node:path'
import {mkdirSync,writeFileSync,realpathSync} from 'node:fs'
import assert from 'node:assert/strict'

const out=process.argv[2]
assert(!(realpathSync(join(out,'..'))+sep).startsWith(realpathSync('.')+sep))
mkdirSync(out)
// Keep the same start protocol as the worn-grass-and-desire-lines probe.
const when='2026-05-01T12:00:00-04:00',sky='Clear'
const cases=[
 ['albert',[720.23,-610.2,-2.65215,.48],[720.23,36,-595.2]],
 ['return',[720.23,-610.2,.48944,.48],[720.23,36,-595.2]],
 ['island',[-779.68,-315.23,-1.11539,.48],[-779.68,44,-300.23]],
 ['reverse',[-779.68,-315.23,2.0262,.48],[-779.68,44,-300.23]],
 ['edge',[-784.69,-325.47,-1.11539,.48],[-784.69,44,-310.47]]
]
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
  {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--ignore-gpu-blocklist']})
  for(const [name,pose,at] of cases){
   if(process.argv[3]&&!process.argv.slice(3).includes(name))continue
   const cameras=[{id:'player',type:'player'},{id:'wide',type:'fixed',at,angles:[0,Math.atan(2)]}]
   if(name==='island')cameras.push({id:'high',type:'fixed',at:[-779.68,164,-240.23],angles:[0,Math.atan(2)]})
   const c={when,sky,seed:17,pose,level:'ground',cameras,wait:['environment-state/published'],
    fixtures:{'game-clock':{instant:Date.parse(when)},'environment-state':{global:{sky,wind:[5,0]}}}}
   const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto',reducedMotion:'reduce'})
   const errors=[]
   const report=e=>errors.push(e.message)
   page.on('pageerror',report)
   try{
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(when),report:null}}))
    await page.addInitScript({content:'window.elapsedNow=performance.now.bind(performance);('+prime.toString()+')('+JSON.stringify(c)+')'})
    await page.goto(url)
    await page.waitForFunction(()=>{
     if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
     return window.walk?.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
    },null,{timeout:90000})
    await page.evaluate(async c=>{
     walk.freeze()
     await capture.prepare(c.fixtures,c.seed)
    },c)
    const start=await page.evaluate(settle,c)
    const eye=await page.evaluate(async cameras=>{
     await capture.region()
     await __take.drain()
     __take.animations(0)
     for(const v of cameras)if(v.at)await __take.region(v.id,v.at[0],v.at[2])
     await __take.drain()
     return walk.chase.camera.position.toArray()
    },cameras)
    console.log(name,start.x,start.y,start.z,start.level,start.minute,start.sky,eye)
    console.log(await page.evaluate(()=>{
     const {terrain:{ground},p,phys}=walk
     const yaw=walk.chase.yaw,rows=[]
     for(let i=-80;i<=80;i++){
      const d=i/10,x=p.x+d*Math.cos(yaw),z=p.z-d*Math.sin(yaw)
      const {code,grass,hit}=walk.groundQA.probe(x,z)
      const tag=[code,grass,hit?.part].join('/')
      if(rows.at(-1)?.[1]!==tag)rows.push([d,tag])
     }
     const {blocked,wet}=walk.info()
     const {code,grass}=walk.groundQA.probe(p.x,p.z)
     return {blocked,wet,code,grass,yaw,rows}
    }))
    for(const view of cameras){
     const {png,...counts}=await page.evaluate(draw,{view,tick:0})
     console.log(name,view.id,counts)
     const path=join(out,name+'-'+view.id+'.png')
     if(png)writeFileSync(path,Buffer.from(png,'base64'))
     else await page.screenshot({path})
    }
    if(name==='albert')console.log('player readback',await page.evaluate(()=>{
     const gl=walk.renderer.getContext(),px=new Uint8Array(4),ms=[]
     for(let i=0;i<24;i++){
      const t=elapsedNow()
      walk.render()
      gl.readPixels(480,270,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
      if(i>=4)ms.push(elapsedNow()-t)
     }
     ms.sort((a,b)=>a-b)
     const {calls,triangles}=walk.renderer.info.render
     return {calls,triangles,median:ms[9],p95:ms[18],size:[gl.drawingBufferWidth,gl.drawingBufferHeight],error:gl.getError()}
    }))
    if(name==='albert')console.log('repeat Albert',await page.evaluate(async()=>{
     const log=[]
     walk.update(0,true)
     await __take.drain()
     walk.controls.keys.add('KeyW')
     for(let tick=1;tick<=90;tick++){
      if(tick===61)walk.controls.keys.delete('KeyW')
      __take.advance(tick)
      if(tick%30===0){
       const {x,y,z,grounded}=walk.p
       log.push([tick,x,y,z,grounded])
      }
     }
     return log
    }))
    await page.evaluate(()=>{__take.close();capture.dispose()})
    assert.deepEqual(errors,[])
   }catch(error){console.error(name,error.message.slice(0,600));process.exitCode=1}finally{await page.close()}
  }
 }finally{
  try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}}
 }
})
