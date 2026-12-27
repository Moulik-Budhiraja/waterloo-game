// From source, pass a fresh external output directory. Record an unmodified scene. Adapted from spec-naturalized-meadows/views.mjs.
import {withViewBuild} from '../../../build.mjs'
import {select} from '../../../things/capture-harness/schema.mjs'
import {prime,settle,draw} from '../../../../src/things/capture-harness/browser.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {join,sep} from 'node:path'
import {mkdirSync,realpathSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const out=process.argv[2]
const parent=realpathSync(join(out,'..'))+sep
assert(!parent.startsWith(realpathSync('.')+sep),'Choose an output directory outside source')
mkdirSync(out)
const pose=[78.829,-300,-Math.PI/2,.48],at=[78.829,34.42316,-285],angles=[0,Math.atan(2)]
const cases=[['july',pose,at,angles,'2026-07-10T12:00:00-04:00','Clear'],['may',pose,at,angles,'2026-05-10T12:00:00-04:00','Clear'],['winter',pose,at,angles,'2026-01-16T12:00:00-05:00','Clear']]
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu',...(process.platform==='darwin'?['--use-angle=metal']:[]),'--ignore-gpu-blocklist']})
  for(const [name,pose,at,angles,when,sky] of cases){
   if(process.argv[3]&&!process.argv.slice(3).includes(name))continue
   const c=select('design/specs/capture-harness.md','quad')
   c.wait.push('environment-state/published')
   Object.assign(c,{ticks:1,seed:17,inputs:[],stills:[0],level:'ground',pose,when,sky,
    fixtures:{'seasonal-phenology':{march:0,september:0,liquidMm:20},'game-clock':{instant:Date.parse(when)},'environment-state':{global:{sky,wind:[5,0]}}},
    cameras:[{id:'close',type:'player'},{id:'wide',type:'fixed',at,angles}]})
   if(name==='july')c.cameras.push({id:'high',type:'fixed',at:[78.829,154.42316,-225],angles})
   const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto',reducedMotion:'reduce'})
   const errors=[]
   page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
   try{
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(when),report:null}}))
    await page.addInitScript(()=>{window.elapsedNow=performance.now.bind(performance)})
    await page.addInitScript(prime,c)
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
    await page.waitForFunction(()=>{
     if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
     return window.walk?.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
    },null,{timeout:120000})
    const {x,y,z,level,minute,sky:actual}=await page.evaluate(settle,c)
    assert.equal(level,'ground')
    assert.equal(actual,sky)
    assert.equal(minute,720)
    // Exercise view preparation without serializing unrelated capture observers.
    const state=await page.evaluate(async views=>{
     await capture.region()
     await __take.drain()
     __take.animations(0)
     for(const v of views)if(v.at)await __take.region(v.id,v.at[0],v.at[2])
     await __take.drain()
     return {eye:walk.chase.camera.position.toArray()}
    },c.cameras)
    const info=await page.evaluate(()=>{
     const {grass,terrain,p,gfx,environmentQA}=walk
     const s=environmentQA.at({x:p.x,y:p.y+1,z:p.z})
     const q=walk.phenologyQA.service
     return {epoch:q.current().instant,V:q.ground('turf').V,blooms:['dandelion','plantain','crabgrass','thistle','wayside-chicory'].map(k=>q.plant(k).flower),hits:[78.829,79.829,80.08,80.23,80.5,80.829,81.5].map(x=>{
       const h=terrain.ground.surfaces.groundAt(x,-300)
       return [x,h?.part,h?.code,h?.y]
      }),strip:[-302,-301,-300,-299,-298].map(z=>{
       const h=terrain.ground.surfaces.groundAt(80.23,z)
       return [z,h?.part,h?.code,h?.y]
      }),wind:s.wind,snow:gfx.air.snowpack.value,clumps:grass.mesh.count,code:terrain.ground.surface(p.x,p.z),wet:walk.phys.wet(p.x,p.z)}
    })
    assert.equal(info.wet,false)
    assert.deepEqual(info.wind,[5,0])
    console.log(name,JSON.stringify({x,y,z,level,minute,actual,...info,eye:state.eye}))
    for(const view of c.cameras){
     const {png,...counts}=await page.evaluate(draw,{view,tick:0})
     console.log(name,view.id,counts)
     const path=join(out,name+'-'+view.id+'.png')
     if(png)writeFileSync(path,Buffer.from(png,'base64'))
     else await page.screenshot({path})
    }
    if(name==='july')console.log('move',await page.evaluate(()=>{
     const log=[],marks=[],listen=e=>marks.push([e.type,e.side])
     walk.avatar.body?.listeners.add(listen)
     walk.controls.keys.add('KeyW')
     for(let i=1;i<=90;i++){
      if(i===61)walk.controls.keys.delete('KeyW')
      __take.advance(i)
      if(i%30===0)log.push([i,walk.p.x,walk.p.y,walk.p.z,walk.p.grounded])
     }
     walk.avatar.body?.listeners.delete(listen)
     return {log,marks}
    }))
    await page.evaluate(()=>{__take.close();capture.dispose()})
    assert.deepEqual(errors,[])
   }finally{await page.close()}
  }
 }finally{
  try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}}
 }
})
