// Run from source with the output directory outside the checkout.
import {withGame} from '../eit-exit-frame-height/view.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {realpathSync,readFileSync} from 'node:fs'
import {join,sep} from 'node:path'
import assert from 'node:assert/strict'
const out=realpathSync(process.argv[2])
assert(!(out+sep).startsWith(realpathSync('.')+sep))
await withGame(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('View server stopped')})])
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  const errors=[],page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
  page.on('pageerror',e=>errors.push(String(e)))
  const epoch=Date.parse('2026-12-19T17:00:00Z')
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
  await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:90000})
  const setup=await page.evaluate(async()=>{
   const w=walk
   w.freeze()
   await document.fonts.ready
   if(!await w.go(1404,415,-2.64,.08))throw Error('Arrival failed')
   await w.terrain.loadStart(1404,415,410)
   w.update(0,true)
   await Promise.all([...w.terrain.pending.values()])
   window.original=w.chase.camera.clone()
   const {sky,minute}=w.waterloo.value
   return {sky,minute,library:w.plan.data.blocks.find(b=>b.id===43251385).id}
  })
  assert.deepEqual(setup,{sky:"Clear",minute:720,library:43251385})
  console.log(setup)
  for(const name of ['player','wide','player2','wide2']){
   const result=await page.evaluate(wide=>{
    const w=walk,c=w.chase.camera
    c.copy(window.original)
    if(wide){
     c.fov=76
     c.position.set(1382,49,395)
     c.lookAt(1404,3,453)
    }
    c.updateProjectionMatrix();c.updateMatrixWorld()
    w.render()
    return {info:w.info(),eye:c.position.toArray(),fov:c.fov}
   },name.startsWith('wide'))
   assert(!result.info.blocked&&!result.info.wet)
   assert.equal(result.info.x,1404)
   assert.equal(result.info.z,415)
   assert.ok(Math.abs(result.info.y-1.525)<0.001)
   console.log(name,JSON.stringify(result))
   await page.screenshot({path:join(out,name+'.png')})
  }
  await page.evaluate(()=>walk.chase.camera.copy(window.original))
  for(const name of ['player','wide']) assert.ok(readFileSync(join(out,name+'.png')).equals(readFileSync(join(out,name+'2.png'))),name+' changed across zero-time captures')
  assert.deepEqual(errors,[])
 }finally{
  try{await browser?.close()}finally{server.kill('SIGTERM')}
 }
})
