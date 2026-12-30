// From source, pass a fresh external output directory. This records the shipped game only.
import {withViewBuild} from '../../../build.mjs'
import {select} from '../../../things/capture-harness/schema.mjs'
import {prime,settle,draw} from '../../../../src/things/capture-harness/browser.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {join,sep} from 'node:path'
import {mkdirSync,realpathSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const out=process.argv[2]
const parent=realpathSync(join(out,'..'))+sep
assert(!parent.startsWith(realpathSync('.')+sep),'Choose an output directory outside source')
mkdirSync(out)
const summer='2026-07-16T12:00:00-04:00'
const cases=[
 ['bench',[37.20973230972723,42.02292282666313,.8849697571206094,.78],[39,11,46],[.436,.71],summer,'Clear'],
 ['steps',[-13.2,105,-Math.PI/2,.99],[-15,8,109],[-.71,.59],summer,'Clear'],
 ['grass',[-705,-694,0,1.03],[-702,20,-690],[.56,.61],summer,'Clear']
]
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({executablePath:chromium.executablePath(),headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  for(const [name,pose,at,angles,when,sky] of cases){
   if(process.argv[3]&&!process.argv.slice(3).includes(name))continue
   const c=select('design/specs/capture-harness.md','quad')
   c.wait.push('environment-state/published')
   Object.assign(c,{ticks:1,seed:17,inputs:[],stills:[0],level:'ground',pose,when,sky,
    fixtures:{'game-clock':{instant:Date.parse(when)},'environment-state':{global:{sky,wind:[5,0]}}},
    cameras:[{id:'close',type:'player'},{id:'wide',type:'fixed',at,angles}]})
   const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto',reducedMotion:'reduce'})
   const errors=[]
   page.setDefaultTimeout(360000)
   page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
   try{
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(when),report:null}}))
    await page.addInitScript(()=>{window.elapsedNow=performance.now.bind(performance)})
    await page.addInitScript(prime,c)
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
    await page.waitForFunction(()=>{
     if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
     return window.walk?.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
    },null,{timeout:360000})
    const {fixtures,...setup}=await page.evaluate(settle,c)
    const {level,minute,sky:actual}=setup
    assert.equal(level,'ground')
    assert.equal(actual,sky)
    assert.equal(minute,720)
    const frame=async(tick,label)=>{
     // Sample only the owner under test. Unrelated capture observers may need their own fixtures.
     const state=await page.evaluate(async tick=>{
      if(tick)__take.advance(tick)
      await capture.region()
      await __take.drain()
      __take.animations(tick)
      const {p,chase,waterloo}=walk
      const {year,month,day,minute,sky}=waterloo.value
      return {player:[p.x,p.y,p.z,p.heading,chase.yaw,chase.pitch],environment:{year,month,day,minute,sky},
       eye:chase.camera.position.toArray()}
     },tick)
     const facts=await page.evaluate(()=>{
      const w=walk,{life,p,phys,terrain}=w
      const near=w.crowd.selected.filter(n=>Math.hypot(p.x-n.x,p.z-n.z)<4)
      return {blocked:w.info().blocked,surface:terrain.ground.surface(p.x,p.z),wet:phys.wet(p.x,p.z),
       near:near.length,selection:document.querySelector('#act')?.innerText,
       seat:life.seat&&[life.seat.point.x,life.seat.point.y,life.seat.point.z,life.seat.point.seat]}
     })
     console.log(JSON.stringify({name,label,setup,facts,player:state.player,environment:state.environment,eye:state.eye}))
     assert.deepEqual([state.environment.year,state.environment.month,state.environment.day,state.environment.minute,state.environment.sky],[2026,7,16,720,sky])
     if(label==='sit'){
      assert.ok(facts.seat&&Math.hypot(facts.seat[0]-36.02867085,facts.seat[2]-41.05640843)<.001,'Wrong bench slot')
     }else{
      assert.equal(facts.seat,undefined)
      assert.ok(Math.hypot(state.player[0]-pose[0],state.player[2]-pose[1])<.01,'Unexpected displacement')
     }
     for(const view of c.cameras){
      const {png,...counts}=await page.evaluate(draw,{view,tick})
      console.log(name,label,view.id,counts)
      const path=join(out,name+'-'+label+'-'+view.id+'.png')
      if(png)writeFileSync(path,Buffer.from(png,'base64'))
      else await page.screenshot({path})
     }
    }
    await frame(0,'start')
    if(name==='bench'){
     for(const [tick,label] of [[1,'sit'],[2,'stand']]){
      await page.keyboard.press('KeyE')
      await frame(tick,label)
     }
     console.log('candidate batches',await page.evaluate(()=>{
      const w=walk,ms=[]
      for(let i=0;i<110;i++){
       const t=elapsedNow()
       for(let j=0;j<100;j++)w.life.candidates(w.p,w.chase,w.rooms,w.site,w.crowd)
       if(i>=10)ms.push(elapsedNow()-t)
      }
      ms.sort((a,b)=>a-b)
      return {median:ms[49],p95:ms[94]}
     }))
    }else{
     await page.keyboard.press('KeyE')
     await frame(1,'attempt')
    }
    await page.evaluate(()=>{__take.close();capture.dispose()})
    assert.deepEqual(errors,[])
   }finally{await page.close()}
  }
 }finally{
  try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}}
 }
})
