// From source, pass a fresh external output directory. This records the shipped game only.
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
const summer='2026-07-16T12:00:00-04:00'
const cases=[
 ['school',[-809.35,978.62,-1.01,0.1],[-816,32,984],[Math.atan2(-11,9),Math.atan2(17,Math.hypot(11,9))],summer,'Clear'],
 ['pool',[-267.16,1025.28,-2.45,0.10],[-273,22,1019],[Math.atan2(-9.47,-10.88),Math.atan2(17,Math.hypot(9.47,10.88))],summer,'Clear'],
 ['side',[-715.67,396.76,-1.57,0.10],[-721,29,403],[Math.atan2(-9.75,7.04),Math.atan2(14,Math.hypot(9.75,7.04))],summer,'Clear']
]
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({executablePath:chromium.executablePath(),headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  for(const [name,pose,at,angles,when,sky] of cases){
   if(process.argv[3]&&!process.argv.slice(3).includes(name))continue
   const c=select('design/specs/capture-harness.md','quad')
   c.wait.push('environment-state/published')
   Object.assign(c,{ticks:1,seed:17,inputs:[],stills:[0],level:'ground',pose,when,sky,
    fixtures:{'game-clock':{instant:Date.parse(when)},'environment-state':{global:{sky,wind:[5,0]}}},
    cameras:[{id:'close',type:'player'},{id:'wide',type:'fixed',at,angles}]})
   c.cameras.push({id:'flight',type:'fixed',at:[pose[0],180,pose[1]],angles:[0,Math.PI/2]})
   const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto',reducedMotion:'reduce'})
   const errors=[]
   page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
   try{
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(when),report:null}}))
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
    // Capture only the settled actors and cameras. Unrelated observation
    // providers may return values the capture serializer cannot represent.
    const state=await page.evaluate(async views=>{
     await capture.region()
     for(const v of views)if(v.at)await __take.region(v.id,v.at[0],v.at[2])
     await __take.drain()
     __take.animations(0)
     const {chase,crowd,traffic}=walk
     return {views,eye:chase.camera.position.toArray(),fov:chase.camera.fov,
      people:crowd.selected.map(p=>[p.id,p.x,p.y,p.z,p.a,p.action,p.route?.tag,p.route?.phase,p.route?.time]),
      traffic:traffic.visible.map(v=>[v.id,v.x,v.z,v.segment,v.s,v.velocity]),seed:__take.seed}
    },c.cameras)
    const info=await page.evaluate(()=>{
     const {grass,terrain,p,gfx,environmentQA}=walk
     const s=environmentQA.at({x:p.x,y:p.y+1,z:p.z})
     return {wind:s.wind,snow:gfx.air.snowpack.value,clumps:grass.mesh.count,code:terrain.ground.surface(p.x,p.z),wet:walk.phys.wet(p.x,p.z)}
    })
    assert.equal(info.wet,false)
    assert.deepEqual(info.wind,[5,0])
    console.log(name,{x,y,z,level,minute,actual,...info,eye:state.eye,fov:state.fov})
    writeFileSync(join(out,name+'.json'),JSON.stringify(state))
    const site=await page.evaluate(id=>{
     const layout=[...walk.arch.live.keys()].find(l=>l.b?.id===id)
     return layout&&{id,heights:layout.b.p.map(pt=>walk.phys.height(...pt))}
    },{school:1180362760,pool:1055860422,side:799387251}[name])
    assert.ok(site,'Expected live layout for '+name)
    console.log('site',site)
    for(const view of c.cameras){
     const {png,...counts}=await page.evaluate(draw,{view,tick:0})
     assert.ok(counts.calls>0&&counts.triangles>0)
     console.log(name,view.id,counts)
     const path=join(out,name+'-'+view.id+'.png')
     if(png)writeFileSync(path,Buffer.from(png,'base64'))
     else await page.screenshot({path})
    }
    await page.evaluate(()=>{__take.close();capture.dispose()})
    assert.deepEqual(errors,[])
   }catch(err){console.error(name,err);process.exitCode=1}finally{await page.close()}
  }
 }finally{
  try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}}
 }
})
