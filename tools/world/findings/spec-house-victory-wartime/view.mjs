// Run from source with a separate, existing output directory and Node 24.
// Adapted from ../spec-house-factory-worker-houses/view.mjs for three fixed views.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {join,sep} from 'node:path'
import {realpathSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'
import assert from 'node:assert/strict'
const out=realpathSync(process.argv[2])
assert(!(out+sep).startsWith(realpathSync('.')+sep))
await withViewBuild(out,async root=>{
const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
let browser
try{
 const [line]=await once(server.stdout,'data')
 console.log(String(line))
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH||chromium.executablePath(),headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
 const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
 const errors=[];page.on('pageerror',e=>{errors.push(String(e));console.error(String(e))})
 page.on('console',msg=>{if(msg.type()==='error')console.log(msg.text().slice(0,300))})
 const epoch=Date.parse('2026-10-13T16:00:00Z')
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
 await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:110000})
 console.log(await page.evaluate(async()=>{
   const w=walk
   w.freeze()
   await document.fonts.ready
   if(!await w.go(1102.243,-593.976,2.028148,-.18))throw Error('Arrival failed')
   await w.terrain.loadStart(1102.243,-593.976,410)
   w.update(0,true)
   await Promise.all([...w.terrain.pending.values()])
   w.update(0,true)
   window.original=w.chase.camera.clone()
   const {sky,minute}=w.waterloo.value
   if(sky!=='Clear'||minute!==720)throw Error('Weather mismatch')
   return {sky,minute}
 }))
 for(const name of ['player','wide','flight','player2','wide2','flight2']){
   const result=await page.evaluate(name=>{
    const w=walk,c=w.chase.camera
    c.copy(window.original)
    if(name.startsWith('wide')){c.fov=54;c.position.set(1116,23,-582);c.lookAt(1089,5,-587)}
    if(name.startsWith('flight')){c.fov=54;c.position.set(1110,145,-600);c.lookAt(1089,5,-587)}
    c.updateProjectionMatrix();c.updateMatrixWorld()
    w.render()
    return {info:w.info(),eye:c.position.toArray(),fov:c.fov}
   },name)
   assert(!result.info.blocked&&!result.info.wet)
   console.log(name,JSON.stringify(result))
   await page.screenshot({path:join(out,name+'.png')})
 }
 assert.deepEqual(errors,[])
}finally{try{await browser?.close()}finally{server.kill('SIGTERM')}}
})
