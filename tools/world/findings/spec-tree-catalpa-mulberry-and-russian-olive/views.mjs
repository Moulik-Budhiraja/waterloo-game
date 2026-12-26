// Adapted from the specialty tree view survey. Supply a fresh sibling path.
// Use the ordinary view build or the project's external staged-view binding.
import {withViewBuild} from '../../../build.mjs'
import {select} from '../../../things/capture-harness/schema.mjs'
import {prime,settle,draw} from '../../../../src/things/capture-harness/browser.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve,join,dirname} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const out=resolve(process.argv[2])
assert.equal(dirname(out),dirname(process.cwd()))
mkdirSync(out)
const c=select('design/specs/capture-harness.md','quad')
const when='2026-07-18T12:00:00-04:00',sky='Clear'
const pose=[956.8,-239.5,0,-.16]
Object.assign(c,{ticks:1,seed:17,inputs:[],stills:[0],level:'ground',pose,when,sky,
 fixtures:{'game-clock':{instant:Date.parse(when)},'environment-state':{global:{sky,wind:[0,0]}},
 'seasonal-phenology':{march:0,september:0}},
 cameras:[{id:'close',type:'player'}]})
c.wait.push('environment-state/published')
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto',reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>errors.push(String(e)))
  await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
  await page.addInitScript(prime,c)
  await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
  await page.waitForFunction(()=>{
   if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
   return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
  },null,{timeout:110000})
  const start=await page.evaluate(settle,c)
  const near=await page.evaluate(()=>[...walk.woods.grid.around(958.53,-243.83,20)]
   .filter(t=>Math.hypot(t.x-958.53,t.z+243.83)<16)
   .map(({row,x,y,z,h,type,variant,sx,sz})=>({row,x,y,z,h,type,variant,sx,sz})))
  console.log(JSON.stringify({start,near}))
  const target=near.find(t=>t.x===958.53&&t.z===-243.83)
  assert.equal(target.h,12.62)
  const {x,y,z}=target
  const walkHit=await page.evaluate(()=>walk.terrain.ground.surfaces.groundAt(961,-244.83))
  assert.equal(walkHit.part,'line-1521')
  console.log('walk',walkHit)
  c.cameras.push({id:'wide',type:'fixed',at:[x,y+16,z+22],angles:[0,.55]},
   {id:'ring',type:'fixed',at:[x,y+1.3,z+.55],angles:[0,0]},
   {id:'path',type:'fixed',at:[961,walkHit.y+.75,-244.83],angles:[0,Math.PI/2]},
   {id:'high',type:'fixed',at:[x,545,z],angles:[0,Math.PI/2]})
  // Sample this site directly. The global observer can reject unrelated adapter values.
  const state=await page.evaluate(async views=>{
   await capture.region()
   await __take.drain()
   __take.animations(0)
   const seed=__take.seed
   for(const v of views)if(v.at)await __take.region(v.id,v.at[0],v.at[2])
   await __take.drain()
   __take.seed=seed
   const {p,chase,crowd,traffic,environmentQA,phenologyQA}=walk
   const {instant,sky,wind}=environmentQA.at({x:p.x,y:p.y+1,z:p.z})
   return {seed,instant,sky,wind,season:phenologyQA.service.current(),
    player:[p.x,p.y,p.z,p.heading,chase.yaw,chase.pitch],camera:chase.camera.position.toArray(),
    people:crowd.selected.map(({id,x,y,z,a,action,route})=>[id,x,y,z,a,action,route?.tag,route?.phase,route?.time]),
    vehicles:traffic.visible.map(({id,x,z,segment,s,velocity})=>[id,x,z,segment,s,velocity])}
  },c.cameras)
  assert.equal(state.instant,Date.parse(when))
  assert.equal(state.sky,sky)
  console.log('conditions',state.instant,state.wind,state.sky,state.season)
  writeFileSync(join(out,'state.json'),JSON.stringify(state))
  console.log('player',state.player)
  for(const md of ['07-18','06-19','10-15','01-15','07-19']){
   const instant=Date.parse('2026-'+md+'T12:00:00'+(md==='01-15'?'-05:00':'-04:00'))
   const result=await page.evaluate(async t=>{
    walk.clockQA.pin(t,'Clear')
    walk.update(0,true)
    await __take.drain()
    const s=walk.phenologyQA.service,now=s.current()
    const {cover,K,D}=s.plant('catalpa',now)
    const {sky,wind,instant}=walk.environmentQA.at({x:walk.p.x,y:walk.p.y+1,z:walk.p.z})
    return {instant,sky,wind,cover,K,D,offset:now.autumn,calendar:now.instant,
     spring:now.spring}
   },instant)
   console.log(md,result)
   assert.equal(result.instant,instant)
   assert.equal(result.calendar,instant)
   assert.equal(result.sky,'Clear')
   assert.deepEqual(result.wind,[0,0])
   assert.equal(result.offset,0)
   assert.equal(result.spring,0)
   assert.equal(result.cover,({'07-18':1,'06-19':1,'10-15':1,'07-19':1,'01-15':0})[md])
   for(const view of c.cameras){
    if(md!=='07-18'&&['ring','high'].includes(view.id))continue
    const {png,calls,triangles}=await page.evaluate(draw,{view,tick:0})
    const path=join(out,md+'-'+view.id+'.png')
    if(png)writeFileSync(path,Buffer.from(png,'base64'))
    else await page.screenshot({path})
    console.log(view.id,view.at??state.camera,calls,triangles)
   }
  }
  const receptors=await page.evaluate(({x,z})=>{
   const index=walk.terrain.ground.surfaces
   const parts={}
   for(let i=-16;i<=16;i++)for(let j=-16;j<=16;j++){
    const hit=index.groundAt(x+i/4,z+j/4)
    if(!hit)continue
    const {part,code,y}=hit,d=Math.hypot(i,j)/4
    if(!parts[part]||parts[part].d>d)parts[part]={code,x:hit.x,y,z:hit.z,d}
   }
   return parts
  },{x,z})
  console.log('receivers',receptors)
  const data=await page.evaluate(()=>{
   const s=walk.phenologyQA.service,epoch=md=>Date.parse('2026-'+md+'T12:00:00-04:00')
   const cal=(k,md,c)=>s.plant(k,s.at(epoch(md)),c)
   return {catalpa:['06-12','06-19','06-26'].map(md=>cal('catalpa',md).flower),
    mulberry:['07-18','07-19','07-25'].map(md=>cal('white-mulberry',md).seeds[0]),
    defaultShield:cal('white-shield','10-15').seedAvailable,
    shield:cal('white-shield','10-15',{fertility:'nonfruiting'}).seedAvailable,
    osage:cal('osage-orange','10-15').release,olive:cal('russian-olive','10-15').release,
    juvenile:cal('white-mulberry','07-18',{juvenile:true}).seedAvailable}
  })
  console.log('calendar',data)
  assert.deepEqual(data.catalpa,[0,1,0])
  assert.deepEqual(data.mulberry,[0,1/7,1])
  assert(!data.shield&&!data.juvenile)
  await page.evaluate(()=>{__take.close();capture.dispose()})
  assert.deepEqual(errors,[])
 }finally{
  try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}}
 }
})
