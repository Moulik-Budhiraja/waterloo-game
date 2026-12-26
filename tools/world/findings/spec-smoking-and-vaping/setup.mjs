import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,realpathSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'

// Run from the game root with a prepared local view build. This checks poses only.
const [root,out]=process.argv.slice(2)
if(!root||!out)throw Error('Expected VIEW_ROOT NEW_OUTPUT_DIRECTORY')
if((realpathSync(resolve(out,'..'))+sep).startsWith(realpathSync('.')+sep))throw Error('Keep captures outside source')
mkdirSync(out)
const server=spawn(process.execPath,['tools/server.mjs','--view-root',resolve(root)],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
let browser
try{
 const [line]=await once(server.stdout,'data')
 const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
 browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']})
 const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto'})
 const utc='2026-10-06T17:00:00Z'
 await page.clock.setFixedTime(new Date(utc))
 await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(utc),report:null,stale:false}}))
 await page.addInitScript(()=>{
  let s=37
  Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
  localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:780}))
  const watch=new MutationObserver(()=>{if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watch.disconnect()}})
  watch.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
 })
 page.setDefaultTimeout(90000)
 await page.goto(url)
 await page.waitForFunction(()=>window.walk&&walk.things.ready&&walk.avatar.body&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0)
 for(const id of [39606058,39606016,0]){
  const info=await page.evaluate(async id=>{
   const w=walk,l=w.plan.layouts.find(l=>l.b.id===id),d=l?.doors[0]
   await document.fonts.ready
   w.waterloo.set({sky:'Clear',minute:780})
   const a=d?.yaw??2.45,s=Math.sin(a),c=Math.cos(a)
   const pose=d?[d.x+8*s,d.z+8*c,a,.26]:[17.65,66.70,a,.38]
   if(!await w.go(...pose))throw Error('Travel failed '+pose)
   w.controls.clear()
   w.update(0,true)
   const {x,y,z,inside,blocked,wet}=w.info()
   const points=Array.from({length:15},(_,j)=>{
    const u=x-(j-3)*.55*s,v=z-(j-3)*.55*c,h=w.phys.height(u,v)
    return [j,u,h,v,w.phys.blocked(u,h+.2,v),w.phys.wet(u,v)]})
   const {year,month,day,minute,sky}=w.waterloo.value
   const cam=w.chase.camera,orig=cam.clone(),frames=[]
   for(const [key,dist,side,up] of [['C',0,0,0],['W',6,7,5],['S',2,3,1.5],['F',0,0,96]]){
    cam.copy(orig)
    if(key!=='C'){
     cam.position.set(x+dist*s+side*c,y+up,z+dist*c-side*s)
     cam.lookAt(x-2*s,y+1,z-2*c)
     cam.updateMatrixWorld(true)}
    const stats=[]
    for(let j=0;j<2;j++){w.render();const {calls,triangles,textures}=w.info();stats.push([calls,triangles,textures])}
    frames.push({key,eye:cam.position.toArray(),fov:cam.fov,stats,data:w.renderer.domElement.toDataURL('image/jpeg',.93).split(',')[1]})
   }
   cam.copy(orig);cam.updateMatrixWorld(true)
   const env=w.environmentQA,envData=[]
   if(!env)throw Error('Missing environment QA')
   for(const [celsius,e] of [[15,0],[0,4],[-5,8],[5,3.99],[5.01,7.99],[-5,25]]){
    env.capture({celsius,wind:[e,0],precipitation:'none',sky:'Clear'});env.refresh()
    const v=env.current();envData.push([v.celsius,v.wind,v.sky]);env.release()}
   return {id,name:l?.b.name,door:d&&[d.x,d.z,d.yaw],pose,x,y,z,inside,blocked,wet,year,month,day,minute,sky,points,frames,envData}
  },id)
  for(const f of info.frames??[]){writeFileSync(resolve(out,id+f.key+'.jpg'),Buffer.from(f.data,'base64'));delete f.data}
  console.log(JSON.stringify(info))
 }
}finally{await browser?.close();server.kill()}
