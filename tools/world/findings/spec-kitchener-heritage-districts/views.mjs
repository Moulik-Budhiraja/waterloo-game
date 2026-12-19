import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {createRequire} from 'node:module'
const {chromium}=createRequire(process.cwd()+'/package.json')('playwright-core')
const {withGame}=await import(process.cwd()+'/tools/world/findings/eit-exit-frame-height/view.mjs')
let poses=[[8833.63,9021.96,-3.12307],[4787.71,1621.32,-2.11125],[3734.19,2819.29,-.31905],[3943.76,3608.37,2.41411],[3686.23,2803.45,1.25175],[246.28,-244.24,-1.15]]
const folder=process.argv[2]
if(!folder)throw Error('Specify an empty output directory outside source')
await withGame(folder,async out=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',out],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'}})
 let browser
 try{
 const url=(await once(server.stdout,'data'))[0].toString().match(/http:.+\//)[0]+'?qa'
 browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']})
 const p=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
 p.on('pageerror',e=>console.error(e))
 await p.route('**/conditions',r=>r.fulfill({status:200,json:{clock:Date.parse('2026-10-06T16:00:00Z'),report:null}}))
 await p.route('**/core.js',r=>r.fulfill({path:process.cwd()+'/node_modules/three/build/three.core.js',contentType:'text/javascript'}))
 await p.addInitScript(()=>{localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:720}));let ob=new MutationObserver(()=>{if(window.walk&&document.body.classList.contains('ready')){walk.freeze();ob.disconnect()}});ob.observe(document,{subtree:true,attributes:true,attributeFilter:['class']});let s=17;Math.random=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);Date.now=()=>Date.parse('2026-10-06T16:00:00Z')})
 await p.goto(url);await p.waitForSelector('body.ready',{timeout:60000})
 await p.waitForFunction(()=>getComputedStyle(document.querySelector('#loading')).opacity==='0')
 await p.evaluate(()=>{walk.freeze();walk.waterloo.skew=0;walk.waterloo.set({sky:'Clear',minute:720})})
 for(const [i,pose] of poses.entries()){
  for(const mode of ['normal','wide','flight']){
  console.log(i,mode,await p.evaluate(async({pose,mode})=>{
   const [x,z,yaw]=pose, w=walk,c=w.chase.camera
   w.controls.clear();await w.go(x,z,yaw,.06);await w.terrain.loadStart(x,z,410);while(w.terrain.pending.size)await Promise.all(w.terrain.pending.values());w.update(0,true)
   if(mode!=='normal'){const h=mode==='wide'?28:240;c.position.set(x,w.p.y+h,z);c.lookAt(x-18*Math.sin(yaw),w.p.y,z-18*Math.cos(yaw));c.updateMatrixWorld();w.gfx.sky.position.copy(c.position)}
   w.render();const a=w.info(); w.render(); const b=w.info()
   return [a.x,a.z,a.y,a.blocked,a.wet,w.waterloo.value.minute,w.waterloo.value.sky,a.calls,a.triangles,b.calls,b.triangles,c.position.toArray().map(v=>+v.toFixed(2))]
  },{pose,mode}))
  await p.screenshot({path:folder+'/pose'+i+mode+'.jpg',quality:75})
  }
 }
 }finally{try{await browser?.close()}finally{server.kill('SIGTERM')}}
})
