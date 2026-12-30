// Run from the claimed source with Node 24 and a separate output directory.
// Baseline for University Wireless, adapted from the service shop probe.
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
    browser=await chromium.launch({channel:'chrome',timeout:90000,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:'America/Toronto',locale:'en-CA'})
    page.setDefaultTimeout(180000)
    const errors=[]
    page.on('console',m=>{if(m.type()==='error'||m.text().includes('TypeError'))console.log(m.text().slice(0,2000))})
    page.on('pageerror',e=>errors.push(String(e)))
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
    const clock=Date.parse('2026-10-06T17:00:00Z')
    await page.addInitScript(t=>{Date.now=()=>t},clock)
    await page.route('**/conditions',r=>r.fulfill({json:{clock,report:null,stale:false}}))
    await page.addInitScript(()=>{
      let s=421
      Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({minute:780,sky:'Clear'}))
      const obs=new MutationObserver(()=>{
        if(document.body?.classList.contains('ready')&&window.walk){walk.freeze();obs.disconnect()}
      })
      obs.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
    })
    await page.goto(url,{waitUntil:'domcontentloaded'})
    await page.waitForFunction(()=>window.walk?.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    await page.evaluate(async()=>{walk.freeze();await document.fonts.ready;walk.waterloo.set({sky:'Clear',minute:780})})
    const log={}
    const pose=[522.537539,-584.891564,-1.051539,.14]
    if(process.argv.includes('--legacy'))await page.evaluate(async()=>{
      await walk.materialQA.mode({legacy:true})
      walk.renderer.shadowMap.enabled=false
    })
    await page.evaluate(async pose=>{
      const w=walk
      if(!await w.go(...pose))throw Error('travel failed')
      const r=w.rooms.active
      if(r?.l.b.id!==2100280103)throw Error(JSON.stringify(w.info()))
      await r.ready
      w.chase.distance=2.7
      w.chase.place(...pose.slice(2))
      w.update(0,true)
    },pose)
    for(const [key,view] of Object.entries({player:null,wide:[-1.85,2.65,3.8,0,1.25,-1.4,70],detail:[.28,1.44,2.92,.672,1.18,2.219,46],window:[-.6,1.65,9.6,.672,1.18,2.219,54],flight:[.672,96,3,.672,1.18,2.219,55]})){
      const {data,...result}=await page.evaluate(view=>{
        const w=walk,c=w.chase.camera,saved=c.clone(),r=w.rooms.active
        const at=(u,h,v)=>{const [x,z]=r.world(u,v);return [x,r.y+h,z]}
        try{
          if(view){
            c.fov=view[6];c.updateProjectionMatrix()
            c.position.set(...at(...view));c.lookAt(...at(...view.slice(3)));c.updateMatrixWorld()
          }
          w.render();w.render()
          const gl=w.renderer.getContext()
          const failed=w.renderer.info.programs.filter(p=>p.diagnostics?.runnable===false).length
          const {year,month,day,minute,sky}=w.waterloo.value
          return {failed,units:gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS),offer:w.controls.arbitration.service.current().interact?.label,info:w.info(),level:r.level,eye:c.position.toArray(),fov:c.fov,year,month,day,minute,sky,
            data:w.renderer.domElement.toDataURL()}
        }finally{c.copy(saved);c.updateMatrixWorld()}
      },view)
      log[key]=result
      console.log(key,result.info.calls,result.info.triangles,result.offer)
      writeFileSync(join(out,key+'.png'),Buffer.from(data.split(',')[1],'base64'))
      assert.deepEqual([result.year,result.month,result.day,result.minute,result.sky,result.level],[2026,10,6,780,'Clear',1])
      assert(!result.info.wet&&!result.info.blocked)
    }
    assert.equal(log.player.offer,'Try the demo ringtone')
    await page.keyboard.press('e')
    log.motion=await page.evaluate(()=>{
      const m=walk.rooms.active.group.getObjectByName('Ringing phone')
      const sample=()=>m.rotation.z
      const values=[sample()]
      for(let i=1;i<=48;i++){
        walk.update(1/24)
        if(i===2||i===48)values.push(sample())
      }
      return values
    })
    console.log(log.motion)
    writeFileSync(join(out,'baseline.json'),JSON.stringify({log,errors},null,2))
    if(!process.argv.includes('--legacy'))assert.equal(log.player.failed,0,'Failed programs. Inspect frames and use --legacy for a diagnostic comparison only.')
    assert.deepEqual(errors,[])
    assert.notEqual(log.motion[1],0)
    assert.equal(log.motion[2],0)
  }finally{try{await browser?.close()}finally{server.kill()}}
})
