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
      const observer=new MutationObserver(()=>{
        if(document.body?.classList.contains("ready")&&window.walk){walk.freeze();observer.disconnect()}
      })
      observer.observe(document,{childList:true,subtree:true,attributes:true,attributeFilter:["class"]})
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
    // Adapt the adjacent additional-residential-units game probe to two basement permit pins.
    for (const [key,id,x,z,yaw,wide,target] of [
      ['Rec',243696944,751,855.6,2.13,[759,22,870],[740,3,862]],
      ['McDougall',232878146,-18,1228.7,-.84,[-28,30,1200],[-8.32,10,1215.46]]
    ]) {
      const views=await page.evaluate(async ({clock,id,x,z,yaw,wide,target})=>{
        walk.freeze()
        await document.fonts.ready
        walk.clockQA.pin(clock,'Clear')
        if(!await walk.go(x,z,yaw,.12))throw Error('go failed '+id)
        walk.controls.clear()
        walk.update(0,true)
        await Promise.all([...walk.terrain.pending.values()])
        await walk.groundQA?.settled?.()
        const camera=walk.chase.camera,old=camera.clone()
        const frames=[]
        function take(name){
          camera.updateMatrixWorld()
          walk.render()
          const times=[]
          for(let i=0;i<31;i++){
            const start=performance.now()
            walk.render()
            times.push(performance.now()-start)
          }
          const median=times.sort((a,b)=>a-b)[15]
          const {x,y,z,blocked,wet,calls,triangles}=walk.info()
          frames.push({name,median,x,y,z,blocked,wet,calls,triangles,fov:camera.fov,eye:camera.position.toArray(),png:walk.renderer.domElement.toDataURL()})
        }
        try{
          take('player')
          camera.position.set(...wide)
          camera.lookAt(...target)
          take('wide')
          camera.position.set(target[0],target[1]+200,target[2])
          camera.rotation.set(-Math.PI/2,yaw,0,'YXZ')
          take('flight')
        }finally{camera.copy(old)}
        const {year,month,day,minute,sky}=walk.waterloo.value
        return {frames,live:[...walk.arch.live.keys()].some(l=>l.b.id===id),weather:[year,month,day,minute,sky]}
      },{clock,id,x,z,yaw,wide,target})
      for(const frame of views.frames){
        writeFileSync(join(out,key+'-'+frame.name+'.png'),Buffer.from(frame.png.split(',')[1],'base64'))
        delete frame.png
      }
      console.log(key,JSON.stringify(views))
      assert.deepEqual(views.weather,[2026,10,6,780,'Clear'])
      const f=views.frames[0]
      assert.deepEqual([f.x,f.z,f.blocked,f.wet,views.live],[x,z,false,false,true])
    }
    if(errors.length)throw Error(errors.join('\n'))
  }finally{
    try{await browser?.close()}finally{server.kill('SIGTERM')}
  }
})
