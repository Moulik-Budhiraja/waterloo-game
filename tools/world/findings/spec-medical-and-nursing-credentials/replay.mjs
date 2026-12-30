// From source, pass a staged game directory and a fresh output path outside source.
// Reuse the till pose and fixed clock from the careers-and-promotion replay.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync, writeFileSync} from 'node:fs'
import {resolve, join} from 'node:path'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'

const root=resolve(process.argv[2]), out=resolve(process.argv[3])
assert(out!==process.cwd() && !out.startsWith(process.cwd()+'/'))
mkdirSync(out)
const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
  {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
let browser
try {
  const [line]=await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Server exited')})])
  const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
  const page=await browser.newPage({viewport:{width:1152,height:720},deviceScaleFactor:1,timezoneId:'America/Toronto',locale:'en-CA'})
  const errors=[]
  page.on('pageerror',e=>errors.push(String(e)))
  const clock=Date.parse('2026-12-17T16:00:00Z')
  await page.route('**/conditions',r=>r.fulfill({json:{clock,report:null,stale:false}}))
  await page.addInitScript(t=>{
    Date.now=()=>t
    let seed=12345
    Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
    localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({minute:660,sky:'Clear'}))
    const observer=new MutationObserver(()=>{
      if(document.body?.classList.contains('ready')&&window.walk){walk.freeze();observer.disconnect()}
    })
    observer.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
  },clock)
  page.setDefaultTimeout(90000)
  await page.goto(url,{waitUntil:'domcontentloaded'})
  await page.waitForFunction(()=>window.walk?.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
  const snap=name=>page.screenshot({path:join(out,name+'.jpg'),quality:88})
  const normal=await page.evaluate(async()=>{
    const w=walk
    w.freeze()
    await w.materialQA.mode({legacy:true})
    w.renderer.shadowMap.enabled=false
    w.waterloo.set({minute:660,sky:'Clear'})
    await w.go(376.5,-244.87,-1.1088,.16)
    const room=w.rooms.load(w.plan.layouts.find(l=>l.b.id===39606010),1)
    await room.ready
    w.rooms.enter(room)
    w.p.teleport(382.68852,room.y,-245.32957,-1.29234)
    w.chase.place(-1.29234,.14)
    w.update(0,true)
    for(let i=0;i<12;i++)w.update(1/24)
    await document.fonts.ready
    await w.materialQA.settled()
    w.render()
    const c=w.chase.camera
    return {info:w.info(),eye:c.position.toArray(),rotation:c.quaternion.toArray(),fov:c.fov,till:w.city.atTill(),date:w.city.workDay(),sky:w.waterloo.value.sky,minute:w.city.clock()}
  })
  console.log({normal})
  assert(normal.till)
  await snap('normal')
  const wide=await page.evaluate(()=>{
    const w=walk,c=w.chase.camera,p=w.p
    c.fov=86
    c.position.y+=.4
    c.lookAt(p.x,p.y+1,p.z)
    c.updateProjectionMatrix()
    c.updateMatrixWorld()
    w.render()
    const ms=[]
    let sum=0
    for(let k=0;k<8;k++){
      const t=performance.now()
      for(let i=0;i<100000;i++)sum+=w.city.clock()+w.city.workDay()+(w.city.state.data.employment?.paid??0)
      ms.push(performance.now()-t)
    }
    const t=performance.now()
    let now=t
    while(now===t)now=performance.now()
    return {eye:c.position.toArray(),rotation:c.quaternion.toArray(),ms,sum,quantum:now-t}
  })
  console.log({wide})
  await snap('wide')
  await page.evaluate(()=>{const w=walk,c=w.chase.camera;c.fov=68;c.updateProjectionMatrix();w.update(0,true);w.render()})
  const button=name=>page.getByRole('button',{name,exact:true})
  await page.keyboard.press('p')
  await page.keyboard.press('1')
  const readings={}
  async function film(name,label){
    await button(label).hover({timeout:8000})
    await button(label).evaluate(async b=>{
      const p=b.closest('#phonePanel')
      await Promise.all(p.getAnimations({subtree:true}).filter(a=>a.effect.getComputedTiming().endTime<Infinity).map(a=>a.finished.catch(()=>{})))
    })
    await button(label).hover({timeout:8000})
    const clip=[],frames=[]
    for(let i=0;i<5;i++){
      if(i===1)await page.mouse.down()
      if(i===3)await page.mouse.up()
      frames.push(await page.evaluate(()=>{
        const s=walk.city.state.data.employment
        return [s.phase,s.modules,s.minute,s.reply,document.querySelector('#phonePanel').innerText]
      }))
      clip.push(await snap(name+i))
      await page.evaluate(()=>{walk.update(1/30);walk.render()})
    }
    console.log(name,frames.map(f=>f.slice(0,4)))
    writeFileSync(join(out,name+'.mjpeg'),Buffer.concat(clip))
    readings[name]=frames
    writeFileSync(join(out,'results.json'),JSON.stringify({normal,wide,readings,errors},null,2)+'\n')
    assert.deepEqual(frames[0],frames[2])
    assert.notDeepEqual(frames[2],frames[3])
    assert.deepEqual(frames[3],frames[4])
  }
  await button('Shifts').click()
  await film('open','Call shift lead')
  await film('denied','Send résumé')
  await button('Available until 22:00').click()
  await film('apply','Send résumé')
  await film('wrong','Promise a substitute')
  await film('answer','Ask the cook')
  await button('Attend lesson').hover()
  await page.mouse.down()
  await page.mouse.move(1,1)
  await page.mouse.up()
  assert.equal(await page.evaluate(()=>walk.city.state.data.employment.modules),0)
  await film('study','Attend lesson')
  for(const label of ['Attend lesson','Attend lesson','Offer to cover','Accept shift'])await button(label).click()
  await film('report','Sign in')
  assert.deepEqual(Object.values(readings).map(f=>f[3][0]),['apply','apply','interview','interview','training','training','working'])
  assert.equal(readings.study[3][1],1)
  assert.equal(readings.study[3][2],720)
  writeFileSync(join(out,'results.json'),JSON.stringify({normal,wide,readings,errors},null,2)+'\n')
  assert.deepEqual(errors,[])
} finally {
  await browser?.close()
  server.kill()
}
