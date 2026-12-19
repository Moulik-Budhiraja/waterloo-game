import {pack} from '../../../things/world-streaming/pack.mjs'
import {chromium} from 'playwright-core'
import {withGame} from '../eit-exit-frame-height/view.mjs'
import {resolve,relative} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const out=resolve(process.argv[2])
assert(relative('.',out).startsWith('../'))
mkdirSync(out,{recursive:true})
await withGame(out,async root=>{
  pack(root)
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
    const errors=[]
    page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,650))})
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url()+' '+r.status())})
    const epoch=Date.parse('2026-06-26T18:29:00Z')
    await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
    await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
    await page.clock.setFixedTime(new Date(epoch))
    await page.addInitScript(()=>{
      let s=12345
      Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
      const raf=requestAnimationFrame.bind(window)
      window.requestAnimationFrame=f=>raf(t=>{if(window.walk)walk.freeze();f(t)})
    })
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
    await page.waitForFunction(()=>!document.querySelector('#retry').hidden||window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:90000})
    await page.evaluate(async t=>{
      if(!window.walk)throw Error(document.querySelector('#status').textContent)
      walk.freeze()
      if(!await walk.go(165.0124,-371.311,1.4,.16))throw Error('Arrival failed')
      await walk.terrain.loadStart(165.0124,-371.311,410)
      await walk.streaming?.drain()
      walk.clockQA.pin(t,'Clear')
      walk.update(0,true)
      walk.render()
    },epoch)
    for(const mode of ['normal','wide']){
      const result=await page.evaluate(mode=>{
        const w=walk,c=w.chase.camera,p=w.p
        if(mode==='wide'){
          c.fov=76
          c.position.set(p.x+4,p.y+3,p.z-2)
          c.lookAt(p.x,p.y+1,p.z)
          c.updateProjectionMatrix();c.updateMatrixWorld()
        }
        w.render()
        const clock=w.clockQA.live(),ms=[]
        let sum=0
        for(let i=0;i<11;i++){
          const t=performance.now()
          for(let j=0;j<100000;j++)sum+=clock.now().minuteOfDay
          ms.push(performance.now()-t)
        }
        return {mode,info:w.info(),eye:c.position.toArray(),fov:c.fov,local:w.waterloo.value,clock:clock.now().instant,ms,sum}
      },mode)
      console.log(JSON.stringify(result))
      await page.screenshot({path:resolve(out,mode+'.jpg'),quality:90})
      assert(!result.info.blocked&&!result.info.wet&&!result.info.inside)
      assert.equal(result.local.sky,'Clear')
      assert.equal(result.clock,epoch)
      assert.equal(result.sum,955900000)
      assert.equal(result.local.minute,869)
      assert.equal(result.info.x,165.0124)
      assert.equal(result.info.z,-371.311)
      assert.equal(result.info.y,6.002)
      assert.equal(result.fov,mode==='wide'?76:55)
    }
    assert.deepEqual(errors,[])
  }finally{try{await browser?.close()}finally{server.kill()}}
})
