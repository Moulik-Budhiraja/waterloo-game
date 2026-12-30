import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {inspect} from './inspect.mjs'
import assert from 'node:assert/strict'
const out=resolve(process.argv[2])
mkdirSync(out,{recursive:true})
async function run(root){
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa&quality=high'+(process.argv[3]?'&artInspection':'')
    browser=await chromium.launch({executablePath:chromium.executablePath(),headless:true,args:['--enable-gpu','--mute-audio','--use-angle=gl-egl','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1})
    const clock=Date.parse('2026-10-13T17:00:00Z'),errors=[],requests=[]
    await page.clock.setFixedTime(new Date(clock))
    await page.route('**/conditions',route=>route.fulfill({json:{clock,report:null,stale:false}}))
    await page.addInitScript(()=>{
      let seed=312
      Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
    })
    page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
    page.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,400));errors.push(m.text())}})
    page.on('response',r=>{if(!r.ok())console.log(r.status(),r.url())})
    page.on('request',r=>{if(r.url().includes('/art-reference-set/'))requests.push(r.url())})
    page.setDefaultTimeout(180000)
    await page.goto(url,{timeout:120000})
    try{
      await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:Number(process.env.COURT_TIMEOUT||480000)})
    }catch(error){
      writeFileSync(out+'/startup-failure.json',JSON.stringify({requests,errors},null,2))
      await page.screenshot({path:out+'/startup-failure.jpg',timeout:15000}).catch(()=>{})
      throw error
    }
    const backend=await page.evaluate(()=>{
      const gl=walk.renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info')
      return {renderer:debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),
        width:gl.drawingBufferWidth,height:gl.drawingBufferHeight}
    })
    console.log(backend)
    writeFileSync(out+'/backend.json',JSON.stringify(backend))
    for(const pose of [['close',1.2,.32,2.7],['wide',2.97,.48,7.2],['normal',1.73,.35,4.85]]){
      const state=await page.evaluate(async([name,yaw,pitch,distance])=>{
        walk.freeze()
        walk.waterloo.set({sky:'Clear',minute:780})
        walk.chase.distance=distance
        if(!await walk.go(17.48,67.57,yaw,pitch))throw Error('Destination rejected')
        walk.update(0,true)
        walk.render()
        const f=walk.site.furniture
        return {name,info:walk.info(),camera:walk.chase.camera.position.toArray(),count:f.items.length,backed:f.items.slice(0,36).filter(i=>i.model==='Backed').length,first:[f.items[0].x,f.items[0].z],prompt:document.body.innerText.slice(-250)}
      },pose)
      console.log(state.name,state.camera,state.info.y,state.prompt)
      writeFileSync(out+'/'+pose[0]+'.json',JSON.stringify(state))
      await page.screenshot({path:out+'/'+pose[0]+'.jpg',quality:95})
      assert.equal(state.count,40) // 36 Arts placements plus four separate campus benches
      assert.equal(state.backed,4)
      assert(Math.abs(state.info.y-5.7115)<.001&&!state.info.blocked&&!state.info.wet)
      assert(Math.abs(state.first[0]-15.87072)<.001&&Math.abs(state.first[1]-67.82874)<.001)
      if(pose[0]==='close')assert(state.prompt.includes('Sit down'))
    }
    assert.deepEqual(requests,[])
    const baseline={requests,errors:[...errors]}
    writeFileSync(out+'/baseline.json',JSON.stringify(baseline,null,2))
    if(process.argv[3])await inspect(page,root,out,resolve(process.argv[3]))
    assert.deepEqual(baseline.errors,[])
  }finally{await browser?.close();server.kill()}

}
if(process.argv[4])await run(resolve(process.argv[4]))
else await withViewBuild(out,run)
