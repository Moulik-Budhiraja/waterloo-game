// Run against the pre-migration game from source. Keep the frame sequences outside source.
import {chromium} from 'playwright-core'
import {withGame} from '../eit-exit-frame-height/view.mjs'
import {resolve} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const out=resolve(process.argv[2])
mkdirSync(out,{recursive:true})
await withGame(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
    const errors=[]
    page.on('pageerror',e=>errors.push(String(e)))
    const epoch=Date.parse('2026-10-06T13:50:00Z')
    await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
    await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
    await page.addInitScript(t=>{
      let s=12345
      Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
      window.at=t
      Date.now=()=>window.at
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
      const raf=requestAnimationFrame.bind(window)
      window.requestAnimationFrame=f=>raf(t=>{if(window.walk)walk.freeze();f(t)})
    },epoch)
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
    await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:90000})
    await page.evaluate(()=>document.fonts.ready)
    const snap=async name=>page.screenshot({path:resolve(out,name+'.jpg'),quality:90})
    const place=JSON.parse(readFileSync('tools/world/findings/system-learning/baseline.json')).places['MC 2065']
    const normal=await page.evaluate(async({building,level,pose:[x,y,z,yaw,pitch]})=>{
      const w=walk
      await w.go(x,z,yaw,pitch)
      const r=w.rooms.load(w.plan.layouts.find(l=>l.b.id===building),level)
      await r.ready
      w.rooms.enter(r);w.p.teleport(x,y,z,yaw);w.chase.place(yaw,pitch);w.update(0,true);w.render()
      const c=w.chase.camera
      return {info:w.info(),room:r.at(x,z),level:r.level,eye:c.position.toArray(),fov:c.fov,local:w.waterloo.value}
    },place)
    console.log(normal)
    await snap('normal')
    const wide=await page.evaluate(()=>{
      const w=walk,c=w.chase.camera
      const old=c.clone()
      c.fov=85
      c.position.set(-132,6.38,-207.6)
      c.lookAt(-131.4,3.84,-203)
      c.updateProjectionMatrix();c.updateMatrixWorld()
      w.render()
      const info=w.info()
      c.copy(old)
      return info
    })
    console.log(wide)
    await snap('wide')
    const bench=await page.evaluate(({point:[x,,z]})=>{
      const w=walk,r=w.rooms.active
      w.render()
      let sum=0,delta=Infinity
      const ms=[]
      for(let i=0;i<6;i++){
        const t=performance.now()
        for(let j=0;j<100000;j++)sum+=Number(r.at(x,z)==='MC 2065')
        ms.push(performance.now()-t)
      }
      let t=performance.now()
      for(let j=0;j<100000;j++){
        const next=performance.now()
        if(next>t)delta=Math.min(delta,next-t)
        t=next
      }
      return {ms,sum,delta,info:w.info()}
    },place)
    console.log(bench)
    assert.equal(bench.sum,600000)
    assert.equal(normal.room,'MC 2065')
    assert.equal(normal.local.minute,590)
    await page.keyboard.press('p')
    await page.getByRole('button',{name:'Timetable',exact:true}).click()
    await snap('elective')
    const pageText=await page.evaluate(()=>walk.city.panel.innerText)
    console.log(pageText,errors)
    assert.deepEqual(errors,[])
    writeFileSync(resolve(out,'readings.json'),JSON.stringify({place,normal,wide,bench,pageText},null,2))
  }finally{try{await browser?.close()}finally{server.kill()}}
})
