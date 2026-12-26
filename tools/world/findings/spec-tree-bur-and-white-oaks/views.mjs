// Run from source with a new sibling directory as the argument.
import {withViewBuild} from '../../../build.mjs'
import {select} from '../../../things/capture-harness/schema.mjs'
import {prime,settle,draw} from '../../../../src/things/capture-harness/browser.mjs'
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
const pose=[469,345,0,-.24],at=[472,26,368],angles=[0,.52]
const cases=[
 ['summer','2026-07-16T13:00:00-04:00','Clear'],
 ['autumn','2026-11-10T12:00:00-05:00','Clear'],
 ['winter','2026-01-16T12:00:00-05:00','Snow'],
 ['spring','2026-05-15T12:00:00-04:00','Clear']
]
c.wait.push('environment-state/published')
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--disable-accelerated-2d-canvas','--disable-gpu-rasterization',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
  const fixtures=(when,sky)=>({'game-clock':{instant:Date.parse(when)},
   'environment-state':{global:{sky,wind:[0,0],
    precipitation:sky==='Snow'?'snow':'none',rateMmH:sky==='Snow'?1:0}},'seasonal-phenology':{march:0,september:0}})
  Object.assign(c,{ticks:1,seed:17,inputs:[],stills:[0],level:'ground',pose,when:cases[0][1],sky:cases[0][2],
   fixtures:fixtures(cases[0][1],cases[0][2]),cameras:[{id:'close',type:'player'},{id:'wide',type:'fixed',at,angles},
    {id:'ring',type:'fixed',at:[471.81,-3.32235,340.45],angles:[0,0]},
    {id:'flight',type:'fixed',at:[469,545,345],angles:[0,Math.PI/2]}]})
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto',reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
  await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
  await page.addInitScript(prime,c)
  await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
  await page.waitForFunction(()=>{
   if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
   return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
  },null,{timeout:120000})
  try{
   const start=await page.evaluate(settle,c)
   console.log('start',JSON.stringify(start))
   for(const [name,when,sky] of cases){
    await page.evaluate(async({params,wait,views})=>{
     await capture.prepare(params,17)
     await __take.drain()
     walk.update(0,true)
     await capture.ready(wait)
     await capture.region()
     for(const v of views)if(v.at)await __take.region(v.id,v.at[0],v.at[2])
     await __take.drain()
     __take.animations(0)
    },{params:fixtures(when,sky),wait:c.wait,views:c.cameras})
    const info=await page.evaluate(()=>{
     const {p,woods,environmentQA:q}=walk
     const env=q.at({x:p.x,y:p.y+1,z:p.z})
     const s=walk.phenologyQA.service
     const samples=['bur-oak','white-oak','swamp-white-oak','shingle-oak','chinkapin-oak'].map(k=>{
      const {state,green,coloured,dry,cover,leaf}=s.plant(k)
      return [k,state,green,coloured,dry,cover,leaf]
     })
     const near=[...woods.grid.around(p.x,p.z,20)].filter(t=>Math.hypot(t.x-p.x,t.z-p.z)<10)
      .map(({row,x,y,z,h,type,variant,sx,sz,turn})=>({row,x,y,z,h,type,variant,sx,sz,turn}))
     return {player:walk.info(),camera:walk.chase.camera.position.toArray(),samples,near,
      wind:env.wind,sky:env.sky,instant:env.instant,precipitation:env.precipitation,rate:env.rateMmH}
    })
    console.log(name,JSON.stringify(info))
    assert.equal(info.instant,Date.parse(when))
    assert.equal(info.sky,sky)
    assert.deepEqual(info.wind,[0,0])
    assert.equal(info.rate,sky==='Snow'?1:0)
    const cover={summer:1,autumn:.6,winter:.2,spring:.6}
    assert.ok(info.samples.every(sample=>Math.abs(sample[5]-cover[name])<1e-6))
    assert.ok(info.near.some(t=>t.x===471.81&&t.z===338.45))
    for(const view of c.cameras){
     if(['flight','ring'].includes(view.id)&&name!=='summer')continue
     const {png,...metrics}=await page.evaluate(draw,{view,tick:0})
     const path=join(out,name+'-'+view.id+'.png')
     if(png)writeFileSync(path,Buffer.from(png,'base64'))
     else await page.screenshot({path})
     console.log(name,view.id,JSON.stringify({...view,calls:metrics.calls,triangles:metrics.triangles}))
    }
   }
   assert.deepEqual(errors,[])
   await page.evaluate(()=>{__take.close();capture.dispose()})
  }finally{await page.close()}
 }finally{
  try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}}
 }
})
