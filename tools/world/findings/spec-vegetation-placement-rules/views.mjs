// Measure the shipped game, with no test planting geometry. Use an empty external output directory.
import {withViewBuild} from '../../../build.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {realpathSync} from 'node:fs'
import {join,sep} from 'node:path'
import assert from 'node:assert/strict'
const out=realpathSync(process.argv[2])
assert(!(out+sep).startsWith(realpathSync('.')+sep))
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1}),errors=[]
  page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
  page.on('console',m=>{if(m.type()==='error'){console.error(m.text());errors.push(m.text())}})
  const epoch=Date.parse('2026-07-15T16:00:00Z')
  await page.clock.setFixedTime(new Date(epoch))
  await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
  await page.addInitScript(()=>{
   let s=12345
   Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
   localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:720}))
   const raf=requestAnimationFrame.bind(window)
   window.requestAnimationFrame=f=>raf(t=>{window.walk?.freeze();f(t)})
  })
  await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
  await page.waitForFunction(()=>{if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent);return window.walk?.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'},null,{timeout:90000})
  for(const [name,pose,eye,target] of [
   ['quad',[17.5,67.67,-2.98147,.29],[21,28,90],[18,5.5,70]],
   ['lot',[106.69,150.48,2.02,.34],[115,30,157],[100,5,140]]
  ]){
   console.log(name,await page.evaluate(async pose=>{
    const w=walk
    w.freeze()
    await document.fonts.ready
    if(!await w.go(...pose))throw Error('Arrival failed')
    await w.streaming?.drain()
    w.update(0,true)
    await Promise.all([...w.gfx.lights.maps.values()].map(m=>m.ready))
    await Promise.all([...w.terrain.pending.values()])
    await w.groundQA?.settled()
    window.original=w.chase.camera.clone()
    const {sky,minute}=w.waterloo.value
    const {x,y,z,wet,blocked,inside}=w.info()
    if(blocked||wet||inside||sky!=='Clear'||minute!==720||Math.hypot(x-pose[0],z-pose[1])>.001)throw Error(JSON.stringify(w.info()))
    return {sky,minute,x,y,z,code:w.terrain.ground.surface(x,z)}
   },pose))
   const initial=new Map()
   for(const view of ['player','wide','player2','wide2']){
    const result=await page.evaluate(({wide,eye,target})=>{
     const w=walk,c=w.chase.camera
     c.copy(window.original)
     if(wide){
      c.fov=76
      c.position.set(...eye)
      c.lookAt(...target)
     }
     c.updateProjectionMatrix()
     c.updateMatrixWorld()
     w.render()
     const {calls,triangles}=w.info()
     return {eye:c.position.toArray(),fov:c.fov,calls,triangles}
    },{wide:view.startsWith('wide'),eye,target})
    console.log(name,view,JSON.stringify(result))
    const bytes=await page.screenshot({path:join(out,name+'-'+view+'.png')})
    const key=view.replace(/2$/,'')
    if(view===key)initial.set(key,{result,bytes})
    else{
     assert.deepEqual(result,initial.get(key).result)
     assert(bytes.equals(initial.get(key).bytes),name+' '+key+' changed between exposures')
    }
   }
   await page.evaluate(()=>walk.chase.camera.copy(window.original))
  }
  assert.deepEqual(errors,[])
 }finally{
  try{await browser?.close()}finally{server.kill('SIGTERM')}
 }
})
