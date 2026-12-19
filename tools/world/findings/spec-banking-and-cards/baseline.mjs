// From source run node tools/world/findings/spec-banking-and-cards/baseline.mjs ../proof
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {withGame} from '../eit-exit-frame-height/view.mjs'
import {load} from '../../wishlist.mjs'
const out=resolve(process.argv[2])
mkdirSync(out,{recursive:true})
const consumers=load().filter(i=>i.deps.includes('banking-and-cards')).map(i=>i.id).sort()
const data=name=>JSON.parse(readFileSync('public/assets/'+name+'.json','utf8'))
const {shops,blocks,date}=data('campus')
const people=data("population").people
const counts={ages:[0,13,18].map((m,i)=>people.filter(x=>x.age>=m&&x.age<[13,18,200][i]).length),date,shops:shops.filter(s=>/bank|cibc|credit union|\batm\b/i.test(s.name)),blocks:blocks.filter(s=>/bank|cibc|credit union|\batm\b/i.test(s.name)),residents:data('population').people.length}
console.log(counts,consumers)
const rows=[]
await withGame(out,async root=>{
 (await import("../../../things/world-streaming/pack.mjs")).pack(root)
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
   env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
  page.on('pageerror',console.error)
  page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log(m.text().slice(0,300))})
  page.on('response',r=>{if(r.status()>=400)console.log(r.status(),r.url())})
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
   await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:60000}).catch(async e=>{console.log(await page.evaluate(()=>[!!window.walk,document.body.className,document.body.innerText.slice(0,500)]));throw e})
   await page.evaluate(async()=>{
     await walk.go(-258.4074,-228.9661,1.4466,.12)
     const r=walk.rooms.load(walk.plan.layouts.find(l=>l.b.ref==='SLC'),0)
     walk.rooms.enter(r)
     const [x,z]=r.world(-7.81,-9.73)
     walk.p.teleport(x,r.y,z,1.4466)
     walk.chase.place(1.4466,.12)
     await r.ready
     walk.update(0,true)})
   for(const wide of [false,true]){
    const row=await page.evaluate(wide=>{
     const c=walk.chase.camera
     if(wide){const r=walk.rooms.active,[u,v]=r.world(-6,-6),[a,b]=r.world(-10,-11);c.position.set(u,r.y+2.62,v);c.lookAt(a,r.y+1.4,b);c.fov=76;c.updateProjectionMatrix();c.updateMatrixWorld(true)}
     walk.render()
     const {x,y,z,inside,blocked,wet,calls,triangles}=walk.info()
     const {cash,item}=walk.city.state.data
     const stats={camera:c.position.toArray(),x,y,z,inside,level:walk.rooms.active.level,blocked,wet,calls,triangles,cash,item,minute:walk.waterloo.value.minute,sky:walk.waterloo.value.sky,fov:c.fov}
     if(wide){
      const batches=[]
      for(let b=0;b<=5;b++){
       const t=performance.now()
       let sum=0
       for(let j=0;j<100000;j++)sum+=Math.round(walk.city.state.data.cash*100)
       batches.push([performance.now()-t,sum])
      }
      walk.render()
      Object.assign(stats,{batches,after:[walk.info().calls,walk.info().triangles]})
     }
     return stats
    },wide)
    console.log(stage,wide,row)
    rows.push({stage,wide,...row})
    await page.screenshot({path:resolve(out,stage+(wide?'-wide':'')+'.jpg')})
    assert.equal(row.level,0)
    assert.equal(row.cash,stage==='before'?45:42)
    if(stage==='reload')assert.equal(row.item.left,3)
   }
   if(stage==='before')assert.ok(await page.evaluate(()=>walk.city.state.purchase('coffee')))
  }
  writeFileSync(resolve(out,'baseline.json'),JSON.stringify({counts,consumers,rows},null,2)+'\n')
 }finally{try{await browser?.close()}finally{server.kill()}}
})
