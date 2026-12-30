// Pre-build observation, 25 samples per second of simulation time.
// Use a private game build and the existing text QA catalogue. No HUD replacement.
import {chromium} from 'playwright-core'
import {withGame} from '../../../things/localized-text-system/build.mjs'
import {once} from 'node:events'
import {spawn} from 'node:child_process'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
assert(process.argv[2]&&(!process.argv[3]||process.argv[3]==='--full-bag'),'Usage: node replay.mjs OUTPUT [--full-bag]')
const out=resolve(process.argv[2])
const fullBag=process.argv[3]==='--full-bag'
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+'/'),'Save the replay outside source')
mkdirSync(out,{recursive:true})
const epoch=Date.parse('2026-12-19T17:00:00Z')
await withGame(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await Promise.race([once(server.stdout,'data'),
   once(server,'exit').then(()=>{throw Error('Server exited before startup')})])
  const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
  browser=await chromium.launch({channel:'chrome',args:['--disable-partial-raster','--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>errors.push(String(e)))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
  await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
  await page.addInitScript(t=>{
    let s=12345
    Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
    window.__take=true
    window.at=t
    Date.now=()=>window.at
    localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:720}))
    Object.defineProperty(window,'walk',{configurable:true,set(w){w.freeze();Object.defineProperty(window,'walk',{value:w})}})
  },epoch)
  await page.goto(url+'?qa')
  await page.waitForFunction(()=>window.walk?.things.ready&&walk.ui&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:90000})
  await page.evaluate(()=>document.fonts.ready)
  const pose=await page.evaluate(async()=>{
   const w=walk,r=w.rooms.load(w.plan.layouts.find(l=>l.b.ref==='HLTH'),1)
   const [x,z]=r.world(27.26,45.566)
   if(!await w.go(...r.world(30.4,51.7),r.yaw,.14))throw Error('Landing failed')
   await r.ready
   w.p.teleport(x,r.y,z,r.yaw)
   w.chase.place(r.yaw,.162)
   w.update(0,true);await w.streaming.drain();w.render()
   const attempts=[]
   for(const a of [0,.25,-.25,.5,-.5,.75]){
     w.chase.place(r.yaw+a,.162);w.update(0,true);w.render()
     attempts.push([a,document.getElementById('act').innerText])
   }
   if(!/coffee/i.test(document.getElementById('act').innerText))throw Error(JSON.stringify(attempts))
   const {y,inside,yaw,pitch,arm}=w.info()
   return {attempts,x,y,z,inside,level:w.rooms.active?.level,yaw,pitch,arm,eye:w.chase.camera.position.toArray(),minute:w.waterloo.value.minute,sky:w.waterloo.value.sky}
  })
  assert.equal(pose.level,1)
  if(fullBag)await page.evaluate(()=>{
    if(!walk.city.state.purchase('tea'))throw Error('Could not seed the full bag')
    walk.update(0,true)
    walk.render()
  })
  const rows=[],images=[]
  for(let frame=0;frame<=(fullBag?4:35);frame++){
   await page.evaluate(t=>window.at=t,epoch+40*frame)
   if(frame===1)await page.keyboard.down('e')
   if(frame===3)await page.keyboard.up('e')
   if(frame===31)await page.keyboard.press('p')
   if(frame===32)await page.keyboard.press('2')
   if(frame===34)await page.keyboard.press('Escape')
   const state=await page.evaluate(frame=>{
    const w=walk
    if(frame)w.update(.04)
    w.render()
    const label=id=>document.getElementById(id).innerText
    return {frame,cash:w.city.state.data.cash,item:w.city.state.data.item?.type,hand:w.controls.activity.read().hands?.id,
     product:w.life.product,act:label('act'),hint:label('routeHint'),owner:w.ui.read().owner,phone:document.querySelector('#phonePanel strong')?.textContent,elapsed:w.p.elapsed}
   },frame)
   rows.push(state)
   images.push(await page.screenshot({type:'jpeg',quality:88}))
  }
  writeFileSync(resolve(out,'counter.mjpeg'),Buffer.concat(images))
  writeFileSync(resolve(out,'counter.json'),JSON.stringify({pose,rows,errors},null,2))
  assert.deepEqual(errors,[])
  assert.match(rows[0].act,/coffee/i)
  if(fullBag){
    assert.match(rows[1].hint,/bag is full/i)
    assert(rows.every(r=>r.cash===40&&r.item==='tea'&&!r.hand))
    console.log('Refusal after seeding tea',rows[1].cash,rows[1].item,rows[1].hint)
    return
  }
  assert.equal(rows[0].cash,45)
  assert.equal(rows[1].cash,42)
  assert.equal(rows[1].hand,'coffee')
  assert(rows.slice(1).every(r=>r.cash===42))
  assert(rows.some(r=>/sip/.test(r.act)))
  assert.match(rows[32].phone,/Wallet.*42/)
  assert.equal(rows[35].owner,'play')
  console.log('First hand, payment, sip offer, wallet and return samples',
   rows.findIndex(r=>r.hand==='coffee'),rows.findIndex(r=>r.cash===42),rows.findIndex(r=>/sip/.test(r.act)),
   rows.findIndex(r=>r.owner==='phone'&&/Wallet/.test(r.phone)),rows.findIndex(r=>r.frame>31&&r.owner==='play'))
 }finally{try{await browser?.close()}finally{server.kill()}}
})
