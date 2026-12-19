import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {writeFileSync,readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve,dirname} from 'node:path'
import {createRequire} from 'node:module'
// Run from the original synchronized source with a separate output directory.
// Measurements and setup views only. No new physics runs in this probe.
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const {withGame}=await import(resolve('tools/world/findings/eit-exit-frame-height/view.mjs'))
const {soccer}=await import(resolve('src/park-plan.ts'))
const {load}=await import(resolve('tools/world/wishlist.mjs'))
const f=soccer[0]
const poses={field:[f.x,f.z,0,.18]}
if(!process.argv[2])throw Error('Pass an existing output folder outside source')
const out=resolve(process.argv[2])
const campus=JSON.parse(readFileSync('public/assets/campus.json')),population=JSON.parse(readFileSync('public/assets/population.json'))
const inventory={counts:[campus.blocks.length,campus.rooms.length,campus.props.length,population.fleet.length],props:{}}
for(const row of campus.props)inventory.props[row[2]]=(inventory.props[row[2]]??0)+1
const result={inventory,diagnostic:'Local desktop and emulated touch only',consumers:load().filter(i=>i.deps.includes('breakage-and-debris')).map(i=>i.id),poses,views:{}}
await withGame(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
 const [line]=await once(server.stdout,'data')
 browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
 for(const mode of ['field','desktop','touch']){
 const phone=mode==='touch'
 const viewport=mode==='field'?{width:960,height:600}:phone?{width:844,height:390}:{width:1280,height:720}
 const page=await browser.newPage({viewport,deviceScaleFactor:1,isMobile:phone,hasTouch:phone,timezoneId:'America/Toronto'})
 page.on('pageerror',e=>console.error(e))
 await page.clock.setFixedTime(new Date('2026-06-16T16:00:00Z'))
 await page.addInitScript(()=>{let seed=138;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)})
 await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse('2026-06-16T16:00:00Z'),report:null}}))
 await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
 await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:90000})
 const {build}=await import('esbuild')
 console.log('game ready')
 const module=await build({absWorkingDir:'/',plugins:[{name:'probe',setup(b){
 b.onResolve({filter:/.*/},({path,importer})=>({path:path.startsWith('.')?resolve(dirname(importer),path):fileURLToPath(import.meta.resolve(path)),namespace:'probe'}))
 b.onLoad({filter:/.*/,namespace:'probe'},({path})=>({contents:readFileSync(path),loader:'js'}))
 }}],stdin:{contents:"export {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';export {Box3,Vector3} from 'three'",resolveDir:process.cwd()},bundle:true,format:'iife',globalName:'Lab',write:false})
 console.log('loader ready')
 await page.addScriptTag({content:module.outputFiles[0].text})
 for(const view of mode!=='field'?[mode+'Wide',mode]:['normal','wide','end','impact','miss','grid','short','extra','empty']){
 const {image,data}=await page.evaluate(async({view,pose})=>{
 const {freeze,go,waterloo,controls,p,chase,phys,renderer,update,render,info,scene}=walk
 freeze();controls.clear();waterloo.set({sky:'Clear',minute:720})
 if(!await go(...pose))throw Error('go')
 await document.fonts.ready
 await walk.terrain.loadStart(p.x,p.z,410)
 while(walk.terrain.pending.size)await Promise.all(walk.terrain.pending.values())
 p.phase=p.elapsed=0
 update(0,true)
 const cam=chase.camera,original=cam.clone()
 const source=(await new Lab.GLTFLoader().loadAsync('/assets/campus-bench.glb')).scene.getObjectByName('TableTimber')
 const bounds=new Lab.Box3().setFromObject(source),size=bounds.getSize(new Lab.Vector3()),center=bounds.getCenter(new Lab.Vector3())
 const objects=[]
 function place(x,y,z,w,h,d){
 const obj=source.clone()
 obj.scale.set(w/size.x,h/size.y,d/size.z)
 obj.position.set(p.x+x,p.y+y,p.z+z).sub(center.clone().multiply(obj.scale))
 objects.push(obj);scene.add(obj)
 }
 place(0,.35,-5.75,10,.1,10)
 if(['grid','short','extra'].includes(view)||/^(desktop|touch)/.test(view)){
 for(let i=0;i<8;i++)for(let j=0;j<8;j++)if(view!=='short'||i+j!==14)place(i-3.5,1.48,-2-j,.6,.2,.5)
 if(view==='extra')place(4.35,1.48,-4,.6,.2,.5)
 }else if(view!=='empty')place(1.2,1.48,-4,1.2,.2,.5)
 if(view==='impact'||view==='miss')place(view==='miss'?2.2:1.2,1.48,-2.5,.2,.2,.2)
 if(['wide','end','grid','short','extra'].includes(view)||view.endsWith('Wide')){
 cam.position.set(p.x+(view==='end'?9:8),p.y+8,p.z+7);cam.fov=70;cam.lookAt(p.x,p.y+1,p.z-5);cam.updateProjectionMatrix()}
 render()
 const data={indices:source.geometry.index.count,info:info(),eye:cam.position.toArray(),fov:cam.fov,local:waterloo.value,mesh:source.name,size:size.toArray(),objects:objects.length,blocked:0}
 const ys=[]
 for(let i=-5;i<=5;i++)for(let j=-11;j<=0;j++){
 const x=p.x+i,z=p.z+j,y=phys.height(x,z)
 ys.push(y-p.y);if(phys.blocked(x,y+.18,z,.3,1.6))data.blocked++
 }
 data.range=[Math.min(...ys),Math.max(...ys)]
 const image=renderer.domElement.toDataURL('image/jpeg',.9)
 if(['desktop','touch'].includes(view)){
 const gl=renderer.getContext()
 data.buffer=[gl.drawingBufferWidth,gl.drawingBufferHeight]
 data.coarse=matchMedia('(pointer:coarse)').matches
 const next=()=>new Promise(done=>requestAnimationFrame(()=>done(performance.now())))
 const intervals=[]
 let prev=await next()
 for(let i=0;i<120;i++){
 update(1/60);render()
 const t=await next();intervals.push(t-prev);prev=t
 }
 data.elapsed=p.elapsed;data.intervals=intervals.slice()
 intervals.sort((a,b)=>a-b);data.frameMs=[intervals[113],intervals[119]]
 }
 if(['empty','grid'].includes(view)){
 const batches=[]
 for(let i=0;i<21;i++){
 const t=performance.now()
 for(let j=0;j<30;j++)update(1/60)
 const dt=(performance.now()-t)/30
 if(i)batches.push(dt)
 }
 data.elapsed=p.elapsed;data.batches=batches.slice()
 batches.sort((a,b)=>a-b);data.updateMs=[batches[9],batches[18]]
 }
 cam.copy(original);for(const obj of objects)scene.remove(obj)
 return {image,data}
 },{view,pose:poses.field})
 writeFileSync(resolve(out,view+'.jpg'),Buffer.from(image.split(',')[1],'base64'))
 result.views[view]=data;console.log(view,data.info,data.updateMs,data.frameMs)
 }
 await page.close()
 }
 writeFileSync(resolve(out,'baseline.json'),JSON.stringify(result,null,2)+'\n')
 }finally{try{await browser?.close()}finally{
 if(server.exitCode===null&&server.signalCode===null){const stopped=once(server,'exit');server.kill();await stopped}
 }}
})
