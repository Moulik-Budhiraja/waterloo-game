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
    const page=await browser.newPage({viewport:{width:1152,height:720},deviceScaleFactor:1})
    const errors=[]
    page.on('pageerror',e=>errors.push(String(e)))
    const epoch=Date.parse('2026-12-17T16:00:00Z')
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
      w.freeze()
      w.waterloo.set({minute:660,sky:'Clear'})
      await w.go(376.5,-244.87,-1.1088,.16)
      const room=w.rooms.load(w.plan.layouts.find(l=>l.b.id===39606010),1)
      await room.ready
      w.rooms.enter(room)
      w.p.teleport(382.68852,room.y,-245.32957,-1.29234)
      w.chase.place(-1.29234,.14)
      w.update(0,true)
      for(let i=0;i<12;i++)w.update(1/24)
      w.render()
      const c=w.chase.camera
      return {info:w.info(),eye:c.position.toArray(),fov:c.fov,till:w.city.atTill(),date:w.city.workDay(),sky:w.waterloo.value.sky,minute:w.city.clock()}
    })
    console.log(pose)
    assert(pose.till)
    await snap('normal')
    const wide=await page.evaluate(()=>{
      const w=walk,c=w.chase.camera,p=w.p
      c.fov=86
      c.position.y+=.4
      c.lookAt(p.x,p.y+1,p.z)
      c.updateProjectionMatrix();c.updateMatrixWorld()
      w.render()
      const ms=[]
      let sum=0
      for(let k=0;k<8;k++){
        const t=performance.now()
        for(let i=0;i<10000;i++)sum+=w.city.clock()+w.city.workDay()+(w.city.state.data.employment?.paid??0)
        ms.push(performance.now()-t)
      }
      return {eye:c.position.toArray(),info:w.info(),ms,sum}
    })
    console.log(wide)
    await snap('wide')
    await page.evaluate(()=>{const w=walk,c=w.chase.camera;c.fov=56;c.updateProjectionMatrix();w.update(0,true);w.render()})
    const button=name=>page.getByRole('button',{name,exact:true})
    await page.keyboard.press('p')
    await page.keyboard.press('1')
    for(const label of ['Shifts','Call shift lead','Available until 22:00','Send résumé','Ask the cook']){
      await button(label).click({timeout:4000})
    }
    const frames=[]
    async function film(name,label){
      const b=await button(label).boundingBox({timeout:4000})
      await page.mouse.move(b.x+b.width/2,b.y+b.height/2)
      for(let i=0;i<5;i++){
        if(i===1)await page.mouse.down()
        if(i===3)await page.mouse.up()
        frames.push(await page.evaluate(()=>{const c=walk.city,d=c.state.data,s=d.employment
          return [s.phase,s.minute,s.modules,s.receipts.length,d.cash,s.ticket,s.served,c.atTill()]}))
        await snap(name+i)
        await page.evaluate(()=>{walk.update(1/30);walk.render()})
      }
      writeFileSync(resolve(out,name+'.mjpeg'),Buffer.concat(Array.from({length:5},(_,i)=>readFileSync(resolve(out,name+i+'.jpg')))))
    }
    await film('lesson','Attend lesson')
    for(const label of ['Attend lesson','Attend lesson','Offer to cover','Accept shift'])await button(label).click({timeout:4000})
    await film('arrival','Sign in')
    await button('Ask for order').click({timeout:4000})
    await film('sale','Ring up order')
    await film('block','Work until 18:00')
    console.log(frames,errors)
    assert.deepEqual(errors,[])
    assert.equal(frames[18][4],171)
    writeFileSync(resolve(out,'readings.json'),JSON.stringify({pose,wide,frames},null,2))
  }finally{try{await browser?.close()}finally{server.kill()}}
})
