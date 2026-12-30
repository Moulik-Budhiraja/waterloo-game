import {ordinarySeat} from './baseline.mjs'
// Reuse the finish check build and the furnishing check RSH poses.
import {withViewBuild} from '../../build.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {chromium} from 'playwright-core'
import {readFileSync,writeFileSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {run} from './cases.mjs'
const out=resolve(process.argv[process.argv.indexOf('--out')+1])
const requested=process.argv[process.argv.indexOf('--case')+1]
mkdirSync(out,{recursive:true})
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
const coverage=requested==='coverage'?await import('./coverage.mjs'):null
coverage?.census(out)
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
  browser=await chromium.launch({channel:'chrome',timeout:360000,headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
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
  console.log('browser ready')
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:360000})
  await page.waitForFunction(()=>window.walk?.shellQA&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
  console.log('game ready')
  const setup=await page.evaluate(async()=>{
   const w=walk
   w.waterloo.set({sky:'Clear',minute:720})
   await w.go(-391.6,72.27,0)
   const layout=w.plan.layouts.find(l=>l.b.ref==='RSH')
   const room=w.rooms.load(layout,1)
   await room.ready
   w.rooms.enter(room)
   // Transform the Community Kitchen drawing axes as west-jerome-residence.ts does.
   const a=-Math.atan2(30.725,36.811),c=Math.cos(a),s=Math.sin(a)
   const q=(u,v)=>room.world(-105.687+c*u+s*v,-12.644-s*u+c*v)
   const [x,z]=q(41.65,-6.55),[b,d]=q(40.371,-4.797+6.946*.198)
   const yaw=Math.atan2(x-b,z-d)
   w.p.teleport(x,room.y,z,yaw)
   w.chase.place(yaw,.14)
   w.update(0,true)
   w.render()
   return {id:layout.b.id,level:room.level,info:w.info(),r:room.y,sky:w.waterloo.value.sky,
     min:w.waterloo.value.minute,angle:yaw,eye:q(44.1,-7.9),target:q(41.4,-3.8)}
  })
  assert.equal(setup.id,440380006)
  assert.equal(setup.level,1)
  assert.equal(setup.info.blocked,false)
  assert.equal(setup.info.wet,false)
  assert.equal(setup.sky,'Clear')
  assert.equal(setup.min,720)
  await page.waitForFunction(()=>!!walk.scene.getObjectByName('WashPlate'))
  await page.evaluate(()=>document.fonts.ready.then(()=>true))
  await page.evaluate(()=>walk.materialQA.settled())
  await page.waitForFunction(()=>!!walk.homeTablesQA)
  console.log('room ready')
  await ordinarySeat(page,out)
  console.log('legacy seat passed')
  const result={setup,before:{},after:{}}
  let failed
  for(const pass of ['before','after']){
  await page.evaluate(()=>{walk.chase.place(1.9173197024,.14);walk.chase.camera.fov=68;walk.chase.camera.updateProjectionMatrix()})
  for(const mode of ['follow','wide']){
   result[mode]=result[pass][mode]=await page.evaluate(({mode,setup})=>{
    const w=walk,c=w.chase.camera
    w.update(0,true)
    if(mode==='wide'){
     const [x,z]=setup.eye,[b,d]=setup.target
     c.position.set(x,setup.r+2.68,z)
     c.lookAt(b,setup.r+.95,d)
     c.fov=76
     c.updateProjectionMatrix()
     c.updateMatrixWorld()
    }
    w.render()
    const times=[]
    for(let i=0;i<31;i++){
     const start=performance.now()
     w.render()
     times.push(performance.now()-start)
    }
    const plate=w.scene.getObjectByName('WashPlate').getWorldPosition(c.position.clone()).toArray()
    return {info:w.info(),camera:c.position.toArray(),fov:c.fov,plate,median:times.sort((a,b)=>a-b)[15],times}
   },{mode,setup})
   console.log(mode,result[mode].info.calls,result[mode].info.triangles,result[mode].median)
   await page.screenshot({path:join(out,pass+'-'+mode+'.png')})
  }
  if(pass==='before'){
   try{await (coverage?coverage.coverage(page,out):run(page,out,requested))}
   catch(e){failed=e;console.error(e);await page.evaluate(()=>walk.homeTablesQA.dispose())}
  }
  }
  writeFileSync(join(out,'baseline.json'),JSON.stringify(result,null,2))
  for(const mode of ['follow','wide']){
   const control=result.before[mode],final=result.after[mode]
   for(const k of ['calls','triangles','textures'])assert.equal(control.info[k],final.info[k])
   console.log(mode,'median delta',final.median-control.median)
   const before=readFileSync(join(out,'before-'+mode+'.png'))
   assert(before.equals(readFileSync(join(out,'after-'+mode+'.png'))),'Changed residence view '+mode)
  }
  assert.deepEqual(errors,[])
  if(failed)throw failed
 }finally{await browser?.close();server.kill()}
})
