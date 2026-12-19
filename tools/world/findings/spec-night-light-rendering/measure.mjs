// Run from source with a new sibling directory as the argument.
import {withViewBuild} from '../../../build.mjs'
import {select} from '../../../things/capture-harness/schema.mjs'
import {prime,settle,boundary,draw} from '../../../../src/things/capture-harness/browser.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve,join,sep} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const out=resolve(process.argv[2])
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out)
const c=select('design/specs/capture-harness.md','quad')
const june='2026-06-21',noon='13:24'
Object.assign(c,{ticks:1,inputs:[],stills:[0],level:'ground',pose:[280.32,-101.35,.67,.16],when:june+'T'+noon+':00-04:00',
 cameras:[{id:'close',type:'player'},{id:'wide',type:'fixed',at:[293,20,-86],angles:[.68,.53]},{id:'roof',type:'fixed',at:[293,55,-86],angles:[.68,.28]},{id:"high",type:"fixed",at:[280.32,202,-101.35],angles:[0,Math.PI/2]}]})
c.wait.push('environment-state/published')
const cases=[[june,'23:00'],[june,noon],[june,'23:00','Snow'],[june,'23:00']]
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--disable-accelerated-2d-canvas','--disable-gpu-rasterization','--use-angle=metal']})
  for(const phone of [false,true]){
   const viewport=phone?{width:844,height:390}:{width:1280,height:720}
   Object.assign(c,{device:phone?"phone":"desktop",viewport:[viewport.width,viewport.height]})
   const page=await browser.newPage({viewport,hasTouch:phone,isMobile:phone,deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto',reducedMotion:'reduce'})
   const errors=[]
   page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
   await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
   await page.addInitScript(()=>{window.realTimers=[window.setTimeout,window.clearTimeout];window.wallNow=performance.constructor.prototype.now.bind(performance)})
   await page.addInitScript(prime,c)
   await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
   await page.waitForFunction(()=>{
    if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
    return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
   },null,{timeout:120000})
   const rows=[]
   const prefix=phone?'touch-':'desktop-'
   for(const [date,time,sky='Clear'] of cases){
    const when=date+'T'+time+':00'+(date.includes('-06-')?'-04:00':'-05:00')
    const fixtures={'game-clock':{instant:Date.parse(when)},'environment-state':{global:{sky,cloud:sky==='Clear'?0:sky==='Partly cloudy'?.45:1,storm:false,precipitation:sky==='Snow'?'snow':'none',rateMmH:sky==='Snow'?3.6792175370199374:0,snowDepthM:sky==='Snow'?.05:0,wetness:0,wind:[0,0]}}}
    if(!rows.length)console.log(await page.evaluate(settle,{...c,fixtures}))
    else await page.evaluate(async({fixtures,sky,wait,seed})=>{
     await capture.prepare(fixtures,seed)
     walk.clockQA.pin(fixtures['game-clock'].instant,sky)
     walk.update(0,true)
     await capture.ready(wait)
     await __take.drain()
    },{fixtures,sky,wait:c.wait,seed:c.seed})
    const state=await page.evaluate(boundary,{views:c.cameras,tick:0})
    const sample=await page.evaluate(()=>{
     const {waterloo,sun,dome,renderer}=walk
     const {sources,twilight}=walk.gfx.air
     const near=[]
     for(let i=0;i<sources.length;i+=3){
      const [x,y,z]=sources.slice(i,i+3)
      if(Math.hypot(x-280.32,z+101.35)<35)near.push([x,y,z])
     }
     const lamps=walk.site.lamps
     return {halos:sources.length/3,near,lamps:lamps.length,kinds:lamps.reduce((a,l)=>(a[l.kind]=(a[l.kind]||0)+1,a),{}),doors:walk.plan.layouts.reduce((n,l)=>n+l.doors.length,0),twilight:twilight.value,local:waterloo.value,sun:sun.intensity,dome:dome.intensity,textures:renderer.info.memory.textures}
    })
    assert.equal(sample.local.sky,sky)
    assert.equal(state.environment.minute,Number(time.slice(0,2))*60+Number(time.slice(3)))
    assert.equal(state.environment.year,+date.slice(0,4))
    assert.equal(sample.local.month,+date.slice(5,7))
    assert.equal(sample.local.day,+date.slice(8))
    assert.equal(sample.local.cloud,fixtures['environment-state'].global.cloud)
    assert.equal(sample.local.snowDepthM,fixtures['environment-state'].global.snowDepthM)
    assert(Math.abs(state.player.y-2.9486)<1e-6)
    const views={}
    for(const view of c.cameras){
     const {png,...metrics}=await page.evaluate(draw,{view,tick:0})
     const path=join(out,prefix+rows.length+'-'+view.id+'.png')
     if(png)writeFileSync(path,Buffer.from(png,'base64'))
     else await page.screenshot({path})
     views[view.id]=metrics
    }
    console.log(rows.length,when,sky,sample.local.altitude,views)
    rows.push({when,sky,fixtures,views,sample,state})
    writeFileSync(join(out,prefix+'baseline.json'),JSON.stringify({c,rows},null,2))
   }
   console.log(prefix,rows[0].sample)
   const grid=await page.evaluate(()=>{
     const heights=[],{terrain}=walk.plan
     for(let i=0;i<64;i++)for(let j=0;j<64;j++){
      heights.push(terrain.at(280.32+3*(i-31.5),-101.35+3*(j-31.5)))
     }
     const gl=walk.renderer.getContext()
     return {count:heights.length,lo:Math.min(...heights),hi:Math.max(...heights),buffer:[gl.drawingBufferWidth,gl.drawingBufferHeight],coarse:matchMedia('(pointer: coarse)').matches}
   })
   console.log(prefix,grid)
   assert.deepEqual(grid.buffer,c.viewport)
   assert.equal(grid.coarse,phone)
   assert(Number.isFinite(grid.lo)&&Number.isFinite(grid.hi))
   writeFileSync(join(out,prefix+'grid.json'),JSON.stringify(grid))
   const trace=await page.evaluate(async()=>{
     const info=walk.renderer.info,reset=info.reset.bind(info)
     let calls=0,triangles=0
     info.reset=()=>{calls+=info.render.calls;triangles+=info.render.triangles;reset()}
     const next=()=>new Promise(resolve=>requestAnimationFrame(()=>resolve(wallNow())))
     const trace=[]
     try{
      let last=await next()
      for(let i=0;i<120;i++){
       reset();calls=triangles=0
       __take.advance(i+1)
       const seed=__take.seed
       walk.render()
       __take.seed=seed
       const end=await next()
       trace.push({ms:end-last,calls:calls+info.render.calls,triangles:triangles+info.render.triangles})
       last=end
      }
     }finally{info.reset=reset}
     return trace
   })
   console.log(prefix,'intervals',trace.map(d=>d.ms).sort((a,b)=>a-b)[113],Math.max(...trace.map(d=>d.ms)),Math.max(...trace.map(d=>d.calls)),Math.max(...trace.map(d=>d.triangles)))
   writeFileSync(join(out,prefix+'trace.json'),JSON.stringify(trace))
   if(!phone){
    const probes=await page.evaluate(()=>{
     const tiles=Array.from(walk.terrain.all).map(k=>k.split('_').map(n=>Number(n)*256+128))
     return [...tiles,[4207.84,2222.2]].map(([x,z])=>{
      const {sun,cloud}=walk.environmentQA.at({x,y:0,z,enclosure:{exposure:'open',clearSky:true}})
      return {x,z,sun,cloud}
     })
    })
    assert(probes.every(p=>p.sun.every(Number.isFinite)&&p.cloud===0))
    console.log('Open queries',probes.length)
    await page.emulateMedia({reducedMotion:'no-preference'})
    const trip=await page.evaluate(async()=>{
     const {renderer,chase,scene}=walk,original=renderer.render
     const destination={x:46.24,z:44.16,yaw:.644,pitch:.19,label:'Quad'}
     const height=Math.min(545,370+.16*Math.hypot(walk.p.x-destination.x,walk.p.z-destination.z))
     const views=[]
     const timers=[window.setTimeout,window.clearTimeout]
     ;[window.setTimeout,window.clearTimeout]=window.realTimers
     renderer.render=function(s,c){
      const r=original.call(this,s,c)
      if(s!==scene&&c===chase.camera&&c.position.y>=height-.001&&!this.getRenderTarget()&&views.length===0){
       views.push({eye:c.position.toArray(),png:this.domElement.toDataURL().split(',')[1]})
      }
      return r
     }
     try{await walk.travel(0,destination)}
     finally{renderer.render=original;[window.setTimeout,window.clearTimeout]=timers}
     await __take.drain()
     walk.update(0,true)
     walk.render()
     const {x,y,z,blocked,inside}=walk.info()
     return {views,height,x,y,z,blocked,inside,minute:walk.waterloo.value.minute}
    })
    assert.equal(trip.views.length,1)
    assert.equal(trip.minute,1380)
    assert(Math.abs(trip.y-5.4864)<1e-6)
    for(const {png,eye} of trip.views){
     writeFileSync(join(out,'apex.png'),Buffer.from(png,'base64'))
     console.log('Apex',eye)
    }
    delete trip.views
    console.log('Landing',trip)
    await page.screenshot({path:join(out,'landed.png')})
    writeFileSync(join(out,'trip.json'),JSON.stringify({probes,trip},null,2))
    assert(Math.hypot(trip.x-46.24,trip.z-44.16)<.1&&!trip.blocked)
   }
   assert.deepEqual(errors,[])
   await page.evaluate(()=>{__take.close();capture.dispose()})
   await page.close()
  }
 }finally{
  try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}}
 }
})
