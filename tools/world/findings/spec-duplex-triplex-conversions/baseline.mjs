// Run from source with an existing output directory outside source.
import {withViewBuild} from '../../../build.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {writeFileSync,realpathSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {join,sep} from 'node:path'
import assert from 'node:assert/strict'

const out=realpathSync(process.argv[2])
assert(!(out+sep).startsWith(realpathSync('.')+sep))
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({headless:true,channel:'chromium',args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto'})
    page.setDefaultTimeout(180000)
    const errors=[]
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
    page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
    const clock=Date.parse('2026-10-06T17:00:00Z')
    await page.clock.setFixedTime(new Date(clock))
    await page.route('**/conditions*',r=>r.fulfill({json:{clock,report:null}}))
    await page.addInitScript(()=>{
      let s=421
      Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({minute:780,sky:'Clear'}))
    })
    await page.goto(url)
    console.log('Loaded game')
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk?.things.ready&&walk.avatar.body&&document.body.classList.contains('ready')&&
        getComputedStyle(document.querySelector('#loading')).opacity==='0'
    })
    const views=await page.evaluate(async epoch=>{
      walk.freeze()
      await document.fonts.ready
      walk.clockQA.pin(epoch,'Clear')
      if(!await walk.go(564.2,-443.33,2.04336,.12))throw Error('go failed')
      walk.controls.clear()
      walk.update(0,true)
      await Promise.all([...walk.terrain.pending.values()])
      const camera=walk.chase.camera,old=camera.clone()
      function take(){
        walk.render()
        return {info:walk.info(),fov:camera.fov,position:camera.position.toArray(),png:walk.renderer.domElement.toDataURL()}
      }
      const close=take()
      camera.position.set(574,33,-425)
      camera.lookAt(551.3,17,-434.77)
      camera.updateMatrixWorld()
      const wide=take()
      camera.position.set(527,40,-451)
      camera.lookAt(551.3,17,-434.77)
      camera.updateMatrixWorld()
      const rear=take()
      camera.position.set(551.3,215,-434.77)
      camera.rotation.set(-Math.PI/2,2.04336,0,'YXZ')
      camera.updateMatrixWorld()
      const flight=take()
      camera.copy(old)
      return {close,wide,rear,flight,live:[...walk.arch.live.keys()].some(l=>l.b.id===204014205),weather:walk.waterloo.value}
    },clock)
    const {year,month,day,minute,sky}=views.weather
    const {x,y,z,blocked,wet}=views.close.info
    console.log({x,y,z,blocked,wet})
    for(const key of ['close','wide','rear','flight']){
      writeFileSync(join(out,key+'.png'),Buffer.from(views[key].png.split(',')[1],'base64'))
      delete views[key].png
    }
    console.log(JSON.stringify(views))
    assert.deepEqual([year,month,day,minute,sky],[2026,10,6,780,'Clear'])
    assert.deepEqual([x,z,blocked,wet,views.live],[564.2,-443.33,false,false,true])
    if(errors.length)throw Error(errors.join('\n'))
  }finally{
    try{await browser?.close()}finally{server.kill('SIGTERM')}
  }
})
