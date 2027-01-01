import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {chrome} from '../capture-harness/chrome.mjs'
import {withViewBuild} from '../../build.mjs'
import {prime,settle,boundary,draw} from '../../../src/things/capture-harness/browser.mjs'
import {measureWorkers} from './workers.mjs'

export async function game(out,fn){
 const script=(await build({entryPoints:['tools/things/performance-budget/meter.mjs'],bundle:true,write:false,format:'iife',globalName:'budget'})).outputFiles[0].text
 // Keep the calibrated capture flags out of ordinary gameplay measurements.
 return withPlayer(out,(browser,url,root)=>fn((c,mode,job,init)=>session(browser,url,script,c,mode,job,init),root),
   ['--disable-accelerated-2d-canvas','--disable-gpu-rasterization'])
}

export async function withPlayer(out,fn,flags=[]){
 return withViewBuild(out,async root=>{
   const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
   let browser
   try{
     const [line]=await once(server.stdout,'data',{signal:AbortSignal.timeout(90000)})
     const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
     browser=await chromium.launch({...chrome(),headless:true,timeout:90000,args:['--mute-audio','--enable-gpu',...flags,...(process.platform==='darwin'?['--use-angle=metal']:[])]})
     return await fn(browser,url,root)
   }finally{
     try{await browser?.close()}finally{
       if(server.exitCode===null&&!server.signalCode){const done=once(server,'exit');server.kill();await done}
     }
   }
 })
}

async function session(browser,url,script,c,mode,job,init){
 const [width,height]=c.viewport,phone=c.device==='phone',generation=randomUUID()
 const ctx=await browser.newContext({viewport:{width,height},isMobile:phone,hasTouch:phone,deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto'})
 let page,cdp,heap,abort,timer,error,closing=false,opened=false
 const failure=new Promise((_,reject)=>{abort=e=>{if(!closing){error??=new Error(String(e));reject(error)}}})
 failure.catch(()=>{})
 function gate(p){
   clearTimeout(timer)
   timer=setTimeout(()=>abort('Stalled '+mode),90000)
   return Promise.race([p,failure])
 }
 const cancel=()=>abort('Cancelled')
 process.on('SIGTERM',cancel);process.on('SIGINT',cancel)
 try{
   page=await ctx.newPage()
   cdp=await ctx.newCDPSession(page)
   page.setDefaultTimeout(90000)
   page.on('pageerror',abort)
   page.on('crash',()=>abort('Crash'))
   // One lights the city. The other draws the leaves of a grown tree, then closes.
   const workers=['ambient-light-and-occlusion','tree-framework'].map(id=>new URL('/assets/things/'+id+'/worker.js',url).href)
   page.on('worker',w=>{if(!workers.includes(w.url()))abort('Unexpected worker '+w.url())})
   if(mode==='memory'||mode==='fault')heap=await gate(measureWorkers(page,cdp,workers,abort))
   page.on('requestfailed',r=>abort('Failed '+r.url()))
   page.on('response',r=>{if(r.status()>=400)abort(r.url())})
   page.on('framenavigated',f=>{if(f===page.mainFrame()){if(opened)abort('Reload');opened=true}})
   await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
   const instrument=['memory','draw','images','fault'].includes(mode)
   await page.addInitScript({content:`
     window.realNow=performance.now.bind(performance)
     ;(${prime})(${JSON.stringify(c)})
     window.sampleBoundary=(${boundary})
     window.sampleView=(${draw})
     document.addEventListener('visibilitychange',()=>{if(document.hidden)throw Error('Hidden page')})
     ${instrument?script+';budget.install("'+generation+'",'+['memory','fault'].includes(mode)+')':''}
   `})
   if(init)await page.addInitScript(init)
   await gate(page.goto(url))
   await gate(page.waitForFunction(()=>{
     if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
     return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
   }))
   const start=await gate(page.evaluate(settle,c))
   await gate(page.evaluate(async({width,height,phone,instrument})=>{
     const gl=walk.renderer.getContext()
     if(document.hidden||!document.hasFocus()||gl.drawingBufferWidth!==width||gl.drawingBufferHeight!==height||
       matchMedia('(pointer:coarse)').matches!==phone||walk.rooms.active||gl.isContextLost())throw Error('Invalid player profile')
     if(instrument)await capture.ready(['performance-budget/meter'])
   },{width,height,phone,instrument}))
   const result=await gate(job({page,cdp,heap,gate,generation,start,c}))
   if(error)throw error
   return result
 }finally{
   clearTimeout(timer);closing=true
   heap?.close()
   process.off('SIGTERM',cancel);process.off('SIGINT',cancel)
   try{
     if(page&&!page.isClosed()){
       const remaining=await Promise.race([page.evaluate(()=>{
         window.budgetWorkers?.close()
         window.walk?.controls.clear()
         window.__take?.close?.()
         window.budgetMeter?.close()
         window.capture?.dispose()
         return window.budgetMeter?.subscriptions??0
       }),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Shutdown timeout')),90000)})])
       assert.equal(remaining,0)
       if(error)error.subscriptions=remaining
     }
   }finally{clearTimeout(timer);await cdp?.detach().catch(()=>{});await ctx.close()}
 }
}
