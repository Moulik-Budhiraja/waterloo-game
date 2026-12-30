// Use a fresh output directory outside source and one location per process (E, R, P or D).
import {withViewBuild} from '../../../build.mjs'
import {select} from '../../../things/capture-harness/schema.mjs'
import {prime,settle,draw} from '../../../../src/things/capture-harness/browser.mjs'
import {lakeCrossings} from '../../../../src/park-lake-plan.ts'
import {villas} from '../../../../src/west-villa-plan.ts'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve,join,sep} from 'node:path'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const map=JSON.parse(readFileSync('public/assets/campus.json'))
const bridges=map.streets.filter(s=>s.bridge&&!s.sky)
console.log({date:map.date,tiles:new Set(map.tiles).size,blocks:map.blocks.length,streets:map.streets.length,
  villaBays:villas.flatMap(v=>v.bays).length,bridges:bridges.length,deckLevels:lakeCrossings.length,areas:map.areas.length,
  types:[...new Set(bridges.map(s=>s.type))].sort().map(t=>[t,bridges.filter(s=>s.type===t).length])})
if(process.argv[2]==='--counts')process.exit(0)
const dir=resolve(process.argv[2])
assert(!dir.startsWith(process.cwd()+sep))
mkdirSync(dir)
const c=select('design/specs/capture-harness.md','quad')
Object.assign(c,{ticks:2,inputs:[],stills:[0],level:'ground',sky:'Clear',when:'2026-01-15T13:00:00-05:00',seed:17})
assert.ok(['E','R','P','D'].includes(process.argv[3]),'Pass E, R, P or D after the output path')
const rows=[
  ['E',[165.0124,-371.311,1.4,.16],[169.0124,13.002,-366.311],[.59,.47]],
  ['R',[76,-300,.68,.32],[76,34,-285],[0,1.107149]],
  ['P',[30.577515,-50.409903,-.08,.27],[33,10,-48],[.34,.78]],
  ['D',[960,474,.812,.24],[960,14,484],[0,1.08]]
]
await withViewBuild(dir,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto'})
    const errors=[]
    page.on('pageerror',e=>errors.push(String(e)))
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
    await page.addInitScript(prime,c)
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
    },null,{timeout:120000})
    for(const [id,pose,at,angles] of rows){
      if(process.argv[3]!==id)continue
      const start=await page.evaluate(settle,{...c,pose})
      console.log(id,start)
      const views=[c.cameras[0],{id:'wide',type:'fixed',at,angles}]
      if(id==='P')views.push({id:'shoe',type:'fixed',at:[29.8,4.65,-55.1],angles:[-2.334,.58]})
      if(id==='E')views.push({id:'high',type:'fixed',at:[165.0124,126.002,-356.311],angles:[0,1.44]})
      for(const rain of id==='E'?[false,true]:[false]){
        const label=id+(rain?'Glaze':'Clear')
        const probes=await page.evaluate(async({id,rain})=>{
          const env=walk.environmentQA
          env.release()
          walk.waterloo.set({sky:rain?'Rain':'Clear',minute:780})
          const global={wind:[0,0],celsius:rain?-2:0,humidityPct:100,precipitation:rain?'freezingRain':'none',rateMmH:rain?4:0}
          await capture.prepare({'environment-state':{global}},17)
          env.refresh()
          walk.update(0,true)
          await __take.drain()
          await capture.prepare({'surface-weather-layer':{row:rain?'Glaze':'Clear'}},17)
          await capture.ready(['environment-state/published','surface-weather-layer/committed'])
          const points=id==='E'?[[165.0124,-371.311],[160.98249,-378.7517],[164,-371.311]]:
            id==='P'?[[30.8727304,-54.0723981],[30.6494033,-54.5197514]]:
            id==='R'?[-2,0,2,4,6,8,10,12].flatMap(d=>[-1,0,1].map(t=>[76-d*Math.sin(.68)+t*Math.cos(.68),-300-d*Math.cos(.68)-t*Math.sin(.68)])):[[960,474,'deck-2'],[960,474]]
          return {env:env.current(),points:points.map(([x,z,level='ground'])=>{
            const hit=walk.plan.terrain.surfaces.groundAt(x,z,level)
            if(!hit)return null
            const {y,part,normal,code}=hit
            return {hit,sample:walk.surfaceWeatherQA.probe({x,y,z,level,part,normal,code}),feel:walk.groundFeel.at({x,y,z})}
          })}
        },{id,rain})
        const frame=await page.evaluate(async views=>{
          await capture.region()
          for(const v of views)if(v.at)await __take.region(v.id,v.at[0],v.at[2])
          await __take.drain()
          __take.animations(0)
          return {eye:walk.chase.camera.position.toArray(),info:walk.info(),seed:__take.seed}
        },views)
        const stats={}
        for(const view of views){
          const {png,...counts}=await page.evaluate(draw,{view,tick:0})
          stats[view.id]=counts
          const path=join(dir,label+'-'+view.id+'.png')
          if(png)writeFileSync(path,Buffer.from(png,'base64'))
          else await page.screenshot({path})
        }
        console.log(label,probes.points.map(p=>p&&[p.hit.part,p.hit.code,p.sample?.E,p.sample?.ice,p.feel.kind]),stats)
        writeFileSync(join(dir,label+'.json'),JSON.stringify({start,probes,frame,stats},null,2)+'\n')
      }
      if(id==='R'){
        const car=await page.evaluate(async pose=>{
          const lab=walk.bodyLab,h=walk.handling
          walk.environmentQA.release()
          await lab.reset(pose,17)
          lab.traceSteps(false)
          walk.waterloo.set({sky:'Clear',minute:780})
          const global={wind:[0,0],celsius:0,humidityPct:100,precipitation:'none',rateMmH:0}
          await capture.prepare({'environment-state':{global}},17)
          walk.environmentQA.refresh()
          await capture.ready(['environment-state/published'])
          h.place({id:'ice-car',row:'sedan',speed:4,yaw:.68,seat:true})
          h.script('ice-car',[[0,1,{brake:1}]])
          lab.advance(1,60)
          h.start()
          const start=h.read('ice-car')
          lab.advance(.5,60)
          const after=h.read('ice-car')
          h.clear()
          return {start,after}
        },pose)
        writeFileSync(join(dir,'car.json'),JSON.stringify(car,null,2)+'\n')
        console.log('car',car.start.speed,car.after.speed,car.after.wheels.map(w=>w.load))
      }
      if(id==='E'){
        const runs=await page.evaluate(async pose=>{
          const results=[]
          for(const ice of [0,1]){
            const env=walk.environmentQA,q=walk.groundFeel
            env.release()
            walk.waterloo.set({sky:'Clear',minute:780})
            const global={wind:[0,0],celsius:0,humidityPct:100,precipitation:'none',rateMmH:0,wetness:0,ice,snowDepthM:0}
            await capture.prepare({'environment-state':{global}},17)
            env.refresh()
            await q.reset(pose,17)
            await __take.drain()
            await capture.ready(['environment-state/published'])
            q.script([{t:0,forward:1,run:true},{t:.6,forward:0,run:false}])
            q.advance(.6)
            const release=q.trace()
            q.advance(.4)
            results.push({ice,release,after:q.trace()})
          }
          return results
        },pose)
        writeFileSync(join(dir,'movement.json'),JSON.stringify(runs,null,2)+'\n')
        console.log('movement',runs.map(r=>[r.ice,r.release.speed,r.after.speed,r.after.steps.length]))
      }
      await page.evaluate(()=>{walk.environmentQA.release();__take.close()})
    }
    await page.evaluate(()=>capture.dispose())
    assert.deepEqual(errors,[])
  }finally{
    try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}}
  }
})
