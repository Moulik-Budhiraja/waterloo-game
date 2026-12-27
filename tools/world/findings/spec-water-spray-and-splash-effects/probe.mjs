import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
const {chromium}=await import(resolve('node_modules/playwright-core/index.mjs'))
const {withViewBuild,withStagedViews}=await import(resolve('tools/build.mjs'))
// Run from the source root with a fresh output directory outside source.
// This measures the existing game. The small touch viewport limits concurrent shadow and colour buffers.
// On memory-constrained hosts, run the build and browser in separate processes.
// A second argument selects an existing, unmodified game view root.
const out=resolve(process.argv[2])
const staged=process.argv[3]
const withGame=(dir,capture)=>staged
  ?withStagedViews(resolve(staged),()=>withViewBuild(dir,capture))
  :withViewBuild(dir,capture)
mkdirSync(out)
await withGame(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('View server stopped')})])
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',headless:true,timeout:120000,args:['--mute-audio','--enable-gpu','--ignore-gpu-blocklist','--renderer-process-limit=1','--js-flags=--optimize-for-size']})
    const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,deviceScaleFactor:1,timezoneId:'America/Toronto'})
    const cdp=await page.context().newCDPSession(page)
    const errors=[]
    // Save the views even if another service reports a failure. Surface that failure at the end.
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))})
    const date=new Date('2026-07-17T13:00:00-04:00')
    await page.clock.setFixedTime(date)
    await page.route('**/conditions',r=>r.fulfill({json:{clock:+date,report:null}}))
    await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
    await page.addInitScript(()=>{
      let s=17
      Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:780}))
      const watcher=new MutationObserver(()=>{
        if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watcher.disconnect()}
      })
      watcher.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
    })
    await page.goto(url,{timeout:180000})
    await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:240000})
    console.log('ready')
    await page.evaluate(async t=>{
      await document.fonts.ready
      walk.freeze();walk.controls.clear();walk.clockQA.pin(t,'Clear')
    },+date)
    await cdp.send('HeapProfiler.collectGarbage')
    for(const location of ['plate','shore']){
      await page.evaluate(async location=>{
        const pose=location==='plate'?[1084.2531030378825,382.77389357585173,1.1512-Math.PI,.27]:[1071.4383567266475,399.7322976740415,1.1512-Math.PI,.24]
        if(!await walk.go(...pose))throw Error('Pose rejected: '+location)
        if(Math.hypot(walk.p.x-pose[0],walk.p.z-pose[1])>.1)throw Error('Pose displaced: '+location)
        await walk.streaming.drain()
        walk.update(0,true)
      },location)
      await cdp.send('HeapProfiler.collectGarbage')
      for(const wide of [false,true]){
        const {jpg,...stats}=await page.evaluate(({location,wide})=>{
          const {p,phys,renderer,chase,waterloo,scene}=walk,cam=chase.camera
          walk.update(0,true)
          if(wide){
            if(location==='plate'){
              cam.position.set(1096,10,374)
              cam.lookAt(1086,-4,384)
            }else{
              cam.position.set(1071,22,373)
              cam.lookAt(1080,-6.267,412)
            }
            cam.updateMatrixWorld(true)
            walk.gfx.sky.position.copy(cam.position)
            walk.woods.update(cam.position.x,cam.position.z,cam)
            walk.atmosphere.view(renderer,cam,true)
          }
          const gl=renderer.getContext(),px=new Uint8Array(4),times=[]
          for(let i=0;i<25;i++){
            const t=performance.now()
            walk.render()
            gl.readPixels(Math.floor(gl.drawingBufferWidth/2),Math.floor(gl.drawingBufferHeight/2),1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
            if(i>=5)times.push(performance.now()-t)
          }
          times.sort((a,b)=>a-b)
          const c=waterloo.value,s=scene.getObjectByName('Silver Lake jets and mist')
          const {effect,nozzle}=s.geometry.attributes,counts={}
          for(let i=0;i<effect.count;i++){
            const k=effect.getY(i)
            counts[k]??={points:0,heads:0}
            counts[k].points++
            if(!i||nozzle.getX(i)!==nozzle.getX(i-1))counts[k].heads++
          }
          const plate=[1086.195485,-4.748,385.605767],shore=[1074.266519,-6.267,403.855585]
          const centre=cam.position.clone().set(...(location==='plate'?plate:shore)).project(cam)
          const target=[(1+centre.x)*gl.drawingBufferWidth/2,(1-centre.y)*gl.drawingBufferHeight/2]
          const probes=[[p.x,p.z],[1086.195485,385.605767],[1074.266519,403.855585]]
          return {jpg:gl.canvas.toDataURL('image/jpeg',.9),date:[c.year,c.month,c.day,c.minute,c.sky],
            target,pad:scene.getObjectByName('Waterloo Park spray')?.instanceMatrix.count,buffer:[gl.drawingBufferWidth,gl.drawingBufferHeight],coarse:matchMedia('(pointer:coarse)').matches,
            blocked:phys.blocked(p.x,p.y+.2,p.z),inside:walk.info().inside??null,
            p:[p.x,p.y,p.z],cam:cam.position.toArray(),rot:cam.rotation.toArray(),
            lake:scene.getObjectByName('Silver Lake').position.y,counts,visible:s.visible,
            enabled:s.material.uniforms.enabled.value,
            probes:probes.map(([x,z])=>[x,z,phys.height(x,z),phys.wet(x,z),phys.swimmable(x,z)]),
            times,median:times[9],p95:times[18],gl:gl.getError()}
        },{location,wide})
        const key=location+(wide?'-wide':'-near')
        console.log(key,JSON.stringify(stats))
        writeFileSync(resolve(out,key+'.jpg'),Buffer.from(jpg.split(',')[1],'base64'))
        writeFileSync(resolve(out,key+'.json'),JSON.stringify(stats,null,2)+'\n')
      }
    }
    if(errors.length)throw Error(errors.join('\n'))
  }finally{
    try{await browser?.close()}finally{server.kill('SIGTERM')}
  }
})
