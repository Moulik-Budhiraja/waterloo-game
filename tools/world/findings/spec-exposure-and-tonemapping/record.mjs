// Run from the synchronized source root with a fresh sibling output folder.
// Use the same clock pins and drawing path as the time-of-day-lighting measurements.
import {withViewBuild} from '../../../build.mjs'
import {select} from '../../../things/capture-harness/schema.mjs'
import {prime,settle,boundary,draw} from '../../../../src/things/capture-harness/browser.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve,join,sep} from 'node:path'
import {mkdirSync,writeFileSync,appendFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const out=resolve(process.argv[2])
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out)
const scenes=[
 ['snow',[280.32,-101.35,.67,.16],[293,20,-86,.68,.53],'2026-12-21T12:20:00-05:00'],
 ['lamps',[280.32,-101.35,.67,.16],[293,20,-86,.68,.53],'2026-06-21T23:00:00-04:00'],
 ['street',[781.755,891.005,.535,.16],[790,26,904,.535,.52],'2026-06-21T23:00:00-04:00'],
 ['dayWalk',null,[-9,10,58,.46342,.41],'2026-06-21T13:24:00-04:00'],
 ['nightWalk',null,[-9,10,58,.46342,.41],'2026-06-21T23:00:00-04:00'],
 ['enter',null,[-9,10,58,.46342,.41],'2026-06-21T13:24:00-04:00'],
 ['exit',null,[-9,10,58,.46342,.41],'2026-06-21T23:00:00-04:00']
]
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--disable-accelerated-2d-canvas','--disable-gpu-rasterization','--use-angle=metal']})
  for(const [name,pose,wide,when] of scenes){
   if(process.argv[3]&&!process.argv.slice(3).includes(name))continue
   const c=select('design/specs/capture-harness.md','quad')
   const long=name.endsWith('Walk')
   const global={sky:'Clear',cloud:0,storm:false,precipitation:'none',rateMmH:0,snowDepthM:name==='snow'?.05:0,wetness:0,wind:[0,0]}
   Object.assign(c,{ticks:pose?2:300,inputs:pose?[]:[[0,'down','KeyW'],[94,'up','KeyW'],[150,'down','KeyS'],[245,'up','KeyS']],stills:[0],level:'ground',pose,when,
    fixtures:{'game-clock':{instant:Date.parse(when)},'environment-state':{global}},
    cameras:[{id:'close',type:'player'},{id:'wide',type:'fixed',at:wide.slice(0,3),angles:wide.slice(3)}]})
   if(long)Object.assign(c,{ticks:600,inputs:[[0,'down','KeyW'],[218,'up','KeyW'],[300,'down','KeyW'],[520,'up','KeyW']]})
   c.wait.push('environment-state/published')
   const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto',reducedMotion:'reduce'})
   const errors=[]
   page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
   await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(when),report:null}}))
   await page.addInitScript(()=>{window.realTimers=[window.setTimeout,window.clearTimeout]})
   await page.addInitScript({content:'window.drawTake='+draw.toString()})
   await page.addInitScript(prime,c)
   await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
   await page.waitForFunction(()=>{
    if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
    return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
   },null,{timeout:120000})
   if(!pose)c.pose=await page.evaluate(distance=>{
    const {x,z,yaw}=walk.plan.layouts.find(l=>l.b.ref==='LIB').doors[0]
    return [x+Math.sin(yaw)*distance,z+Math.cos(yaw)*distance,yaw,.146]
   },long?4.884:.884)
   const initial=await page.evaluate(settle,c)
   const base=await page.evaluate(()=>{
    const gl=walk.renderer.getContext()
    return {local:walk.waterloo.value,fp:!!gl.getExtension('EXT_color_buffer_float'),samples:Array.from(gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES))}
   })
   assert.equal(base.local.snowDepthM,global.snowDepthM)
   assert.equal(base.local.sky,'Clear')
   console.log(name,initial.x,initial.y,initial.z,base.fp,base.samples)
   const rows=[]
   for(let tick=0;tick<=(pose?0:c.ticks);tick++){
    const still=pose||(long?[0,154,218,270,300,380,520,600]:[0,94,150,246,300]).includes(tick)
    const state=await page.evaluate(boundary,{tick,views:still?c.cameras:[]})
    assert.equal(state.environment.minute,initial.minute)
    if(tick%2===0){
     const views={}
     for(const view of still?c.cameras:[c.cameras[0]]){
      const {png,jpg,...metrics}=await page.evaluate(({view,tick,movie})=>{
       const result=window.drawTake({view,tick}),canvas=walk.renderer.domElement
       if(!result.png)result.png=canvas.toDataURL().split(',')[1]
       if(movie)result.jpg=canvas.toDataURL('image/jpeg',.94).split(',')[1]
       return result
      },{view,tick,movie:!pose&&view.id==='close'})
      if(jpg)appendFileSync(join(out,name+'-30fps.mjpeg'),Buffer.from(jpg,'base64'))
      writeFileSync(join(out,name+'-'+view.id+'-'+tick+'.png'),Buffer.from(png,'base64'))
      views[view.id]=metrics
     }
     const info=await page.evaluate(()=>({inside:walk.gfx.inside.value,room:walk.rooms.active?.l.b.ref,level:walk.rooms.active?.level,blocked:walk.info().blocked}))
     rows.push({tick,views,info,player:state.player,cameras:state.cameras})
     if(still)console.log(tick,info,views)
    }
    if(long&&tick>=240&&tick<300)await page.evaluate(()=>walk.chase.rotate(-Math.PI/(60*.004),0))
    for(const [t,event,key] of c.inputs)if(t===tick)await page.keyboard[event](key)
   }
   writeFileSync(join(out,name+'.json'),JSON.stringify({c,initial,base,rows},null,2))
   if(name==='lamps'){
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
    writeFileSync(join(out,'trip.json'),JSON.stringify(trip,null,2))
    assert(Math.hypot(trip.x-46.24,trip.z-44.16)<.1&&!trip.blocked)
   }
   assert.deepEqual(errors,[])
   await page.evaluate(()=>{__take.close();capture.dispose()})
   await page.context().close()
  }
 }finally{
  try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}}
 }
})
