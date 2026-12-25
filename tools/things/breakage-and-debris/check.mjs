import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
const {trials,verify}=await import('../../../src/things/breakage-and-debris/'+(process.argv[2]==='3'?'fight':process.argv[2]==='2'?'recovery':'trials')+'.mjs')

if(!['1','2','3'].includes(process.argv[2])||!process.argv[3])throw Error('usage: check.mjs N ../proof')
const out=resolve(process.argv[3])
mkdirSync(out,{recursive:true})
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH||chromium.executablePath(),headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  const page=await browser.newPage({viewport:{width:960,height:600},deviceScaleFactor:1,timezoneId:'America/Toronto'})
  page.setDefaultTimeout(300000)
  page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,500))})
  page.on('pageerror',e=>console.error(e))
  await page.clock.setFixedTime(new Date('2026-06-16T16:00:00Z'))
  await page.addInitScript(()=>{let seed=138;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)})
  await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse('2026-06-16T16:00:00Z'),report:null}}))
  page.on('response',r=>{if(r.status()>=400)console.error(r.status(),r.url())})
  await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
  console.log('navigated')
  await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:600000})
  console.log("ready")
  await page.evaluate(async()=>{
   const {freeze,go,waterloo,controls,p,terrain,update}=walk
   freeze();controls.clear();waterloo.set({sky:'Clear',minute:720})
   if(!await go(588.2,172.3,0,.18))throw Error('field unavailable')
   await document.fonts.ready
   await terrain.loadStart(p.x,p.z,410)
   while(terrain.pending.size)await Promise.all(terrain.pending.values())
   p.phase=p.elapsed=0;update(0,true)
  })
  console.log("field loaded")
  for(const trial of trials){
   const {name,options,commands,ticks,fault}=trial
   const result={states:{}}
   await page.evaluate(async options=>{await walk.breakageLab.reset(options);if(!walk.breakageLab.ready)throw Error('not ready')},options)
   for(const tick of [-1,...ticks]){
    console.log(name,tick)
    if(name==='long'&&tick===14280){
     for(let t=240;t<tick;t+=120)await page.evaluate(t=>walk.breakageLab.advance(t).tick,t)
    }
    const {state,close,wide,error}=await page.evaluate(async ({tick,commands,fault,name})=>{
     const lab=walk.breakageLab
     if(tick===-1)commands.forEach(c=>lab.schedule(c))
     const error=tick===0&&fault?lab.fault(fault):null
     let state=tick===-1?lab.snapshot():lab.advance(tick)
     if(name==='flight'&&tick===120){await lab.stream();state=lab.snapshot()}
     return {state,close:lab.record(),wide:lab.record(true),error}
    },{tick,commands,fault,name})
    if(name==='capacity'&&(tick===24||tick===120)){
     const diff=await page.evaluate(()=>{
      const gl=walk.renderer.getContext(),lab=walk.breakageLab
      function pixels(wide,full){
       window.courtDetail.full=full
       lab.record(wide)
       if(gl.isContextLost())throw Error('context lost')
       const data=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4)
       gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,data)
       if(!data.some((n,i)=>i%4!==3&&n))throw Error('empty view')
       return data
      }
      return [false,true].map(wide=>{
       const a=pixels(wide,true),b=pixels(wide,false)
       let rgb=0,alpha=0,residual=0
       const prior=(window.gridDiff??={})[wide],next=new Int16Array(a.length)
       for(let i=0;i<a.length;i++){
        const d=next[i]=a[i]-b[i]
        if(i%4===3)alpha=Math.max(alpha,Math.abs(d))
        else rgb=Math.max(rgb,Math.abs(d))
        if(prior)residual=Math.max(residual,Math.abs(prior[i]-d))
       }
       window.gridDiff[wide]=next
       return {wide,rgb,alpha,residual}
      })
     })
     console.log('detail',tick,diff)
     ;(result.detail??={})[tick]=diff
    }
    if(name==='consumers'&&tick===120)result.audit=await page.evaluate(()=>walk.breakageLab.audit())
    if(name==='long'){
     const bytes=await page.evaluate(()=>walk.breakageLab.cost().buffers)
     ;(result.buffers??=[]).push(bytes)
    }
    if(error)result.error=error
    result.states[tick]=state
    for(const [view,image] of Object.entries({close,wide}))
     writeFileSync(resolve(out,name+'-'+tick+'-'+view+'.jpg'),Buffer.from(image.split(',')[1],'base64'))
   }
   if(name==='consumers')result.audit.ok=await page.evaluate(()=>walk.breakageLab.audit().ok)
   result.events=await page.evaluate(()=>walk.breakageLab.trace())
   writeFileSync(resolve(out,name+'.json'),JSON.stringify(result,null,2))
   verify(name,result);console.log(name,'passed')
  }
 }finally{await browser?.close();server.kill()}
})
