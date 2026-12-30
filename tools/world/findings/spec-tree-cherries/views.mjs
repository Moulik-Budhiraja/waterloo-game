// Two existing stems. Run from source with a fresh sibling directory.
import {withViewBuild} from '../../../build.mjs'
import {select} from '../../../things/capture-harness/schema.mjs'
import {prime,settle,draw} from '../../../../src/things/capture-harness/browser.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve,join,dirname} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const out=resolve(process.argv[2])
assert.equal(dirname(out),dirname(process.cwd()))
assert.notEqual(out,process.cwd())
mkdirSync(out)
const c=select('design/specs/capture-harness.md','quad')
const when='2026-05-11T12:00:00-04:00',sky='Clear'
Object.assign(c,{when,sky,ticks:1,seed:17,inputs:[],stills:[0],level:'ground',pose:[-832,478,0,-.12],
 fixtures:{'seasonal-phenology':{march:0,september:0},'game-clock':{instant:Date.parse(when)},'environment-state':{global:{sky,wind:[0,0]}}},
 cameras:[{id:'close',type:'player'},{id:'wide',type:'fixed',at:[-833,28,495],angles:[0,.36]},
  {id:'high',type:'fixed',at:[-833,545,473],angles:[0,Math.PI/2]}]})
c.wait.push('environment-state/published')
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Server failed')})])
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--disable-accelerated-2d-canvas','--disable-gpu-rasterization',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto',reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>errors.push(String(e)))
  await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(when),report:null}}))
  await page.addInitScript(prime,c)
  await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
  await page.waitForFunction(()=>{
   if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
   return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
  },null,{timeout:120000})
  console.log('start',JSON.stringify(await page.evaluate(settle,c)))
  await page.evaluate(async()=>{
   await capture.region()
   await __take.drain()
   __take.animations(0)
  })
  console.log('wait',c.wait)
  console.log('trees',await page.evaluate(()=>{
   const {p,woods}=walk
   return [...woods.grid.around(p.x,p.z,20)].filter(t=>Math.hypot(t.x-p.x,t.z-p.z)<14).map(({x,y,z,h,type,variant})=>({x,y,z,h,type,variant}))
  }))
  for(const date of ['05-11','08-15']){
   const epoch=Date.parse('2026-'+date+'T12:00:00-04:00')
   const at=await page.evaluate(async({epoch,views})=>{
    walk.clockQA.pin(epoch,undefined)
    walk.update(0,true)
    const seed=__take.seed
    for(const v of views)if(v.at)await __take.region(v.id,v.at[0],v.at[2])
    await __take.drain()
    __take.seed=seed
    const {instant,sky,wind}=walk.environmentQA.current()
    console.log(instant,sky,wind)
    if(instant!==epoch||sky!=='Clear'||wind[0]||wind[1])throw Error('Unexpected conditions')
    return walk.chase.camera.position.toArray()
   },{epoch,views:c.cameras})
   const sample=await page.evaluate(()=>{
    const cal=walk.phenologyQA.service
    const profile=cal.profile('chokecherry')
    const remove=cal.register('probe',[{key:'fruit',base:'chokecherry',name:'Probe fruit',
     release:[[[8,1],[8,15],[8,29]]],provenance:{...profile.provenance,release:'probe'}}])
    try{
     const {instant,spring,autumn}=cal.current()
     const {flower,cover,release}=cal.plant('probe/fruit')
     const sterile=cal.plant('probe/fruit',cal.current(),{fertility:'sterile'}).release
     return {instant,spring,autumn,flower,cover,release,sterile}
    }finally{remove()}
   })
   console.log('calendar',sample)
   assert.deepEqual(sample,{instant:epoch,spring:0,autumn:0,flower:date==='05-11'?1:0,
    cover:date==='05-11'?0.4:1,release:date==='05-11'?0:1,sterile:0})
   for(const view of c.cameras){
    const {png,calls,triangles}=await page.evaluate(draw,{view,tick:0})
    const path=join(out,date+'-'+view.id+'.png')
    if(png)writeFileSync(path,Buffer.from(png,'base64'))
    else await page.screenshot({path})
    console.log(date,view.id,JSON.stringify({at:view.at??at,calls,triangles}))
   }
  }
  assert.deepEqual(errors,[])
  await page.evaluate(()=>{__take.close();capture.dispose()})
 }finally{
  try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}}
 }
})
