// Run from the claimed source with Node 24 and a separate output directory.
// Reproduce the interaction kit's temporary TV-bay bed in the actual game.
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
    for(const mode of ['clear','busy','pane','cancel','lost']){
      await page.evaluate(async mode=>{
        const w=walk,f=w.furnitureQA
        f.reset()
        w.p.teleport(-379.511470,w.rooms.active.y,81.553753,-.836163)
        w.chase.place(-.836163,.23)
        w.update(0,true)
        await f.stage('bed')
        if(mode==='busy')f.fault('busy')
        f.record()
      },mode)
      const at=ms=>page.evaluate(ms=>{walk.furnitureQA.advanceTo(ms);return walk.furnitureQA.snapshot()},ms)
      async function capture(ms){
        for(const view of ['normal','wide']){
          const {data,...result}=await page.evaluate(view=>{
            const w=walk,f=w.furnitureQA,c=w.chase.camera
            f.record()
            const saved=c.clone(),shown=w.avatar.model.visible
            if(view==='wide'){
              c.fov=55;c.updateProjectionMatrix()
              c.position.set(-382.157532,5.499,81.264962)
              c.lookAt(-378.769394,4.559,80.883438)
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
      if(mode==='clear')await capture(0)
      await at(100);await page.keyboard.down('e')
      await at(150);await at(200);await page.keyboard.down('e')
      await at(500)
      if(mode==='pane')await page.evaluate(()=>walk.furnitureQA.obstacle('pane'))
      if(mode==='cancel'){await page.keyboard.down('w');await at(510);await page.keyboard.up('w')}
      await at(650);await at(850);await at(1000);await page.keyboard.up('e')
      await at(1330);await at(1989)
      if(mode==='lost')await page.evaluate(()=>walk.furnitureQA.fault('remove'))
      const lie=await at(1990)
      log[mode]=lie
      console.log(mode,lie.trace.map(e=>[e.event,e.time]))
      assert.equal(lie.trace.filter(e=>e.event==='commit').length,mode==='clear'?1:0)
      const events=lie.trace.map(e=>[e.event,e.time])
      const expected={
        clear:[['begin',100],['contact',650],['occupied',1990],['commit',1990],['finish',1990]],
        busy:[],pane:[['begin',100],['cancel',510]],cancel:[['begin',100],['cancel',510]],
        lost:[['begin',100],['contact',650],['handoff',1990],['cancel',1990]]
      }
      assert.deepEqual(events,expected[mode])
      if(mode==='clear'){
        await capture(1990)
        await at(2200);await page.keyboard.down('Space')
        await at(2250);await page.keyboard.up('Space')
        log.return=await at(3690)
        assert(!log.return.seat&&log.return.grounded)
        await capture(3690)
      }
    }
    log.away=await page.evaluate(async()=>{
      const w=walk
      w.furnitureQA.reset()
      if(!await w.go(57.8,58.1,0,.15))throw Error('Travel refused')
      w.update(0,true)
      w.render()
      return {info:w.info(),state:w.furnitureQA.snapshot(),quilt:!!w.scene.getObjectByName('Quilt')}
    })
    assert(!log.away.quilt&&!log.away.state.seat&&!log.away.state.target)
    console.log('Away',log.away.info.x,log.away.info.z,log.away.quilt)
    writeFileSync(join(out,'baseline.json'),JSON.stringify({log,errors},null,2))
    assert.deepEqual(errors,[])
  }finally{await browser?.close();server.kill()}
})
