// From source, run node tools/world/findings/spec-business-hours-and-staffing/audit.mjs ../survey
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {withGame} from '../eit-exit-frame-height/view.mjs'
import {load} from '../../wishlist.mjs'
const data=id=>JSON.parse(readFileSync('public/assets/'+id+'.json','utf8'))
const {blocks,shops,date}=data('campus'),{people}=data('population')
const sites=blocks.filter(b=>b.shop||b.visit)
const workers=people.filter(p=>/^shop\d+$/.test(p.work))
const counts={date,blocks:blocks.length,shops:shops.length,ids:new Set(shops.map(s=>s.id)).size,
  visited:blocks.filter(b=>b.visit).length,both:blocks.filter(b=>b.shop&&b.visit).length,
  sites:sites.length,entries:sites.reduce((n,b)=>n+(b.entries?.length||0),0),
  workers:workers.length,withShift:workers.filter(p=>p.shift).length,workplaces:new Set(workers.map(p=>p.work)).size,
  plaza:shops.findIndex(s=>s.id===39606010),assigned:workers.filter(p=>p.work==='shop4').map(p=>[p.id,p.shift]),
  consumers:load().filter(i=>i.deps.includes('business-hours-and-staffing')).map(i=>i.id).sort()}
console.log(counts)
if(!process.argv[2])process.exit(0)
const out=resolve(process.argv[2]),rows=[]
mkdirSync(out,{recursive:true})
await withGame(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
  env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
  const errors=[]
  page.on('pageerror',e=>errors.push(String(e)))
  const instant=new Date('2026-12-17T15:59:59Z')
  await page.clock.setFixedTime(instant)
  await page.route('**/conditions',r=>r.fulfill({json:{clock:+instant,report:null}}))
  await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
  await page.addInitScript(()=>{
    let s=12345
    Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
    localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
    const raf=requestAnimationFrame.bind(window)
    window.requestAnimationFrame=f=>raf(t=>{if(window.walk)walk.freeze();f(t)})
  })
  await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
  await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:90000})
  await page.evaluate(async()=>{await document.fonts.ready;await walk.go(376.5,-244.87,-1.1088,.16);walk.update(0,true)})
  for(const stage of ['door','till']){
   if(stage==='till')await page.evaluate(async()=>{
     const w=walk,r=w.rooms.load(w.plan.layouts.find(l=>l.b.id===39606010),1)
     await r.ready
     w.rooms.enter(r);w.p.teleport(382.68852,r.y,-245.32957,-1.29234)
     w.chase.place(-1.29234,.14);w.update(0,true)
   })
   for(const wide of [false,true]){
    const row=await page.evaluate(({wide,stage})=>{
     const w=walk,c=w.chase.camera
     if(wide){
      if(stage==='door'){c.position.set(369,12,-242);c.lookAt(379,10,-244)}
      else {c.position.set(380,10.7,-244);c.lookAt(384,9.5,-245.5)}
      c.fov=76;c.updateProjectionMatrix();c.updateMatrixWorld(true)
     }
     w.render()
     const {x,y,z,inside,blocked,wet,calls,triangles,textures}=w.info()
     const stats={x,y,z,inside,blocked,wet,calls,triangles,textures,minute:w.waterloo.value.minute,sky:w.waterloo.value.sky,fov:c.fov,eye:c.position.toArray(),atTill:w.city.atTill(),label:w.city.tillLabel(),cash:w.city.state.data.cash}
     if(wide&&stage==='till'){
      const batches=[]
      for(let b=0;b<=5;b++){
       const t=performance.now()
       let sum=0
       for(let j=0;j<100000;j++)if(w.city.tillLabel())sum++
       batches.push([performance.now()-t,sum])
      }
      stats.batches=batches
     }
     w.render()
     stats.after=[w.info().calls,w.info().triangles]
     return stats
    },{wide,stage})
    console.log(stage,wide,row)
    rows.push({stage,wide,...row})
    await page.screenshot({path:resolve(out,stage+(wide?'-wide':'')+'.jpg'),quality:92})
    assert.equal(row.sky,'Clear')
    assert.equal(row.blocked,false)
    assert.equal(row.atTill,stage==='till')
    await page.evaluate(()=>{const c=walk.chase.camera;c.fov=56;c.updateProjectionMatrix();walk.update(0,true)})
   }
  }
  const film=[],trace=[]
  await page.evaluate(()=>{walk.waterloo.set({minute:660,sky:'Clear'});walk.update(0,true);walk.render()})
  for(let i=0;i<=45;i++){
    if(i===1)await page.keyboard.down('e')
    if(i===3)await page.keyboard.up('e')
    const row=await page.evaluate(()=>{
      const w=walk
      w.render()
      return [w.city.state.data.cash,w.life.product,w.life.motion,w.city.atTill(),w.waterloo.value.minute]
    })
    trace.push(row)
    if(i===0||JSON.stringify(row)!==JSON.stringify(trace[i-1]))console.log('frame',i,row)
    film.push(await page.screenshot({quality:90,type:'jpeg'}))
    await page.evaluate(()=>walk.update(1/30))
  }
  writeFileSync(resolve(out,'purchase-30fps.mjpeg'),Buffer.concat(film))
  const recovery=trace.findIndex((r,i)=>i>1&&!r[2])
  for(const i of new Set([0,1,2,3,recovery-1,recovery]))if(film[i])writeFileSync(resolve(out,'frame'+i+'.jpg'),film[i])
  console.log({recovery})
  assert.equal(trace[0][0],45)
  assert(trace.slice(1).every(r=>r[0]===33&&r[1]==='bowl'))
  assert(recovery>1)
  await page.evaluate(async()=>{await walk.go(376.5,-244.87,-1.1088,.16);walk.update(0,true)})
  const path=[]
  for(const key of ['w','s']){
   await page.keyboard.down(key)
   await page.evaluate(()=>{for(let i=0;i<45;i++)walk.update(1/24)})
   await page.keyboard.up(key)
   path.push(await page.evaluate(()=>{
    for(let i=0;i<9;i++)walk.update(1/24)
    walk.render()
    const {x,y,z,inside}=walk.info()
    return [x,y,z,inside,walk.rooms.active?.l.b.id]
   }))
  }
  console.log({path})
  assert.equal(path[0][4],39606010)
  assert.equal(path[1][4],undefined)
  assert.deepEqual(errors,[])
  writeFileSync(resolve(out,'baseline.json'),JSON.stringify({counts,rows,trace,path},null,2)+'\n')
 }finally{try{await browser?.close()}finally{server.kill()}}
})
