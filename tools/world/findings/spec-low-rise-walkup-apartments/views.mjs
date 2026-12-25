// Audit the stock game only. Pass an external output directory from the source root.
import {withViewBuild} from '../../../build.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync,realpathSync} from 'node:fs'
import {join,sep} from 'node:path'
import assert from 'node:assert/strict'

mkdirSync(process.argv[2],{recursive:true})
const out=realpathSync(process.argv[2])
assert(!(out+sep).startsWith(realpathSync('.')+sep))
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
   {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
  browser=await chromium.launch({executablePath:chromium.executablePath(),headless:true,
   args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:'America/Toronto'})
  const errors=[],time=Date.parse('2026-10-06T17:00:00Z')
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  await page.clock.setFixedTime(new Date(time))
  await page.route('**/conditions',r=>r.fulfill({json:{clock:time,report:null}}))
  await page.addInitScript(()=>{
   let seed=12345
   Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
   localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:780}))
   const watch=new MutationObserver(()=>{
    if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watch.disconnect()}
   })
   watch.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
  })
  await page.goto(url)
  await page.waitForFunction(()=>{
   if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
   return window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&
    +getComputedStyle(document.querySelector('#loading')).opacity===0
  },null,{timeout:120000})
  const setup=await page.evaluate(async time=>{
   const w=walk
   w.freeze();w.controls.clear()
   await w.clockQA.pin(time,'Clear')
   w.waterloo.set({sky:'Clear',minute:780})
   if(!await w.go(705.39,-1005.845,-1.115,-.12))throw Error('Travel failed')
   while(w.terrain.pending.size)await Promise.all(w.terrain.pending.values())
   w.chase.distance=2.7;w.chase.place(-1.115,-.12)
   w.update(0,true);w.render()
   const l=w.plan.layouts.find(l=>l.b.id===219963687)
   const {sky,minute}=w.waterloo.value
   return {sky,minute,info:w.info(),near:w.arch.live.get(l)?.near,doors:l.doors.length,
    grade:[...l.b.p,[711.675,-1008.925],[705.39,-1005.845]].map(([x,z])=>w.plan.terrain.at(x,z))}
  },time)
  console.log('setup',JSON.stringify(setup))
  assert(setup.near&&setup.sky==='Clear'&&setup.minute===780&&!setup.info.blocked&&!setup.info.wet)
  const views={}
  for(const name of ['chase','wide','flight']){
   const row=await page.evaluate(name=>{
    const w=walk,c=w.chase.camera,orig=c.clone()
    try{
     if(name==='wide'){c.position.set(686,43,-1018);c.lookAt(720.76,19,-1013.345)}
     if(name==='flight'){c.position.set(720.76,202,-1013.345);c.rotation.set(-Math.PI/2,0,0,'YXZ')}
     c.updateProjectionMatrix();c.updateMatrixWorld(true)
     const info=w.renderer.info,reset=info.reset,gl=w.renderer.getContext(),pixel=new Uint8Array(4)
     let calls=0,triangles=0
     info.reset=()=>{calls+=info.render.calls;triangles+=info.render.triangles;reset.call(info)}
     try{
      for(let i=0;i<2;i++){
       reset.call(info);calls=triangles=0;w.render()
       gl.readPixels(480,270,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
      }
      return {calls:calls+info.render.calls,triangles:triangles+info.render.triangles,
       eye:c.position.toArray(),fov:c.fov,png:w.renderer.domElement.toDataURL()}
     }finally{info.reset=reset}
    }finally{c.copy(orig);c.updateMatrixWorld(true)}
   },name)
   writeFileSync(join(out,name+'.png'),Buffer.from(row.png.split(',')[1],'base64'))
   delete row.png
   console.log(name,JSON.stringify(row))
   views[name]=row
  }
  assert.deepEqual(errors,[])
  writeFileSync(join(out,'views.json'),JSON.stringify({setup,views},null,2)+'\n')
 }finally{try{await browser?.close()}finally{server.kill()}}
})
