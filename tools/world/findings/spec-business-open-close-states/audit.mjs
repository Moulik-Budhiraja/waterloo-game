// From source, run node tools/world/findings/spec-business-open-close-states/audit.mjs ../survey
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {withGame} from '../eit-exit-frame-height/view.mjs'
import {prepare} from './prepare.mjs'
import {load} from '../../wishlist.mjs'
const data=id=>JSON.parse(readFileSync('public/assets/'+id+'.json','utf8'))
const {blocks,shops,date}=data('campus')
const sites=blocks.filter(b=>b.shop||b.visit)
const counts={date,blocks:blocks.length,shops:shops.length,ids:new Set(shops.map(s=>s.id)).size,
  visited:blocks.filter(b=>b.visit).length,both:blocks.filter(b=>b.shop&&b.visit).length,
  sites:sites.length,entries:sites.reduce((n,b)=>n+(b.entries?.length||0),0),
  consumers:load().filter(i=>i.deps.includes('business-open-close-states')).map(i=>i.id).sort()}
console.log(counts)
if(!process.argv[2])process.exit(0)
const out=resolve(process.argv[2]),rows=[]
assert(out!==resolve('.')&&!out.startsWith(resolve('.')+sep),'Keep captures outside source')
mkdirSync(out,{recursive:true})
await withGame(out,async root=>{
 await prepare(root)
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
  env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
  const errors=[]
  page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
  page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,250))})
  const instant=new Date('2026-12-18T07:59:59Z')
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
  await page.waitForFunction(()=>{if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent);return window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0},null,{timeout:180000})
  await page.evaluate(async()=>{await document.fonts.ready;walk.clockQA.pin(Date.parse('2026-12-18T07:59:59Z'),'Clear');await walk.go(376.5,-244.87,-1.1088,.16);walk.update(0,true)})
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
     const stats={tables:stage==='door'?[]:window.seatCase.tables().map(g=>[g.key,g.places.length,g.places.filter(p=>p.occupied).length,g.height]),x,y,z,inside,blocked,wet,calls,triangles,textures,minute:w.waterloo.value.minute,sky:w.waterloo.value.sky,fov:c.fov,eye:c.position.toArray(),atTill:w.city.atTill(),label:w.city.tillLabel(),cash:w.city.state.data.cash}
     w.render()
     stats.after=[w.info().calls,w.info().triangles]
     return stats
    },{wide,stage})
    console.log(stage,wide,row)
    rows.push({stage,wide,...row})
    await page.screenshot({path:resolve(out,stage+(wide?'-wide':'')+'.png')})
    assert.equal(row.sky,'Clear')
    assert(Math.abs(row.minute-(179+59/60))<1e-6)
    assert.equal(row.wet,false)
    if(stage==='till'){
      assert.equal(row.tables.length,6)
      assert.equal(row.tables.reduce((sum,g)=>sum+g[1],0),28)
    }
    assert.equal(row.blocked,false)
    assert.equal(row.atTill,stage==='till')
    await page.evaluate(()=>{const c=walk.chase.camera;c.fov=56;c.updateProjectionMatrix();walk.update(0,true)})
   }
  }
  writeFileSync(resolve(out,'baseline.json'),JSON.stringify({counts,rows,errors},null,2)+'\n')
  assert.deepEqual(errors,[])
 }finally{try{await browser?.close()}finally{server.kill()}}
})
