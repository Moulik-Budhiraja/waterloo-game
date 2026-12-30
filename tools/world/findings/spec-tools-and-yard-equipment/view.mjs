// Run from the claimed source with Node 24 and a separate output directory.
// Use the same build and deterministic launch as the bedroom probe.
import {withViewBuild} from '../../../build.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {chromium} from 'playwright-core'
import {writeFileSync,mkdirSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import assert from 'node:assert/strict'

const out=resolve(process.argv[2])
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out,{recursive:true})
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
    {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chromium',timeout:90000,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:'America/Toronto',locale:'en-CA'})
    page.setDefaultTimeout(180000)
    const errors=[]
    page.on('pageerror',e=>errors.push(String(e)))
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
    const clock=Date.parse('2026-07-04T21:30:00Z')
    await page.clock.setFixedTime(new Date(clock))
    await page.route('**/conditions',r=>r.fulfill({json:{clock,report:null,stale:false}}))
    await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
    await page.addInitScript(()=>{
      let s=421
      Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({minute:1050,sky:'Clear'}))
      const obs=new MutationObserver(()=>{
        if(document.body?.classList.contains('ready')&&window.walk){walk.freeze();obs.disconnect()}
      })
      obs.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
    })
    await page.goto(url,{waitUntil:'domcontentloaded'})
    await page.waitForFunction(()=>window.walk?.things.ready&&walk.furnitureQA&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    await page.evaluate(async()=>{
      const w=walk
      w.freeze()
      await document.fonts.ready
      w.waterloo.set({sky:'Clear',minute:1050})
      if(!await w.go(630.84,-540.13,0,.32))throw Error('Travel failed')
      w.p.elapsed=0
      w.update(0,true)
    })
    await page.waitForFunction(()=>[...walk.yardLife.actors.keys()].some(y=>y.home===219955608),null,{timeout:20000})
    await page.evaluate(()=>walk.update(0,true))
    const log={}
    for(const view of ['player','wide','high']){
      const {data,...row}=await page.evaluate(view=>{
        const w=walk,c=w.chase.camera,saved=c.clone()
        const [yard,{actor,tool}]=[...w.yardLife.actors].find(([y])=>y.home===219955608)
        if(view!=='player'){
          c.fov=55;c.updateProjectionMatrix()
          c.position.set(...(view==='wide'?[637,24,-535]:[638,98,-520]))
          c.lookAt(630.84,18,-543.13);c.updateMatrixWorld()
        }
        w.render()
        const info=w.info(),eye=c.position.toArray(),fov=c.fov
        const data=w.renderer.domElement.toDataURL()
        c.copy(saved);c.updateMatrixWorld()
        const {year,month,day,minute,sky,celsius}=w.waterloo.value
        return {data,eye,fov,info,year,month,day,minute,sky,celsius,yard,
          surface:w.terrain.ground.surface(w.p.x,w.p.z),actor:actor.group.position.toArray(),
          visible:tool.visible,deck:tool.position.toArray(),finishes:tool.children.length}
      },view)
      log[view]=row
      console.log(view,row)
      writeFileSync(join(out,view+'.png'),Buffer.from(data.split(',')[1],'base64'))
    }
    writeFileSync(join(out,'baseline.json'),JSON.stringify({log,errors},null,2))
    assert.deepEqual(errors,[])
    assert(log.player.visible)
  }finally{await browser?.close();server.kill()}
})
