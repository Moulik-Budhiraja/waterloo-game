// From source, node tools/world/findings/spec-bank-branch-interiors/views.mjs ../proof
import {withGame} from '../eit-exit-frame-height/view.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {copyFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {chromium} from 'playwright-core'
const out=resolve(process.argv[2])
mkdirSync(out,{recursive:true})
await withGame(out,async root=>{
 copyFileSync('REFERENCES.md',resolve(root,'assets/sources.txt'))
 for(const owner of ['sound-asset-pipeline','world-streaming','navigation']){
  const {pack}=await import('../../../things/'+owner+'/pack.mjs')
  pack(root,...(owner==='sound-asset-pipeline'?[true]:[]))
 }
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal']})
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:'America/Toronto',locale:'en-CA'})
  page.on('pageerror',e=>console.error(e.message))
  page.on('response',r=>{if(r.status()>=400)console.error(r.status(),r.url())})
  const date=new Date('2026-10-06T16:00:00Z')
  await page.clock.setFixedTime(date)
  await page.route('**/conditions',r=>r.fulfill({json:{clock:+date,report:null}}))
  await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
  await page.addInitScript(()=>{
   let s=12345
   Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
   localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:720}))
  })
  await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa',{timeout:90000})
  await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:90000})
  await page.evaluate(async()=>{
   walk.freeze()
   await walk.go(-258.4074,-228.9661,1.4466,.12)
   const room=walk.rooms.load(walk.plan.layouts.find(l=>l.b.ref==='SLC'),0)
   walk.rooms.enter(room)
   await room.ready
  })
  const stats=[]
  for(const minute of [720,1320])for(const [name,u,v] of [['machine',-7.81,-9.73],['hall',-19.63,-9],['counter',-16,-13.1]])for(const wide of [false,true]){
   const frame=await page.evaluate(({minute,name,u,v,wide})=>{
    walk.waterloo.set({sky:'Clear',minute})
    const r=walk.rooms.active,c=walk.chase.camera
    const [east,south]=r.world(u,v),a=r.yaw+(name==='machine'?.167:0)
    walk.p.teleport(east,r.y,south,a)
    c.fov=55;c.updateProjectionMatrix()
    walk.chase.place(a,.12)
    walk.update(0,true)
    if(wide){
     const [i,j,k,l]=name==='machine'?[-6,-6,-10,-11]:name==='hall'?[-14,-4,-17,-11]:[-20,-11.4,-15.8,-15.6]
     const [x,z]=r.world(i,j),[tx,tz]=r.world(k,l)
     c.position.set(x,r.y+2.62,z);c.lookAt(tx,r.y+1.4,tz);c.fov=76;c.updateProjectionMatrix();c.updateMatrixWorld(true)
    }
    walk.render()
    const {x,y,z,inside,level,blocked,wet,calls,triangles}=walk.info()
    return {name,wide,x,y,z,a,inside,level:r.level,blocked,wet,calls,triangles,minute:walk.waterloo.value.minute,sky:walk.waterloo.value.sky,eye:c.position.toArray(),fov:c.fov}
   },{minute,name,u,v,wide})
   stats.push(frame);console.log(JSON.stringify(frame))
   await page.screenshot({path:resolve(out,minute+'-'+name+(wide?'-wide':'')+'.png')})
  }
  writeFileSync(resolve(out,'stats.json'),JSON.stringify(stats,null,2))
 }finally{try{await browser?.close()}finally{server.kill()}}
})
