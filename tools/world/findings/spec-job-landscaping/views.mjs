// Extend the residential-lawns capture protocol with autumn and working tool geometry.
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
const cases=[
 ['yard',[-201,577.5,-1.13,.36],[-214,47,585],[Math.atan2(-29,20),Math.atan2(43,Math.hypot(29,20))],'2026-08-15T12:00:00-04:00','Clear'],
 ['october',[-201,577.5,-1.13,.36],[-214,47,585],[Math.atan2(-29,20),Math.atan2(43,Math.hypot(29,20))],'2026-10-17T12:00:00-04:00','Clear'],
 ['spring',[-201,577.5,-1.13,.36],[-214,47,585],[Math.atan2(-29,20),Math.atan2(43,Math.hypot(29,20))],'2026-05-10T12:00:00-04:00','Clear']
]
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Game server exited before readiness')})])
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu',...(process.platform==='darwin'?['--use-angle=metal']:[]),'--ignore-gpu-blocklist']})
  for(const [name,pose,at,angles,when,sky] of cases){
   if(process.argv[3]&&!process.argv.slice(3).includes(name))continue
   console.log('Starting',name)
   const c=select('design/specs/capture-harness.md','quad')
   c.wait.push('environment-state/published')
   Object.assign(c,{ticks:1,seed:17,inputs:[],stills:[0],level:'ground',pose,when,sky,
    fixtures:{'game-clock':{instant:Date.parse(when)},'seasonal-phenology':{march:0,september:0,liquidMm:20},'environment-state':{global:{sky,wind:[5,0]}}},
    cameras:[{id:'close',type:'player'},{id:'wide',type:'fixed',at,angles},
     {id:'work',type:'fixed',at:[-201,12,577.5],angles:[Math.atan2(-3,4.5),Math.atan2(12-4.545,Math.hypot(3,4.5))]}]})
   if(name==='yard')c.cameras.push({id:'high',type:'fixed',at:[-214,155,585],angles:[angles[0],Math.atan2(151,Math.hypot(29,20))]})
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
    console.log('Ready',name)
    const {x,y,z,level,minute,sky:actual}=await page.evaluate(settle,c)
    assert.equal(level,'ground')
    assert.equal(actual,sky)
    assert.equal(minute,720)
    // Only request the local cameras. No global adapter serialization is required.
    console.log('Settled',name)
    const eye=await page.evaluate(async views=>{
     await capture.region()
     await __take.drain()
     __take.animations(0)
     const seed=__take.seed
     for(const v of views)if(v.at)await __take.region(v.id,v.at[0],v.at[2])
     await __take.drain()
     __take.seed=seed
     return walk.chase.camera.position.toArray()
    },c.cameras)
    const info=await page.evaluate(()=>{
     const {grass,terrain,p,gfx,environmentQA}=walk
     const s=environmentQA.at({x:p.x,y:p.y+1,z:p.z})
     const ph=walk.phenologyQA.service
     const now=ph.current()
     const turf=[20,14,12.5,5,0].map(liquidMm=>{
      const {V,S,growth}=ph.ground('turf',now,{liquidMm})
      return [liquidMm,V,S,growth]
     })
     if(now.spring!==0||now.autumn!==0)throw Error("Unexpected calendar shift")
     const hosta=ph.plant('hosta',now),maple=ph.plant('sugar-maple',now)
     return {date:now.instant,hosta:[hosta.G,hosta.flower],maple:[maple.coloured,maple.leaf],dandelion:ph.plant('dandelion',now).flower,clover:ph.plant('clover',now).flower,turf,wind:s.wind,snow:gfx.air.snowpack.value,clumps:grass.mesh.count,code:terrain.ground.surface(p.x,p.z),wet:walk.phys.wet(p.x,p.z)}
    })
    assert.equal(info.wet,false)
    assert.equal(info.date,Date.parse(when))
    assert.deepEqual(info.wind,[5,0])
    console.log(name,{x,y,z,level,minute,actual,...info,eye})
    for(const view of c.cameras){
     const {png,...counts}=await page.evaluate(draw,{view,tick:0})
     console.log(name,view.id,counts)
     const path=join(out,name+'-'+view.id+'.png')
     if(png)writeFileSync(path,Buffer.from(png,'base64'))
     else await page.screenshot({path})
    }
    if(name==='yard'){
     console.log('render',await page.evaluate(()=>{
      const gl=walk.renderer.getContext(),px=new Uint8Array(4),ms=[]
      for(let i=0;i<35;i++){
       const t=elapsedNow()
       walk.render()
       gl.readPixels(480,270,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
       if(i>=5)ms.push(elapsedNow()-t)
      }
      ms.sort((a,b)=>a-b)
      return {median:ms[14],p95:ms[28],resolution:[gl.drawingBufferWidth,gl.drawingBufferHeight],error:gl.getError()}
     }))
    }
    if(name==='yard')for(const model of ['push','trimmer','blower','rake','spade']){
     const {png,...sample}=await page.evaluate(async model=>{
      const qa=window.equipmentQA
      const {measured,cost,parts,dry,hands}=await qa.fixture({model,working:true,bench:true})
      return {measured,cost,parts,dry,hands,png:qa.capture('detail').split(',')[1]}
     },model)
     console.log(model,sample)
     writeFileSync(join(out,model+'.png'),Buffer.from(png,'base64'))
    }
    await page.evaluate(()=>{__take.close();capture.dispose()})
    assert.deepEqual(errors,[])
   }finally{await page.close()}
  }
 }finally{
  try{await browser?.close()}finally{if(server.exitCode===null&&server.signalCode===null){const done=once(server,'exit');server.kill();await done}}
 }
})
