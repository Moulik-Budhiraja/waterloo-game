// From source run node tools/world/findings/spec-employers-and-workplaces/audit.mjs ../proof
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {load} from '../../wishlist.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {chromium} from 'playwright-core'
import {withGame} from '../eit-exit-frame-height/view.mjs'
import {working} from '../../../../src/household.ts'
const out=resolve(process.argv[2])
mkdirSync(out,{recursive:true})
const data=id=>JSON.parse(readFileSync('public/assets/'+id+'.json','utf8'))
const {people}=data('population'),{shops,blocks}=data('campus')
const countBy=key=>Object.fromEntries(Object.entries(Object.groupBy(people,p=>p[key])).map(([k,v])=>[k,v.length]))
const counts={people:people.length,work:countBy('work'),shift:countBy('shift'),duty:countBy('duty'),
 scheduled:people.filter(p=>p.shift&&p.shift[0]<=1023&&p.shift[1]>1023).length,
 blocks:blocks.length,shops:shops.length,keys:new Set(shops.map(p=>p.id)).size,
 shop106:people.filter(p=>p.work==='shop106').map(p=>[p.id,p.shift]),
 nowTea:shops.find(s=>s.id===2100280106).name,wrongIndex:shops[106].name}
counts.effective=[1023,1029,1030].map(time=>people.filter(p=>working({time},p)).length)
counts.overnight=[1319,1320,1799,1800].map(time=>people.filter(p=>p.shift?.[0]===1320&&working({time},p)).length)
assert.deepEqual(counts.effective,[279,279,278])
assert.deepEqual(counts.overnight,[0,307,307,0])
assert.deepEqual(counts.shop106,[['p0004',[840,1260]]])
assert.equal(counts.nowTea,'Now Tea')
const consumers=load().filter(i=>i.deps.includes('employers-and-workplaces')).map(i=>i.id).sort()
console.log(counts,consumers.length)
const rows=[]
await withGame(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
   env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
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
   await page.evaluate(async()=>{await document.fonts.ready;await walk.go(505.5,-601.5,-1.074,-.08);walk.chase.distance=2.7;walk.chase.place(-1.074,-.08);walk.update(0,true)})
   for(const wide of [false,true]){
    const row=await page.evaluate(wide=>{
     const c=walk.chase.camera
     if(wide){c.position.set(498,19,-594);c.lookAt(510,15.65,-601);c.fov=72;c.updateProjectionMatrix();c.updateMatrixWorld(true)}
     walk.render()
     const {x,y,z,inside,blocked,wet,calls,triangles,textures}=walk.info()
     const stats={visible:walk.homes.actors[3].group.visible,position:walk.homes.actors[3].group.position.toArray(),same:walk.homes.town.people===walk.city.workers,bea:walk.homes.town.people[3].work,people:walk.city.workers.length,x,y,z,inside,blocked,wet,calls,triangles,textures,minute:walk.waterloo.value.minute,sky:walk.waterloo.value.sky,fov:c.fov,eye:c.position.toArray(),elapsed:walk.p.elapsed}
     if(wide){
      const list=walk.homes.town.people.filter(p=>p.shift),byId=new Map(list.map(p=>[p.id,p]))
      const batches=[]
      for(let b=0;b<=5;b++){
       const t=performance.now()
       let sum=0
       for(let j=0;j<100000;j++){const p=list[j%list.length];if(byId.get(p.id)===p)sum++}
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
    assert.deepEqual(errors,[])
    assert.ok(row.visible && row.same && !row.wet)
    assert.ok(Math.abs(row.y-13.85)<0.001)
    assert.equal(row.bea,'shop106')
    assert.equal(row.minute,1023)
    if(wide)assert.ok(row.batches.every(([,hits])=>hits===100000))
    assert.equal(row.sky,'Clear')
    assert.equal(row.blocked,false)
   }
  }
  writeFileSync(resolve(out,'baseline.json'),JSON.stringify({counts,consumers,rows},null,2)+'\n')
 }finally{try{await browser?.close()}finally{server.kill()}}
})
