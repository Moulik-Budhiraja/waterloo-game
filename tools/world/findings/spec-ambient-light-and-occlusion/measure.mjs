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

// Uses the same setup as spec-time-of-day-lighting/measure.mjs.
const out=resolve(process.argv[2])
assert(!out.startsWith(process.cwd()+sep))
mkdirSync(out)
const c=select('design/specs/capture-harness.md','quad')
const june='2026-06-21',noon='13:24'
Object.assign(c,{ticks:1,inputs:[],stills:[0],level:'ground',pose:[34.586905,-52.74677,.463022251,.22],when:june+'T'+noon+':00-04:00',
 cameras:[{id:'close',type:'player'},{id:'wide',type:'fixed',at:[32.8,6.7,-48.8],angles:[.25,.28]},{id:"high",type:"fixed",at:[32,155,-54],angles:[0,Math.PI/2]},{id:"rack",type:"fixed",at:[33.695,4.3,-56.772],angles:[.463022251,.19]},{id:"up",type:"fixed",at:[33.695,4.3,-56.772],angles:[.463022251,-.91]},
 {id:'lane',type:'fixed',at:[60,5.4,-92],angles:[2.034,.1]},
 {id:'court',type:'fixed',at:[23,5.4,-73],angles:[.76,.1]}]})
c.wait.push('environment-state/published')
const cases=[[june,noon],[june,noon,'Overcast'],[june,noon,'Rain'],[june,'23:00','Rain'],['2026-12-21','12:20','Snow'],[june,noon]]
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--disable-accelerated-2d-canvas','--disable-gpu-rasterization','--use-angle=metal']})
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto',reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
  await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
  await page.addInitScript(()=>{window.realTimers=[window.setTimeout,window.clearTimeout]})
  await page.addInitScript(prime,c)
  await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
  await page.waitForFunction(()=>{
   if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
   return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
  },null,{timeout:120000})
  const rows=[]
  for(const [date,time,sky='Clear'] of cases){
   const when=date+'T'+time+':00'+(date.includes('-06-')?'-04:00':'-05:00')
   const fixtures={'game-clock':{instant:Date.parse(when)},'environment-state':{global:{sky,cloud:sky==='Clear'?0:1,storm:false,precipitation:sky==='Snow'?'snow':sky==='Rain'?'rain':'none',rateMmH:sky==='Snow'||sky==='Rain'?3.6792175370199374:0,snowDepthM:sky==='Snow'?.05:0,wetness:sky==="Rain"?1:0,wind:[0,0]}}}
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
    return {local:waterloo.value,sun:sun.intensity,dome:dome.intensity,textures:renderer.info.memory.textures}
   })
   assert.equal(sample.local.sky,sky)
   assert.equal(state.environment.minute,Number(time.slice(0,2))*60+Number(time.slice(3)))
   assert.equal(state.environment.year,+date.slice(0,4))
   assert.equal(sample.local.month,+date.slice(5,7))
   assert.equal(sample.local.day,+date.slice(8))
   assert.equal(sample.local.cloud,fixtures['environment-state'].global.cloud)
   assert.equal(sample.local.snowDepthM,fixtures['environment-state'].global.snowDepthM)
   assert.equal(sample.local.wetness,fixtures["environment-state"].global.wetness)
   const views={}
   if(!rows.length){
    const site=await page.evaluate(()=>{
     const tiles=Array.from(walk.terrain.all)
     const gl=walk.renderer.getContext()
     const points=[[34.586905,-52.74677],[33.695,-56.772],[60,-92],[23,-73],[31.02683,-53.76372]]
     return {tiles:tiles.length,units:gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS),
      points:points.map(([x,z])=>{
       const y=walk.terrain.ground.at(x,z)
       const {exposure,clearSky}=walk.environmentQA.at({x,y:y+.1,z})
       return {x,y,z,exposure,clearSky,surface:walk.plan.terrain.surface(x,z)}
      })}
    })
    console.log(site)
    writeFileSync(join(out,'site.json'),JSON.stringify(site,null,2))
   }
   for(const view of c.cameras){
    // The capture clock is frozen. Time the production draw through GPU readback.
    if([0,3].includes(rows.length)&&['close','wide','high'].includes(view.id)){
     await page.evaluate(()=>{
      const gl=walk.renderer.getContext(),one=new Uint8Array(4)
      const now=Performance.prototype.now.bind(performance)
      const orig=walk.render
      window.__bench={orig,times:[]}
      walk.render=function(...args){
       const start=now()
       const result=orig.apply(this,args)
       gl.readPixels(480,270,1,1,gl.RGBA,gl.UNSIGNED_BYTE,one)
       __bench.times.push(now()-start)
       return result
      }
     })
     for(let i=0;i<25;i++)await page.evaluate(draw,{view,tick:0,control:true})
     const times=await page.evaluate(()=>{
      walk.render=__bench.orig
      const times=__bench.times.slice(5).sort((a,b)=>a-b)
      delete window.__bench
      return times
     })
     assert(times.length===20&&times[0]>0)
     views[view.id+'Ms']=times
     console.log('Timings',rows.length,view.id,times[9],times[18])
    }
    const {png,...metrics}=await page.evaluate(draw,{view,tick:0})
    const path=join(out,rows.length+'-'+view.id+'.png')
    if(png)writeFileSync(path,Buffer.from(png,'base64'))
    else await page.screenshot({path})
    views[view.id]=metrics
   }
   console.log(rows.length,when,sky,state.player.y,state.cameras.close.at,views)
   rows.push({when,sky,fixtures,views,sample,state})
   writeFileSync(join(out,'baseline.json'),JSON.stringify({c,rows},null,2))
  }
  const probes=await page.evaluate(()=>[...walk.terrain.all].map(k=>k.split('_').map(v=>+v*256+128)).concat([[4207.84,2222.2]]).map(([x,z])=>{
   const s=walk.environmentQA.at({x,y:0,z,enclosure:{exposure:'open',clearSky:true}})
   return {x,z,sun:s.sun,cloud:s.cloud}
  }))
  assert(probes.every(s=>s.cloud===0&&s.sun.every(Number.isFinite)))
  console.log('Open probes',probes.length)
  writeFileSync(join(out,'queries.json'),JSON.stringify(probes))
  await page.emulateMedia({reducedMotion:'no-preference'})
  const trip=await page.evaluate(async()=>{
   const {renderer,chase,scene}=walk,original=renderer.render
   const destination={x:280.32,z:-101.35,yaw:.67,pitch:.16,label:'Ring Road'}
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
  assert.equal(trip.minute,804)
  assert(Math.abs(trip.y-2.9486)<1e-6)
  for(const {png,eye} of trip.views){
   writeFileSync(join(out,'apex.png'),Buffer.from(png,'base64'))
   console.log('Apex',eye)
  }
  delete trip.views
  console.log('Landing',trip)
  await page.screenshot({path:join(out,'landed.png')})
  writeFileSync(join(out,'trip.json'),JSON.stringify(trip,null,2))
  assert(Math.hypot(trip.x-280.32,trip.z+101.35)<.1&&!trip.blocked)
  assert.deepEqual(errors,[])
  await page.evaluate(()=>{__take.close();capture.dispose()})
 }finally{
  try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}}
 }
})
