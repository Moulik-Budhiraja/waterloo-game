// Node 24, from the source root, with an empty external directory.
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {realpathSync,writeFileSync,readdirSync} from 'node:fs'
import {join,sep} from 'node:path'
import assert from 'node:assert/strict'

const out=realpathSync(process.argv[2])
assert(!(out+sep).startsWith(realpathSync('.')+sep)&&!readdirSync(out).length)
await withViewBuild(out,async root=>{
const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
let browser
try{
 const [line]=await once(server.stdout,'data')
 browser=await chromium.launch({channel:'chromium',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
 const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
 const errors=[]
 page.on('pageerror',e=>errors.push(String(e)))
 const epoch=Date.parse('2026-10-06T17:00:00Z')
 await page.clock.setFixedTime(new Date(epoch))
 await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null,stale:false}}))
 await page.addInitScript(()=>{
  let s=37;Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
  localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:780}))
  const raf=requestAnimationFrame.bind(window)
  window.requestAnimationFrame=f=>raf(t=>{window.walk?.freeze();f(t)})
 })
 await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
 await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:120000})
 const start=await page.evaluate(async()=>{
  const w=walk;w.freeze();w.controls.clear();await document.fonts.ready
  if(!await w.go(-740.1,241.18,.68,-.14))throw Error('go')
  await w.terrain.loadStart(-740.1,241.18,410)
  w.update(0,true);await Promise.all([...w.terrain.pending.values()]);w.update(0,true)
  window.C=w.chase.camera.clone()
  return [w.info(),w.waterloo.value.sky,w.waterloo.value.minute,[...w.arch.live.keys()].some(l=>l.b.id===221151711)]
 })
 console.log(start)
 assert.deepEqual(start.slice(1),['Clear',780,true])
 assert(!start[0].blocked&&!start[0].wet&&Math.abs(start[0].y-5.8522)<.001)
 for(const name of ['C','W','F','S','C2']){
  let {data,...rest}=await page.evaluate(n=>{
   const w=walk,c=w.chase.camera,r=w.renderer
   c.copy(window.C)
   if(n==='W'){c.position.set(-733,20,258);c.lookAt(-747,9,234)}
   if(n==='S'){c.position.set(-755,7.25,217);c.lookAt(-752.805,6.5,221.925)}
   if(n==='F'){c.position.set(-750,200,229);c.rotation.set(-Math.PI/2,.44518,0,'YXZ')}
   c.updateProjectionMatrix();c.updateMatrixWorld()
   const a=r.info.autoReset;r.info.autoReset=false;r.info.reset()
   try{w.render();w.render();return {info:w.info(),data:r.domElement.toDataURL(),eye:c.position.toArray(),fov:c.fov}}
   finally{r.info.autoReset=a}
  },name)
  console.log(name,JSON.stringify(rest));writeFileSync(join(out,name+'.png'),Buffer.from(data.split(',')[1],'base64'))
 }
 assert.deepEqual(errors,[])
}finally{try{await browser?.close()}finally{server.kill('SIGTERM')}}
})
