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
const f=soccer[0], post=f.at(45.85,3.66), start=f.at(40.85,3.66)
const poses={field:[f.x,f.z,0,.18],post:[...start,Math.atan2(start[0]-post[0],start[1]-post[1]),.18]}
if(!process.argv[2])throw Error('Pass an existing output folder outside source')
const out=resolve(process.argv[2])
const result={consumers:load().filter(i=>i.deps.includes('physics-and-ragdoll')).map(i=>i.id),post,poses,views:{}}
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
 for(const [key,pose] of Object.entries(poses)){
 for(const wide of [false,true]){
 const name=key+(wide?'Wide':'Follow')
 const {data,image,cup}=await page.evaluate(async({pose,wide,post})=>{
 const {freeze,go,waterloo,controls,p,chase,phys,renderer,update,render,info}=walk
 freeze();controls.clear();waterloo.set({sky:'Clear',minute:720})
 if(!await go(...pose))throw Error('go')
 p.phase=p.elapsed=0
 update(0,true)
 const cam=chase.camera,original=cam.clone()
 const draw=()=>{
 if(wide){cam.position.set(p.x+10,p.y+9,p.z+9);cam.fov=72;cam.lookAt(p.x,p.y+.7,p.z-3);cam.updateProjectionMatrix()}
 render()
 }
 draw()
 const data={info:info(),position:cam.position.toArray(),fov:cam.fov,local:waterloo.value,postSolid:phys.blocked(post[0],phys.height(...post)+.4,post[1],.05,1),samples:[]}
 for(let i=-6;i<=6;i++)for(let j=-12;j<=2;j++){
 let x=p.x+i,z=p.z+j,y=phys.height(x,z)
 data.samples.push([y,phys.blocked(x,y+.18,z,.3,1.6)])
 }
 const ys=data.samples.map(s=>s[0]);data.heights=[Math.min(...ys),Math.max(...ys)];data.blocked=data.samples.filter(s=>s[1]).length;delete data.samples
 const image=renderer.domElement.toDataURL('image/jpeg',.9)
 if(wide)cam.copy(original)
 if(!wide&&pose[2]===0){
 const samples=[]
 for(let i=0;i<21;i++){
 const t=performance.now()
 for(let j=0;j<30;j++)update(1/60)
 const dt=(performance.now()-t)/30
 if(i>0)samples.push(dt)
 }
 samples.sort((a,b)=>a-b);data.updateMs=[samples[9],samples[18],samples[19]];data.elapsed=p.elapsed
 }
 let cup
 if(!wide&&pose[2]===0){
 walk.city.state.data.item={type:'coffee',left:3,stolen:false}
 walk.city.equip();update(0,true);draw()
 const obj=walk.life.hands.held
 data.coffee={visible:obj.visible,position:obj.getWorldPosition(cam.position.clone()).toArray()}

 const old=cam.clone()
 cam.position.set(p.x+2,p.y+1.5,p.z-1)
 cam.lookAt(p.x,p.y+1.1,p.z-.4)
 draw()
 cup=renderer.domElement.toDataURL('image/jpeg',.9)
 cam.copy(old)
 walk.city.throwItem()
 data.coffee.velocity=walk.city.projectile?.v.toArray()
 for(let i=0;i<60;i++)update(1/60)
 data.coffee.afterOneSecond=!!walk.city.projectile
 }
 return {data,image,cup}
 },{pose,wide,post})
 if(cup)writeFileSync(resolve(out,'coffee.jpg'),Buffer.from(cup.split(',')[1],'base64'))
 result.views[name]=data
 console.log(name,data.info.x,data.info.z,data.updateMs??'')
 writeFileSync(resolve(out,name+'.jpg'),Buffer.from(image.split(',')[1],'base64'))
 }
 }
 const capture=await page.evaluate(async({poses})=>{
 const {p,go,chase,update,render,avatar,motors,crowd,renderer}=walk
 await go(...poses.field);update(0,true)
 const cam=chase.camera,frames={}
 const snap=key=>{render();frames[key]=renderer.domElement.toDataURL('image/jpeg',.9)}
 const npc=crowd.pool[0].person
 npc.group.visible=npc.model.visible=true
 npc.group.position.set(p.x,p.y+.4,p.z-6)
 npc.group.rotation.set(0,0,0)
 npc.group.updateMatrixWorld(true)
 const sed=(x,y,z,a,body=0)=>({x:p.x+x,y:p.y+y,z:p.z+z,body,coat:0x204185,matrix:avatar.group.matrix.clone().makeRotationY(a).setPosition(p.x+x,p.y+y,p.z+z),wheel:0,brake:0,priority:0,blinker:0,rx:-Math.sin(a),rz:-Math.cos(a),half:2.368,forward:21,gap:0})
 motors.drive([sed(-2.868,.6735,-6,-Math.PI/2),sed(2.868,.6735,-6,-Math.PI/2)],p.x,p.z,0)
 npc.group.visible=false
 snap('paired')
 cam.position.set(p.x+10,p.y+9,p.z+9);cam.fov=72;cam.lookAt(p.x,p.y+.7,p.z-3);cam.updateProjectionMatrix()
 npc.group.visible=true
 motors.drive([sed(0,.4,-2,0)],p.x,p.z,0)
 snap('driver')
 cam.position.x+=1;cam.lookAt(p.x,p.y+.7,p.z-3)
 snap('driverEnd')
 return {frames,inventory:{models:motors.bins.slice(0,4).map(m=>m.geometry.attributes.position.count),player:Object.keys(avatar.bones),resident:Object.keys(npc.bones)}}
 },{poses})
 console.log('inventory',capture.inventory)
 for(const [key,url] of Object.entries(capture.frames))writeFileSync(resolve(out,key+'.jpg'),Buffer.from(url.split(',')[1],'base64'))
 writeFileSync(resolve(out,'inventory.json'),JSON.stringify(capture.inventory,null,2))
 writeFileSync(resolve(out,'baseline.json'),JSON.stringify(result,null,2)+'\n')
 }finally{try{await browser?.close()}finally{server.kill()}}
})
