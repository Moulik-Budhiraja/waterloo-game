import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {createRequire} from 'node:module'
// Run from the original synchronized source with a separate output directory.
// Measurements and setup views only. No new animal rig runs in this probe.
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const {withViewBuild:withGame}=await import(resolve('tools/build.mjs'))
const {soccer}=await import(resolve('src/park-plan.ts'))
const {load}=await import(resolve('tools/world/wishlist.mjs'))
const f=soccer[0],pose=[f.x,f.z,0,.18]
if(!process.argv[2])throw Error('Pass an output directory outside source')
const out=resolve(process.argv[2])
const result={consumers:load().filter(i=>i.deps.includes('animal-rigs-and-locomotion')).map(i=>i.id),pose}
await withGame(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
 const [line]=await once(server.stdout,'data')
 browser=await chromium.launch({executablePath:chromium.executablePath(),timeout:120000,headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
 const page=await browser.newPage({viewport:{width:960,height:600},timezoneId:'America/Toronto'})
 page.on('pageerror',e=>console.error(e))
 await page.clock.setFixedTime(new Date('2026-06-16T16:00:00Z'))
 await page.addInitScript(()=>{let seed=138;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)})
 await page.route('**/conditions',r=>r.fulfill({json:{report:null}}))
 await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
 await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa',{timeout:180000})
 await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready'),null,{timeout:240000})
 const data=await page.evaluate(async pose=>{
 const {freeze,go,waterloo,controls,p,chase,phys,renderer,update,render}=walk
 await document.fonts.ready;freeze();controls.clear();walk.clockQA.pin(Date.parse('2026-06-16T16:00:00Z'),'Clear')
 if(!await go(...pose))throw Error('go')
 await walk.streaming.drain()
 p.phase=p.elapsed=0
 update(0,true)
 const cam=chase.camera,original=cam.clone(),grid=[],images={},views={}
 for(let x=-6;x<=6;x++)for(let z=-9;z<=-2;z++){
  const u=p.x+x,v=p.z+z,y=phys.height(u,v)
  grid.push([y,phys.blocked(u,y+.18,v,.3,1.6),phys.wet(u,v)])
 }
 const ys=grid.map(g=>g[0])
 for(const [key,x] of [['follow',null],['wide',6],['end',7]]){
  if(x){cam.position.set(p.x+x,p.y+6,p.z+5);cam.fov=64;cam.lookAt(p.x,p.y+.6,p.z-5);cam.updateProjectionMatrix()}
  render()
  images[key]=renderer.domElement.toDataURL('image/jpeg',.9)
  views[key]={position:cam.position.toArray(),quaternion:cam.quaternion.toArray(),fov:cam.fov}
 }
 cam.copy(original)
 const start=[p.x,p.y,p.z,p.elapsed],local=Object.fromEntries(['year','month','day','minute','sky'].map(k=>[k,waterloo.value[k]])),samples=[]
 for(let i=0;i<21;i++){
  const t=performance.now()
  for(let j=0;j<10;j++)update(1/60)
  if(i)samples.push((performance.now()-t)/10)
 }
 samples.sort((a,b)=>a-b)
 return {images,views,local,start,end:[p.x,p.y,p.z,p.elapsed],height:[Math.min(...ys),Math.max(...ys)],blocked:grid.filter(g=>g[1]).length,wet:grid.filter(g=>g[2]).length,samples}
 },pose)
 for(const [key,url] of Object.entries(data.images))writeFileSync(resolve(out,key+'.jpg'),Buffer.from(url.split(',')[1],'base64'))
 delete data.images
 console.log(data)
 writeFileSync(resolve(out,'baseline.json'),JSON.stringify({...result,...data},null,2)+'\n')
 }finally{try{await browser?.close()}finally{server.kill()}}
})
