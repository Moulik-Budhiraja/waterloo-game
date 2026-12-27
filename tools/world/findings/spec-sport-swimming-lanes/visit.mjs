import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'

// Usage from source: node tools/world/findings/spec-sport-swimming-lanes/visit.mjs OUTPUT [legacy]
// The legacy switch selects the built-in material diagnostic for geometry inspection.
const out=resolve(process.argv[2]),utc='2026-10-06T17:00:00Z'
mkdirSync(out,{recursive:true})
const visits=[
 ['PAC',1,39,6.4,0,.24,[25,6.2,6],[43,0,-5]],
 ['WMRC',1,79.637,65.785,.62,.21,[99,7.6,65],[60,1,51]],
 ['WMRC',1,95.03,47.627,0,.21,[88,7.5,45],[95,3,43],5.731,'slide'],
 ['PAC',1,52,-.486,Math.PI/2,.18,[25,6.2,6],[43,0,-5],0,'start']
]
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=metal','--enable-gpu','--mute-audio']})
  for(const phone of [false]){
   const page=await browser.newPage(phone?{viewport:{width:430,height:820},isMobile:true,hasTouch:true,deviceScaleFactor:1.5}:{viewport:{width:1152,height:720}})
   page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,1800))})
   page.on('pageerror',e=>console.error(e.message))
   await page.clock.setFixedTime(new Date(utc))
   await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(utc),report:null}}))
   await page.addInitScript(()=>{
    let seed=12345
    Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
    localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
   })
   await page.goto(url,{timeout:120000})
   await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:180000})
   const mode=process.argv[3]??'normal'
   if(mode==='legacy')await page.evaluate(async()=>{await walk.materialQA.settled();await walk.materialQA.mode({legacy:true})})
   for(const [date,visit] of [['2026-10-06',visits[0]],['2026-10-06',visits[1]],['2026-07-15',visits[1]],['2026-11-17',visits[0]],['2026-10-06',visits[2]],['2026-10-06',visits[3]]]){
    if(process.argv[4]==='extra'&&!visit[9])continue
    const utc=date+'T'+(date.includes('-11-')?'18':'17')+':00:00Z'
    await page.clock.setFixedTime(new Date(utc))
    const {images,...record}=await page.evaluate(async({utc,visit,mode})=>{
     const [ref,level,u,v,a,pitch,eye,target]=visit,w=walk
     w.freeze();w.clockQA.pin(Date.parse(utc),'Clear');w.waterloo.set({minute:780,sky:'Clear'})
     const l=w.plan.layouts.find(l=>l.b.ref===ref)
     if(!await w.go(...l.origin,l.yaw,pitch))throw Error('Travel rejected')
     const r=w.rooms.load(l,level)
     await r.ready;w.rooms.enter(r)
     const [x,z]=r.world(u,v),yaw=r.yaw+a
     w.p.teleport(x,r.y+(visit[8]??0),z,yaw);w.chase.distance=2.7;w.chase.place(yaw,pitch);w.update(0,true)
     // Advance one sixth of a simulation second so deck contacts settle.
     for(let i=0;i<5;i++)w.update(1/30)
     w.render()
     await new Promise(resolve=>requestAnimationFrame(resolve))
     const pos=([u,h,v])=>{const [x,z]=r.world(u,v);return [x,r.y+h,z]}
     const c=w.chase.camera,copy=c.clone(),images=[],views=[]
     try{
      for(const offset of [null,0,35,90,150]){
       const wide=offset!==null
       if(wide){
        const [x,y,z]=pos(eye),[u,v,h]=pos(target)
        const k=offset/Math.hypot(x-u,y-v,z-h)
        c.position.set(x+(x-u)*k,y+(y-v)*k,z+(z-h)*k)
        if(offset===150)c.position.set(u,v+150,h+75)
        c.lookAt(u,v,h);c.updateMatrixWorld(true)
       }
       w.render()
       await new Promise(resolve=>requestAnimationFrame(resolve))
       w.render()
       images.push(w.renderer.domElement.toDataURL('image/jpeg',.92))
       const {calls,triangles}=w.renderer.info.render
       views.push({camera:c.position.toArray(),calls,triangles})
      }
      return {images,views,deck:[x,r.y+(visit[8]??0),z,yaw,pitch],actual:[w.p.x,w.p.y,w.p.z],visible:r.group.visible,children:r.group.children.length,info:w.info(),level:w.rooms.active?.level,ref:w.rooms.active?.l.b.ref,aim:pos(target),minute:w.waterloo.value.minute,sky:w.waterloo.value.sky}
     }finally{c.copy(copy);c.updateMatrixWorld(true)}
    },{utc,visit,mode})
    console.log(JSON.stringify({date,phone,mode,...record}))
    images.forEach((data,i)=>writeFileSync(resolve(out,(phone?'phone-':'')+date+(visit[9]??visit[0])+i+'.jpg'),Buffer.from(data.split(',')[1],'base64')))
   }
   await page.close()
  }
 }finally{try{await browser?.close()}finally{server.kill()}}
})
