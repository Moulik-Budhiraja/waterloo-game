import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {writeFileSync,realpathSync} from 'node:fs'
import {sep} from 'node:path'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'

const dir=process.argv[2]
if(!dir)throw Error('Supply an existing output directory outside source')
assert(!(realpathSync(dir)+sep).startsWith(realpathSync('.')+sep))
await withViewBuild(dir,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'}})
  let browser
  try{
    const url=(await once(server.stdout,'data'))[0].toString().match(/http:.+\//)[0]+'?qa'
    browser=await chromium.launch({executablePath:process.env.CHROME_PATH||chromium.executablePath(),headless:true,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']})
    const page=await browser.newPage({reducedMotion:'no-preference',timezoneId:'America/Toronto',viewport:{width:960,height:540},deviceScaleFactor:1})
    const errors=[]
    page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
    const clock=Date.parse('2026-10-06T16:00:00Z')
    await page.clock.setFixedTime(clock)
    await page.route('**/conditions',r=>r.fulfill({json:{clock,report:null,stale:false}}))
    await page.addInitScript(()=>{
      let s=17
      Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:720}))
      const tick=requestAnimationFrame
      window.requestAnimationFrame=f=>tick(t=>{if(window.walk)walk.freeze();f(t)})
    })
    await page.goto(url)
    await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:90000})
    await page.evaluate(async()=>{
      await document.fonts.ready
      const w=walk
      w.freeze()
      w.controls.clear()
      await w.clockQA.pin(Date.parse('2026-10-06T16:00:00Z'),'Clear')
      w.waterloo.set({sky:'Clear',minute:720})
      if(!await w.go(681,-645.22,.477779,-.18))throw Error('Travel failed')
      await w.terrain.loadStart(681,-645.22,410)
      while(w.terrain.pending.size)await Promise.all(w.terrain.pending.values())
      w.update(0,true)
    })
    for(const view of ['C','W','F']){
      const {png,...info}=await page.evaluate(view=>{
        const w=walk,c=w.chase.camera
        if(view==='W'){
          c.position.set(698,34,-648)
          c.lookAt(674,20,-659)
        }
        if(view==='F'){
          c.position.set(674,155,-659)
          c.rotation.set(-Math.PI/2,.477779,0,'YXZ')
        }
        c.updateMatrixWorld()
        w.gfx.sky.position.copy(c.position)
        w.render()
        w.render()
        const {x,y,z,blocked,wet,calls,triangles}=w.info()
        const {minute,sky}=w.waterloo.value
        const canvas=w.renderer.domElement,near=w.arch.live.get(w.plan.layouts.find(l=>l.b.id===219962495))?.near
        return {near,x,y,z,blocked,wet,minute,sky,calls,triangles,eye:c.position.toArray(),fov:c.fov,
          size:[canvas.width,canvas.height],png:canvas.toDataURL().split(',')[1]}
      },view)
      console.log(view,JSON.stringify(info))
      writeFileSync(dir+'/'+view+'.png',Buffer.from(png,'base64'))
      assert(info.near&&!info.blocked&&!info.wet&&info.sky==='Clear'&&info.minute===720)
      assert(Math.hypot(info.x-681,info.z+645.22)<.001)
    }
    const flight=await page.evaluate(async()=>{
      const w=walk,c=w.chase.camera
      w.update(0,true)
      let result
      w.skyQA.record.flight=mix=>{
        if(!result&&Math.abs(c.position.y-202)<.001){
          result={mix,eye:c.position.toArray(),png:w.renderer.domElement.toDataURL().split(',')[1]}
        }
      }
      try{
        await w.travel(0,{x:681,z:-645.22,yaw:.477779,pitch:-.18,label:'Control'})
        return result
      }finally{w.skyQA.record.flight=undefined}
    })
    assert(flight&&flight.mix===0)
    console.log('flight',flight.mix,flight.eye)
    writeFileSync(dir+'/flight.png',Buffer.from(flight.png,'base64'))
    assert.deepEqual(errors,[])
  }finally{
    try{await browser?.close()}finally{server.kill('SIGTERM')}
  }
})
