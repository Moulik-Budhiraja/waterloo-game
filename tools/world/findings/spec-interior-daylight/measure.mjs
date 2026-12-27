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

// Adapted from spec-ambient-light-and-occlusion/measure.mjs. Optional second argument selects rooms in order.
const out=resolve(process.argv[2])
assert(!out.startsWith(process.cwd()+sep))
mkdirSync(out)
const c=select('design/specs/capture-harness.md','quad')
const when='2026-06-21T13:24:00-04:00'
const rooms={
 N:[[338.698588,-259.143254,.462,.13],1,[338.698588,10.64,-259.143254],[-2.44,.17]],
 D:[[-3.492993,-315.039942,.463022251,.12],1,[-1.706376,7.065,-311.461116],[.463022251,-.18]],
 P:[[-22.71,39.35,1.54,.14],2,[-19.7,9.2,37.9],[1.736,.215]]
}
const cases=[['13:24','Clear'],['13:24','Overcast'],['20:45','Clear'],['21:42','Clear'],['23:00','Clear']]
const start=process.argv[3]??'N'
assert(/^[NDP]+$/.test(start))
Object.assign(c,{ticks:1,inputs:[],stills:[0],when,sky:'Clear',seed:17})
delete c.level
c.wait.push('environment-state/published','time-of-day-lighting/applied')
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--disable-accelerated-2d-canvas','--disable-gpu-rasterization','--use-angle=metal']})
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto',reducedMotion:'reduce'})
  const errors=[]
  const debug=await page.context().newCDPSession(page)
  const collect=()=>debug.send('HeapProfiler.collectGarbage')
  page.on('crash',()=>console.error('Game tab crashed'))
  page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
  await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
  await page.addInitScript(prime,c)
  await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
  await page.waitForFunction(()=>{
   if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
   return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
  },null,{timeout:120000})
  const rows=[]
  console.log('Initial',await page.evaluate(settle,c))
  for(const key of start){
   console.log('Travel',key)
   await collect()
   const [pose,level,at,angles]=rooms[key]
   c.cameras=[{id:'close',type:'player'},{id:'wide',type:'fixed',at,angles}]
   const body=await page.evaluate(async({pose,level,key})=>{
    if(!await walk.go(...pose))throw Error('Travel failed')
    const layout=walk.plan.layouts.find(l=>key==='N'?l.b.id===39606026:l.b.ref===(key==='D'?'DC':'LIB'))
    const r=walk.rooms.load(layout,level)
    await r.ready
    walk.rooms.enter(r)
    await Promise.all((r.layers??[r]).map(q=>q.ready))
    walk.p.teleport(pose[0],r.y,pose[1],pose[2])
    walk.chase.place(pose[2],pose[3])
    await __take.drain()
    walk.update(0,true)
    return {id:r.l.b.id,name:r.l.b.name,level:r.level,origin:r.origin,bounds:r.bounds,yaw:r.yaw,panes:r.panes.length,voids:r.floorVoids.length,layers:(r.layers??[r]).map(q=>q.level),info:walk.info()}
   },{pose,level,key})
   console.log(key,body)
   await collect()
   assert.equal(body.info.blocked,false)
   assert.equal(body.level,level)
   for(const [time,sky] of cases){
    if(time==='21:42')await collect()
    const instant=Date.parse('2026-06-21T'+time+':00-04:00')
    const fixtures={'game-clock':{instant},'environment-state':{global:{sky,cloud:sky==='Clear'?0:1,storm:false,precipitation:'none',rateMmH:0,snowDepthM:0,wetness:0,wind:[0,0]}},'time-of-day-lighting':{points:[]}}
    await page.evaluate(async({fixtures,sky,wait,seed})=>{
     await capture.prepare(fixtures,seed)
     walk.clockQA.pin(fixtures['game-clock'].instant,sky)
     walk.update(0,true)
     await capture.ready(wait)
     await __take.drain()
    },{fixtures,sky,wait:c.wait,seed:c.seed})
    // Read only this setup. Unrelated capture adapters can return non-serializable fields.
    const {player,cameras,environment,sample,actors}=await page.evaluate(async wide=>{
     await __take.drain()
     const {waterloo,sun,dome,chase,crowd,traffic}=walk
     const {sky,year,month,day,minute,offset,up,cloud}=waterloo.value
     const player=walk.info()
     const actors={people:crowd.selected.map(p=>[p.id,p.x,p.y,p.z,p.a,p.action,p.route?.tag]),
      traffic:traffic.visible.map(v=>[v.id,v.x,v.z,v.velocity]),seed:__take.seed}
     const cameras={close:{at:chase.camera.position.toArray(),rotation:chase.camera.quaternion.toArray()},wide}
     const sample={altitudeDeg:Math.asin(up)*180/Math.PI,D:up>0?sun.intensity:0,K:dome.color.b,cloud}
     return {player,cameras,environment:{sky,year,month,day,minute,offset},sample,actors}
    },c.cameras[1])
    assert.equal(player.inside,body.info.inside)
    assert.equal(environment.year,2026)
    assert.equal(environment.month,6)
    assert.equal(environment.day,21)
    assert.equal(sample.cloud,fixtures['environment-state'].global.cloud)
    assert.equal(environment.sky,sky)
    assert.equal(environment.minute,Number(time.slice(0,2))*60+Number(time.slice(3)))
    const views={}
    for(const view of c.cameras){
     const {png,...metrics}=await page.evaluate(draw,{view,tick:0})
     const path=join(out,key+'-'+time.replace(':','')+'-'+sky+'-'+view.id+'.png')
     if(png)writeFileSync(path,Buffer.from(png,'base64'))
     else await page.screenshot({path})
     views[view.id]=metrics
    }
    console.log(key,time,sky,sample.altitudeDeg,sample.D,views)
    rows.push({key,pose,body,player,cameras,environment,sample,views,actors})
    writeFileSync(join(out,'baseline.json'),JSON.stringify(rows,null,2))
   }
  }
  assert.deepEqual(errors,[])
  await page.evaluate(()=>{__take.close();capture.dispose()})
 }finally{
  try{await browser?.close()}finally{if(server.exitCode===null&&server.signalCode===null)server.kill()}
 }
})
