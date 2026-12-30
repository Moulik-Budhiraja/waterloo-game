import {transfer} from './transfer.mjs'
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
if(!args.includes('--out')||!['1','2','3','4','5','6','7','8','9','m4','all'].includes(which))throw Error('--case 1|2|3|4|5|6|7|8|9|all --out PATH')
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
 const {prime}=await import(resolve('src/things/capture-harness/browser.mjs'))
 await page.addInitScript(prime,{seed:138,when:'2026-06-16T12:00:00-04:00',sky:'Clear'})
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
 if(['1','all'].includes(which)){
   for(const [asset,v] of Object.entries({dog:1.5,cat:1.1,small:1,hoof:1.6,bird:.9}))
     cases.push([1,asset,[[v,120],[0,30]],0])
   for(const south of [0,.25])cases.push([1,'dog',[[1,168]],south])
 }
 if(['2','all'].includes(which)){
   const speeds=[1.6,3.2,6.4,7]
   for(const speed of speeds)cases.push([2,'hoof',[[speed,60]],0])
   cases.push([2,'hoof',speeds.map(v=>[v,30]),0])
 }
 if(['3','all'].includes(which))for(const [kind,asset] of [['east','dog'],['west','dog'],['east','cat'],['steep','dog']])
   cases.push([3,asset,[[kind==='west'?-.5:.5,720]],0,kind])
 if(['4','all'].includes(which))for(const [kind,steps] of Object.entries({
   hop:[[1,36]],cancel:[[1,12],[0,36]],climb:[[.4,84]],drop:[[.4,42],[0,54]]
 }))cases.push([4,'small',steps,0,kind])
 if(['5','all'].includes(which))for(const kind of ['swim','ice','turn'])
   cases.push([5,'bird',kind==='turn'?[[0,87,Math.PI,.225]]:[[.5,120,null,.225],[0,30,null,.20],[0,1,null,.1625]],0,kind])
 if(['6','all'].includes(which))for(const [kind,steps] of Object.entries({
   flight:[['fly',168]],early:[['fly',3],['cancel',15]],late:[['fly',12],['cancel',156]],
   buffer:[['fly',96],[.5,80]],pane:[['fly',91],['pane',77]],open:[['fly',168]],
   splash:[['fly',168]],roost:[['fly',36]]
 }))cases.push([6,'bird',steps,0,kind])
 const jpg=(name,data)=>writeFileSync(resolve(out,name+'.jpg'),Buffer.from(data.split(',')[1],'base64'))
 const near=(a,b,tol=.00001)=>assert.ok(Math.abs(a-b)<tol,a+' != '+b)
 for(const [index,scenario] of cases.entries()){
   const [n,asset,steps,south,kind]=scenario
   let baseline
   for(const view of ['normal','wide']){
     const key=[n,index,asset,view].join('-')
     const {frames,trace,close,cost}=await page.evaluate(async({scenario,view})=>{
       const [n,asset,steps,south,kind]=scenario,q=walk.animalRigQA,c=walk.chase.camera,original=c.clone()
       const frames=[],trace=[],total=steps.reduce((sum,[,t])=>sum+t,0)
       const shot=()=>{walk.render();return walk.renderer.domElement.toDataURL('image/jpeg',.93)}
       let close
       try{
         if(n===6){
           await capture.prepare({'animal-rigs-and-locomotion':{scenario:kind}},138)
           await capture.ready(['animal-rigs-and-locomotion/bird'])
         }else{await q.reset(n,138,kind);q.surface(south);q.bindGauge(asset)}
         const cost=await q.ready()
         for(const [v,t,yaw,depth] of steps){
           const result=typeof v==='string'?q.flight(v):q.request(v,yaw??undefined,depth)
           if(result?.status==='refused')throw Error(JSON.stringify(result))
           for(let j=0;j<t;j++){
             q.advance(1/120)
             const sample=q.observe()
             trace.push({v,result,...sample})
             if(trace.length===1||trace.length%(n===6?6:12)===0||trace.length===total){
               q.record(view,(trace.length-1)/(total-1))
               frames.push(shot())
             }
             if(view==='normal'&&(n===6&&kind==='flight'&&trace.length===54||n===3&&kind==='east'&&asset==='dog'&&trace.length===588||n===1&&v===1.5&&trace.length===36)){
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
     execFileSync('ffmpeg',['-loglevel','error','-y','-framerate',n===6?'20':'10','-i',resolve(out,key+'-%d.jpg'),'-pix_fmt','yuv420p','-threads','2',resolve(out,key+'.mp4')])
     const end=trace.at(-1),[x,y,z]=end.origin
     if(n===3&&asset==='dog'&&kind==='east'&&view==='wide')jpg('wide',frames[49])
     if(n>2){
       const {state}=end,events=trace.flatMap(t=>t.events)
       let error=0
       for(const t of trace)for(const {id,face,edges} of t.contacts){
         assert.ok(face,key+' missing '+id+' at '+t.state.time)
         const p=t.state.sockets[id].position,l=t.state.locks[id]
         error=Math.max(error,Math.abs(p[1]-face.point[1]),...p.map((v,i)=>Math.abs(v-l[i])))
         for(const edge of edges??[]){
           assert.ok(edge)
           const residual=edge.reduce((sum,v,i)=>sum+(v-p[i])*face.normal[i],0)
           assert.ok(Math.abs(residual)<=(asset==='cat'?.0025:.005),key+' tread '+residual)
         }
         delete face.body.generation
       }
       assert.ok(error<.003,key+' error '+error)
       if(n===6){
         const at=t=>trace[Math.round(t*120)-1].state
         const event=k=>events.find(e=>e.kind===k)
         if(kind==='flight'&&view==='wide')jpg('wide',frames[9])
         if(kind==='early'){
           near(event('cancelled').time,.025);near(event('end').time,.025)
           assert.equal(state.mode,'ground');assert.ok(!event('contact'))
         }else if(kind==='roost'){
           assert.deepEqual(trace[0].state.locks,{})
           assert.equal(events.filter(e=>e.kind==='lift'&&e.time===0).length,2)
           near(state.position[1]-y,1)
         }else{
           near(event('lift').time,.05);near(event('flare').time,.76)
           assert.equal(trace.slice(6,54).filter((s,i)=>s.state.phase<trace[i+5].state.phase).length,2)
           assert.equal(at(.5).mode,'glide')
           near(at(.5).sockets.ltip.position[1]-y,1.5+.7*Math.sin(Math.PI/36))
           if(kind==='pane'){
             assert.ok(event('miss')&&event('routeRequired')&&!event('contact')&&!event('end'))
             assert.ok(trace.every(s=>s.state.mode!=='fold'&&Object.values(s.state.sockets).every(o=>o.position[0]-x<1.84)))
           }else{
             near(event('contact').time,1);near(event('landed').time,1);near(event('end').time,1.36)
             assert.equal(at(1).mode,'fold');assert.equal(state.mode,kind==='splash'?'swim':'ground')
             if(kind==='buffer')assert.equal(trace[96].result.status,'buffered')
             near(state.position[0]-x,kind==='buffer'?2.05:2)
           }
         }
       }else if(n===3){
         if(asset==='cat'||kind==='steep'){
           assert.ok(events.some(e=>e.kind==='blocked'));assert.ok(state.position[0]-x<(asset==='cat'?1.5:0))
         }else{
           near(state.position[0]-x,kind==='west'?-1:2);near(state.position[1]-y,kind==='west'?.25:.65)
         }
       }else if(kind==='hop'||kind==='cancel'){
         near(trace[17].state.position[1]-y,.29905)
         near(events.find(e=>e.kind==='contact').time,.25)
         near(state.position[0]-x,kind==='hop'?-.7:-.75)
       }else if(kind==='climb'){
         near(state.sockets.pelvis.position[1]-y,.78);near(state.phase,0)
       }else if(kind==='drop'){
         assert.equal(trace[42].state.mode,'fall');assert.deepEqual(trace[42].state.locks,{})
         assert.equal(state.mode,'ground')
       }else if(kind==='turn'){
         near(trace[32].state.yaw,Math.PI/2,.001);near(state.yaw,Math.PI)
         const q=trace[32].state.sockets.eyes.orientation
         near(2*Math.atan2(q[1],q[3]),Math.PI*.75,.002)
       }else if(kind==='ice')assert.ok(trace.every(t=>t.state.mode==='ground'))
       else{
         near(state.position[0]-x,-.5);near(trace[119].state.sockets.sternum.position[1]-y,.505)
         assert.equal(trace.filter((t,i)=>i>0&&i<120&&t.state.phase<trace[i-1].state.phase).length,2)
         assert.equal(trace[149].state.mode,'swim');assert.equal(state.mode,'ground');assert.equal(end.contacts.length,2)
       }
       if(baseline)assert.deepEqual(trace,baseline)
       baseline=trace
       console.log(key,kind,error,state.position.map((v,i)=>v-end.origin[i]))
       continue
     }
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
 if(['2','all'].includes(which))for(const view of ['normal','wide']){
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
 for(const n of ['7','8','9'])if([n,'m4','all'].includes(which))await transfer(page,n,out,jpg,near)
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
