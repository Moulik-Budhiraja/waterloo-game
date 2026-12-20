// Isolated poses at B. Deliberately no sale, marker or live inventory writes.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,realpathSync,writeFileSync} from 'node:fs'
import {resolve,join,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {recipes} from '../../../src/things/food-and-drink-items/catalogue.ts'
const arg=name=>process.argv[process.argv.indexOf(name)+1]
const id=Number(arg('--case')),out=resolve(arg('--out')),smoke=process.argv.includes('--smoke')
assert([1,2,3,4,5,6,7,8,9].includes(id))
mkdirSync(out,{recursive:true})
assert(!(realpathSync(out)+sep).startsWith(realpathSync('.')+sep))
const errors=[]
async function start(browser,url){
 const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto'})
 page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
 page.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(-1500));errors.push(m.text().slice(-200))}})
 const utc='2026-10-06T17:00:00Z'
 await page.clock.setFixedTime(new Date(utc))
 await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(utc),report:null}}))
 await page.addInitScript(()=>{
  let s=421
  Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
  localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:780}))
  const observer=new MutationObserver(()=>{
   if(window.walk&&document.body.classList.contains('ready')){walk.freeze();observer.disconnect()}
  })
  observer.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
 })
 page.setDefaultTimeout(120000)
 await page.goto(url)
 await page.waitForFunction(()=>{
  if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
  return window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&
   +getComputedStyle(document.querySelector('#loading')).opacity===0
 })
 const info=await page.evaluate(async()=>{
  if(!window.foodLab)throw Error('FoodItems not loaded '+JSON.stringify(walk.things))
  const w=walk,l=w.plan.layouts.find(l=>l.b.id===39606058),door=l.doors[0]
  w.waterloo.set({minute:780,sky:'Clear'})
  if(!await w.go(door.x,door.z,door.yaw,.14))throw Error('travel')
  const r=w.rooms.load(l,1)
  await r.ready;await document.fonts.ready
  const [x,z]=r.world(4.25,7.74),yaw=r.yaw-Math.PI/2
  w.rooms.enter(r);w.p.teleport(x,r.y,z,yaw)
  w.chase.distance=4.5;w.chase.place(yaw,.12);w.update(0,true)
  foodLab.reset()
  const {blocked,wet,y,pitch}=w.info(),gl=w.renderer.getContext()
  return {x,y,z,yaw,pitch,blocked,wet,minute:w.waterloo.value.minute,sky:w.waterloo.value.sky,
    renderer:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}
 })
 assert(!info.blocked&&!info.wet&&info.minute===780&&info.sky==='Clear')
 console.log(info)
 return {info,page}
}
async function shot(page,name,view){
 const result=await page.evaluate(view=>{
  const sample=foodLab.draw(view)
  return {sample,png:walk.renderer.domElement.toDataURL()}
 },view)
 writeFileSync(join(out,name+'.png'),Buffer.from(result.png.split(',')[1],'base64'))
 return result.sample
}
async function poses(page){
 const rows=[]
 for(const [ordinal,r] of recipes.entries()){
  const name=r.key
  try{
   await page.evaluate(async key=>{
    const promise=foodLab.stage(key)
    const timer=setInterval(()=>{
     if(foodLab.trace().events.at(-1)?.event==='retry')foodLab.clock(foodLab.trace().time+2)
    },50)
    try{await promise}finally{clearInterval(timer)}
   },name)
   let origin
   for(const [i,left] of [r.count,r.count-1,0].entries()){
    const t=1+2*i
    const row=await page.evaluate(async({left,t})=>{foodLab.clock(t);return foodLab.pose(left)},{left,t})
    rows.push(row)
    assert(row.contactGap.length===r.hands&&row.contactGap.every(mm=>mm<=.005),r.key+' surface '+row.contactGap)
    assert(row.fit.position<=.005&&row.fit.angle<=.05236&&row.fit.gap>=-.002&&row.fit.gap<=.005)
    assert(row.triangles>0&&row.triangles<=768&&row.printRegions===1)
    assert(Math.abs(row.base)<=1)
    assert.equal(row.grams,r.tare+Math.floor(r.net*left/r.count))
    if(!i){assert(row.size.every((v,k)=>Math.abs(v-r.size[k])<=1));origin=row.origin}
    if(left||!r.fold)assert(Math.hypot(...row.origin.map((v,k)=>v-origin[k]))<.001)
    if(r.key==='straw-1')assert.equal(row.pearls,[27,18,0][i])
    const prefix=name+'-'+i
    if(!smoke){
     row.frames=[]
     for(const view of ['chase','wide','detail','close'])row.frames.push(await shot(page,prefix+'-'+view,view))
     const back=await page.evaluate(()=>foodLab.draw())
     assert.deepEqual(back.eye,row.frames[0].eye)
     row.frames[0].at=0;row.frames[1].at=.25
     row.frames.push({at:.5,...back})
    }else if(!r.variant&&!i||['takeout-3','straw-1','slice-2','pint-2','hinge-1','dome-2','tub-1'].includes(name))await shot(page,prefix+'-close','close')
    if(['takeout-3','straw-1','bottle-1'].includes(name)&&!i)await shot(page,name+'-context','context')
   }
   if(ordinal%4===3)console.log('Held',ordinal+1)
   await page.evaluate(()=>foodLab.release())
  }catch(e){console.error('FAIL',name,e.message.slice(0,250));errors.push(name);continue}
 }
 await page.evaluate(()=>{foodLab.release();foodLab.fail('',1)})
 await page.evaluate(()=>foodLab.stage('bottle-1','cooler'))
 for(const [i,left] of [3,2,0].entries()){
  const row=await page.evaluate(async({left,t})=>{foodLab.clock(t);return foodLab.pose(left)},{left,t:1+2*i})
  assert(row.generation>0)
  row.frames=[]
  for(const view of ['chase','wide','detail','flight'])row.frames.push(await shot(page,'shelf-'+i+'-'+view,view))
  rows.push({...row,shelf:true})
 }
 const pair=await page.evaluate(()=>foodLab.capturePair())
 assert.deepEqual(pair.map(({at})=>at),[0,.25,.5])
 assert.deepEqual(pair[0].eye,pair[2].eye)
 const refused=await page.evaluate(async()=>{
  foodLab.release();foodLab.fail('',1.1)
  const pending=foodLab.stage('bottle-1').then(()=>null,e=>e.message)
  for(let i=0;foodLab.trace().events.at(-1).event!=='retry';i++){
   if(i>400)throw Error('expected rejection at 1.1 mm')
   await new Promise(resolve=>setTimeout(resolve,10))
  }
  foodLab.clock(2)
  return pending
 })
 assert.match(refused,/socket/)
 await page.evaluate(async()=>{
  foodLab.fail('');foodLab.actor('L');await foodLab.stage('bottle-2');foodLab.block(true)
 })
 await assert.rejects(page.evaluate(()=>foodLab.pose(3)),/blocked/)
 const extra=await page.evaluate(async()=>{foodLab.block(false);return foodLab.pose(3)})
 assert(extra.contactGap[0]<=.005)
 assert(extra.fit.gap>=-.002&&extra.fit.gap<=.005)
 await shot(page,'left-recovery','close')
 rows.push({...extra,side:'left',refused})
 return rows
}
if(id===9){
 const blender=spawn('Blender',['--background','--factory-startup','-t','1','--python-exit-code','1',
  '--python','tools/things/food-and-drink-items/carton.py','--',out],{stdio:'inherit'})
 assert.equal((await once(blender,'exit'))[0],0)
}
if(id===8&&!process.argv.includes('--views-only'))await (await import('./coverage.mjs')).audit(out)
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
  env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
  browser=await chromium.launch({channel:'chrome',headless:true,
   args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  if(id>=7){
   const {district}=await import('./district.mjs')
   return await district(id,browser,url,out)
  }
  if(id>=3){
   const {game}=await import('./game.mjs')
   return await game(id,browser,url,out)
  }
  const rows=[],info=[]
  for(const fault of id===1?['']:['stall','print','shape']){
   const state=await start(browser,url),page=state.page
   info.push(state.info)
   try{
    rows.push(...(id===1?await poses(page):await failures(page,fault)))
    await page.evaluate(()=>foodLab.dispose())
   }finally{await page.context().close()}
  }
  writeFileSync(join(out,'results.json'),JSON.stringify({info,rows,errors},null,2))
  assert.deepEqual(errors,[])
  console.log('passed',id,rows.length)
 }finally{
  try{await browser?.close()}finally{if(server.exitCode===null){server.kill();await once(server,'exit')}}
 }
})

async function failures(page,fault){
 const rows=[]
 const read=async name=>{
  const state=await page.evaluate(()=>foodLab.trace())
  assert.equal(state.room,39606058)
  rows.push({name,...state})
  return state
 }
 await page.evaluate(fault=>{
  foodLab.clock(1);foodLab.fail(fault)
  window.testServing=foodLab.stage('bottle-1').then(()=>'',e=>e.message)
 },fault)
 if(fault==='stall'){
  await page.waitForFunction(()=>foodLab.pending()===1)
  await page.evaluate(()=>foodLab.clock(9))
  const retry=await read('first timeout')
  assert.equal(retry.events.at(-1).time,9)
  assert.equal(retry.events.at(-1).reason,'timeout')
  await page.evaluate(()=>foodLab.clock(11))
  await page.waitForFunction(()=>foodLab.pending()===2)
  await page.evaluate(()=>foodLab.clock(19))
 }else{
  await page.waitForFunction(()=>foodLab.trace().events.at(-1)?.event==='retry')
  await page.evaluate(()=>foodLab.clock(3))
 }
 await page.waitForFunction(()=>foodLab.trace().events.at(-1)?.event==='unavailable')
 const message=await page.evaluate(()=>window.testServing)
 assert.match(message,fault==='stall'?/timeout/:fault==='print'?/print/:/collision|shape/)
 const failed=await read(fault)
 assert.equal(failed.draws+failed.targets,0)
 if(fault==='stall')assert.deepEqual(failed.events.map(e=>e.time),[1,9,11,19])
 await shot(page,fault+'-failed','wide')
 await page.evaluate(async()=>{
  foodLab.clock(20);foodLab.fail('')
  await foodLab.stage('bottle-1')
  await foodLab.pose(3)
  foodLab.deliver()
 })
 if(fault==='stall')await page.waitForFunction(()=>foodLab.trace().events.filter(e=>e.event==='stale').length===2)
 const ready=await read('restored')
 assert.equal(ready.draws,1);assert.equal(ready.targets,1)
 await shot(page,fault+'-restored','close')
 await page.evaluate(()=>{foodLab.release();foodLab.release()})
 const end=await read('released')
 assert.equal(end.draws+end.targets,0)
 assert.equal(end.events.filter(e=>e.event==='released').length,1)
 return rows
}
