// From the source root, pass a fresh output directory and a staged view build.
// The December setup used diagnostic bytes only. This script never builds or patches them.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {load} from '../../wishlist.mjs'

const edges=process.argv.includes('--edges')
const out=resolve(process.argv[2]),root=resolve(process.argv[3])
mkdirSync(out)
console.log('consumers',load().filter(i=>i.deps.includes('clouds')).map(i=>i.id))
const july={1:.99,2:.65},wet={1:.2,2:.2,8:.6},storm={...wet,4:.9,7:0}
const fixtures=[
  ['broken',7,900,july],['few',7,900,{...july,2:.5}],['clear',7,900,{...july,2:.2}],
  ['haze',7,900,{...july,2:.07}],['fog',7,360,{...july,2:0}],
  ['winter',1,780,{1:.99,2:.99}],['flurries',1,780,wet],['snow',1,780,{...wet,3:.9}],
  ['blowing',1,780,{...wet,3:.9,5:0}],['ice',1,780,{...wet,1:.55,6:0}],
  ['drizzle',7,780,{...wet,4:0}],['rain',7,780,wet],
  ...[660,690,720,780,960,990,1020].map(m=>['front'+m,7,m,storm]),
  ['night',7,60,july],['west',10,1130,july]
]
const views={near:'near',wide:[57.8,74,58.1,-2.15,-.35],inside:[57.8,600,58.1,-2.15,0],
  above:[57.8,1800,58.1,1.438,Math.PI/2],west:'west',top:'top'}
const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
let browser
try{
  const [line]=await once(server.stdout,'data')
  const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--ignore-gpu-blocklist']})
  const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1,timezoneId:'America/Toronto'})
  page.on('pageerror',e=>console.error('error',e.message))
  const date=new Date('2026-07-06T15:00:00-04:00')
  await page.clock.setFixedTime(date)
  await page.route('**/conditions',r=>r.fulfill({json:{clock:+date,report:null}}))
  await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
  await page.addInitScript(()=>{
    window.__take={seed:17}
    let s=17
    Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
    localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:900}))
    const watcher=new MutationObserver(()=>{
      if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watcher.disconnect()}
    })
    watcher.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
  })
  await page.goto(url)
  await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:90000})
  console.log('ready',await page.evaluate(async()=>{
    await document.fonts.ready
    walk.controls.clear()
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
  for(const [name,month,minute,row] of edges?fixtures.slice(0,1):fixtures){
    const instant=Date.UTC(2026,month-1,6,month===1?5:4,minute)
    console.log(name,JSON.stringify(await page.evaluate(({instant,row})=>{
      walk.weatherQA.unbind()
      walk.clockQA.pin(instant,'Clear')
      walk.weatherQA.bind({'*':row})
      walk.update(0,true)
      const {natural:n,effective:e}=walk.weatherQA.service.current()
      return [new Date(e.instant),n.state,n.stage,n.front,n.e,e.sky,e.cloud,e.precipitation,e.storm,e.wind,e.sun,e.visibilityM]
    },{instant,row})))
    const poses=['near','wide']
    if(name==='winter')poses.push('inside','above')
    if(name==='broken')poses.push('top')
    if(name==='west')poses.push('west')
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
      },{pose:views[label],time:!edges&&name==='broken'})
      writeFileSync(resolve(out,name+'-'+label+'.png'),Buffer.from(png.split(',')[1],'base64'))
      if(name==='broken'||stats.error)console.log(label,stats)
    }
  }
  if(edges)console.log('open queries',await page.evaluate(()=>[
    [1585.2228,683.3265],[4012.272544,2026.768621],[-57.8,-58.1]
  ].map(([x,z])=>{
    const e=walk.environmentQA.at({x,y:0,z,enclosure:{exposure:'open'}})
    return [x,z,e.cloud,e.visibilityM,e.instant]
  })))
  await page.evaluate(()=>{walk.weatherQA.unbind();walk.skyQA.dispose();walk.clockQA.unpin()})
  for(const trial of edges?['cancel','reduced']:['short','long']){
    await page.emulateMedia({reducedMotion:trial==='reduced'?'reduce':'no-preference'})
    await page.evaluate(async trial=>{
      walk.waterloo.set({sky:'Clear',minute:900},true,false)
      if(!await walk.go(57.8,58.1,1.438,-.18))throw Error('Missing departure')
      walk.update(0,true)
      const dest=trial==='short'?{x:46.24,z:44.16,yaw:.644,pitch:.19}:{x:246.28,z:-244.24,yaw:-1.15,pitch:.19}
      window.gate=trial==='reduced'?null:walk.skyQA.gate()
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
      return [walk.p.x,walk.p.y,walk.p.z,document.body.classList.contains('flying')]
    },trial))
  }
}finally{
  try{await browser?.close()}finally{server.kill('SIGTERM')}
}
