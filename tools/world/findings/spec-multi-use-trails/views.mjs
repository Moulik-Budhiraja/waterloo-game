// From the source root, pass a new scratch directory outside source.
// TRAIL_CHROME=chromium selects the Playwright browser instead of system Chrome.
import {withViewBuild} from '../../../build.mjs'
import {prime,settle} from '../../../../src/things/capture-harness/browser.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {realpathSync} from 'node:fs'
import {join,sep} from 'node:path'
import assert from 'node:assert/strict'

const out=realpathSync(process.argv[2])
if((out+sep).startsWith(realpathSync('.')+sep))throw Error('Use external output')
const path=[608.48,233.49,Math.atan2(13.74,-11.28),.35],laurel=[830.36,325.40,Math.atan2(-23.5,-28.42),.35]
const c={seed:713,when:'2026-10-06T13:00:00-04:00',sky:'Clear',pose:path,
 fixtures:{'ground-surfaces':{}},wait:['ground-surfaces/ready']}
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,PORT:'0',HOST:'127.0.0.1'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const url=(await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Server stopped')})]))[0].toString().match(/http:.+\//)[0]
  browser=await chromium.launch({channel:process.env.TRAIL_CHROME||'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal']})
  const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1})
  const errors=[]
  page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
  await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
  await page.addInitScript(()=>window.realNow=performance.now.bind(performance))
  await page.addInitScript(prime,c)
  await page.goto(url+'?qa',{timeout:180000})
  await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:180000})
  console.log(JSON.stringify(await page.evaluate(settle,c)))
  for(const [name,pose] of [['West',path],['Laurel',laurel]]){
   for(const [view,h] of [['Forward',0],['Reverse',0],['Wide',30],['Flight',150]]){
    const row=await page.evaluate(async({pose,h,view})=>{
     const w=walk,q=w.groundQA
     if(view==='Reverse')pose[2]+=Math.PI
     if(!await w.go(...pose))throw Error('Travel failed')
     w.update(0,true)
     await q.settled()
     await __take.drain()
     const {x,y,z,blocked,wet,yaw,pitch}=w.info(),cam=w.chase.camera
     if(h){
      cam.position.set(x,y+h,z+h/2)
      cam.lookAt(x,y,z)
      cam.updateMatrixWorld()
     }
     const eye=q.pose('clone')
     const gl=w.renderer.getContext(),pixel=new Uint8Array(4),times=[]
     for(let i=0;i<25;i++){
      const start=realNow()
      w.render()
      gl.readPixels(720,450,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
      if(i>=5)times.push(realNow()-start)
     }
     times.sort((a,b)=>a-b)
     const {calls,triangles}=w.renderer.info.render
     const probes=[-4,-2.1,-2,-1.5,0,1.5,2,2.1,4].map(d=>{
      const {hit,code,height,sound,grass}=q.probe(x+d*Math.cos(yaw),z-d*Math.sin(yaw))
      return [d,height,hit?.part,code,sound,grass]
     })
     return {x,y,z,yaw,pitch,eye,blocked,wet,fov:cam.fov,ms:[times[9],times[18]],calls,triangles,error:gl.getError(),probes}
    },{pose,h,view})
    console.log(JSON.stringify({name,view,...row}))
    await page.screenshot({path:join(out,name+view+'.png')})
    assert.ok(!row.blocked&&!row.wet&&!row.error)
   }
  }
  await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pagehide')))
  await page.close()
  assert.deepEqual(errors,[])
 }finally{
  try{await browser?.close()}finally{if(server.exitCode===null){server.kill('SIGTERM');await once(server,'exit')}}
 }
})
