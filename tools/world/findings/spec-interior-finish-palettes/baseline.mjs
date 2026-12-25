import {withViewBuild} from '../../../build.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {chromium} from 'playwright-core'
import {writeFileSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import assert from 'node:assert/strict'
const out=resolve(process.argv[2])
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
  browser=await chromium.launch({channel:'chromium',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1})
  page.setDefaultTimeout(360000)
  const errors=[]
  page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text().slice(0,400))})
  page.on('pageerror',error=>{errors.push(String(error));console.error(error)})
  const clock=Date.parse('2026-10-06T17:00:00Z')
  await page.clock.setFixedTime(new Date(clock))
  await page.route('**/conditions',r=>r.fulfill({json:{clock,report:null,stale:false}}))
  await page.addInitScript(()=>{
   let seed=37
   Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
   const observer=new MutationObserver(()=>{
    if(document.body?.classList.contains('ready')&&window.walk){walk.freeze();observer.disconnect()}
   })
   observer.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
  })
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:360000})
  await page.waitForFunction(()=>window.walk?.shellQA&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
  const base=await page.evaluate(async()=>{
   walk.freeze();walk.waterloo.set({sky:'Clear',minute:780})
   await walk.go(57.8,58.1,0,.15);walk.update(0,true);walk.render()
   await walk.materialQA.settled()
   walk.shellQA.reset()
   await walk.shellQA.mount({substrate:'plaster',ceiling:'smooth',year:1895})
   await walk.shellQA.settled()
   const gl=walk.renderer.getContext()
   return {...walk.info(),camera:walk.chase.camera.position.toArray(),gpu:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),stats:walk.shellQA.stats()}
  })
  console.log(base)
  assert(!base.blocked&&!base.wet&&Math.abs(base.y-5.207)<.001)
  const log={base}
  for(const view of ['C','W','detail','F1','F2','F3','glass']){
   const {data,...record}=await page.evaluate(view=>{
    const q=walk.shellQA
    if(view==='glass')q.windowBay(true)
    q.pose(view==='glass'?'C':view)
    walk.render()
    const data=walk.renderer.domElement.toDataURL()
    const info=walk.info()
    q.pose('C')
    return {data,info}
   },view)
   log[view]=record.info
   console.log(view,record.info.calls,record.info.triangles)
   writeFileSync(join(out,view+'.png'),Buffer.from(data.split(',')[1],'base64'))
  }
  assert.deepEqual(errors,[])
  writeFileSync(join(out,'baseline.json'),JSON.stringify(log,null,2))
 }finally{await browser?.close();server.kill()}
})
