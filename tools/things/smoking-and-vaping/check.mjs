import {createHash} from 'node:crypto'
import {digest,revision} from '../../../src/things/smoking-and-vaping/origins.ts'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {readFileSync,mkdirSync,realpathSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'

import assert from 'node:assert/strict'
import {withViewBuild} from '../../build.mjs'
const args=process.argv.slice(2),option=name=>args.includes(name)?args[args.indexOf(name)+1]:undefined
const n=Number(option('--case')),out=option('--out')
assert([1,2,3,4,5,6,7].includes(n)&&out)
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
       }else if(key==='T'){
         const [u,v,p]=trace.end
         cam.position.set(u+.059*c,v+.025,p-.059*s)
         cam.lookAt(u,v,p)
         cam.near=.002
       }else if(key==='P'){
         const [u,v,p]=trace.mouth
         cam.position.set(u-.58*c-.16*s,v+.14,p+.58*s-.16*c)
         cam.lookAt(u-.14*s,v-.03,p-.14*c)
       }else if(key==='M'||key==='F'||key==='L'){
         const [u,v,p]=key==='F'?trace.end:trace.mouth
         const side=key==='L'?.09:.36,dist=key==='L'?.385:.22
         cam.position.set(u+side*c+dist*s,v+.07,p-side*s+dist*c)
         cam.lookAt(u,v-.025,p)
       }
       if(key!=='C'){cam.fov=key==='T'?28:55;cam.updateProjectionMatrix()}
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
 async function checkCampus(){
   const campus=await page.evaluate(async()=>{
     breakQA.reset()
     if(!await walk.go(17.65,66.70,2.45,.38))throw Error('campus travel')
     walk.update(0,true)
     walk.environmentQA.capture({celsius:15,wind:[0,0],precipitation:'none',sky:'Clear'})
     walk.environmentQA.refresh()
     const {celsius,wind}=walk.environmentQA.current()
     if(celsius!==15||wind.some(v=>v!==0))throw Error('campus weather')
     return breakQA.refusalAt('U')
   })
   assert(!campus.active);assert.equal(campus.u,'campus');assert(campus.u7);assert.equal(campus.court,'restricted')
   await shot('campus','C')
   return campus
 }
 await start()
 if(n===5&&args.includes('--campus')){
   const campus=await checkCampus()
   record('campus',campus)
   await page.evaluate(()=>{walk.environmentQA.release();breakQA.dispose();breakQA.dispose()})
   console.log('PASS 5 U',campus)
   return
 }
 await travel()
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
 async function pin(celsius,east){
   const current=await page.evaluate(([celsius,east])=>{
     const env=walk.environmentQA
     env.release();env.capture({celsius,wind:[east,0],precipitation:'none',sky:'Clear'});env.refresh()
     const state=env.current()
     return [state.celsius,...state.wind]
   },[celsius,east])
   assert.deepEqual(current,[celsius,east,0])
 }
 const paired=1.933333
 if(n===3){
   for(const [temp,v,lit] of [[0,4,[1.68]],[5,3.99,[1.08]],[5.01,7.99,[1.68]],[-5,8,[]],[-5,25,[]]]){
     await pin(temp,v);await stage({strikes:v===25?[999,999]:[349,350]})
     let r
     for(const t of [.4,.9,.95,1.08,1.2,1.5,1.68,2.2]){
       r=await step(t)
       assert(!r.failure,r.failure)
       assert.equal(r.shield,v>=4)
       if(v>=4)assert(Math.abs(Math.sin(r.heading)+1)<1e-6)
       if(t===.9)assert(r.spark)
       if(t===.95)assert(!r.spark&&r.flame===(v<4))
       if(t===1.5&&v>=4)assert(r.spark)
       await shot('wind'+v+'-'+t,'CWS'+(v===4&&[.9,1.5,1.68].includes(t)?'M':''))
     }
     record('wind'+v,r)
     assert(r.gap<=.005&&r.lipMax<=.002&&r.angle<=.05236)
     assert.deepEqual(times(r,'lit'),lit)
     assert.deepEqual(times(r,'click'),v<4?[.9]:[.9,1.5])
     if(v>=4)assert.equal(times(r,'reset')[0],1.2)
     assert.equal(r.charges,100-lit.length)
     if(!lit.length){
       assert.deepEqual(times(r,'closed'),[2.2]);assert.equal(r.remaining,4);assert.equal(r.unit.def.condition==='spent',false)
     }
   }
   for(const [temp,v,glass,expiry] of [[15,0,undefined,6.04],[-5,8,undefined,9.04],[-5,8,.42,9.04]]){
     await pin(temp,v);await stage({pod:true,direct:true,...glass===undefined?{}:{glass}})
     const label='cloud'+v+(glass?'glass':'')
     for(const t of new Set([2.74,2.84,3.64,4.24,6.04,expiry-.001,expiry].sort((a,b)=>a-b))){
       const r=await step(t)
       assert(!r.failure,r.failure)
       record(label+'-'+t,r)
       if(t===2.84){
         const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('waterloo.thing.1.smoking-and-vaping')).data.court)
         assert.equal(saved.setup.pod,true);assert.equal(saved.setup.glass,glass)
         assert.equal(saved.events.at(-1).marker,'consumed')
         const l=r.clouds[0]
         const forward=.36*(1/6)**2*(3-2/6)
         assert(Math.abs(l.position[0]-l.origin[0]-forward*l.direction[0]-v*.035)<1e-6)
       }
       if(t===3.64&&glass)assert(r.clouds.some(l=>l.blocked))
       if(glass)for(const l of r.clouds)assert(l.position[0]+l.radius<=l.glassX+1e-8)
       assert.equal(r.lobes>0,t<expiry)
       if(t!==expiry-.001)await shot(label+'-'+t)
     }
   }
 }
 if(n===4||args.includes('--pair')){
   await pin(15,0)
   for(const [name,willingness,stop] of [['yes',0,0],['no',750,0],['before',0,1.08],['after',0,1.09]]){
     await stage({shared:true,willingness})
     let r
     const points=willingness?[0,1.2,1.3,1.5,1.6]:[0,1.2,1.4,1.6,paired,paired+.6,paired+.9,...(stop?[paired+stop]:[paired+1.08,paired+1.48])]
     for(const t of points){
       r=await step(t,!!stop&&t===paired+stop)
       assert(!r.failure,r.failure)
       if(t===0)assert.equal(r.line,'Could I get a light?')
       if(t===1.2)assert.equal(r.line,willingness?'Sorry, no.':'Sure.')
       await shot(name+'-'+t,'CWS'+(name==='yes'&&t===paired+.9?'P':''))
       if(name==='yes'&&[0,1.2].includes(t))await page.screenshot({path:resolve(out,'subtitle'+t+'.jpg')})
     }
     record(name,r)
     assert(r.gap<=.005&&r.lipMax<=.002&&r.angle<=.05236)
     assert.deepEqual(times(r,'asked'),[0])
     assert.deepEqual(times(r,willingness?'declined':'accepted'),[1.2])
     assert.deepEqual(times(r,'pairedReady'),willingness?[]:[paired])
     assert.equal(r.distance,willingness?1.1:.7)
     const lit=willingness||stop===1.08?[]:[3.013333]
     assert.deepEqual(times(r,'lit'),lit);assert.equal(r.charges,100-lit.length)
     if(name==='yes')assert.deepEqual(times(r,'ready'),[3.413333])
     assert.equal(r.lighter.owner,'break-court-39');assert.equal(r.lighter.place.actor,r.lighter.owner)
     assert.equal(r.lighter.place.slot,'pocket2')
   }
   await stage({})
   let r=await step(42.8,'hit')
   await shot('impact')
   assert.deepEqual(times(r,'dropped'),[42.8]);assert.deepEqual(times(r,'released'),[])
   assert('anchor' in r.unit.place)
   r=await step(43.2);record('impact',r);await shot('settled')
   assert.equal(times(r,'settled').length,1);assert.equal(r.hot,1);assert.equal(r.filters,1)
   const replay=await step(44,'hit')
   assert.deepEqual(replay.events,r.events);assert.equal(replay.hot,1)
   const batch=await page.evaluate(async()=>{
     const q=breakQA
     q.reset()
     const wait=()=>new Promise(done=>setTimeout(done,0))
     const ready=async()=>{for(let i=0;i<500&&q.loading().liveLeases<7;i++)await wait()}
     let resolve
     const old=q.stage({},undefined,new Promise(done=>resolve=done)).catch(()=>{})
     await ready()
     q.elapse(.1);q.reset();q.elapse(.1);await q.stage({});q.elapse(.1)
     const live=q.loading()
     resolve();await old;await wait()
     const after=q.loading()
     q.reset()
     const stalled=q.stage({},undefined,new Promise(()=>{})).catch(e=>e.message)
     await ready();q.elapse(8);await wait()
     const backoff=q.loading()
     q.elapse(2);await wait();await ready()
     const retry=q.loading()
     q.elapse(8)
     const error=await stalled
     return {live,after,backoff,retry,error,end:q.loading()}
   })
   record('batch',batch)
   assert.deepEqual(batch.live,batch.after);assert(batch.live.active&&batch.live.liveLeases===7)
   assert.equal(batch.backoff.liveLeases,0);assert.equal(batch.retry.attempt,2)
   assert.equal(batch.error,'timeout');assert(!batch.end.pending&&!batch.end.active&&!batch.end.liveLeases)
   console.log('PASS 4')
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
 if(n===7){
   for(const pod of [true,false]){
     await stage(pod?{pod,direct:true}:{})
     for(const t of pod?[3.64]:[1.08,43,43.2]){
       const state=await step(t)
       if(pod)assert.equal(state.lobes,4)
       if(t===1.08)assert(state.lit)
       if(t===43.2)assert.equal(state.filters,1)
       const label=String(t)
       await shot(label,t===43.2?'CWSFT':t===43?'CWS':'CWSML')
       const rows=await page.evaluate(()=>{
         const w=walk,cam=w.chase.camera,orig=cam.clone(),{x,y,z}=w.info(),s=Math.sin(.5),c=Math.cos(.5)
         const gl=w.renderer.getContext(),width=gl.drawingBufferWidth,height=gl.drawingBufferHeight
         const frame=mode=>{
           breakQA.detail(mode);w.render()
           const {calls,triangles,textures}=w.info()
           const bytes=new Uint8Array(4*width*height)
           gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,bytes)
           if(gl.getError()!==gl.NO_ERROR)throw Error('framebuffer')
           return {bytes,calls,triangles,textures}
         }
         const rows=[]
         for(const [key,d,r,h] of [['C',0,0,0],['W',6,7,5],['S',2,3,1.5],['F',0,0,96]]){
           cam.copy(orig)
           if(key!=='C'){
             cam.position.set(x+d*s+r*c,y+h,z+d*c-r*s);cam.lookAt(x-2*s,y+1,z-2*c)
             cam.fov=55;cam.updateProjectionMatrix()
           }
           cam.updateMatrixWorld(true)
           frame('auto')
           const off=frame('hidden'),a=frame('auto'),b=frame('full')
           let peak=0,changed=0
           for(let i=0;i<a.bytes.length;i++)if(i%4!==3){
             peak=Math.max(peak,Math.abs(a.bytes[i]-b.bytes[i]))
             if(a.bytes[i]!==off.bytes[i])changed++
           }
           rows.push({key,peak,changed,calls:a.calls-off.calls,triangles:a.triangles-off.triangles})
         }
         cam.copy(orig);cam.updateMatrixWorld(true)
         return rows
       })
       console.log(label,rows);record('rgb-'+label,rows)
       assert(rows.every(row=>row.peak<=1))
     }
   }
   const stress=await page.evaluate(()=>{
     const w=walk,q=breakQA
     const read=()=>{w.render();const {calls,triangles,textures}=w.info();return {calls,triangles,textures}}
     const geometry=q.detail('stress');read();q.detail('hidden');read()
     const off=read();q.detail('stress');read();const on=read()
     return {geometry,off,on}
   })
   await shot('stress','CS')
   const cleanup=await page.evaluate(()=>{
     breakQA.dispose();breakQA.dispose();walk.render()
     const {calls,triangles,textures}=walk.info()
     return {...breakQA.loading(),calls,triangles,textures}
   })
   record('stress',{stress,cleanup})
   const {geometry:g,off,on}=stress
   console.log(g.calls,g.triangles,g.bytes,off,on,cleanup)
   assert(g.calls<=4&&g.triangles<=18272&&g.origins.length===40)
   assert(on.calls-off.calls<=48&&on.triangles-off.triangles<=18272&&on.textures-off.textures<=1)
   assert(g.levels===10&&[349552,1398100].includes(g.bytes))
   assert(!cleanup.active&&!cleanup.pending&&!cleanup.liveLeases&&cleanup.calls===off.calls)
 }
 if(n===6||args.includes('--all-city')){
   if(n!==6)await page.evaluate(()=>breakQA.reset())

   const audit=await page.evaluate(revision=>breakQA.breaks.audit(revision),revision)
   record('coverage',audit)
   console.log('awaiting people',audit.filter(r=>r.failed.includes('missing people')).length)
   const count=rows=>Object.fromEntries(Object.entries(rows).map(([k,v])=>[k,v.length]))
   console.log('audit',count(Object.groupBy(audit,r=>r.city+'/'+r.family)),count(Object.groupBy(audit,r=>r.status)))
   const ids=audit.map(r=>[r.id,r.city,r.family]).sort(([a],[b])=>a.localeCompare(b,'en'))
   assert.equal(createHash('sha256').update(JSON.stringify(ids)).digest('hex'),digest)
   assert.equal(audit.length,584);assert.equal(new Set(audit.map(r=>r.id)).size,584)
   assert.equal(audit.find(r=>r.id==='site-way-92888296').status,'restricted')

   const result=await page.evaluate(()=>{
     breakQA.reset();breakQA.pin()
     const counts=breakQA.eligibility()
     for(let i=0;i<30;i++)walk.update(1/60)
     const {x,z}=walk.info()
     return {counts,x,z,yaw:walk.chase.yaw}
   })
   await page.keyboard.down('w')
   await page.evaluate(()=>{for(let i=0;i<12;i++)walk.update(1/60)})
   await page.keyboard.up('w')
   const after=await page.evaluate(()=>{const {x,z}=walk.info();return {x,z,yaw:walk.chase.yaw,state:breakQA.trace()}})
   record('movement',{result,after});console.log(result,after)
   assert.deepEqual(result.counts,[{paper:94,pod:35,both:16,neither:855},{paper:161,pod:10,both:21,neither:808}])
   assert(Math.hypot(after.x-result.x,after.z-result.z)>.01)
   assert.equal(after.state,null);assert.equal(after.yaw,result.yaw)
 }
 if(n===5||args.includes('--all-city')){
   if(n!==5)await travel()

   for(const service of ['office','restaurant','bar']){
     const initial=await page.evaluate(async service=>{
       const q=breakQA;q.reset();q.pin();q.place()
       const state=structuredClone(await q.depart(service))
       if(q.send('press')!=='started')throw Error('start')
       return state
     },service)
     console.log(service,initial.outbound,initial.lit,initial.events.length)
     assert(initial.outbound.arrived&&Math.abs(initial.outbound.metres-4.4)<.001&&!initial.lit&&!initial.events.length)
     if(service==='office'){
       const flame=await step(.99)
       assert(flame.flame&&!flame.lit)
       await shot('shield','MLSW')
     }
     const lit=await step(1.08)
     assert(lit.lit,lit.failure)
     if(service==='office')await shot('office-light','CWSM')
     const completed=await step(44)
     assert.equal(completed.filters,1)
     const back=await page.evaluate(()=>breakQA.returnToExit(4.4/1.2))
     assert(back.arrived&&Math.abs(back.metres-4.4)<.001)
     record(service,{initial,completed,back})
     if(service==='office')await shot('return','CWS')
   }
   if(args.includes('--live')){
     for(const pod of [false,true]){
       const probe=await page.evaluate(pod=>breakQA.liveProbe(pod),pod)
       console.log('live',probe);record('live-'+pod,probe)
       assert.equal(probe.reason,'complete');assert.equal(probe.held,0)
       assert.equal(probe.events.filter(m=>m==='consumed').length,pod?3:4)
     }
   }
   const denials=await page.evaluate(()=>{
     const q=breakQA;q.reset()
     return [{released:false},{open:false},{age:18},{attendance:400},{previous:Date.UTC(2026,9,6,17)-89*60000}].map(p=>q.shift(p))
   })
   assert.deepEqual(denials,['on duty','closed entrance','age','attendance','cooldown'])
   await travel(39606016)
   const patio=await page.evaluate(()=>breakQA.refusalAt('B'))
   assert(!patio.active)
   console.log({patio})
   assert.equal(patio.b,'patio');assert.equal(patio.bBlocked,false)
   assert.deepEqual(patio.buffer,['patio',undefined])
   await shot('patio','C')
   if(args.includes('--split')){
     record('denials',{denials,patio})
     await page.evaluate(()=>{walk.environmentQA.release();breakQA.dispose();breakQA.dispose()})
     console.log('PASS 5 A/B. Run --case 5 --campus independently.')
     return
   }
   const campus=await checkCampus()
   record('denials',{denials,patio,campus})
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
