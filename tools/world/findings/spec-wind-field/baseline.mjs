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
assert(!out.startsWith(process.cwd()+sep))
mkdirSync(out)
const c=select('design/specs/capture-harness.md','quad')
const summer='2026-07-16T06:30:00-04:00',winter='2026-01-16T12:00:00-05:00'
const cases=[
 ['field',[-705,-654,0,.26],[-705,38,-615],[0,.46],summer,'Clear',[0,0]],
 ['lawn',[-705,-694,0,.53],[-705,38,-655],[0,.46],summer,'Clear',[5,0]],
 ['flags',[-296,-16,Math.PI,-.30],[-300,15,-38],[Math.PI,.29],summer,'Clear',[5,0]],
 ['gap',[379.68,-977.52,.456,-.15],[400,75,-936],[.456,.84],winter,'Snow',[4.4,8.98]],
 ['rain',[-705,-654,0,.26],[-705,38,-615],[0,.46],summer,'Rain',[5,0]],
 ['snow',[-705,-654,0,.26],[-705,38,-615],[0,.46],winter,'Snow',[10,0]]
]
c.wait.push('environment-state/published')
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--disable-accelerated-2d-canvas','--disable-gpu-rasterization','--use-angle=metal']})
 for(const [name,pose,at,angles,when,sky,wind] of cases){
  if(process.argv[3]&&!process.argv.slice(3).includes(name))continue
  Object.assign(c,{ticks:1,seed:17,inputs:[],stills:[0],level:'ground',pose,when,sky,
   fixtures:{'game-clock':{instant:Date.parse(when)},'environment-state':{global:{sky,wind}}},
   cameras:[{id:'close',type:'player'},{id:'wide',type:'fixed',at,angles}]})
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto',reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
  await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
  await page.addInitScript(()=>{window.elapsedNow=performance.now.bind(performance);})
  await page.addInitScript(prime,c)
  await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
  await page.waitForFunction(()=>{
   if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
   return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
  },null,{timeout:120000})
  try{
   const start=await page.evaluate(settle,c)
   const state=await page.evaluate(boundary,{views:c.cameras,tick:0})
   const info=await page.evaluate(()=>{
    const {grass,environmentQA:q,scene,terrain,p}=walk
    const flags=[]
    scene.traverseVisible(o=>{if(o.name==='Wind flags')flags.push(o.position.toArray())})
    const s=q.at({x:p.x,y:p.y+1,z:p.z})
    return {flags,exposure:s.exposure,wind:s.wind,instant:s.instant,sky:s.sky,grass:grass.mesh.count,surface:terrain.ground.surface(p.x,p.z),tiles:terrain.all.size}
   })
   console.log(name,JSON.stringify({start,info,player:state.player}))
   for(const view of c.cameras){
    const {png,...metrics}=await page.evaluate(draw,{view,tick:0})
    const path=join(out,name+'-'+view.id+'.png')
    if(png)writeFileSync(path,Buffer.from(png,'base64'))
    else await page.screenshot({path})
    console.log(name,view.id,metrics)
   }
   if(name==='snow'||name==='gap'){
    const samples=await page.evaluate(({name,when,sky})=>{
     const {environmentQA:q,clockQA,p,terrain}=walk
     const tiles=Array.from(terrain.all,k=>k.split('_').map(n=>256*Number(n)+128))
     const rows=tiles.concat([[4207.84,2222.2]]).map(([x,z])=>q.at({x,y:100,z,enclosure:{exposure:'open'}}))
     const profile=[0,250,500,1350,2200,15287,16287].map(offset=>{
      clockQA.pin(Date.parse(when)+offset,sky)
      const points=name==='gap'?[[p.x,p.y+1,p.z],[p.x,40,p.z],[p.x,70,p.z]]:[[-705,17.165,-654],[-695,17.165,-654]]
      return [offset,...points.map(([x,y,z])=>{
       const s=q.at({x,y,z})
       return [s.instant-Date.parse(when),s.exposure,s.precipitation]
      })]
     })
     clockQA.pin(Date.parse(when),sky)
     walk.update(0,true)
     return {total:rows.length,finite:rows.filter(r=>r.wind.every(Number.isFinite)).length,profile}
    },{name,when,sky})
    console.log(name,'samples',JSON.stringify(samples))
   }
   if(name==='flags'||name==='gap'){
    console.log(name,'render',await page.evaluate(()=>{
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
   assert.deepEqual(errors,[])
   await page.evaluate(()=>{__take.close();capture.dispose()})
  }catch(e){console.error(name,e,await page.evaluate(()=>walk.info()));process.exitCode=1}
  finally{await page.close()}
 }
 }finally{
  try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}}
 }
})
