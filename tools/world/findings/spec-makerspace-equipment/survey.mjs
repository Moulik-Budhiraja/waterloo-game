// Run from the game root with a directory outside source for evidence.
import {withGame} from '../eit-exit-frame-height/view.mjs'
import {copyFileSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {chromium} from 'playwright-core'
import {load} from '../../wishlist.mjs'
import {engWorld,engYaw} from '../../../../src/eng-plan.ts'
const out=resolve(process.argv[2])
mkdirSync(out,{recursive:true})
const south=process.argv.includes('--south')
const player=engWorld(-20.759,south?60.6:52.5)
const consumers=load().filter(i=>i.deps.includes('makerspace-equipment')).map(i=>i.id).sort()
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
  const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1,timezoneId:'America/Toronto',locale:'en-CA'})
  page.on('pageerror',e=>console.error(e.message))
  page.on('console',m=>{if(['error','warning'].includes(m.type()))console.error(m.text().slice(0,1300))})
  const date=new Date('2026-10-06T16:00:00Z')
  await page.clock.setFixedTime(date)
  await page.route('**/conditions',r=>r.fulfill({json:{clock:+date,report:null,stale:false}}))
  await page.addInitScript(()=>{let s=37;Math.random=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)})
  await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
  await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa',{timeout:90000})
  await page.waitForFunction(()=>window.walk?.things.ready&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:90000})
  const {stats,images}=await page.evaluate(async({player,yaw,south})=>{
   const {freeze,controls,waterloo,rooms,plan,go,p,chase,update,render,info,renderer}=walk
   freeze();controls.clear();waterloo.set({sky:'Clear',minute:720})
   await walk.materialQA.settled()
   await walk.materialQA.mode({legacy:true})
   renderer.shadowMap.enabled=false
   if(!await go(...player,yaw,.27))throw Error('travel')
   const room=rooms.load(plan.layouts.find(l=>l.b.ref==='E5'),1)
   rooms.enter(room)
   await room.ready
   await document.fonts.ready
   await walk.streaming.drain()
   p.teleport(player[0],room.y,player[1],yaw)
   chase.distance=2.7;chase.place(yaw,.27);update(0,true)
   update(0,true);render()

   const c=chase.camera,normal=c.clone(),images={},stats={}
   const target=room.world(-20.759,south?61.8:51),eye=room.world(-26,56)
   for(const view of south?['normal']:['normal','wide','high']){
    c.copy(normal)
    if(view==='wide'){
     c.position.set(eye[0],room.y+4,eye[1]);c.lookAt(target[0],room.y+1,target[1]);c.fov=74;c.updateProjectionMatrix()
    }
    if(view==='high'){
     c.position.set(target[0],room.y+96,target[1]+1);c.lookAt(target[0],room.y+1,target[1]);c.fov=55;c.updateProjectionMatrix()
    }
    c.updateMatrixWorld(true);render();render()
    const {x,y,z,inside,blocked,wet,calls,triangles}=info()
    stats[view]={legacy:true,shadows:false,zone:room.at(x,z),x,y,z,inside,level:rooms.active.level,blocked,wet,calls,triangles,target,eye:c.position.toArray(),fov:c.fov,minute:waterloo.value.minute,sky:waterloo.value.sky}
    images[view]=renderer.domElement.toDataURL('image/png')
   }
   return {stats,images}
  },{player,yaw:engYaw+(south?Math.PI:0),south})
  for(const [name,url] of Object.entries(images))writeFileSync(resolve(out,name+'.png'),Buffer.from(url.split(',')[1],'base64'))
  writeFileSync(resolve(out,'baseline.json'),JSON.stringify({consumers,stats},null,2)+'\n')
  console.log({consumers,stats})
 }finally{
  try{await browser?.close()}finally{if(server.exitCode===null&&server.signalCode===null){const end=once(server,'exit');server.kill();await end}}
 }
})
