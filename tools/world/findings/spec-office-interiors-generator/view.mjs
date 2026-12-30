// Run from the claimed source with Node 24 and a separate output directory.
// Record the existing Westmount lobby from chase and a fixed wide camera.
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
    browser=await chromium.launch({channel:'chrome',timeout:90000,args:['--mute-audio','--enable-gpu',...(process.platform==='darwin'?['--use-angle=metal']:[]),'--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:'America/Toronto',locale:'en-CA'})
    page.setDefaultTimeout(120000)
    const errors=[]
    page.on('pageerror',e=>{errors.push(String(e));console.error(String(e))})
    page.on('response',r=>{if(r.status()>=400){errors.push(r.url());console.error(r.status(),r.url())}})
    const clock=Date.parse('2026-10-06T16:00:00Z')
    await page.clock.setFixedTime(new Date(clock))
    await page.route('**/conditions',r=>r.fulfill({json:{clock,report:null,stale:false}}))
    await page.addInitScript(()=>{
      let s=421
      Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({minute:720,sky:'Clear'}))
      const obs=new MutationObserver(()=>{
        if(document.body?.classList.contains('ready')&&window.walk){walk.freeze();obs.disconnect()}
      })
      obs.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
    })
    await page.goto(url,{waitUntil:'domcontentloaded'})
    await page.waitForFunction(()=>window.walk?.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    console.log('Scene ready')
    const points=await import('../../../../src/west-office-plan.ts')
    const at=points.officePoint
    const eye=(x,h,z)=>[at(x,z)[0],h,at(x,z)[1]]
    const pose={go:[...at(10,2),points.officeYaw-Math.PI/2,.24],
      wide:eye(5.1,2.59,3.9),look:eye(11,.55,.7)}
    console.log(pose)
    await page.evaluate(async p=>{
      walk.freeze()
      await document.fonts.ready
      walk.waterloo.set({sky:'Clear',minute:720})
      if(!await walk.go(...p.go))throw Error('Travel failed')
      walk.update(0,true)
    },pose)
    const log={}
    for(const view of ['normal','wide','normal','wide']){
      const {data,...result}=await page.evaluate(({view,pose})=>{
        const w=walk,c=w.chase.camera,saved=c.clone(),shown=w.avatar.model.visible
        if(view!=='normal'){
          c.fov=55
          c.updateProjectionMatrix()
          c.position.set(...pose[view])
          c.lookAt(...pose.look)
          c.updateMatrixWorld();w.avatar.model.visible=true
        }
        w.render()
        const result={data:w.renderer.domElement.toDataURL(),eye:c.position.toArray(),fov:c.fov,info:w.info()}
        w.avatar.model.visible=shown;c.copy(saved);c.updateMatrixWorld()
        return result
      },{view,pose})
      assert.ok(Math.abs(result.info.y+.44)<.001&&!result.info.wet&&!result.info.blocked&&!result.info.inside)
      assert.ok(Math.hypot(result.info.x-pose.go[0],result.info.z-pose.go[1])<.001)
      assert.ok(result.info.calls>0&&result.info.triangles>0)
      log[view]=result
      console.log(view,result)
      writeFileSync(join(out,view+'.png'),Buffer.from(data.split(',')[1],'base64'))
    }
    writeFileSync(join(out,'view.json'),JSON.stringify({pose,log,errors},null,2))
    assert.deepEqual(errors,[])
  }finally{await browser?.close();server.kill()}
})
