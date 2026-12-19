// From source, pass a fresh existing output folder outside source.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {chromium} from 'playwright-core'
import {withGame} from '../eit-exit-frame-height/view.mjs'
import {load} from '../../wishlist.mjs'
if(!process.argv[2])throw Error('Pass an output folder')
const out=resolve(process.argv[2])
const consumers=load().filter(i=>i.deps.includes('furniture-asset-contract')).map(i=>i.id).sort()
await withGame(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
 const [line]=await once(server.stdout,'data')
 browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
 const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1,timezoneId:'America/Toronto'})
 page.on('pageerror',e=>console.error(e))
 await page.clock.setFixedTime(new Date('2026-10-06T17:00:00Z'))
 await page.addInitScript(()=>{let seed=37;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)})
 await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse('2026-10-06T17:00:00Z'),report:null,stale:false}}))
 await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
 await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:90000})
 const {images,data}=await page.evaluate(async()=>{
 const {freeze,go,waterloo,controls,p,chase,renderer,update,render,info,site}=walk
 freeze();controls.clear();waterloo.set({sky:'Clear',minute:780})
 if(!await go(17.65,66.7,2.45,.38))throw Error('go')
 await document.fonts.ready
 update(0,true)
 const cam=chase.camera,normal=cam.clone(),f=site.furniture,b=f.items[0]
 const count=g=>({items:g.items.length,models:g.items.reduce((r,a)=>{const k=a.model+a.finish;r[k]=(r[k]||0)+1;return r},{}),seats:g.items.flatMap(i=>i.seats).length})
 const data={arts:count(f),south:count(site.southTables),weather:waterloo.value,bench:{model:b.model,x:b.x,y:b.y,z:b.z,seat:b.seats[1],surface:f.surface(0).toArray()},views:{}},images={}
 for(const view of ['normal','wide','return','wideAgain']){
 cam.copy(normal)
 if(view.startsWith('wide')){cam.position.set(28,20.6905,55);cam.lookAt(19,6.1905,73)}
 render()
 const batches=[]
 for(let j=0;j<22;j++){
 const start=performance.now()
 for(let i=0;i<100000;i++)if(!f.surface(0,i%3*.1))throw Error("surface")
 if(j)batches.push(performance.now()-start)
 }
 batches.sort((a,b)=>a-b)
 data.views[view]={eye:cam.position.toArray(),fov:cam.fov,info:info(),batchesMs:batches,p95:batches[19]}
 images[view]=renderer.domElement.toDataURL('image/png')
 }
 if(images.normal!==images.return||images.wide!==images.wideAgain)throw Error('Frozen camera mismatch')
 if(!b.present||!b.timber||!['Arts BackedTimber','Arts BackedFrameyellow'].every(name=>f.group.getObjectByName(name)?.count>0))throw Error('Missing court')
 return {data,images}
 })
 for(const [name,url] of Object.entries(images))writeFileSync(resolve(out,name+'.png'),Buffer.from(url.split(',')[1],'base64'))
 writeFileSync(resolve(out,'baseline.json'),JSON.stringify({consumers,...data},null,2)+'\n')
 console.log(data)
 }finally{try{await browser?.close()}finally{
 if(server.exitCode===null&&server.signalCode===null){const stopped=once(server,'exit');server.kill();await stopped}
 }}
})
