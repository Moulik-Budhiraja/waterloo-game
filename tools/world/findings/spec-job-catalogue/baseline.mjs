// From source run node tools/world/findings/spec-job-catalogue/baseline.mjs ../proof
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
const consumers=load().filter(i=>i.deps.includes('job-catalogue')).map(i=>i.id).sort()
const rows=[]
const people=JSON.parse(readFileSync('public/assets/population.json')).people
const counts={people:people.length,shifts:people.filter(p=>p.shift).length,overnight:people.filter(p=>p.shift?.[1]>1440).length,activities:consumers.filter(id=>id.startsWith('job-')&&id!=='job-search-and-hiring').length,consumers:consumers.length}
console.log(counts)
await withGame(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
   env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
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
   await page.evaluate(async()=>{await walk.go(-22.71,39.35,1.54,.14);walk.update(0,true)})
   for(const wide of [false,true]){
    const row=await page.evaluate(wide=>{
     const c=walk.chase.camera
     if(wide){c.position.set(-19.7,9.2,37.9);c.lookAt(-24.45,8.15,38.69);c.fov=76;c.updateProjectionMatrix();c.updateMatrixWorld(true)}
     walk.render()
     const {x,y,z,inside,blocked,wet,calls,triangles}=walk.info()
     const people=walk.homes.town.people
     const jas=people.find(r=>r.id==='p0054')
     const cash=walk.city.state.data.cash,item=jas.shift
     if(!walk.rooms.active.ready || walk.city.workers!==people) throw Error('missing room or roster')
     const stats={x,y,z,inside,level:walk.rooms.active.level,blocked,wet,calls,triangles,cash,item,minute:walk.waterloo.value.minute,sky:walk.waterloo.value.sky,fov:c.fov}
     if(wide){
      const batches=[]
      for(let b=0;b<=5;b++){
       const t=performance.now()
       let sum=0
       for(let j=0;j<100000;j++)sum+=people[j%people.length].shift?.[0]??0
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
    assert.equal(row.level,2)
    assert.equal(row.cash,45)
    assert.deepEqual(row.item,[840,1320])
   }

  }
  assert.deepEqual(errors,[])
  writeFileSync(resolve(out,'baseline.json'),JSON.stringify({counts,consumers,rows},null,2)+'\n')
 }finally{try{await browser?.close()}finally{server.kill()}}
})
