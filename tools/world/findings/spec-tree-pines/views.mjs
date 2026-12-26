// Run from source with a new sibling directory as the argument.
import {withViewBuild} from '../../../build.mjs'
import {readFileSync} from 'node:fs'
import {prime,settle,draw} from '../../../../src/things/capture-harness/browser.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve,join,dirname} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const out=resolve(process.argv[2])
assert.equal(dirname(out),dirname(process.cwd()))
mkdirSync(out)
const c=JSON.parse(readFileSync('tools/things/seasonal-phenology/april.json'))
const pose=[473,470,0,-.18],at=[473,19,482],angles=[0,.54]
const cases=[
 ['summer','2026-07-16T13:00:00-04:00','Clear',[0,0]],
 ['winter','2026-01-16T12:00:00-05:00','Snow',[5,0]]
]
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
 for(const [name,when,sky,wind] of cases){
  if(process.argv[3]&&!process.argv.slice(3).includes(name))continue
  Object.assign(c,{ticks:1,seed:17,inputs:[],stills:[0],level:'ground',pose,when,sky,
   fixtures:{'game-clock':{instant:Date.parse(when)},'environment-state':{global:{sky,wind}},'seasonal-phenology':{march:0,september:0}},
   cameras:[{id:'close',type:'player'},{id:'wide',type:'fixed',at,angles}]})
  c.cameras.push({id:'ring',type:'fixed',at:[476.24,0,464.41],angles:[0,0]},
   {id:'high',type:'fixed',at:[473,545,462],angles:[0,Math.PI/2]})
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto',reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
  page.on('console',m=>{if(m.type()==='error')console.error('Browser console:',m.text())})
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

   const info=await page.evaluate(()=>{
    const {p,woods,environmentQA:q}=walk
    const env=q.at({x:p.x,y:p.y+1,z:p.z}),s=walk.phenologyQA.service
    const plants=['austrian-pine','white-pine','red-pine','scots-pine'].map(key=>{
     const {state,cover,green,K,D,leaf,flower,release}=s.plant(key)
     return {key,state,cover,green,K,D,leaf,flower,release}
    })
    const {wet,blocked,inside}=walk.info(),ground=walk.terrain.ground
    const surfaces=[[476.24,463.41],[469,459.88],[p.x,p.z]].map(([x,z])=>[x,z,ground.at(x,z),ground.surface(x,z)])
    return {surfaces,plants,wet,blocked,inside,near:[...woods.grid.around(p.x,p.z,20)].filter(t=>Math.hypot(t.x-p.x,t.z-p.z)<13).map(({row,x,y,z,h,type,variant,sx,sz,turn})=>({row,x,y,z,h,type,variant,sx,sz,turn})),wind:env.wind,sky:env.sky,instant:env.instant}
   })
   console.log(name,JSON.stringify({start,info}))
   assert.equal(info.instant,Date.parse(when))
   assert.equal(info.sky,sky)
   assert.deepEqual(info.wind,wind)
   assert(!info.wet&&!info.inside&&!info.blocked)
   c.cameras[2].at[1]=info.surfaces[0][2]+1.3
   // Only observe this take's own fixtures. The global observation also
   // serializes unrelated features that have no bearing on these views.
   const state=await page.evaluate(async views=>{
    await capture.region()
    await __take.drain()
    __take.animations(0)
    const seed=__take.seed
    for(const v of views)if(v.at)await __take.region(v.id,v.at[0],v.at[2])
    await __take.drain()
    __take.seed=seed
    const {crowd,traffic,chase,p}=walk
    return {seed,player:{x:p.x,y:p.y,z:p.z,heading:p.heading,yaw:chase.yaw,pitch:chase.pitch},
     cameras:Object.fromEntries(views.map(v=>[v.id,{at:v.at??chase.camera.position.toArray(),angles:v.angles}])),
     people:crowd.selected.map(({id,x,y,z,a,action,route})=>[id,x,y,z,a,action,route?.tag,route?.phase,route?.time]),
     traffic:traffic.visible.map(({id,x,z,segment,s,velocity})=>[id,x,z,segment,s,velocity])}
   },c.cameras)
   writeFileSync(join(out,name+'.json'),JSON.stringify({start,info,state},null,2))
   console.log(name,JSON.stringify(state.player))
   for(const view of c.cameras){
    const {png,...metrics}=await page.evaluate(draw,{view,tick:0})
    const path=join(out,name+'-'+view.id+'.png')
    if(png)writeFileSync(path,Buffer.from(png,'base64'))
    else await page.screenshot({path})
    console.log(name,view.id,JSON.stringify({...state.cameras[view.id],calls:metrics.calls,triangles:metrics.triangles}))
   }
   if(name==='summer'){
    console.log(name,'render',await page.evaluate(()=>{
     const gl=walk.renderer.getContext(),px=new Uint8Array(4),ms=[]
     for(let i=0;i<35;i++){
      const t=elapsedNow()
      walk.render()
      gl.readPixels(480,270,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
      if(i>=5)ms.push(elapsedNow()-t)
     }
     ms.sort((a,b)=>a-b)
     return {calls:walk.renderer.info.render.calls,triangles:walk.renderer.info.render.triangles,median:ms[14],p95:ms[28],resolution:[gl.drawingBufferWidth,gl.drawingBufferHeight],error:gl.getError()}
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
