import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {createRequire} from 'node:module'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const {withViewBuild:withGame}=await import(resolve('tools/build.mjs'))
const {soccer}=await import(resolve('src/park-plan.ts'))
const f=soccer[0],pose=[f.x,f.z,0,.18]
import {mkdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const args=process.argv.slice(2),which=args[args.indexOf('--case')+1]
if(!args.includes('--out')||!['1','2','all'].includes(which))throw Error('--case 1|2|all --out PATH')
const out=resolve(args[args.indexOf('--out')+1])
mkdirSync(out,{recursive:true})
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
 return [p.x,p.y,p.z]
 },pose)
 console.log('Ready',data)
 const cases=[]
 if(which!=='2'){
   for(const [asset,v] of Object.entries({dog:1.5,cat:1.1,small:1,hoof:1.6,bird:.9}))
     cases.push([1,asset,[[v,120],[0,30]],0])
   for(const south of [0,.25])cases.push([1,'dog',[[1,168]],south])
 }
 if(which!=='1'){
   const speeds=[1.6,3.2,6.4,7]
   for(const speed of speeds)cases.push([2,'hoof',[[speed,60]],0])
   cases.push([2,'hoof',speeds.map(v=>[v,30]),0])
 }
 const jpg=(name,data)=>writeFileSync(resolve(out,name+'.jpg'),Buffer.from(data.split(',')[1],'base64'))
 const near=(a,b,tol=.00001)=>assert.ok(Math.abs(a-b)<tol,a+' != '+b)
 for(const [index,scenario] of cases.entries()){
   const [n,asset,steps,south]=scenario
   let baseline
   for(const view of ['normal','wide']){
     const key=[n,index,asset,view].join('-')
     const {frames,trace,close,cost}=await page.evaluate(async({scenario,view})=>{
       const [n,asset,steps,south]=scenario,q=walk.animalRigQA,c=walk.chase.camera,original=c.clone()
       const frames=[],trace=[],total=steps.reduce((sum,[,t])=>sum+t,0)
       const shot=()=>{walk.render();return walk.renderer.domElement.toDataURL('image/jpeg',.93)}
       let close
       try{
         await q.reset(n,138);q.surface(south);q.bindGauge(asset)
         const cost=await q.ready()
         for(const [v,t] of steps){
           q.request(v)
           for(let j=0;j<t;j++){
             q.advance(1/120)
             const sample=q.observe()
             trace.push({v,...sample})
             if(trace.length===1||trace.length%12===0||trace.length===total){
               q.record(view,(trace.length-1)/(total-1))
               frames.push(shot())
             }
             if(view==='normal'&&asset==='dog'&&v===1.5&&trace.length===36){
               q.record('close');close=shot();c.copy(original)
             }
           }
         }
         return {frames,trace,close,cost}
       }finally{q.dispose();c.copy(original)}
     },{scenario,view})
     writeFileSync(resolve(out,key+'.json'),JSON.stringify({scenario,cost,trace}))
     frames.forEach((f,i)=>jpg(key+'-'+i,f))
     if(close)jpg('close',close)
     if(view==='wide'&&asset==='dog'&&steps[0][0]===1.5)jpg('wide',frames[3])
     execFileSync('ffmpeg',['-loglevel','error','-y','-framerate','10','-i',resolve(out,key+'-%d.jpg'),'-pix_fmt','yuv420p','-threads','2',resolve(out,key+'.mp4')])
     const end=trace.at(-1),[x,y,z]=end.origin
     near(end.state.position[0]-x,-1+steps.reduce((sum,[v,t])=>sum+v*t/120,0))
     near(end.state.position[2]-z,-5+south*trace.length/120)
     const contacts=trace.flatMap(t=>t.events.filter(e=>e.kind==='contact'))
     if(asset==='dog'&&steps.length===1){
       assert.equal(contacts.length,8)
       contacts.forEach((e,j)=>near(e.time,.175*(j+1)))
     }
     if(asset==='hoof'&&steps.length===1&&[3.2,6.4].includes(steps[0][0])){
       const pair=contacts.slice(0,2)
       assert.deepEqual(pair.map(e=>e.part),['lf','rh'])
       near(pair[0].time,pair[1].time)
     }
     if(steps.at(-1)[0]===0){
       for(const t of trace.slice(-30))near(t.state.position[0],end.state.position[0])
       assert.equal(Object.keys(end.state.locks).length,asset==='bird'?2:4)
     }
     const gaits=[...new Set(trace.map(t=>t.state.gait))]
     assert.deepEqual(gaits,steps.map(([v])=>!v?'rest':asset==='bird'?'waddle':v<=1.6?'walk':v<=3.2?'trot':v<=6.4?'canter':'gallop'))
     let error=0
     for(const {state,contacts,deck} of trace){
       for(const {id,face} of contacts){
         assert.equal(face?.part,'slate')
         const p=state.sockets[id].position,l=state.locks[id]
         error=Math.max(error,Math.abs(p[0]-l[0]),Math.abs(p[1]-y-.25),Math.abs(p[2]-l[2]-(deck[2]-z+5.5)))
       }
     }
     assert.ok(error<.003,String(error))
     // Body handle generations are process-wide and deliberately never recycled.
     for(const sample of trace)for(const contact of sample.contacts)delete contact.face.body.generation
     if(baseline)assert.deepEqual(trace,baseline)
     baseline=trace
     console.log(key,gaits,contacts.length,error,end.state.position)
   }
 }
 if(which!=='1')for(const view of ['normal','wide']){
   const results=await page.evaluate(async view=>{
     const q=walk.animalRigQA,c=walk.chase.camera,saved=c.clone()
     await q.reset(2,138)
     q.forceFailure('file');q.bindGauge('cat')
     const old=q.ready().then(()=>false,()=>true)
     await q.forceFailure('reached')
     q.advance(.25);q.release();q.forceFailure('bypass');q.bindGauge('cat');await q.ready()
     q.advance(.25);q.forceFailure('resume')
     const stale=await old,live=q.observe()
     q.record(view,1);walk.render()
     const image=walk.renderer.domElement.toDataURL('image/jpeg',.93)
     q.release();q.release()
     const released=q.observe()
     await q.reset(2,138);q.bindGauge('cat',true)
     const rejected=await q.ready().then(()=>false,e=>String(e))
     const invalid=q.observe()
     q.dispose();c.copy(saved)
     return {stale,live,released,rejected,invalid,image}
   },view)
   jpg('gate-'+view,results.image);delete results.image
   writeFileSync(resolve(out,'gate-'+view+'.json'),JSON.stringify(results))
   assert.ok(results.stale&&results.live.count===1&&!results.released.count&&!results.released.pending)
   assert.match(results.rejected,/duplicate foot/);assert.equal(results.invalid.count,0)
   console.log('gate',view,results.rejected)
 }
 await page.keyboard.down('w')
 const distance=await page.evaluate(()=>{
   const {p,update}=walk,x=p.x,z=p.z
   for(let i=0;i<18;i++)update(1/60)
   return Math.hypot(p.x-x,p.z-z)
 })
 await page.keyboard.up('w')
 console.log('W travel',distance);assert.ok(distance>.1)
 }finally{try{await browser?.close()}finally{server.kill()}}
})
