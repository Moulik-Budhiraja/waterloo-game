import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {readFileSync,mkdirSync,realpathSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'

import assert from 'node:assert/strict'
import {withViewBuild} from '../../build.mjs'
const args=process.argv.slice(2),option=name=>args.includes(name)?args[args.indexOf(name)+1]:undefined
const n=Number(option('--case')),out=option('--out')
assert([1,2].includes(n)&&out)
if(option('--root'))await run(option('--root'))
else await withViewBuild(resolve(out,'..'),run)
async function run(root){
if((realpathSync(resolve(out,'..'))+sep).startsWith(realpathSync('.')+sep))throw Error('Keep captures outside source')
mkdirSync(out)
const server=spawn(process.execPath,['tools/server.mjs','--view-root',resolve(root)],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
let browser
try{
 const [line]=await once(server.stdout,'data')
 const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
 browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
 const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto'})
 const utc='2026-10-06T17:00:00Z'
 await page.clock.setFixedTime(new Date(utc))
 await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(utc),report:null,stale:false}}))
 await page.addInitScript(()=>{
  let s=37
  Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
  localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:780}))
  const watch=new MutationObserver(()=>{if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watch.disconnect()}})
  watch.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
 })
 page.setDefaultTimeout(90000)
 page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,250))})
 async function start(){
 console.log("loading",url);await page.goto(url)
 await page.waitForFunction(()=>window.walk&&walk.things.ready&&walk.avatar.body&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0)
 console.log("game ready");await page.waitForFunction(()=>window.breakQA)
 }
 async function travel(id=39606058){
   const v=await page.evaluate(async id=>{
     const w=walk,d=w.plan.layouts.find(l=>l.b.id===id).doors[0]
     await document.fonts.ready
     w.waterloo.set({sky:'Clear',minute:780})
     const a=d.yaw,s=Math.sin(a),c=Math.cos(a)
     if(!await w.go(d.x+8*s,d.z+8*c,a,.26))throw Error('travel')
     w.controls.clear();w.update(0,true)
     const {x,y,z,blocked,wet}=w.info()
     const env=w.environmentQA
     env.capture({celsius:15,wind:[0,0],precipitation:'none',sky:'Clear'});env.refresh()
     const {celsius,wind}=env.current()
     return {x,y,z,a,blocked,wet,celsius,wind,eye:w.chase.camera.position.toArray()}
   },id)
   console.log('travel',v)
   assert(!v.blocked&&!v.wet&&v.celsius===15&&v.wind.every(x=>x===0))
   if(id===39606058)assert(v.eye.every((x,i)=>Math.abs(x-[272.749417,10.669032,-246.837104][i])<.001))
 }
 async function stage(opts){
   await page.evaluate(async opts=>{
     const q=breakQA
     q.reset();q.pin();q.place();await q.stage(opts)
     if(q.send('press')!=='started')throw Error('start')
   },opts)
 }
 async function step(time,cancel=false){
   const result=await page.evaluate(([t,c])=>breakQA.advanceTo(t,c),[time,cancel])
   if(result.failure)console.log('failure',time,result.failure,result.events.at(-1))
   return result
 }
 async function shot(label,keys='CWS'){
   const frames=await page.evaluate(keys=>{
     const w=walk,cam=w.chase.camera,orig=cam.clone(),{x,y,z}=w.info(),a=.5,s=Math.sin(a),c=Math.cos(a)
     const trace=breakQA.capture(),frames=[]
     for(const key of keys){
       cam.copy(orig)
       if(key==='W'||key==='S'){
         const [d,r,h]=key==='W'?[6,7,5]:[2,3,1.5]
         cam.position.set(x+d*s+r*c,y+h,z+d*c-r*s)
         cam.lookAt(x-2*s,y+1,z-2*c)
       }else if(key==='M'||key==='F'||key==='L'){
         const [u,v,p]=key==='F'?trace.end:trace.mouth
         const side=key==='L'?.09:.36,dist=key==='L'?.385:.22
         cam.position.set(u+side*c+dist*s,v+.07,p-side*s+dist*c)
         cam.lookAt(u,v-.025,p)
       }
       if(key!=='C'){cam.fov=55;cam.updateProjectionMatrix()}
       cam.updateMatrixWorld(true);w.render()
       frames.push({key,eye:cam.position.toArray(),data:w.renderer.domElement.toDataURL('image/jpeg',.96).split(',')[1]})
     }
     cam.copy(orig);cam.updateMatrixWorld(true)
     return frames
   },keys)
   for(const f of frames){
     writeFileSync(resolve(out,label+'-'+f.key+'.jpg'),Buffer.from(f.data,'base64'))
     if(f.key==='W')assert(f.eye.every((x,i)=>Math.abs(x-[279.209412,12.383011,-248.736922][i])<.001))
   }
 }
 const record=(name,r)=>writeFileSync(resolve(out,name+'.json'),JSON.stringify(r,null,2)+'\n')
 const times=(r,m)=>r.events.filter(e=>e.marker===m).map(e=>e.time)
 const resume=option('--resume')
 if(resume){
   const data=JSON.parse(readFileSync(resume,'utf8'))
   assert.equal(data.version,1)
   assert.equal(data.data.court.hot,1)
   await page.addInitScript(data=>localStorage.setItem('waterloo.thing.1.smoking-and-vaping',JSON.stringify(data)),data)
 }
 await start();await travel()
 if(resume){
   const result=await page.evaluate(async()=>{await breakQA.restore();return breakQA.trace()})
   record('restored',result)
   const saved=JSON.parse(readFileSync(resume,'utf8')).data.court
   assert.equal(result.filters,1);assert.equal(result.hot,1);assert.equal(result.unit.def.size[0],28)
   assert.equal(result.unit.id,saved.inventory.entries.at(-1).request.changes[0].id)
   assert.deepEqual(result.events,saved.events)
   await shot('restored','CWS')
   await page.evaluate(()=>{walk.environmentQA.release();breakQA.dispose()})
   console.log('PASS 1 cold reload')
   return
 }
 if(option('--preflight')){
   for(const opts of [{direct:true,pod:true},{direct:true,barrier:'wall'},{}]){
     try{
       await stage(opts)
       const r=await step(opts.pod?3.64:1.08)
       console.log('first contact',opts,r.failure,r.lipMax,r.events.at(-1))
       await shot('sample'+(opts.pod?'Pod':opts.barrier??'Paper'),'MCSW')
     }catch(e){console.error('preflight',e)}
   }
 }
 if(option('--probe')){
   for(const opts of [{},{pod:true,direct:true},{direct:true},{discard:150}]){
     try{
       await stage(opts)
       for(const t of [0,.54,.9,1.08,1.48,2.34,4.02,6.04,42.8,44]){
         const r=await step(t)
         console.log(JSON.stringify([opts,t,r.events.at(-1),r.lipMax,r.position,r.angle,r.filters,r.failure]))
         if(r.failure||r.events.some(e=>e.marker==='miss'))break
         if(t===.9||t===4.02)await shot('p'+Number(!!opts.pod)+Number(!!opts.direct)+(opts.discard??0)+'-'+t,'M')
       }
     }catch(e){console.error(e)}
   }
   return
 }
 const complete=async (discard=0)=>{
   await stage({discard})
   await shot('setup'+discard,'WC')
   let r
   for(const t of [0,.9,1.08,1.48,3.48,4.02,5.28,5.68,6.4,42.4,42.8,43,43.2,43.4,44]){
     r=await step(t)
     assert(!r.failure,r.failure)
     if(!discard&&[42.8,43,43.2].includes(t)){
       const f=(t-42.8)/.4,sign=t===43?-1:1
       const centre=r.start.map((v,i)=>v+(r.end[i]-v)*f)
       centre[1]+=.48*f*(1-f)
       const expected=[centre[0]+.028*Math.sin(.5)*sign,centre[1],centre[2]+.028*Math.cos(.5)*sign]
       assert(Math.hypot(...r.hand.map((v,i)=>v-expected[i]))<.00001,'flight centre and orientation')
     }
     await shot('paper'+discard+'-'+t,'CWS'+(t===.9||t===1.08||t===4.02?'ML':!discard&&t===43.2?'F':''))
   }
   record('paper'+discard,r)
   for(const [m,v] of Object.entries({click:.9,lit:1.08,ready:1.48,start:3.48,mouth:4.02,consumed:5.28,breathStart:5.68,breathEnd:6.4,closed:discard?43.2:43.4}))assert.equal(times(r,m)[0],v)
   assert.equal(times(r,'breathEnd').at(-1),42.4)
   assert.deepEqual(r.events.filter(e=>e.marker==='consumed').map(e=>e.length),[70,56,42,28])
   assert(r.position<=.005&&r.angle<=.05236&&r.lipMax<=.002)
   assert.equal(r.unit.def.size[0],28);assert.equal(r.unit.def.condition,'spent')
   if(discard){
     assert.equal(r.filters,0);assert.deepEqual(times(r,'stored'),[43.2]);assert.deepEqual(times(r,'released'),[])
   }else{
     assert.deepEqual(times(r,'released'),[42.8]);assert.deepEqual(times(r,'landed'),[43.2])
     assert.equal(r.filters,1);assert.equal(r.hot,1)
     assert(Math.abs(Math.hypot(r.end[0]-r.start[0],r.end[2]-r.start[2])-.8)<1e-6)
   }
   return r
 }
 if(n===2||option('--both')){
   for(const barrier of ['glass','wall','floor','closed','open']){
     await stage({direct:true,barrier})
     const r=await step(2.92)
     record(barrier,r)
     assert.equal(times(r,'miss').length,Number(barrier!=='open'))
     assert.equal(times(r,'consumed').length,Number(barrier==='open'))
     assert.equal(times(r,'birth').length,barrier==='open'?6:0)
     await shot(barrier)
   }
   for(const t of [1.8,1.81,2.33]){
     await stage({direct:true})
     for(const s of [.10,.11]){
       await step(s);assert.equal(await page.evaluate(()=>breakQA.send('press')),'busy')
     }
     await step(.2);assert.equal(await page.evaluate(()=>breakQA.send('release')),'ignored')
     const r=await step(t,true)
     record('cancel'+t,r);assert.equal(r.waste,t===1.8?4:3);assert(!r.lit)
     assert.equal(times(r,'birth').length,t===2.33?2:0)
     await shot('cancel'+t)
   }
   await stage({direct:true,pod:true})
   for(const t of [.54,2.34,2.74,3.64,4.24,4.54,6.04]){
     const r=await step(t)
     record('pod'+t,r);assert(!r.failure,r.failure)
     await shot('pod'+t,'CWSM')
     assert.equal(r.remaining,t<2.34?3:2)
     if(t===6.04){
       assert.deepEqual(times(r,'birth'),[2.74,3.04,3.34,3.64,3.94,4.24]);assert.equal(r.lobes,0)
       for(const m of ['click','lit','released','landed'])assert.deepEqual(times(r,m),[])
     }
   }
   await complete(150);console.log('PASS',2)
 }
 if(n===1){
   const first=await complete()
   await travel(39606016);await travel()
   const save=await page.evaluate(()=>JSON.parse(localStorage.getItem('waterloo.thing.1.smoking-and-vaping')))
   assert.equal(save.data.court.hot,1)
   record('landing-save',save)
   // Resume from the same item checkpoint in a separate process on memory-limited hosts.
   if(args.includes('--split')){console.log('Saved for --resume',resolve(out,'landing-save.json'));return}
   await page.reload()
   await page.waitForFunction(()=>window.walk&&window.breakQA&&walk.things.ready&&walk.avatar.body&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0)
   await travel()
   const restored=await page.evaluate(async()=>{await breakQA.restore();return breakQA.trace()})
   record('restored',restored)
   assert.equal(restored.filters,1);assert.equal(restored.hot,1);assert.equal(restored.unit.id,first.unit.id)
   await shot('restored','CWS')
 }
 await page.evaluate(()=>{walk.environmentQA.release();breakQA.dispose();breakQA.dispose()})
 console.log('PASS',n)
}finally{await browser?.close();server.kill()}
}
