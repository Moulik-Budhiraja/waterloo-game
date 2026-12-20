// Run in the source root with an absolute, disposable output directory.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync} from 'node:fs'
import {isAbsolute,resolve} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'
import {prime,settle} from '../../../../src/things/capture-harness/browser.mjs'

const out=process.argv[2]
assert(isAbsolute(out)&&!out.startsWith(process.cwd()+'/'))
mkdirSync(out,{recursive:true})
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',headless:true,
      args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
    const errors=[]
    page.on('pageerror',e=>errors.push(String(e)))
    const c={when:'2026-12-17T08:16:00-05:00',seed:1262,sky:'Clear',wait:[],pose:[85.7,-449.7,-2.35,.13]}
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
    await page.addInitScript(prime,c)
    page.setDefaultTimeout(90000)
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk?.things.ready&&walk.navigation?.ready&&document.body.classList.contains('ready')&&
      getComputedStyle(document.querySelector('#loading')).opacity==='0'
    })
    console.log(await page.evaluate(settle,c))
    const normal=await page.evaluate(()=>{
      const w=walk
      w.render()
      const info=w.info()
      w.render()
      const points=[[87.29,-447.01],[86.9,-447.65]].map(([x,z])=>{
        const y=w.plan.floor(x,z)
        return {x,y,z,blocked:w.phys.blocked(x,y+.2,z),wet:w.phys.wet(x,z)}
      })
      return {info,repeat:w.info(),points,eye:w.chase.camera.position.toArray(),local:w.waterloo.value,
        service:w.transit.shift.now,next:w.transit.shift.service()[0]}
    })
    console.log(JSON.stringify(normal))
    await page.screenshot({path:resolve(out,'normal.jpg'),quality:90})
    const wide=await page.evaluate(()=>{
      const w=walk,c=w.chase.camera
      c.position.set(78,16,-420)
      c.lookAt(90,7,-447)
      c.updateMatrixWorld()
      w.render()
      const info=w.info()
      w.render()
      return {info,repeat:w.info(),fov:c.fov}
    })
    await page.screenshot({path:resolve(out,'wide.jpg'),quality:90})
    console.log(JSON.stringify(wide))
    assert(!normal.info.blocked&&!normal.info.wet&&!normal.info.inside)
    assert(normal.points.every(p=>Number.isFinite(p.y)&&!p.blocked&&!p.wet))
    assert.deepEqual([normal.service,normal.next.time,normal.next.id],[29760,29820,4235941])
    assert.deepEqual(errors,[])
  }finally{try{await browser?.close()}finally{server.kill()}}
})
