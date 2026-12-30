// Reproduce the RSH sofa control with the Dining baseline clock and seed.
import {withViewBuild} from '../../../build.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {chromium} from 'playwright-core'
import {writeFileSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import assert from 'node:assert/strict'
const out=resolve(process.argv[2])
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
  browser=await chromium.launch({channel:'chromium',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
  page.setDefaultTimeout(360000)
  const errors=[]
  page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text().slice(0,400))})
  page.on('pageerror',error=>{errors.push(String(error));console.error(error)})
  const clock=Date.parse('2026-12-19T17:00:00Z')
  await page.clock.setFixedTime(new Date(clock))
  await page.route('**/conditions',r=>r.fulfill({json:{clock,report:null,stale:false}}))
  await page.addInitScript(()=>{
   let seed=12345
   Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
   localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({minute:720,sky:'Clear'}))
   const observer=new MutationObserver(()=>{
    if(document.body?.classList.contains('ready')&&window.walk){walk.freeze();observer.disconnect()}
   })
   observer.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
  })
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:360000})
  await page.waitForFunction(()=>window.walk?.shellQA&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
  const room=await page.evaluate(async()=>{
   const w=walk
   w.waterloo.set({sky:'Clear',minute:720})
   await w.go(-392,73,0,.3)
   const layout=w.plan.layouts.find(l=>l.b.ref==='RSH')
   const r=w.rooms.load(layout,1)
   await r.ready
   w.rooms.enter(r)
   w.p.teleport(-379.511470,r.y,81.553753,-.836163)
   w.chase.place(-.836163,.23)
   w.update(0,true)
   return [layout.b.id,r.level,w.waterloo.value.sky,w.waterloo.value.minute]
  })
  assert.deepEqual(room,[440380006,1,'Clear',720])
  await page.waitForFunction(()=>walk.scene.getObjectByName('WashPlate')&&walk.furnitureQA)
  await page.evaluate(()=>document.fonts.ready.then(()=>true))
  await page.evaluate(()=>walk.materialQA.settled())
  const report={room}
  async function views(name){
   for(const wide of [false,true]){
    const result=await page.evaluate(wide=>{
     const w=walk,c=w.chase.camera,old=c.clone(),shown=w.avatar.model.visible
     if(wide){
      w.avatar.model.visible=true
      c.position.set(-382.157532,5.499,81.264962)
      c.lookAt(-378.769394,4.559,80.883438)
      c.fov=68;c.updateProjectionMatrix();c.updateMatrixWorld()
     }
     w.render()
     const times=[]
     for(let i=0;i<31;i++){
      const start=performance.now()
      w.render()
      times.push(performance.now()-start)
     }
     const result={info:w.info(),eye:c.position.toArray(),fov:c.fov,median:times.sort((a,b)=>a-b)[15],times,
       png:w.renderer.domElement.toDataURL('image/png').split(',')[1]}
     w.avatar.model.visible=shown
     c.copy(old);c.updateMatrixWorld()
     return result
    },wide)
    const key=name+(wide?'-wide':'-follow')
    writeFileSync(join(out,key+'.png'),Buffer.from(result.png,'base64'))
    delete result.png
    console.log(key,result.info,result.median)
    report[key]=result
   }
  }
  await views('room')
  const at=ms=>page.evaluate(ms=>{
   const f=walk.furnitureQA
   f.advanceTo(ms);f.record()
   return f.snapshot()
  },ms)
  async function press(key,ms){
   await at(ms)
   await page.keyboard.down(key)
   await at(ms+50)
   await page.keyboard.up(key)
  }
  for(const mode of ['shift','pane','wall','door','slab','interrupt','busy','return','resident','lost','pillow','live']){
   const start=await page.evaluate(async mode=>{
    const w=walk,f=w.furnitureQA
    f.reset()
    w.p.teleport(-379.511470,w.rooms.active.y,81.553753,-.836163)
    w.chase.place(-.836163,.23)
    w.update(0,true)
    await f.stage('sofa')
    if(mode==='resident')f.actor()
    if(mode==='busy')f.fault('busy')
    f.record()
    return f.snapshot()
   },mode)
   if(mode==='shift')await views('staged')
   const test=report[mode]={start}
   if(mode==='pillow'){
    await at(100)
    test.aim=await page.evaluate(()=>{
     const w=walk,c=w.chase.camera,a=w.p.heading
     const v=c.position.clone().set(w.p.x-.71*Math.sin(a)-1.26*Math.cos(a),w.p.y+.57,
       w.p.z-.71*Math.cos(a)+1.26*Math.sin(a)).project(c)
     const release=w.controls.arbitration.service.tap(v.x,v.y,'touch','scene')
     release(v.x,v.y)
     return v.toArray()
    })
    test.sit=await at(1990)
    await press('Space',2200)
    test.end=await at(3690)
   }else if(mode==='live'){
    const tick=n=>page.evaluate(n=>{
     for(let i=0;i<n;i++)walk.update(.01)
     return walk.furnitureQA.snapshot()
    },n)
    await tick(1)
    await page.keyboard.press('e')
    test.sit=await tick(80)
    await page.keyboard.press('e')
    test.end=await tick(40)
   }else{
    if(mode==='resident'){await at(100);await page.evaluate(()=>walk.furnitureQA.request())}
    else await press('e',100)
    await at(500)
    if(['wall','pane','slab','door'].includes(mode))await page.evaluate(m=>walk.furnitureQA.obstacle(m),mode)
    if(mode==='interrupt')await press('w',500)
    test.sit=await at(850)
    if(mode==='shift'){
     await views('sit')
     await press('d',1100)
     test.mid=await at(1264)
     test.arrival=await at(1428)
    }
    if(mode==='return'){
     await page.evaluate(()=>walk.furnitureQA.obstacle('return'))
     await press('e',1200)
     test.blocked=await at(1700)
     await page.evaluate(()=>walk.furnitureQA.obstacle('open'))
     await press('e',1800)
    }
    if(mode==='resident'){await at(1200);await page.evaluate(()=>walk.furnitureQA.request())}
    if(mode==='lost'&&test.sit.target)await page.evaluate(()=>walk.furnitureQA.fault('remove'))
    test.end=await at(2150)
   }
   console.log(mode,start.winner,test.end.trace.map(e=>[e.event,e.time,e.target]),test.end.seat)
   writeFileSync(join(out,'trace.json'),JSON.stringify(report,null,2))
  }
  assert.deepEqual(errors,[])
 }finally{await browser?.close();server.kill()}
})
