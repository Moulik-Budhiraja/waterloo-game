// Run from source with a fresh output directory outside the checkout.
// The capture harness supplies the clock, seeded random stream and camera isolation.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'
import {select} from '../../../things/capture-harness/schema.mjs'
import {prime,settle,draw} from '../../../../src/things/capture-harness/browser.mjs'

const out=resolve(process.argv[2])
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out)
const {tiles,blocks,streets,areas,streetPlan}=JSON.parse(readFileSync('public/assets/campus.json'))
const rows=[...streets,...areas,...streetPlan.patches]
console.log({tiles:tiles.length,blocks:blocks.length,streets:streets.length,areas:areas.length,patches:streetPlan.patches.length,
  sandAreas:areas.filter(a=>a.surface==='sand').length,dirtLines:streets.filter(a=>a.surface==='dirt').length,rows:rows.length})
const sites=[
  ['F','Snow',[588.2,172.3,0,.32],[593,5,178],[.46,.56]],
  ['D','Rain',[391,355.9,-1.4,.32],[387,1,359],[-.97,.54]],
  ['S','Rain',[-706,-525.5,.4426,.32],[-702,20,-520],[.55,.56]],
  ['L','Rain',[-284.718016,-263.90838,1.32,.51],[-282.710676,7.15,-262.193358],[.877,.49]]
]
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu']})
    for(const [id,sky,pose,at,angles] of sites){
      if(process.argv[3]&&!process.argv[3].includes(id))continue
      const c={...select('design/specs/capture-harness.md','quad'),seed:17,sky,pose,ticks:2,inputs:[],stills:[0]}
      delete c.level
      const views=[{type:'player',id:'player'},{type:'fixed',id:'wide',at,angles}]
      if(id==='F')views.push({type:'fixed',id:'high',at:[588.2,117.86,184.3],angles:[0,1.44]})
      c.cameras=views
      const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto'})
      const errors=[]
      page.on('pageerror',e=>errors.push(String(e)))
      try{
        await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
        await page.addInitScript(prime,c)
        await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
        await page.waitForFunction(()=>{
          if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
          return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
        },null,{timeout:90000})
        const start=await page.evaluate(settle,c)
        const probe=await page.evaluate(id=>{
          const pins={celsius:id==='F'?-4:10,wind:[0,0],humidityPct:80,ice:0,
            wetness:id==='D'||id==='S'?1:0,snowDepthM:id==='F'?.05:0}
          walk.environmentQA.replacePins('tracks',pins)
          walk.update(0,true)
          const {x,y,z}=walk.info()
          const room=walk.rooms.active
          const points=[]
          for(let i=0;i<=(id==='F'?12:4);i++){
            const u=x+(id==='D'?i*.25:id==='L'?i*.25:0),v=z-(id==='F'?i:id==='S'?i*.25:0)
            const {kind,part,ready,wetness,snowDepthM,ice}=walk.groundFeel.at({x:u,z:v,room,y:room?y:undefined})
            points.push({x:u,z:v,kind,part,ready,wetness,snowDepthM,ice})
          }
          return {pins,room:room?.l.b.ref,points}
        },id)
        // Only sample the ground, actors and cameras. Unrelated capture adapters
        // can reject global observation even when these receivers are ready.
        const frame=await page.evaluate(async views=>{
          await capture.region()
          await __take.drain()
          __take.animations(0)
          const {sky,year,month,day,minute,offset}=walk.waterloo.value
          const seed=__take.seed
          for(const v of views)if(v.at)await __take.region(v.id,v.at[0],v.at[2])
          await __take.drain()
          __take.seed=seed
          return {environment:{sky,year,month,day,minute,offset},seed,
            eye:walk.chase.camera.position.toArray(),views,
            people:walk.crowd.selected.map(({id,x,y,z,a,action})=>[id,x,y,z,a,action]),
            traffic:walk.traffic.visible.map(({id,x,z,segment,s,velocity})=>[id,x,z,segment,s,velocity])}
        },views)
        const counts={}
        for(const view of views){
          const {png,...result}=await page.evaluate(draw,{view,tick:0})
          counts[view.id]=result
          const path=join(out,id+'-'+view.id+'.png')
          if(png)writeFileSync(path,Buffer.from(png,'base64'))
          else await page.screenshot({path})
        }
        console.log(id,start,probe,counts,frame.environment)
        const runs=await page.evaluate(async({id,pose,pins})=>{
          if(id==='L')return []
          const result=[],g=walk.groundFeel
          for(const wet of [true,false]){
            walk.environmentQA.replacePins('tracks',wet?pins:{...pins,wetness:0,snowDepthM:0})
            await g.reset(pose,17)
            g.script([{t:0,forward:1},{t:1}])
            g.advance(1.5)
            const {steps,position}=g.trace()
            result.push({wet,position,steps:steps.map(({side,time,x,z,kind,wetness,snowDepthM})=>({side,time,x,z,kind,wetness,snowDepthM}))})
          }
          return result
        },{id,pose,pins:probe.pins})
        writeFileSync(join(out,id+'.json'),JSON.stringify({start,probe,frame,counts,runs,errors},null,2)+'\n')
        await page.evaluate(()=>{__take.close();capture.dispose()})
        assert.deepEqual(errors,[])
      }finally{await page.close()}
    }
  }finally{
    try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}}
  }
})
