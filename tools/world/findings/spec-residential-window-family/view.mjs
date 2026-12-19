// From source, pass an existing external output directory. This audits the original wall only.
import {withGame} from '../eit-exit-frame-height/view.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {realpathSync,readFileSync,writeFileSync,readdirSync} from 'node:fs'
import {join,sep} from 'node:path'
import assert from 'node:assert/strict'
const out=realpathSync(process.argv[2])
assert(!(out+sep).startsWith(realpathSync('.')+sep))
const {blocks}=JSON.parse(readFileSync('public/assets/campus.json'))
const byStyle={}
for(const b of blocks)if(b.city)byStyle[b.city.style]=(byStyle[b.city.style]||0)+1
const items=readdirSync('design/wishlist').filter(f=>f.endsWith('.json')).flatMap(f=>JSON.parse(readFileSync('design/wishlist/'+f)))
const users=items.filter(i=>i.deps.includes('residential-window-family')).map(i=>i.id)
console.log(blocks.length,new Set(blocks.map(b=>b.id)).size,blocks.filter(b=>b.city).length,byStyle,users.length,users)
await withGame(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  for(const sky of ['Clear','Rain']){
   const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:'America/Toronto'})
   const errors=[]
   page.on('pageerror',e=>errors.push(String(e)))
   const minute=sky==='Clear'?780:1260
   const epoch=Date.parse('2026-10-06T'+(minute/60)+':00:00-04:00')
   await page.clock.setFixedTime(new Date(epoch))
   await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
   await page.addInitScript(state=>{
    let s=37
    Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
    localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify(state))
    const raf=requestAnimationFrame.bind(window)
    window.requestAnimationFrame=f=>raf(t=>{window.walk?.freeze();f(t)})
   },{sky,minute})
   await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
   await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:90000})
   console.log(await page.evaluate(async()=>{
    const w=walk
    w.freeze();w.controls.clear()
    await document.fonts.ready
    if(!await w.go(-243.36,556.05,-.6246,-.08))throw Error('Arrival failed')
    await w.terrain.loadStart(-243.36,556.05,410)
    while(w.terrain.pending.size)await Promise.all(w.terrain.pending.values())
    w.update(0,true)
    window.original=w.chase.camera.clone()
    const {sky,minute}=w.waterloo.value
    const info=w.renderer.info,reset=info.reset.bind(info)
    let calls=0,triangles=0
    info.reset=()=>{calls+=info.render.calls;triangles+=info.render.triangles;reset()}
    window.draw=()=>{
     reset();calls=triangles=0;w.render()
     return {calls:calls+info.render.calls,triangles:triangles+info.render.triangles}
    }
    const grades=[]
    for(const u of [-.7,0,.7])for(const v of [0,.4,.8]){
     const t=Math.hypot(18.2,13.12)
     grades.push(w.plan.terrain.at(-239.85+((u-4)*18.2-v*13.12)/t,551.18+((u-4)*13.12+v*18.2)/t))
    }
    return {sky,minute,grades,info:w.info(),house:w.plan.data.blocks.find(b=>b.id===222365343)}
   }))
   for(const name of ['normal','wide','flight','detail','well']){
    const result=await page.evaluate(name=>{
     const w=walk,c=w.chase.camera
     c.copy(window.original)
     if(name==='wide'){c.position.set(-252,13,566);c.lookAt(-240,6,550)}
     if(name==='flight'){c.position.set(-243.36,202,556.05);c.rotation.set(-Math.PI/2,-.6246,0,'YXZ')}
     if(name==='detail'){c.position.set(-243.8,6.5,550.7);c.lookAt(-243.1,6.55,548.84)}
     if(name==='well'){c.position.set(-244,6,550);c.lookAt(-243.1,4.5,548.84)}
     c.updateProjectionMatrix();c.updateMatrixWorld()
     draw()
     return {eye:c.position.toArray(),fov:c.fov,counts:draw(),png:w.renderer.domElement.toDataURL()}
    },name)
    writeFileSync(join(out,sky+name+'.png'),Buffer.from(result.png.split(',')[1],'base64'))
    delete result.png
    console.log(name,result)
   }
   await page.close()
   assert.deepEqual(errors,[])
  }
 }finally{
  try{await browser?.close()}finally{server.kill('SIGTERM')}
 }
})
