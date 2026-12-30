// From the game root pass a private directory outside source as the first argument.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'
import {interior,where} from '../../../../tests/world.mjs'
import {load} from '../../wishlist.mjs'
const out=resolve(process.argv[2])
mkdirSync(out,{recursive:true})
const poses=[
 ['CPH',1,121.4,240.24,-1.65,.21,[115.6,6.25,245.45],[128,1.6,245.45]],
 ['MC',3,-17.41,-16.57,2.48,.22,[-17.24,2.83,-16.69],[-21,1,-11]],
 ['RCH',1,-9.23,-2.99,1.54,.21,[-7.64,2.87,-4.28],[-13,1,-.75]],
 ['E2',1,109.13,188.95,1.31,.24,[109.11,3.06,197.72],[109.11,1,185.2]],
 ['M3',2,.89,6.59,.82,.22,[-3.03,2.68,7.81],[2,1,4.5]],
 ['PSE',1,-19.19,1.33,.35,.21,[-7.43,2.87,4.33],[-19,1,-2]]
]
console.log(load().filter(i=>i.deps.includes('computer-lab-kit')).map(i=>i.id))
const rows=[]
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal']})
  const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1})
  page.on('pageerror',e=>console.error(e.message))
  page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,280))})
  page.on('response',r=>{if(r.status()>=400)console.error(r.status(),r.url())})
  const date=new Date('2026-10-06T17:00:00Z')
  await page.clock.setFixedTime(date)
  await page.route('**/conditions',r=>r.fulfill({json:{clock:+date,report:null,stale:false}}))
  await page.addInitScript(()=>{
   let s=37
   Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
   const watch=new MutationObserver(()=>{
    if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watch.disconnect()}
   })
   watch.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
  })
  await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa',{timeout:90000})
  await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:90000})
  if(process.argv.includes('--diagnostic'))await page.evaluate(async()=>{
   await walk.materialQA.mode({legacy:true})
   walk.renderer.shadowMap.enabled=false
  })
  for(const [code,level,u,v,yaw,pitch,eye,target] of poses){
   const room=interior(where(code),level),[x,z]=room.world(u,v)
   await page.evaluate(async ({x,z,code,level,yaw,pitch})=>{
    walk.freeze()
    walk.waterloo.set({sky:'Clear',minute:780})
    if(!await walk.go(x,z,yaw,pitch))throw Error('Travel rejected')
    const r=walk.rooms.load(walk.plan.layouts.find(l=>l.b.ref===code),level)
    walk.rooms.enter(r)
    walk.p.teleport(x,r.y+(r.decks.map(f=>f(...r.toRoom([x,z]))).find(y=>y!==undefined)??0),z,yaw)
    walk.chase.place(yaw,pitch)
    await r.ready
    walk.update(0,true)
   },{x,z,code,level,yaw,pitch})
   for(const wide of [false,true]){
    const stats=await page.evaluate(({wide,eye,target})=>{
     const r=walk.rooms.active,c=walk.chase.camera
     if(wide){
      const [x,z]=r.world(eye[0],eye[2]),[a,b]=r.world(target[0],target[2])
      c.position.set(x,r.y+eye[1],z);c.lookAt(a,r.y+target[1],b);c.fov=76;c.updateProjectionMatrix();c.updateMatrixWorld(true)
     }
     walk.render()
     const {x,y,z,inside,blocked,wet,calls,triangles}=walk.info()
     return {x,y,z,inside,ref:r.l.b.ref,level:r.level,blocked,wet,calls,triangles,minute:walk.waterloo.value.minute,sky:walk.waterloo.value.sky,camera:c.position.toArray(),fov:c.fov}
    },{wide,eye,target})
    console.log(code,wide,JSON.stringify(stats))
    rows.push({code,wide,...stats})
    await page.screenshot({path:resolve(out,code+(wide?'-wide':'')+'.jpg'),quality:85})
   }
  }
  writeFileSync(resolve(out,'poses.json'),JSON.stringify(rows,null,2)+'\n')
 }finally{try{await browser?.close()}finally{server.kill()}}
})
