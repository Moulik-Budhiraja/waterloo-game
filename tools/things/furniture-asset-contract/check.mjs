import {load} from '../../world/wishlist.mjs'
import {readFileSync} from 'node:fs'
// From source, pass a fresh output folder outside source.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild as withGame} from '../../build.mjs'
import {build} from 'esbuild'
import {mkdirSync} from 'node:fs'
import {createCanvas,loadImage} from '@napi-rs/canvas'
const n=Number(process.argv[3]),out=resolve(process.argv[5]??'.')
if(process.argv[2]!=='--case'||![0,1,2,3,4,5,6,7].includes(n)||process.argv[4]!=='--out'||out===process.cwd()||out.startsWith(process.cwd()+'/'))throw Error('Use --case 1..7 (0 for 3..7) --out FRESH_EXTERNAL_DIR')
mkdirSync(out)
if(n===0||n===7){
 const ids=load().filter(i=>i.deps.includes('furniture-asset-contract')).map(i=>i.id).sort()
 const baseline=JSON.parse(readFileSync('tools/world/findings/spec-furniture-asset-contract/baseline.json')).consumers
 const coverage=readFileSync('design/specs/furniture-asset-contract.md','utf8').split('## Coverage')[1].split('## Art direction')[0]
 if(JSON.stringify(ids)!==JSON.stringify(baseline)||ids.some(id=>!coverage.includes(id)))throw Error('consumer mismatch '+ids)
 writeFileSync(resolve(out,'consumers.json'),JSON.stringify(ids))
}
await withGame(out,async root=>{
 const qa=await build({entryPoints:['tools/things/furniture-asset-contract/cases.mjs'],bundle:true,format:'iife',globalName:'FurnitureQA',write:false})
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
 const [line]=await once(server.stdout,'data')
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH,channel:process.env.CHROME_PATH?undefined:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
 const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1,timezoneId:'America/Toronto'})
 page.on('pageerror',e=>console.error(e))
 page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,300))})
 await page.clock.setFixedTime(new Date('2026-10-06T17:00:00Z'))
 await page.addInitScript(()=>{let seed=37;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)})
 await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse('2026-10-06T17:00:00Z'),report:null,stale:false}}))
 page.setDefaultTimeout(240000)
 await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
 await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:240000})
 await page.evaluate(qa.outputFiles[0].text+'\nwindow.caseState=FurnitureQA.caseState;')
 for(const number of n?[n]:[3,4,5,6,7]){
 const path=n?out:resolve(out,String(number))
 if(!n)mkdirSync(path)
 const {images,data}=await page.evaluate(async n=>{
 const {freeze,go,waterloo,controls,p,chase,renderer,update,render,info,site}=walk
 freeze();controls.clear();waterloo.set({sky:'Clear',minute:780})
 if(!window.furnitureFrozen&&!await go(17.65,66.7,2.45,.38))throw Error('go')
 await document.fonts.ready
 if(!window.furnitureFrozen)update(0,true)
 window.furnitureFrozen=true
 const cam=chase.camera,normal=cam.clone(),f=site.furniture,b=f.items[0]
 // Settle shader compilation before either member of the frozen pair.
 render()
 cam.position.set(28,20.6905,55);cam.lookAt(19,6.1905,73);render()
 cam.copy(normal);render()
 renderer.getContext().finish()
 const eye=chase.ordinary?[20.091504,9.511501,63.092834]:[20.522507,8.869464,63.230860]
 const count=g=>({items:g.items.length,models:g.items.reduce((r,a)=>{const k=a.model+a.finish;r[k]=(r[k]||0)+1;return r},{}),seats:g.items.flatMap(i=>i.seats).length})
 const data={arts:count(f),south:count(site.southTables),weather:waterloo.value,bench:{model:b.model,x:b.x,y:b.y,z:b.z,seat:b.seats[1],surface:f.surface(0).toArray()},views:{}},images={}
 for(const view of ['normal','wide','return','wideAgain']){
 cam.copy(normal)
 if(view.startsWith('wide')){cam.position.set(28,20.6905,55);cam.lookAt(19,6.1905,73)}
 render()
 if(view==='return') {
   data.trace=await window.caseState(n,site)
   render()
 }
 data.views[view]={eye:cam.position.toArray(),fov:cam.fov,info:info()}
 if(n===7&&['return','wideAgain'].includes(view))data.views[view].timing=window.furnitureBenchmark()
 images[view]=renderer.domElement.toDataURL('image/png')
 }
 cam.copy(normal);render()
 const close=(a,b)=>a.every((v,i)=>Math.abs(v-b[i])<=.001)
 for(const [name,v] of Object.entries(data.views)){
   const {x,y,z,wet,blocked,inside}=v.info
   if(wet||blocked||inside||!close([x,y,z],[17.65,5.6905,66.7])||Math.abs(v.fov-55)>.001||
      !close(v.eye,name.startsWith('wide')?[28,20.6905,55]:eye))throw Error(JSON.stringify(v))
 }
 if(!close([b.x,b.y,b.z],[15.870719,5.667895,67.828737]))throw Error('bench')
 if(renderer.getContext().isContextLost())throw Error('GPU context lost')
 if(!b.present||!b.timber||!['Arts BackedTimber','Arts BackedFrameyellow'].every(name=>f.group.getObjectByName(name)?.count>0))throw Error('Missing court')
 for(const [a,b] of [['normal','return'],['wide','wideAgain']])for(const k of ['calls','triangles'])
   if(data.views[a].info[k]!==data.views[b].info[k])throw Error('cost '+k)
 return {data,images}
 },number)
 for(const [name,url] of Object.entries(images))writeFileSync(resolve(path,name+'.png'),Buffer.from(url.split(',')[1],'base64'))
 writeFileSync(resolve(path,'trace.json'),JSON.stringify(data,null,2)+'\n')
 if(images.normal!==images.return||images.wide!==images.wideAgain)throw Error('Frozen camera mismatch')
 for(const name of ['normal','wide']){
   const image=await loadImage(resolve(path,name+'.png')),canvas=createCanvas(image.width,image.height)
   canvas.getContext('2d').drawImage(image,0,0)
   writeFileSync(resolve(path,name+'.jpg'),canvas.toBuffer('image/jpeg',95))
 }
 console.log(number,data.trace.map(t=>t.name),data.views.normal.info,data.views.wide.info)
 }
 }finally{try{await browser?.close()}finally{
 if(server.exitCode===null&&server.signalCode===null){const stopped=once(server,'exit');server.kill();await stopped}
 }}
})
