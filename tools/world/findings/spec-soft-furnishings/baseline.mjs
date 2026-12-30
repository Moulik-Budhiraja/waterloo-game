// Existing controls only. Run from source with Node 24 and an external output folder.
import {withViewBuild} from '../../../build.mjs'
import {load} from '../../wishlist.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {readFileSync,writeFileSync,realpathSync,existsSync} from 'node:fs'
import {join,sep} from 'node:path'
import assert from 'node:assert/strict'
const out=realpathSync(process.argv[2])
assert(!(out+sep).startsWith(realpathSync('.')+sep))
const {blocks}=JSON.parse(readFileSync('public/assets/campus.json'))
const report={blocks:blocks.length,city:blocks.filter(b=>b.city).length,
  consumers:load().filter(i=>i.deps.includes('soft-furnishings')).map(i=>i.id),
  installed:['room-furnishing-generator','residential-window-family','beds-and-bedroom-furniture','sofas-and-armchairs','soft-furnishings'].filter(id=>existsSync('src/things/'+id+'/thing.ts'))}
console.log(report)
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
  browser=await chromium.launch({channel:'chromium',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  for(const mode of ['room','day','night']){
   const room=mode==='room',night=mode==='night'
   const sky=night?'Rain':'Clear',minute=night?1260:room?720:780
   const clock=Date.parse(room?'2026-12-19T17:00:00Z':night?'2026-10-07T01:00:00Z':'2026-10-06T17:00:00Z')
   const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:'America/Toronto'})
   page.setDefaultTimeout(240000)
   const errors=[]
   page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
   await page.clock.setFixedTime(new Date(clock))
   await page.route('**/conditions',r=>r.fulfill({json:{clock,report:null,stale:false}}))
   await page.addInitScript(({seed,sky,minute})=>{
    Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
    localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky,minute}))
    const observer=new MutationObserver(()=>{
     if(document.body?.classList.contains('ready')&&window.walk){walk.freeze();observer.disconnect()}
    })
    observer.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
   },{seed:room?12345:37,sky,minute})
   await page.goto(url,{waitUntil:'domcontentloaded'})
   await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
   const setup=await page.evaluate(async({room,sky,minute})=>{
    const w=walk
    w.freeze();w.controls.clear()
    await document.fonts.ready
    w.waterloo.set({sky,minute})
    let id,level
    if(room){
     await w.go(-392,73,0,.3)
     const layout=w.plan.layouts.find(l=>l.b.ref==='RSH'),r=w.rooms.load(layout,1)
     await r.ready
     w.rooms.enter(r)
     w.p.teleport(-379.511470,r.y,81.553753,-.836163)
     w.chase.place(-.836163,.23)
     id=layout.b.id;level=r.level
    }else{
     if(!await w.go(-243.36,556.05,-.6246,-.08))throw Error('Arrival failed')
     await w.terrain.loadStart(-243.36,556.05,410)
     while(w.terrain.pending.size)await Promise.all(w.terrain.pending.values())
     id=w.plan.data.blocks.find(b=>b.id===222365343).id
    }
    w.update(0,true)
    await w.materialQA.settled()
    return [id,level,w.waterloo.value.sky,w.waterloo.value.minute]
   },{room,sky,minute})
   assert.deepEqual(setup,[room?440380006:222365343,room?1:undefined,sky,minute])
   if(room)await page.waitForFunction(()=>walk.scene.getObjectByName('WashPlate')&&walk.furnitureQA)
   for(const subject of room?['plain','bed','sofa']:[mode]){
    if(room&&subject!=='plain')await page.evaluate(async kind=>{
     const w=walk,f=w.furnitureQA
     f.reset();w.p.teleport(-379.511470,w.rooms.active.y,81.553753,-.836163)
     w.chase.place(-.836163,.23);w.update(0,true)
     await f.stage(kind);f.record()
    },subject)
    for(const view of room?['follow','wide']:['follow','wide','detail','flight']){
     const r=await page.evaluate(({room,view})=>{
      const w=walk,c=w.chase.camera,old=c.clone(),shown=w.avatar.model.visible
      if(view==='wide'&&room){
       w.avatar.model.visible=true
       c.position.set(-382.157532,5.499,81.264962);c.lookAt(-378.769394,4.559,80.883438);c.fov=68
      }else if(view==='wide'){c.position.set(-252,13,566);c.lookAt(-240,6,550)}
      if(view==='detail'){c.position.set(-243.8,6.5,550.7);c.lookAt(-243.1,6.55,548.84)}
      if(view==='flight'){c.position.set(-243.36,202,556.05);c.rotation.set(-Math.PI/2,-.6246,0,'YXZ')}
      c.updateProjectionMatrix();c.updateMatrixWorld()
      w.render();w.render()
      const {x,y,z,blocked,inside,calls,triangles,yaw,pitch}=w.info()
      const result={x,y,z,blocked,inside,calls,triangles,yaw,pitch,eye:c.position.toArray(),fov:c.fov,
       png:w.renderer.domElement.toDataURL().split(',')[1]}
      w.avatar.model.visible=shown;c.copy(old);c.updateMatrixWorld()
      return result
     },{room,view})
     const key=subject+'-'+view
     writeFileSync(join(out,key+'.png'),Buffer.from(r.png,'base64'))
     delete r.png
     report[key]={setup,...r}
     console.log(key,JSON.stringify(r))
    }
   }
   await page.close()
   assert.deepEqual(errors,[])
  }
  writeFileSync(join(out,'baseline.json'),JSON.stringify(report,null,2))
 }finally{await browser?.close();server.kill()}
})
