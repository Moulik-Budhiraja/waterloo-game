// From source, pass an absolute output directory and optionally an existing view build.
// This records the current timetable interaction at the through-booking point.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {isAbsolute,resolve} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'

const [out,staged]=process.argv.slice(2)
assert(isAbsolute(out)&&!out.startsWith(process.cwd()+'/')&&out!==process.cwd())
mkdirSync(out,{recursive:true})
if(staged)await capture(resolve(staged))
else await withViewBuild(out,capture)

async function capture(root){
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    const epoch=Date.parse('2026-12-17T18:00:00Z')
    await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
    await page.addInitScript(t=>{
      let s=12345
      Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
      Date.now=()=>t
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
      const raf=requestAnimationFrame.bind(window)
      window.requestAnimationFrame=f=>raf(t=>{if(window.walk)walk.freeze();f(t)})
    },epoch)
    page.setDefaultTimeout(90000)
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
    await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&
      getComputedStyle(document.querySelector('#loading')).opacity==='0')
    const snap=name=>page.screenshot({path:resolve(out,name+'.jpg'),quality:93})
    const views=[]
    for(const wide of [false,true]){
      const view=await page.evaluate(async ({epoch,wide})=>{
        const w=walk,c=w.chase.camera
        if(!wide){
          await document.fonts.ready
          w.clockQA.live()
          w.clockQA.pin(epoch,'Clear')
          if(!await w.go(242.4421,-508.82135,.48830654,.16))throw Error('Rejected UW pose')
          w.update(0,true)
        }else{
          c.fov=76
          c.position.set(250,10,-508)
          c.lookAt(241,8,-510)
          c.updateProjectionMatrix()
          c.updateMatrixWorld()
        }
        w.render()
        return {info:w.info(),eye:c.position.toArray(),fov:c.fov,local:w.waterloo.value}
      },{epoch,wide})
      console.log(view)
      assert(!view.info.blocked&&!view.info.wet&&!view.info.inside)
      assert(Math.abs(view.info.y-6.681398)<.001)
      assert.equal(view.local.minute,780)
      views.push(view)
      await snap(wide?'wide':'normal')
    }
    await page.evaluate(()=>{
      const w=walk,c=w.chase.camera
      c.fov=55
      c.updateProjectionMatrix()
      w.update(0,true)
      w.render()
    })
    const button=name=>page.getByRole('button',{name,exact:true})
    const read=()=>page.evaluate(()=>[walk.waterloo.value.day,walk.waterloo.value.minute,
      walk.city.panel.querySelector('time')?.textContent])
    page.setDefaultTimeout(10000)
    await page.keyboard.press('p')
    await button('Timetable').click()
    await button('Enrol').click()
    console.log('choices',await page.locator('#phonePanel').innerText())
    const b=await button('Wait until class').boundingBox()
    const aim=()=>page.mouse.move(b.x+b.width/2,b.y+b.height/2)
    await aim()
    await page.mouse.down()
    await page.mouse.move(2,2)
    await page.mouse.up()
    const miss=await read()
    assert.deepEqual(miss.slice(0,2),[17,780])
    await aim()
    const frames=[],samples=[]
    for(let i=0;i<6;i++){
      if(i===1)await page.mouse.down()
      if(i===3)await page.mouse.up()
      const sample=await read()
      console.log('frame',i,sample)
      samples.push(sample)
      frames.push(await snap('wait-'+i))
      await page.evaluate(()=>{walk.update(1/30);walk.render()})
    }
    writeFileSync(resolve(out,'plaza-wait-30fps.mjpeg'),Buffer.concat(frames))
    writeFileSync(resolve(out,'observations.json'),JSON.stringify({views,miss,samples,errors},null,2)+'\n')
    for(const [i,[day,minute]] of samples.entries()){
      assert.equal(day,i<3?17:18)
      assert.equal(Math.floor(minute),i<3?780:600)
    }
    assert.deepEqual(errors,[])
  }finally{
    try{await browser?.close()}finally{server.kill()}
  }
}
