import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {createRequire} from 'node:module'
// Run from the original synchronized source with a separate output directory.
// Measurements and setup views only. No new physics runs in this probe.
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const {withGame}=await import(resolve('tools/world/findings/eit-exit-frame-height/view.mjs'))
const {soccer}=await import(resolve('src/park-plan.ts'))
const {load}=await import(resolve('tools/world/wishlist.mjs'))
if(!process.argv[2])throw Error('Pass an existing output folder outside source')
const out=resolve(process.argv[2])
const {plays}=await import(resolve('src/park-games.ts'))
const result={consumers:load().filter(i=>i.deps.includes('sports-equipment-physics')).map(i=>i.id),plays:Object.fromEntries(Object.entries(Object.groupBy(plays(),p=>p.kind)).map(([k,v])=>[k,v.length]))}
await withGame(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
 const [line]=await once(server.stdout,'data')
 browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
 const page=await browser.newPage({viewport:{width:960,height:600}})
 page.on('pageerror',e=>console.error(e))
 await page.clock.setFixedTime(new Date('2026-06-16T16:00:00Z'))
 await page.addInitScript(()=>{let seed=138;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)})
 await page.route('**/conditions',r=>r.fulfill({json:{report:null}}))
 await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
 await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready'),null,{timeout:90000})
 const {facts,images}=await page.evaluate(async pose=>{
   const {freeze,go,waterloo,controls,p,chase,phys,renderer,update,render,info,scene,crowd,avatar}=walk
   freeze()
   controls.clear()
   waterloo.set({sky:'Clear',minute:720})
   if(!await go(...pose))throw Error('field load')
   p.phase=p.elapsed=0
   update(0,true)
   const cam=chase.camera,original=cam.clone()
   const facts={info:info(),local:waterloo.value,rig:Object.keys(avatar.bones),views:{}},images={}
   const heights=[]
   let blocked=0
   for(let x=-5;x<=5;x++)for(let z=-10;z<=2;z++){
     const y=phys.height(p.x+x,p.z+z)
     heights.push(y-p.y)
     if(phys.blocked(p.x+x,y+.18,p.z+z,.3,1.6))blocked++
   }
   facts.field={samples:heights.length,blocked,low:Math.min(...heights),high:Math.max(...heights)}
   const capture=name=>{
     render()
     facts.views[name]={position:cam.position.toArray(),fov:cam.fov,calls:info().calls,triangles:info().triangles}
     images[name]=renderer.domElement.toDataURL('image/jpeg',.92)
   }
   capture('normal')
   const times=[]
   for(let i=0;i<=20;i++){
     const t=performance.now()
     for(let j=0;j<30;j++)update(1/60)
     const dt=(performance.now()-t)/30
     if(i)times.push(dt)
   }
   times.sort((a,b)=>a-b)
   facts.timing={times,median:times[9],p95:times[18],elapsed:p.elapsed}
   const npc=crowd.pool[0].person
   const ball=scene.getObjectByName('basketball ball').clone()
   scene.add(ball)
   ball.visible=true
   ball.position.set(p.x+.45,p.y+1,p.z-2)
   npc.group.visible=npc.model.visible=true
   npc.group.position.set(p.x+1.6,phys.height(p.x+1.6,p.z-3),p.z-3)
   npc.group.rotation.set(0,Math.PI,0)
   facts.resident={position:npc.group.position.toArray(),bones:Object.keys(npc.bones)}
   cam.copy(original)
   capture('pair')
   for(const i of [0,1]){
     cam.position.set(p.x+8+i,p.y+6,p.z+6)
     cam.fov=65
     cam.lookAt(p.x,p.y+1,p.z-3)
     cam.updateProjectionMatrix()
     capture('wide'+i)
   }
   cam.copy(original)
   cam.position.set(p.x+3,p.y+1.4,p.z-.6)
   cam.lookAt(p.x,p.y+1.2,p.z-.4)
   capture('side')
   return {facts,images}
 },[soccer[0].x,soccer[0].z,0,.18])
 for(const [key,url] of Object.entries(images))writeFileSync(resolve(out,key+'.jpg'),Buffer.from(url.split(',')[1],'base64'))
 writeFileSync(resolve(out,'baseline.json'),JSON.stringify({...result,...facts},null,2)+'\n')
 console.log(result.plays,result.consumers.length,facts.field,facts.timing)
 }finally{try{await browser?.close()}finally{server.kill()}}
})
