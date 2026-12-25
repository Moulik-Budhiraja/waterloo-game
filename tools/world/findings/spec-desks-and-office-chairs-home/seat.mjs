// Run from the claimed source with Node 24 and a separate output directory.
// Reproduce the interaction kit's RSH games room seat in the actual game.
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
    const clock=Date.parse('2026-10-06T16:00:00Z')
    await page.clock.setFixedTime(new Date(clock))
    await page.route('**/conditions',r=>r.fulfill({json:{clock,report:null,stale:false}}))
    await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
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
    await page.waitForFunction(()=>window.walk?.things.ready&&walk.furnitureQA&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    await page.evaluate(async()=>{
      const w=walk
      w.freeze()
      await document.fonts.ready
      w.waterloo.set({sky:'Clear',minute:720})
      await w.go(-392,73,0,.3)
      const r=w.rooms.load(w.plan.layouts.find(l=>l.b.ref==='RSH'),1)
      await r.ready
      w.rooms.enter(r)
      w.p.teleport(-392.5,r.y,73,.73463)
      w.update(0,true)
    })
    await page.waitForFunction(()=>walk.scene.getObjectByName('WashPlate'))
    const log={}
    for(const mode of ['key','resident','pane','interrupt','return','open','live']){
      await page.evaluate(async mode=>{
        const w=walk,f=w.furnitureQA
        f.reset()
        w.p.teleport(-382.503132,w.rooms.active.y,79.524793,-.836163)
        w.chase.place(-.836163,.54)
        w.update(0,true)
        if(mode!=='live')await f.stage('chair')
        if(mode==='resident')f.actor()
        f.record()
      },mode)
      const at=ms=>page.evaluate(ms=>{
        const f=walk.furnitureQA
        f.advanceTo(ms)
        f.record()
        return f.snapshot()
      },ms)

      async function capture(ms){
        for(const view of ['normal','wide']){
          const {data,...result}=await page.evaluate(view=>{
            const w=walk,f=w.furnitureQA,c=w.chase.camera
            f.record()
            const saved=c.clone(),shown=w.avatar.model.visible
            if(view==='wide'){
              c.fov=55;c.updateProjectionMatrix()
              c.position.set(-381.885329,5.549,81.760245)
              c.lookAt(-381.689371,3.899,79.157612)
              c.updateMatrixWorld()
              w.avatar.model.visible=true
            }
            w.render()
            const info=w.info(),eye=c.position.toArray(),fov=c.fov
            const data=w.renderer.domElement.toDataURL()
            w.avatar.model.visible=shown;c.copy(saved);c.updateMatrixWorld()
            return {data,eye,fov,info,state:f.snapshot()}
          },view)
          const key=mode+'-'+ms+'-'+view
          log[key]=result
          console.log(key,result.eye,result.info.calls,result.info.triangles)
          writeFileSync(join(out,key+'.png'),Buffer.from(data.split(',')[1],'base64'))
        }
      }

      if(mode==='live'){
        const play=async n=>page.evaluate(n=>{
          for(let i=0;i<n;i++)walk.update(.01)
          return walk.furnitureQA.snapshot()
        },n)
        await page.keyboard.press('e')
        log.sat=await play(80)
        await page.keyboard.press('e')
        log.stood=await play(40)
        console.log(mode,log.sat.seat,log.stood.seat,log.stood.trace.map(e=>[e.event,e.time]))
        assert(log.sat.seat&&!log.stood.seat)
        assert.deepEqual(log.stood.trace.filter(e=>['occupied','vacated'].includes(e.event)).map(e=>e.time),[550,1150])
        continue
      }
      const use=async ms=>{
        await at(ms)
        if(mode==='resident')await page.evaluate(()=>walk.furnitureQA.request())
        else await page.keyboard.down('e')
        await at(ms+50)
        if(mode!=='resident')await page.keyboard.up('e')
      }
      if(mode==='key')await capture(0)
      await use(100)
      await at(500)
      if(mode==='pane'||mode==='open')await page.evaluate(m=>walk.furnitureQA.obstacle(m),mode)
      if(mode==='interrupt'){await page.keyboard.down('w');await at(510);await page.keyboard.up('w')}
      await at(650)
      let end=await at(850)
      if(mode==='key')await capture(850)
      if(mode==='return')await page.evaluate(()=>walk.furnitureQA.obstacle('return'))
      if(!['pane','interrupt'].includes(mode)){
        assert(end.seat)
        await use(1200)
        end=await at(1550)
        if(mode==='return'){
          assert(end.seat)
          await at(1700)
          await page.evaluate(()=>walk.furnitureQA.obstacle('open'))
          await use(1800)
          end=await at(2150)
        }
      }
      log[mode]=end
      console.log(mode,end.trace.map(e=>[e.event,e.time]))
      assert(!end.seat)
      const occupied=end.trace.filter(e=>e.event==='occupied')
      assert.equal(occupied.length,['pane','interrupt'].includes(mode)?0:1)
      if(occupied.length){
        assert.equal(occupied[0].time,650)
        assert.deepEqual(end.trace.filter(e=>e.event==='vacated').map(e=>e.time),[mode==='return'?2150:1550])
      }else assert.deepEqual(end.trace.map(e=>[e.event,e.time]),[['begin',100],['cancel',510]])
    }
    log.away=await page.evaluate(async()=>{
      const w=walk
      if(!await w.go(57.8,58.1,0,.15))throw Error('Travel refused')
      w.update(0,true)
      w.render()
      return {info:w.info(),state:w.furnitureQA.snapshot()}
    })
    assert(!log.away.state.seat&&!log.away.state.target)
    console.log('Away',log.away.info.x,log.away.info.z)
    writeFileSync(join(out,'baseline.json'),JSON.stringify({log,errors},null,2))
    assert.deepEqual(errors,[])
  }finally{await browser?.close();server.kill()}
})
