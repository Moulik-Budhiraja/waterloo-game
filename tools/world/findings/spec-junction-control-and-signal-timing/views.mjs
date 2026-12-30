// From source, pass an empty external directory. Uses the same isolation and poses as spec-intersection-layouts.
import {withViewBuild} from '../../../build.mjs'
import {prime,settle} from '../../../../src/things/capture-harness/browser.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {realpathSync,writeFileSync} from 'node:fs'
import {join,sep} from 'node:path'
import assert from 'node:assert/strict'

const out=realpathSync(process.argv[2])
assert(!(out+sep).startsWith(realpathSync('.')+sep))
const views=[
 ['Phillip',[430,-208,-Math.atan(2),.22],[498,-247,Math.PI-Math.atan(2),.22],[464.15,-227.13,48],[471.516351,-238.060138]],
 ['Westmount',[37.79,678.37,-.395,.22],[51.32,602.14,Math.PI-.395,.22],[46,640,60],[20.63,651.34],[53.65,666.89],[69.07,634.25]],
 ['Caroline',[1349.6,640.77,-2.14,.2],[1377.6,629.04,1.35,.2],[1357.2,633.1,54],[1356.19,601.68],[1375.14,654.26]]
]
const c={seed:713,when:'2026-10-06T13:00:00-04:00',sky:'Clear',pose:views[0][1],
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
  await page.waitForFunction(()=>window.walk?.navigation?.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:180000})
  console.log(JSON.stringify(await page.evaluate(settle,c)))
  for(const [take,[site,a,b,target,...points]] of [...views,views[0]].entries()){
   for(const [index,pose] of [a,b,a].entries()){
    const rush=take===3
    const {png,...row}=await page.evaluate(async({pose,target,points,index,rush,site})=>{
     const w=walk,cam=w.chase.camera,q=w.groundQA
     const minute=rush?1020:780,sky=rush?'Rain':'Clear'
     w.waterloo.set({minute,sky})
     if(!await w.go(...pose))throw Error('Rejected '+site)
     await w.terrain.loadStart(pose[0],pose[1],410)
     w.update(0,true)
     await q.settled()
     await __take.drain()
     const {x,y,z,blocked,wet,yaw,pitch}=w.info()
     const samples=[[x,z],target,...points].map(([u,v])=>{
      const {hit,height,code}=q.probe(u,v)
      return [u,v,height,hit?.part,code]
     })
     if(index===2){
      const [u,v,e]=samples[1],h=target[2]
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
     return {name:site+index+(rush?'Rain':''),sky:w.waterloo.value.sky,minute:w.waterloo.value.minute,x,y,z,blocked,wet,yaw,pitch,eye:cam.position.toArray(),fov:cam.fov,ms:[times[9],times[18]],calls,triangles,samples,error:gl.getError(),png}
    },{pose,target,points,index,rush,site})
    console.log(JSON.stringify(row))
    writeFileSync(join(out,row.name+'.png'),Buffer.from(png,'base64'))
    assert.ok(!row.blocked&&!row.wet&&!row.error&&Math.hypot(row.x-pose[0],row.z-pose[1])<.001)
    assert.equal(row.minute,rush?1020:780)
    assert.equal(row.sky,rush?'Rain':'Clear')
   }
  }
  await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pagehide')))
  await page.close()
  assert.deepEqual(errors,[])
 }finally{
  try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill('SIGTERM');await done}}
 }
})
