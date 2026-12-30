// Adapted from the elm survey. Supply a new absolute sibling output path.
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
const when='2026-07-16T12:00:00-04:00',sky='Clear'
const pose=[693.3,468.5,0,-.14]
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
  const near=await page.evaluate(()=>[...walk.woods.grid.around(694.88,465.07,20)]
   .filter(t=>Math.hypot(t.x-694.88,t.z-465.07)<16)
   .map(({row,x,y,z,h,type,variant,sx,sz})=>({row,x,y,z,h,type,variant,sx,sz})))
  console.log(JSON.stringify({start,near}))
  const target=near.find(t=>t.x===694.88&&t.z===465.07)
  assert.equal(target.h,4.35)
  const {x,y,z}=target
  c.cameras.push({id:'wide',type:'fixed',at:[x,y+12,z+16],angles:[0,.55]},
   {id:'ring',type:'fixed',at:[x,y+1.3,z+.55],angles:[0,0]},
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
  for(const md of ['07-16','10-15','11-02','01-15']){
   const instant=Date.parse('2026-'+md+'T12:00:00'+(['11-02','01-15'].includes(md)?'-05:00':'-04:00'))
   const result=await page.evaluate(async t=>{
    walk.clockQA.pin(t,'Clear')
    walk.update(0,true)
    await __take.drain()
    const s=walk.phenologyQA.service,now=s.current()
    const {cover,K,D}=s.plant('katsura',now)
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
   assert.equal(result.cover,({'07-16':1,'10-15':1,'11-02':.5,'01-15':0})[md])
   for(const view of c.cameras){
    if(md!=='07-16'&&['ring','high'].includes(view.id))continue
    const {png,calls,triangles}=await page.evaluate(draw,{view,tick:0})
    const path=join(out,md+'-'+view.id+'.png')
    if(png)writeFileSync(path,Buffer.from(png,'base64'))
    else await page.screenshot({path})
    console.log(view.id,view.at??state.camera,calls,triangles)
   }
  }
  // Detached historical reads keep the game date and all camera fixtures fixed.
  const events=await page.evaluate(()=>{
   const s=walk.phenologyQA.service
   const keys=['yellowwood','katsura','hannas-heart','amur-maackia','hardy-rubber-tree','zelkova','wireless','black-gum','sweetgum','magnolia','cucumbertree','fringetree','seven-son-flower']
   const conflict=s.identify({latin:'Chionanthus virginicus',common:'Skyline Locust'})
   const raw=s.identify({latin:'Heptacodium miconoides',common:'Seven-son Flower'})
   const remove=s.register('specialty-survey',[{base:'seven-son-flower',key:'late',name:'Seven-son survey',
    aliases:[],showy:true,flowers:[[[9,8],[9,15],[9,22]]]}])
   try{
    const key='specialty-survey/late',epoch=md=>Date.parse('2026-'+md+'T12:00:00-04:00')
    return {profiles:keys.map(k=>s.profile(k).key),conflict,raw,
     flowers:['09-08','09-15','09-22'].map(md=>s.plant(key,s.at(epoch(md))).flower),
     leafTotal:s.between('katsura',1792080000000,1793638800000).leaf,
     removed:s.plant('katsura',s.at(epoch('07-16')),{removed:true}).cover}
   }finally{remove()}
  })
  console.log('calendar probes',events)
  assert.equal(events.profiles.length,13)
  assert.equal(events.conflict.conflict,true)
  assert.deepEqual(events.flowers,[0,1,0])
  assert.equal(events.leafTotal,.5)
  assert.equal(events.removed,0)
  await page.evaluate(()=>{__take.close();capture.dispose()})
  assert.deepEqual(errors,[])
 }finally{
  try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}}
 }
})
