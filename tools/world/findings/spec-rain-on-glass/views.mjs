// Run from source with a fresh output path outside the checkout and cold or rain, then S or T. Adapted from spec-frost-and-dew/views.mjs.
import {withViewBuild} from '../../../build.mjs'
import {select} from '../../../things/capture-harness/schema.mjs'
import {prime,settle,draw} from '../../../../src/things/capture-harness/browser.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve,join,sep} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const folder=resolve(process.argv[2]),season=process.argv[3]
assert(!folder.startsWith(process.cwd()+sep)&&folder!==process.cwd())
assert(['cold','rain'].includes(season))
mkdirSync(folder)
const cold=season==='cold'
const c=select('design/specs/capture-harness.md','quad')
Object.assign(c,{when:'2026-12-17T08:16:00-05:00',sky:cold?'Clear':'Rain',seed:17,
  ticks:1,inputs:[],stills:[0],level:'ground',fixtures:{'game-clock':{instant:Date.parse('2026-12-17T13:16:00Z')}}})
const rigs=[
  ['S',[505.5,-601.5,-1.074,-.08],[498,19,-594],[-1.043,.237]],
  ['T',[87.29,-447.01,-2.653,.13],[78,16,-420],[-.418,.296]],
]
const rig=rigs.find(([id])=>id===process.argv[4])
assert(rig&&(!cold||rig[0]==='S'))
await withViewBuild(folder,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto'})
    const errors=[]
    page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
    await page.addInitScript(prime,c)
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
    },null,{timeout:100000})
    {
      const [id,pose,at,angles]=rig
      const views=[c.cameras[0],{id:'wide',type:'fixed',at,angles}]
      if(cold)views.push({id:'high',type:'fixed',at:[475,57,-585],angles:[-1.14,.822]})
      if(id==='T')views.push({id:'cabin',type:'fixed',at:[92.212,8.12,-447.145],angles:[2.059,-.101]})
      if(id==='T')views.push({id:'side',type:'fixed',at:[83,8.7,-444],angles:[-1.392,.103]})
      const start=await page.evaluate(settle,{...c,pose,cameras:views})
      const report=await page.evaluate(async cold=>{
        const env=walk.environmentQA,qa=walk.surfaceWeatherQA
        env.replacePins('glass',{wind:[5,0],celsius:cold?-10:6,humidityPct:90,cloud:cold?0:1,
          precipitation:cold?'none':'rain',rateMmH:cold?0:12,snowDepthM:0,ice:0,wetness:cold?0:1})
        walk.update(0,true)
        await __take.drain()
        await qa.ready()
        const e=walk.plan.layouts.find(l=>l.b.id===2100280106)?.edges[0]
        const info=walk.renderer.info,reset=info.reset.bind(info)
        window.glassCount=()=>{
          let calls=0,triangles=0
          function count(){calls+=info.render.calls;triangles+=info.render.triangles}
          reset()
          info.reset=()=>{count();reset()}
          try{walk.render();count();return {calls,triangles}}finally{info.reset=reset}
        }
        return {current:env.current(),stats:qa.stats(),edge:e&&[e.x,e.z,e.yaw],coach:walk.site.coachGroup?.position.toArray()}
      },cold)
      if(id==='S'){
        const [x,z,yaw]=report.edge,a=Math.cos(yaw),b=Math.sin(yaw)
        views.push({id:'inside',type:'fixed',at:[x-1.7*b,15.535,z-1.7*a],angles:[yaw+Math.PI-Math.atan2(1,1.753),.0495]})
      }
      // Record only this study's inputs. Unrelated capture adapters may return
      // invalid observations from the aggregate capture.observe(0) call.
      const frame=await page.evaluate(async views=>{
        await capture.region()
        await __take.drain()
        __take.animations(0)
        const seed=__take.seed
        for(const v of views)if(v.at)await __take.region(v.id,v.at[0],v.at[2])
        await __take.drain()
        __take.seed=seed
        return {seed,views,eye:walk.chase.camera.position.toArray(),grass:walk.grass.mesh.count,
          people:walk.crowd.selected.map(({id,x,y,z,a,action,route})=>[id,x,y,z,a,action,route?.tag,route?.phase,route?.time]),
          traffic:walk.traffic.visible.map(({id,x,z,segment,s,velocity})=>[id,x,z,segment,s,velocity])}
      },views),counts={}
      for(const view of views){
        const {png,...result}=await page.evaluate(draw,{view,tick:0})
        counts[view.id]=result
        const path=join(folder,id+'-'+view.id+'.png')
        if(png)writeFileSync(path,Buffer.from(png,'base64'))
        else await page.screenshot({path})
      }
      counts.all=await page.evaluate(()=>[glassCount(),glassCount()])
      if(cold){
        const png=await page.evaluate(()=>walk.surfaceWeatherQA.flight())
        writeFileSync(join(folder,'flight.png'),Buffer.from(png,'base64'))
      }
      console.log(id,start,counts,report.edge,report.coach,report.current.altitude)
      writeFileSync(join(folder,id+'.json'),JSON.stringify({start,report,frame,counts},null,2)+'\n')
      await page.evaluate(()=>__take.close())
    }
    await page.evaluate(()=>capture.dispose())
    assert.deepEqual(errors,[])
  }finally{
    try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}}
  }
})
