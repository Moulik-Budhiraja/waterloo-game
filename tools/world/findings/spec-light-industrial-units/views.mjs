// Adapted from the commercial-building-services observation script.
// Run from source with the output directory outside the checkout.
import {withViewBuild as withGame} from '../../../build.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {realpathSync} from 'node:fs'
import {join,sep} from 'node:path'
import assert from 'node:assert/strict'
const out=realpathSync(process.argv[2])
assert(!(out+sep).startsWith(realpathSync('.')+sep))
await withGame(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({channel:process.env.WORLD_BROWSER||'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  const errors=[],page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
  page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
  const epoch=Date.parse('2026-09-17T16:00:00Z')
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
  await page.waitForFunction(()=>window.walk?.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:90000})
  for(const [name,pose,eye,target] of [
   ['front',[584.76,507.41,.1812,.08],[603,22,527],[574.5,1.6,497]],
   ['back',[580.74,483,-2.9604,.08],[591,18,458],[574.5,1.6,497]]
  ]){
   const state=await page.evaluate(async pose=>{
    const w=walk
    w.freeze()
    await document.fonts.ready
    if(!await w.go(...pose))throw Error('Arrival failed')
    await w.terrain.loadStart(pose[0],pose[1],410)
    w.update(0,true)
    await Promise.all([...w.terrain.pending.values()])
    window.original=w.chase.camera.clone()
    const {sky,minute}=w.waterloo.value
    return {sky,minute}
   },pose)
   console.log(name,state)
   assert.deepEqual(state,{sky:'Clear',minute:720})
   for(const mode of ['player','wide','flight']){
    const wide=mode!=='player'
    const result=await page.evaluate(({wide,eye,target})=>{
     const w=walk,c=w.chase.camera
     c.copy(window.original)
     if(wide){
      c.fov=70
      c.position.set(...eye)
      c.lookAt(...target)
     }
     c.updateProjectionMatrix();c.updateMatrixWorld()
     const samples=[]
     for(let i=0;i<3;i++){w.render();const {calls,triangles}=w.info();samples.push([calls,triangles])}
     const {x,y,z,blocked,wet,inside}=w.info();return {info:{x,y,z,blocked,wet,inside},eye:c.position.toArray(),fov:c.fov,samples}
    },{wide,eye:mode==='flight'?[eye[0],175,eye[2]]:eye,target})
    assert(!result.info.blocked&&!result.info.wet&&!result.info.inside)
    assert(Math.hypot(result.info.x-pose[0],result.info.z-pose[1])<.001)
    console.log(name,mode,JSON.stringify(result))
    await page.screenshot({path:join(out,name+'-'+mode+'.png')})
   }
   await page.evaluate(()=>walk.chase.camera.copy(window.original))
  }
  assert.deepEqual(errors,[])
 }finally{
  try{await browser?.close()}finally{server.kill('SIGTERM')}
 }
})
