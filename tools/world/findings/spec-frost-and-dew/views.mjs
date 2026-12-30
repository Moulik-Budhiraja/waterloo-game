// Run from source with a fresh output path outside the checkout and cold or warm.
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
assert(['cold','warm'].includes(season))
mkdirSync(folder)
const cold=season==='cold'
const c=select('design/specs/capture-harness.md','quad')
Object.assign(c,{when:cold?'2026-10-06T07:45:00-04:00':'2026-07-08T06:15:00-04:00',
  ticks:1,inputs:[],stills:[0],level:'ground'})
const rigs=[
  ['Q',c.pose,[46.24,11.4864,53.16],[0,.5]],
  ['R',[118.71043,-10.39955,2.02994,.11],[123.10296,9,-12.57112],[2.02994,.51]],
  ['V',[255.994428,-245.41275,-1.08041905,.18],[250,14,-241],[-.95,.56]]
]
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
    for(const [id,pose,at,angles] of cold?rigs:rigs.slice(0,1)){
      const views=[c.cameras[0],{id:'wide',type:'fixed',at,angles}]
      if(id==='V')views.push({id:'high',type:'fixed',at:[257,127,-230],angles:[0,1.44]})
      if(id==='V')views.push({id:'front',type:'fixed',at:[255.565,9.6,-249.718],angles:[-2.65122,.23]})
      if(id==='Q')views.push({id:'tips',type:'fixed',at:[49,6.35,42.5],angles:[0,.42]})
      const start=await page.evaluate(settle,{...c,pose,cameras:views})
      const report=await page.evaluate(async cold=>{
        const env=walk.environmentQA,qa=walk.surfaceWeatherQA
        env.replacePins('morning',{wind:[0,0],celsius:cold?-2:16,humidityPct:100,cloud:0,
          precipitation:'none',rateMmH:0,snowDepthM:0,ice:0,wetness:0})
        walk.update(0,true)
        await __take.drain()
        await qa.ready()
        const {x,z}=walk.info(),points=[]
        for(let i=-8;i<=8;i++)for(let j=-8;j<=8;j++){
          const a=Math.round(x)+i,b=Math.round(z)+j
          if(walk.plan.terrain.surface(a,b)!==1)continue
          const y=walk.plan.terrain.at(a,b)
          const hit=qa.probe({x:a,y:y+.02,z:b})
          points.push([a,y,b,hit?.class,hit?.exposure,hit?.E,hit?.frost])
        }
        const cars=walk.site.cars
        return {current:env.current(),stats:qa.stats(),points,count:cars.length,
          cars:cars.filter(car=>Math.hypot(car.x-x,car.z-z)<6).map(({x,y,z,a,body,parking})=>({x,y,z,a,body,key:parking?.key}))}
      },cold)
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
      if(id==='V'){
        const png=await page.evaluate(()=>walk.surfaceWeatherQA.flight())
        writeFileSync(join(folder,'flight.png'),Buffer.from(png,'base64'))
      }
      console.log(id,start,counts,report.points.length,report.cars,report.current.altitude)
      writeFileSync(join(folder,id+'.json'),JSON.stringify({start,report,frame,counts},null,2)+'\n')
      await page.evaluate(()=>__take.close())
    }
    await page.evaluate(()=>capture.dispose())
    assert.deepEqual(errors,[])
  }finally{
    try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}}
  }
})
