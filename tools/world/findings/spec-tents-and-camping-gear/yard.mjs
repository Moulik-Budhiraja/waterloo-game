// Run from source with an existing scratch directory outside the tree.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'

if(!process.argv[2])throw Error('Pass a scratch directory')
const out=resolve(process.argv[2])
const utc='2026-06-16T16:00:00Z'
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({executablePath:chromium.executablePath(),headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal']})
  const page=await browser.newPage({viewport:{width:960,height:600},timezoneId:'America/Toronto'})
  page.setDefaultTimeout(150000)
  const errors=[]
  page.on('pageerror',err=>errors.push(err.message))
  await page.clock.setFixedTime(new Date(utc))
  await page.addInitScript(()=>{let seed=421;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)})
  await page.route('**/conditions',r=>r.fulfill({json:{report:null}}))
  await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
  await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
  const report=await page.evaluate(async utc=>{
   const {freeze,go,controls,p,chase,phys,renderer,update,render,groundQA}=walk
   await document.fonts.ready
   freeze();controls.clear();walk.clockQA.pin(Date.parse(utc),'Clear')
   const x=630.84,z=-543.13
   if(!await go(x,z+2,0,.24))throw Error('Travel failed')
   await walk.streaming.drain();p.phase=p.elapsed=0;update(0,true);await groundQA.settled()
   const cam=chase.camera,old=cam.clone(),views={},grid=[]
   for(let i=-6;i<=6;i++)for(let j=-5;j<=5;j++){
    const a=x+i/4,b=z+j/4,y=phys.height(a,b)
    grid.push({y,blocked:phys.blocked(a,y+.18,b,.3,1.6),wet:phys.wet(a,b),grass:groundQA.probe(a,b).grass})
   }
   const gl=renderer.getContext()
   for(const key of ['follow','wide','flight','overhead']){
    if(key==='overhead'){
     cam.position.set(x,p.y+120,z);cam.up.set(0,0,-1);cam.fov=60
     cam.lookAt(x,p.y,z);cam.updateProjectionMatrix();cam.updateMatrixWorld()
    }else if(key!=='follow'){
     const h=key==='wide'?8:100
     cam.position.set(x+(h===8?6:0),p.y+h,z+h/2)
     cam.fov=60;cam.lookAt(x,p.y,z);cam.updateProjectionMatrix();cam.updateMatrixWorld()
    }
    render();gl.finish()
    const samples=[]
    for(let i=0;i<15;i++){
     const t=performance.now();render();samples.push(performance.now()-t);gl.finish()
    }
    const {calls,triangles}=walk.info()
    views[key]={eye:cam.position.toArray(),fov:cam.fov,calls,triangles,median:samples.sort((a,b)=>a-b)[7],image:renderer.domElement.toDataURL()}
   }
   cam.copy(old)
   const ys=grid.map(a=>a.y)
   return {views,start:[p.x,p.y,p.z],blocked:walk.info().blocked,wet:walk.info().wet,
    time:Object.fromEntries(['year','month','day','minute','sky'].map(k=>[k,walk.waterloo.value[k]])),
    count:grid.length,heights:[Math.min(...ys),Math.max(...ys)],obstacles:grid.filter(a=>a.blocked||a.wet).length,grass:grid.filter(a=>a.grass).length}
  },utc)
  for(const [name,v] of Object.entries(report.views)){
   writeFileSync(resolve(out,name+'.png'),Buffer.from(v.image.split(',')[1],'base64'))
   delete v.image
  }
  const observe=()=>page.evaluate(()=>{
   const {interact,primary}=walk.controls.arbitration.service.current()
   const {x,y,z,wet,blocked}=walk.info()
   return {x,y,z,wet,blocked,interact:interact?.verb??null,primary:primary?.verb??null}
  })
  await page.evaluate(()=>walk.update(0,true))
  report.before=await observe()
  await page.keyboard.down('e')
  await page.evaluate(()=>walk.update(.05))
  await page.keyboard.up('e')
  report.afterE=await observe()
  await page.keyboard.down('w')
  await page.evaluate(()=>{for(let i=0;i<12;i++)walk.update(1/60)})
  await page.keyboard.up('w')
  report.afterW=await observe()
  console.log(JSON.stringify(report))
  if(errors.length)throw Error(errors.join('\n'))
  if(report.blocked||report.wet||report.grass!==143||report.obstacles||
   report.time.minute!==720||report.time.sky!=='Clear'||report.before.primary!=='swing'||
   report.afterE.interact!==null||report.afterW.z>=report.before.z)throw Error('Inspect changed yard setup')
 }finally{try{await browser?.close()}finally{server.kill()}}
})
