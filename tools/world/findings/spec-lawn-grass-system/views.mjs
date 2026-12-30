// From source, pass a fresh external output directory. This records the shipped game only.
import {withViewBuild} from '../../../build.mjs'
import {select} from '../../../things/capture-harness/schema.mjs'
import {prime,settle,boundary,draw} from '../../../../src/things/capture-harness/browser.mjs'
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
 ['lawn',[-705,-694,0,.53],[-705,38,-655],[0,.46],summer,'Clear'],
 ['lot',[106.69,150.48,2.02,.34],[115,30,157],[Math.atan2(15,17),Math.atan2(25,Math.hypot(15,17))],summer,'Clear'],
 ['field',[-705,-654,0,.42],[-705,58,-633],[0,Math.atan2(42,21)],summer,'Clear'],
 ['drive',[-705,-654,0,.42],[-705,58,-633],[0,Math.atan2(42,21)],summer,'Clear'],
 ['winter',[-705,-694,0,.53],[-705,38,-655],[0,.46],'2026-01-16T12:00:00-05:00','Snow']
]
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  for(const [name,pose,at,angles,when,sky] of cases){
   if(process.argv[3]&&!process.argv.slice(3).includes(name))continue
   const c=select('design/specs/capture-harness.md','quad')
   c.wait.push('environment-state/published')
   Object.assign(c,{ticks:1,seed:17,inputs:[],stills:[0],level:'ground',pose,when,sky,
    fixtures:{'game-clock':{instant:Date.parse(when)},'environment-state':{global:{sky,wind:[5,0]}}},
    cameras:[{id:'close',type:'player'},{id:'wide',type:'fixed',at,angles}]})
   if(name==='field')c.cameras.push({id:'high',type:'fixed',at:[-705,166,-579],angles})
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
    if(name==='drive')await page.evaluate(()=>{
     const {city:{drive},p,chase,phys,scene}=walk
     const {x,y,z}=p
     const car={x,y,z,a:0,body:0,coat:0xeef2ef,matrix:scene.matrix.clone().makeTranslation(x,y-.01,z),
      parking:{key:'grass-demo',len:2.368,half:.907,top:1.493,walls:[]}}
     drive.map.add(car,x,z)
     p.teleport(x-1.61,phys.height(x-1.61,z),z,0)
     if(!drive.enter(car,p,chase))throw Error('Fixture rejected')
     walk.update(0,true)
    })
    const state=await page.evaluate(boundary,{views:c.cameras,tick:0})
    const info=await page.evaluate(()=>{
     const {grass,terrain,p,gfx,environmentQA}=walk
     const s=environmentQA.at({x:p.x,y:p.y+1,z:p.z})
     return {wind:s.wind,snow:gfx.air.snowpack.value,clumps:grass.mesh.count,code:terrain.ground.surface(p.x,p.z),wet:walk.phys.wet(p.x,p.z)}
    })
    assert.equal(info.wet,false)
    assert.deepEqual(info.wind,[5,0])
    console.log(name,{x,y,z,level,minute,actual,...info,eye:state.cameras.close.at})
    for(const view of c.cameras){
     const {png,...counts}=await page.evaluate(draw,{view,tick:0})
     console.log(name,view.id,counts)
     const path=join(out,name+'-'+view.id+'.png')
     if(png)writeFileSync(path,Buffer.from(png,'base64'))
     else await page.screenshot({path})
    }
    if(name==='lawn'){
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
    if(name==='lawn'||name==='field'||name==='drive'){
     await page.evaluate(()=>{
      window.marks=[]
      window.markListener=e=>marks.push([e.type,e.side,e.sequence,e.position])
      walk.avatar.body?.listeners.add(markListener)
     })
     await page.evaluate(()=>walk.controls.keys.add('KeyW'))
     for(let tick=1;tick<=90;tick++){
      if(tick===61)await page.evaluate(()=>walk.controls.keys.delete('KeyW'))
      if(tick===61&&name==='drive')await page.evaluate(()=>walk.controls.keys.add('KeyS'))
      const s=await page.evaluate(boundary,{tick,views:[]})
      if(tick%30===0)console.log(name,tick,s.player.x,s.player.y,s.player.z,s.player.grounded)
     }
     console.log(name,await page.evaluate(()=>{
      walk.avatar.body?.listeners.delete(markListener)
      walk.controls.keys.clear()
      return {plants:marks.filter(([kind])=>kind==='plant').length,
       sequence:marks.map(([kind,side])=>kind+'-'+side).join(' '),
       travel:walk.city.drive.distance,speed:walk.city.drive.speed}
     }))
     if(name==='drive'){
      const view=c.cameras[0]
      await page.evaluate(draw,{view,tick:90})
      await page.screenshot({path:join(out,'drive-end.png')})
     }
    }
    await page.evaluate(()=>{__take.close();capture.dispose()})
    assert.deepEqual(errors,[])
   }finally{await page.close()}
  }
 }finally{
  try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}}
 }
})
