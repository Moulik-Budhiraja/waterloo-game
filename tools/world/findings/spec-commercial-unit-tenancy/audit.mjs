// From source: node tools/world/findings/spec-commercial-unit-tenancy/audit.mjs ../proof
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {withGame} from '../eit-exit-frame-height/view.mjs'
import {load} from '../../wishlist.mjs'
const out=resolve(process.argv[2])
mkdirSync(out,{recursive:true})
const data=id=>JSON.parse(readFileSync('public/assets/'+id+'.json','utf8'))
const {blocks,shops,date}=data('campus'),{people}=data('population')
const rows=[]
const counts={date,blocks:blocks.length,shops:shops.length,ids:new Set(shops.map(s=>s.id)).size,
 names:new Set(shops.map(s=>s.name)).size,unmatched:shops.filter(s=>blocks.filter(b=>b.id===s.id).length!==1).length,
 lester:shops.filter(s=>s.id>2100280100&&s.id<=2100280116).map(s=>[s.id,s.name]).sort(),
 entries:blocks.filter(b=>[2100280106,2100280105].includes(b.id)).map(b=>[b.name,b.entries]),
 job:people.filter(p=>p.work==='shop106').map(p=>[p.id,p.shift,p.duty]),offset:shops[106].name}
const consumers=load().filter(i=>i.deps.includes('commercial-unit-tenancy')).map(i=>i.id).sort()
console.log(counts,consumers.length)
await withGame(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
   env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
  page.on('pageerror',console.error)
  const instant=new Date('2026-09-17T21:03:00Z')
  await page.clock.setFixedTime(instant)
  await page.route('**/conditions',r=>r.fulfill({json:{clock:+instant,report:null}}))
  await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
  await page.addInitScript(()=>{
    let s=12345
    Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
    localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
    const watcher=new MutationObserver(()=>{
      if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watcher.disconnect()}
    })
    watcher.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
  })
  for(const stage of ['before','reload']){
   if(stage==='before')await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
   else await page.reload()
   await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:90000})
   await page.evaluate(async()=>{await walk.go(505.5,-601.5,-1.074,-.08);walk.chase.distance=2.7;walk.chase.place(-1.074,-.08);walk.update(0,true)})
   for(const wide of [false,true]){
    const row=await page.evaluate(wide=>{
     const c=walk.chase.camera
     if(wide){c.position.set(498,19,-594);c.lookAt(510,15.65,-601);c.fov=72;c.updateProjectionMatrix();c.updateMatrixWorld(true)}
     walk.render()
     const {x,y,z,inside,blocked,wet,calls,triangles,textures}=walk.info()
     const stats={x,y,z,inside,blocked,wet,calls,triangles,textures,minute:walk.waterloo.value.minute,sky:walk.waterloo.value.sky,fov:c.fov,eye:c.position.toArray(),elapsed:walk.p.elapsed}
     if(wide){
      const list=walk.plan.data.shops,byId=new Map(list.map(p=>[p.id,p.name]))
      const batches=[]
      for(let b=0;b<=5;b++){
       const t=performance.now()
       let sum=0
       for(let j=0;j<100000;j++){const p=list[j%list.length];if(byId.get(p.id)===p.name)sum++}
       batches.push([performance.now()-t,sum])
      }
      walk.render()
      Object.assign(stats,{batches,after:[walk.info().calls,walk.info().triangles]})
     }
     return stats
    },wide)
    console.log(stage,wide,row)
    rows.push({stage,wide,...row})
    await page.screenshot({path:resolve(out,stage+(wide?'-wide':'')+'.png')})
    assert.equal(row.minute,1023)
    assert.equal(row.sky,'Clear')
    assert.equal(row.blocked,false)
   }
  }
  writeFileSync(resolve(out,'baseline.json'),JSON.stringify({counts,consumers,rows},null,2)+'\n')
 }finally{try{await browser?.close()}finally{server.kill()}}
})
