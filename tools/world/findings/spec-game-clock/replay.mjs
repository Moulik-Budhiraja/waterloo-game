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
    const epoch=Date.parse('2026-12-17T14:59:59Z')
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
    const snap=async name=>page.screenshot({path:resolve(out,name+'.jpg'),quality:90})
    const pose=await page.evaluate(async()=>{
      const w=walk
      await w.go(165.0124,-371.311,1.4,.16)
      w.update(0,true);w.render()
      const c=w.chase.camera
      return {info:w.info(),eye:c.position.toArray(),local:w.waterloo.value,rail:w.transit.shift.now}
    })
    console.log(pose)
    assert(!pose.info.blocked&&!pose.info.wet&&!pose.info.inside)
    await snap('normal')
    const wide=await page.evaluate(()=>{
      const w=walk,c=w.chase.camera,p=w.p
      c.fov=76
      c.position.set(p.x+4,p.y+3,p.z-2)
      c.lookAt(p.x,p.y+1,p.z)
      c.updateProjectionMatrix();c.updateMatrixWorld()
      w.render()
      return {eye:c.position.toArray(),info:w.info()}
    })
    await snap('wide')
    const bench=await page.evaluate(()=>{
      const w=walk
      w.chase.camera.fov=56;w.chase.camera.updateProjectionMatrix();w.update(0,true);w.render()
      let sum=0
      const ms=[]
      for(let i=0;i<6;i++){
        const t=performance.now()
        for(let j=0;j<100000;j++)sum+=w.city.clock()+w.city.workDay()+w.waterloo.value.dayOfWeek
        ms.push(performance.now()-t)
      }
      return {ms,sum}
    })
    console.log({wide,bench})
    await page.keyboard.press('m')
    await page.locator('#conditions').click()
    const frames=[]
    for(let i=0;i<=61;i++){
      frames.push(await page.evaluate(t=>{
        window.at=t;walk.waterloo.tick()
        return document.querySelector('#weather output').value
      },epoch+1000*i))
      await snap('clock-'+String(i).padStart(2,'0'))
    }
    assert.deepEqual(frames,['9:59 AM',...Array(60).fill('10:00 AM'),'10:01 AM'])
    const film=(name,n,width,fps)=>writeFileSync(resolve(out,name+'-'+fps+'fps.mjpeg'),
      Buffer.concat(Array.from({length:n},(_,i)=>readFileSync(resolve(out,name+'-'+String(i).padStart(width,'0')+'.jpg')))))
    film('clock',62,2,1)
    await page.locator('#resume').click()
    await page.evaluate(t=>{window.at=t;walk.waterloo.tick(true)},epoch)
    const button=name=>page.getByRole('button',{name,exact:true})
    await page.keyboard.press('p')
    await button('Timetable').click()
    await button('Enrol').click()
    const b=await button('Wait to tomorrow · 10:00').boundingBox()
    await page.mouse.move(b.x+b.width/2,b.y+b.height/2)
    const wait=[]
    for(let i=0;i<7;i++){
      if(i===1)await page.mouse.down()
      if(i===3)await page.mouse.up()
      wait.push(await page.evaluate(()=>{
        const w=walk,c=w.city
        return [c.panel.querySelector('time')?.textContent,c.workDay(),c.state.data.learning.now,w.waterloo.value.day,w.transit.shift.now]
      }))
      await snap('wait-'+i)
      await page.evaluate(()=>{walk.update(1/30);walk.render()})
    }
    console.log(wait,errors)
    assert.deepEqual(errors,[])
    assert.equal(wait[3][1],wait[0][1]+1)
    assert.deepEqual(wait.map(row=>row[0]),['09:59','09:59','09:59','10:00','10:00','10:00','10:00'])
    film('wait',7,1,30)
    writeFileSync(resolve(out,'readings.json'),JSON.stringify({pose,wide,bench,frames,wait},null,2))
  }finally{try{await browser?.close()}finally{server.kill()}}
})
