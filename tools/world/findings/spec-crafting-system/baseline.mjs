// From source run node tools/world/findings/spec-crafting-system/baseline.mjs ../proof
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {withGame} from '../eit-exit-frame-height/view.mjs'
import {pack} from '../../../things/world-streaming/pack.mjs'
import {load} from '../../wishlist.mjs'
const out=resolve(process.argv[2])
mkdirSync(out,{recursive:true})
const consumers=load().filter(i=>i.deps.includes('crafting-system')).map(i=>i.id).sort()
assert.equal(consumers.length,17)
const rows=[]
const keys=Array.from({length:300},(_,i)=>'result/'+i)
await withGame(out,async root=>{
 pack(root)
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
   env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
  page.on('pageerror',console.error)
  page.on('console',m=>{if(m.type()==='error') console.error(m.text().slice(0,500))})
  page.on('response',r=>{if(r.status()>=400) console.error(r.status(),r.url())})
  const date=new Date('2026-12-19T17:00:00Z')
  await page.clock.setFixedTime(date)
  await page.route('**/conditions',r=>r.fulfill({json:{clock:+date,report:null}}))
  await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
  await page.addInitScript(()=>{
    let s=12345
    Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
    localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:720}))
    const watcher=new MutationObserver(()=>{
      if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watcher.disconnect()}
    })
    watcher.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
  })
  for(const stage of ['before','reload']){
   if(stage==='before')await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
   else await page.reload()
   await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:90000})
   await page.evaluate(async()=>{walk.clockQA.pin(1797699600000,'Clear');await walk.go(-22.71,39.35,1.54,.14);await walk.rooms.active.ready;walk.update(0,true)})
   for(const wide of [false,true]){
    const row=await page.evaluate(({wide,keys})=>{
     const c=walk.chase.camera
     if(wide){c.position.set(-19.7,9.2,37.9);c.lookAt(-24.45,8.15,38.69);c.fov=76;c.updateProjectionMatrix();c.updateMatrixWorld(true)}
     walk.render()
     const {x,y,z,inside,blocked,wet,calls,triangles}=walk.info()
     const point=c.position.clone().set(-23.51,7.888,39.35).project(c)
     const error=Math.hypot(point.x*480,point.y*270)
     const {cash,item}=walk.city.state.data
     const stats={error,depth:point.z,x,y,z,inside,level:walk.rooms.active.level,blocked,wet,calls,triangles,cash,item,textures:walk.info().textures,ready:walk.things.ready,minute:walk.waterloo.value.minute,sky:walk.waterloo.value.sky,fov:c.fov}
     if(wide){
      const batches=[],catalogue=new Map(keys.map(k=>[k,k]))
      for(let b=0;b<=5;b++){
       const t=performance.now()
       let sum=0
       for(let j=0;j<100000;j++)sum+=Number(catalogue.get(keys[j%keys.length])===keys[j%keys.length])
       batches.push([performance.now()-t,sum])
      }
      walk.render()
      Object.assign(stats,{batches,after:[walk.info().calls,walk.info().triangles]})
     }
     return stats
    },{wide,keys})
    console.log(stage,wide,row)
    rows.push({stage,wide,...row})
    await page.screenshot({path:resolve(out,stage+(wide?'-wide':'')+'.jpg')})
    assert.equal(row.level,2)
    assert.equal(row.inside,'Dana Porter Library')
    assert.deepEqual([row.x,row.y,row.z],[-22.71,6.788,39.35])
    if(!wide)assert.ok(row.error<=135 && Math.abs(row.depth)<=1)
    else assert.ok(row.batches.every(([,hits])=>hits===100000))
    assert.ok(row.ready && row.minute===720 && row.sky==='Clear' && !row.blocked && !row.wet)
   }
  }
  console.log(consumers.length,consumers)
  writeFileSync(resolve(out,'baseline.json'),JSON.stringify({consumers,rows},null,2)+'\n')
 }finally{try{await browser?.close()}finally{server.kill()}}
})
