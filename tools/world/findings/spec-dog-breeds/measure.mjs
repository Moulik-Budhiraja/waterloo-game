import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {writeFileSync,mkdirSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {createRequire} from 'node:module'
// Run from the synchronized source with an external output directory and optional staged game root.
// Adapted from spec-animal-rigs-and-locomotion. Inspect the existing dog binding and park pair.
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const {withViewBuild,withStagedViews}=await import(resolve('tools/build.mjs'))
const {soccer,fetchRun}=await import(resolve('src/park-plan.ts'))
const {load}=await import(resolve('tools/world/wishlist.mjs'))
const f=soccer[0],pose=[f.x,f.z,0,.18]
if(!process.argv[2])throw Error('Pass an output directory outside source')
const out=resolve(process.argv[2])
if(out===process.cwd()||out.startsWith(process.cwd()+sep))throw Error('Keep captures outside source')
mkdirSync(out,{recursive:true})
const result={consumers:load().filter(i=>i.deps.includes('dog-breeds')).map(i=>i.id),pose}
const capture=async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
 const [line]=await once(server.stdout,'data')
 const angle=process.platform==='darwin'?['--use-angle=metal']:process.env.VK_ICD_FILENAMES?
   ['--use-angle=vulkan','--enable-features=Vulkan']:['--use-angle=swiftshader','--enable-unsafe-swiftshader']
 browser=await chromium.launch({executablePath:chromium.executablePath(),timeout:120000,headless:true,
   args:['--mute-audio','--enable-gpu',...angle,'--ignore-gpu-blocklist']})
 const page=await browser.newPage({viewport:{width:960,height:600},timezoneId:'America/Toronto'})
 page.on('pageerror',e=>console.error(e.message.slice(0,240)))
 page.on('response',r=>{if(r.status()>=400)console.error(r.status(),new URL(r.url()).pathname)})
 page.on('console',m=>{if(m.text().startsWith('dog probe '))console.log(m.text())})
 await page.clock.setFixedTime(new Date('2026-06-16T16:00:00Z'))
 await page.addInitScript(()=>{let seed=138;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)})
 await page.route('**/conditions',r=>r.fulfill({json:{report:null}}))
 await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
 await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa',{timeout:180000})
 await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready'),null,{timeout:240000})
 console.log('World ready')
 if(process.env.DOG_PARK_PROBE==='1'){
   const park=await page.evaluate(async start=>{
     const {go,streaming,update,site,chase,render,renderer}=walk
     await document.fonts.ready
     walk.freeze()
     walk.controls.clear()
     walk.clockQA.pin(Date.parse('2026-06-16T16:00:00Z'),'Clear')
     if(!await go(...start))throw Error('Park arrival')
     await streaming.drain()
     update(0,true)
     const names=['Golden retriever','Border collie','Fetch ball']
     const rows=names.map(name=>{
       const obj=site.group.getObjectByName(name)
       if(!obj)return {name,missing:true}
       const at=obj.getWorldPosition(obj.position.clone()).toArray()
       let visible=true
       for(let n=obj;n;n=n.parent)visible&&=n.visible
       return {name,at,visible}
     })
     const c=chase.camera
     const [x,y,z]=rows[0].at??[walk.p.x,walk.p.y,walk.p.z]
     c.position.set(x+2.4,y+1,z+1.5)
     c.fov=40
     c.lookAt(x,y+.4,z)
     c.updateProjectionMatrix()
     render()
     return {rows,image:renderer.domElement.toDataURL('image/jpeg',.9)}
   },[fetchRun.x,fetchRun.z,fetchRun.yaw,.18])
   writeFileSync(resolve(out,'park.jpg'),Buffer.from(park.image.split(',')[1],'base64'))
   console.log('Park',park.rows)
   return
 }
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
 const q=walk.animalRigQA
 await q.reset(1,138)
 q.bindGauge('dog')
 const cost=await q.ready()
 q.request(1)
 q.advance(.5)
 const dog=q.observe().state
 console.log('dog probe at pitch')
 const routes=walk.crowd.dogs.routes.size
 const ys=grid.map(g=>g[0])
 for(const [key,x] of [['follow',null],['wide',6],['end',7],['close',null],['air',null]]){
  if(x){cam.position.set(p.x+x,p.y+6,p.z+5);cam.fov=64;cam.lookAt(p.x,p.y+.6,p.z-5);cam.updateProjectionMatrix()}
  if(key==='close'){cam.copy(original);q.record('close')}
  if(key==='air'){cam.position.set(p.x,p.y+55,p.z+5);cam.fov=64;cam.lookAt(p.x,p.y+.6,p.z-5);cam.updateProjectionMatrix()}
  render()
  console.log('dog probe '+key)
  images[key]=renderer.domElement.toDataURL('image/jpeg',.9)
  views[key]={position:cam.position.toArray(),quaternion:cam.quaternion.toArray(),fov:cam.fov}
 }
 cam.copy(original)
 q.dispose()
 const start=[p.x,p.y,p.z,p.elapsed],local=Object.fromEntries(['year','month','day','minute','sky'].map(k=>[k,waterloo.value[k]])),samples=[]
 for(let i=0;i<11;i++){
  const t=performance.now()
  for(let j=0;j<4;j++)update(1/60)
  if(i)samples.push((performance.now()-t)/4)
 }
 samples.sort((a,b)=>a-b)
 return {cost,routes,dog:{position:dog.position,gait:dog.gait,phase:dog.phase},images,views,local,start,end:[p.x,p.y,p.z,p.elapsed],height:[Math.min(...ys),Math.max(...ys)],blocked:grid.filter(g=>g[1]).length,wet:grid.filter(g=>g[2]).length,samples}
 },pose)
 for(const [key,url] of Object.entries(data.images))writeFileSync(resolve(out,key+'.jpg'),Buffer.from(url.split(',')[1],'base64'))
 delete data.images
 console.log(data)
 writeFileSync(resolve(out,'baseline.json'),JSON.stringify({...result,...data},null,2)+'\n')
 }finally{try{await browser?.close()}finally{server.kill()}}
}
if(process.argv[3])await withStagedViews(resolve(process.argv[3]),()=>withViewBuild(out,capture))
else await withViewBuild(out,capture)
