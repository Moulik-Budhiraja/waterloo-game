// From the source root, pass a new scratch directory outside source.
// Adapted from the road geometry replay. Inspect two University intersections and the Ring stops in one isolated build.
import {withViewBuild} from '../../../build.mjs'
import {prime,settle} from '../../../../src/things/capture-harness/browser.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {realpathSync,writeFileSync} from 'node:fs'
import {join,sep} from 'node:path'
import assert from 'node:assert/strict'

const out=realpathSync(process.argv[2])
if((out+sep).startsWith(realpathSync('.')+sep))throw Error('Use external output')
const path=[430,-208,-Math.atan(2),.22],back=[498,-247,Math.PI-Math.atan(2),.22]
const north=[37.79,678.37,-.395,.22],south=[51.32,602.14,Math.PI-.395,.22]
const ring=[154.014225,153.961296,-.425687982,.24],other=[198.167608,84.230578,2.422905156,.24]
const c={seed:713,when:'2026-10-06T13:00:00-04:00',sky:'Clear',pose:path,
 fixtures:{'ground-surfaces':{}},wait:['ground-surfaces/ready']}
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,PORT:'0',HOST:'127.0.0.1'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const url=(await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Server stopped')})]))[0].toString().match(/http:.+\//)[0]
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal']})
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
  const errors=[]
  page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
  await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
  await page.addInitScript(()=>window.realNow=performance.now.bind(performance))
  await page.addInitScript(prime,c)
  await page.goto(url+'?qa',{timeout:180000})
  await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:180000})
  console.log(JSON.stringify(await page.evaluate(settle,c)))
  for(const [name,pose,h] of [['Eastbound',path],['Westbound',back],['Cross',path,48],['North',north],['South',south],['Channels',north,60],['High',north,150],['Ring',ring],['Reverse',other],['Loop',ring,45]]){
   const {png,...row}=await page.evaluate(async({pose,h,name})=>{
    const w=walk,cam=w.chase.camera,q=w.groundQA
    if(!await w.go(...pose))throw Error('Rejected '+name)
    await w.terrain.loadStart(pose[0],pose[1],410)
    w.update(0,true)
    await q.settled()
    await __take.drain()
    const {x,y,z,blocked,wet,yaw,pitch}=w.info()
    const points=pose[1]>0&&pose[0]>100?[[x,z],[174,118],[187.312255,113.736992],[161.032021,138.483561],[186.975012,97.025794]]:
     pose[0]<100?[[x,z],[46,640],[20.63,651.34],[53.65,666.89],[69.07,634.25],[25,647],[58,660],[67,640],[26.41,655.76]]:
     [[x,z],[464.15,-227.13],[463.7,-226.84],[463.99,-227.16],[451.675789,-256],[451.300345,-256.690333]]
    const samples=points.map(([u,v])=>{
     const {hit,height,code,sound}=q.probe(u,v)
     return [u,v,height,hit?.y,hit?.part,code,sound]
    })
    if(h){
     const [u,v,e]=samples[1]
     cam.position.set(u,e+h,v+h/2)
     cam.lookAt(u,e,v)
     w.gfx.sky.position.copy(cam.position)
    }
    const gl=w.renderer.getContext(),pixel=new Uint8Array(4),times=[]
    for(let i=0;i<25;i++){
     const start=realNow()
     w.render()
     gl.readPixels(480,270,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
     if(i>=5)times.push(realNow()-start)
    }
    times.sort((a,b)=>a-b)
    const {calls,triangles}=w.renderer.info.render
    const png=w.renderer.domElement.toDataURL().split(',')[1]
    return {name,sky:w.waterloo.value.sky,minute:w.waterloo.value.minute,x,y,z,blocked,wet,yaw,pitch,eye:cam.position.toArray(),fov:cam.fov,ms:[times[9],times[18]],calls,triangles,samples,error:gl.getError(),png}
   },{pose,h,name})
   console.log(JSON.stringify(row))
   writeFileSync(join(out,name+'.png'),Buffer.from(png,'base64'))
   assert.ok(!row.blocked&&!row.wet&&!row.error&&Math.hypot(row.x-pose[0],row.z-pose[1])<.001)
  }
  await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pagehide')))
  await page.close()
  assert.deepEqual(errors,[])
 }finally{
  try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill('SIGTERM');await done}}
 }
})
