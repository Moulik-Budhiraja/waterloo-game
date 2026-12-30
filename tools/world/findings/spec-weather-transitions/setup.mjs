// From the source root, pass a fresh output directory and a staged view build.
// Set VIEWS_ONLY=1 or TRIPS_ONLY=1 to run the sequences separately on a slow renderer.
// An optional third path serves the current main.js and main.css over read-only diagnostic assets.
// Adapted from the spec-clouds camera and trip probe. No build or asset writes.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve} from 'node:path'
import {mkdirSync,writeFileSync,readFileSync,existsSync} from 'node:fs'
import {chromium} from 'playwright-core'
const out=resolve(process.argv[2]),root=resolve(process.argv[3])
mkdirSync(out)
const trips=process.env.VIEWS_ONLY?[]:['cancel','short','reduced','clearing']
const wet={1:.2,2:.2,8:.6},snow={...wet,3:.9}
const fixtures=[
  ...[660,690,705,720,735,780,945,960,961,990,1020].map(m=>['rain'+m,10,m,wet]),
  ...[660,720,735,780,960,1020].map(m=>['snow'+m,1,m,snow])
]
const views={near:'near',wide:[57.8,74,58.1,-2.15,.28]}
const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
let browser
try{
  const [line]=await once(server.stdout,'data')
  const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--ignore-gpu-blocklist']})
  const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1,timezoneId:'America/Toronto'})
  page.on('pageerror',e=>console.error('error',e.message))
  const date=new Date('2026-10-06T13:00:00-04:00')
  await page.clock.setFixedTime(date)
  await page.route('**/conditions',r=>r.fulfill({json:{clock:+date,report:null}}))
  await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
  await page.addInitScript(()=>{
    window.__take={seed:17}
    let s=17
    Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
    localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:780}))
    const watcher=new MutationObserver(()=>{
      if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watcher.disconnect()}
    })
    watcher.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
  })
  if(process.argv[4]){
    for(const file of ['main.js','main.css']){
      await page.route('**/'+file+'*',r=>r.fulfill({path:resolve(process.argv[4],file)}))
    }
    // Serve missing local module assets directly, leaving all staged packs intact.
    await page.route('**/assets/things/**',r=>{
      const key=new URL(r.request().url()).pathname.slice(1)
      if(!/^assets\/things\/[\w./-]+$/.test(key)||key.includes('..')||key.startsWith('assets/things/campus-building-registry/'))return r.continue()
      const local=resolve('public',key)
      if(existsSync(resolve(root,key))||!existsSync(local))return r.continue()
      console.log('local module asset',key)
      return r.fulfill({path:local})
    })
  }
  async function boot(){
    await page.goto(url,{timeout:60000})
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0
    },null,{timeout:90000})
  }
  try{
    await boot()
    console.log('game code',process.argv[4]?'local bundle':'staged')
  }catch(error){
    if(!process.argv[4])throw error
    console.error('Local bundle failed to start, using staged code for pose checks only',error.message)
    for(const file of ['main.js','main.css'])await page.unroute('**/'+file+'*')
    await page.unroute('**/assets/things/**')
    await boot()
    console.log('game code staged fallback')
  }
  console.log('ready',await page.evaluate(async()=>{
    await document.fonts.ready
    walk.controls.clear()
    walk.comfortQA.setDraw(.5)
    if(!await walk.go(57.8,58.1,1.438,-.18))throw Error('Quad unavailable')
    await walk.streaming.drain()
    walk.update(0,true)
    walk.skyQA.reset()
    const info=walk.renderer.info,reset=info.reset.bind(info)
    let calls=0,triangles=0
    info.reset=()=>{calls+=info.render.calls;triangles+=info.render.triangles;reset()}
    window.draw=()=>{reset();calls=triangles=0;walk.render();return {calls:calls+info.render.calls,triangles:triangles+info.render.triangles}}
    const gl=walk.renderer.getContext(),c=walk.chase.camera
    return [[walk.p.x,walk.p.y,walk.p.z],c.position.toArray(),c.rotation.toArray(),c.fov,c.far,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS)]
  }))
  for(const [name,month,minute,row] of process.env.TRIPS_ONLY?[]:fixtures){
    const instant=Date.UTC(2026,month-1,6,month===1?5:4,minute)
    console.log(name,JSON.stringify(await page.evaluate(({instant,row})=>{
      walk.weatherQA.unbind()
      walk.clockQA.pin(instant,'Clear')
      walk.weatherQA.bind({'*':row})
      walk.update(0,true)
      const {natural:n,effective:e}=walk.weatherQA.service.current()
      const {x,y,z}=walk.p
      return {instant:e.instant,state:n.state,stage:n.stage,front:n.front,e:n.e,cloud:e.cloud,
        wind:e.wind,rate:e.rateMmH,sky:e.sky,rain:e.rain,snow:e.snow,
        listener:walk.environmentQA.probe('listener',{x,y:y+1,z}).rain,
        surface:walk.surfaceWeatherQA.probe({x,y,z}),liquid:walk.rainQA?.current(),solid:walk.snowQA?.current()}
    },{instant,row})))
    if(name==='rain780')console.log('override and recover',await page.evaluate(()=>{
      const values=[{wind:[0,0]},{precipitation:'none',rateMmH:0},null]
      return values.map(value=>{
        walk.environmentQA.replacePins('transition-study',value)
        walk.update(0,true)
        const {natural,effective}=walk.weatherQA.service.current()
        return [natural.phaseId,effective.wind,effective.precipitation,effective.rateMmH]
      })
    }))
    if(name==='rain780')console.log('detached fault',await page.evaluate(({instant,row})=>{
      const q=walk.weatherQA, test=q.sandbox(17,instant)
      try{
        q.force({'*':row})
        test.select()
        return ['none','presentation','none'].map(stage=>{
          q.attachFault(stage)
          return [test.env.current().sky,test.env.trace().failures]
        })
      }finally{q.stop()}
    },{instant,row}))
    const poses=['near','wide']
    for(const label of poses){
      const {png,...stats}=await page.evaluate(async({pose,time})=>{
        const q=walk.skyQA,position=q.pose(pose)
        await q.settled()
        const gl=walk.renderer.getContext(),pixel=new Uint8Array(4),times=[]
        let count
        for(let i=0;i<(time?25:1);i++){
          const t=performance.now()
          count=draw()
          gl.readPixels(640,360,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
          if(i>=5)times.push(performance.now()-t)
        }
        times.sort((a,b)=>a-b)
        return {position,...count,median:times[9],p95:times[18],error:gl.getError(),png:gl.canvas.toDataURL()}
      },{pose:views[label],time:name==="rain780"})
      writeFileSync(resolve(out,name+'-'+label+'.png'),Buffer.from(png.split(',')[1],'base64'))
      if(name==="rain780"||stats.error)console.log(label,stats)
    }
  }
  console.log('open queries',await page.evaluate(()=>[
    [1585.2228,683.3265],[4012.272544,2026.768621],[-57.8,-58.1]
  ].map(([x,z])=>{
    const e=walk.environmentQA.at({x,y:0,z,enclosure:{exposure:'open'}})
    return [x,z,e.cloud,e.visibilityM,e.instant]
  })))
  const keys=[...new Set(JSON.parse(readFileSync('public/assets/campus.json')).tiles)].sort()
  console.log('manifest',await page.evaluate(keys=>{
    const q=walk.environmentQA,initial=q.current(),pages=walk.terrain.pending.size
    const readings=[...keys,...keys.slice().reverse()].map(key=>{
      const [x,z]=key.split('_').map(i=>Number(i)*256+128)
      const e=q.at({x,y:0,z,enclosure:{exposure:'open'}})
      return e.instant===initial.instant&&e.cloud===initial.cloud&&e.precipitation===initial.precipitation
    })
    return {keys:keys.length,reads:readings.length,matched:readings.filter(Boolean).length,
      pendingChange:walk.terrain.pending.size-pages}
  },keys))
  await page.evaluate(()=>{walk.weatherQA.unbind();walk.skyQA.dispose();walk.clockQA.unpin()})
  for(const trial of trips){
    await page.emulateMedia({reducedMotion:['reduced','clearing'].includes(trial)?'reduce':'no-preference'})
    await page.evaluate(async trial=>{
      if(trial==='clearing'){
        walk.clockQA.pin(Date.UTC(2026,9,6,20),'Clear')
        walk.weatherQA.bind({'*':{1:.2,2:.2,8:.6}})
      }else walk.waterloo.set({sky:'Rain',minute:780},true,false)
      if(!await walk.go(57.8,58.1,1.438,-.18))throw Error('Missing departure')
      walk.update(0,true)
      const dest={x:46.24,z:44.16,yaw:.644,pitch:.19}
      window.gate=['reduced','clearing'].includes(trial)?null:walk.skyQA.gate()
      window.trip=walk.travel(0,{label:'test',...dest})
      if(window.stale){window.stale();delete window.stale}
      if(gate)await Promise.race([gate.ready,trip.then(()=>{throw Error('Missed gate')})])
      else await trip
    },trial)
    const held=await page.evaluate(()=>[walk.chase.camera.position.toArray(),document.body.style.getPropertyValue('--mist'),walk.environmentQA.current().instant,walk.environmentQA.current().sky])
    await page.screenshot({path:resolve(out,trial+'.png')})
    console.log(trial,held,await page.evaluate(async trial=>{
      if(trial==='cancel'){
        window.stale=gate.open
        const a=walk.controls.activity
        if(!a.cancel(a.read().action.token,'test interruption'))throw Error('Missed cancellation')
      }else gate?.open()
      await trip
      walk.update(0,true)
      walk.render()
      const {x,y,z}=walk.p,e=walk.environmentQA.current()
      const hit=walk.surfaceWeatherQA.probe({x,y,z})
      return {x,y,z,flying:document.body.classList.contains('flying'),sky:e.sky,instant:e.instant,
        rate:e.rateMmH,rain:e.rain,cloud:e.cloud,wetness:hit?.wetness,A:hit?.A,T:hit?.T,key:hit?.key,exposure:hit?.exposure}
    },trial))
    await page.screenshot({path:resolve(out,trial+'-after.png')})
    if(trial==='clearing')await page.evaluate(()=>{walk.weatherQA.unbind();walk.clockQA.unpin()})
  }
}finally{
  try{await browser?.close()}finally{server.kill('SIGTERM')}
}
