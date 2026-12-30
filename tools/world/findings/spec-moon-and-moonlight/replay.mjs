// From the source root, pass a new directory outside source for the measurements.
import {withViewBuild} from '../../../build.mjs'
import {select} from '../../../things/capture-harness/schema.mjs'
import {prime,settle,draw} from '../../../../src/things/capture-harness/browser.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve,join,sep} from 'node:path'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const out=resolve(process.argv[2])
assert(!out.startsWith(process.cwd()+sep))
mkdirSync(out)
const c=select('design/specs/capture-harness.md','quad')
const tiles=[...new Set(JSON.parse(readFileSync('public/assets/campus.json')).tiles)]
const cases=[
  ['day','17T14:30',-1.85999,-.37556],['night','23T19:00',-1.32204,-.43426],
  ['below','23T12:00',-1.32204,-.43426],['snow','23T19:00',-1.32204,-.43426],
  ['covered','23T19:00',-1.32204,-.43426],['recovery','23T19:00',-1.32204,-.43426]
]
Object.assign(c,{ticks:1,seed:12345,inputs:[],stills:[0],level:'ground',pose:[588.2,172.3,-1.55,-.12],
  when:'2026-12-17T14:30:00-05:00',sky:'Clear',cameras:[
    {id:'player',type:'player'},{id:'wide',type:'fixed',at:[561,14,181],angles:[-1.33,.22]},
    {id:'sky',type:'fixed',at:[588.2,25,172.3],angles:[0,0]},
    {id:'feet',type:'fixed',at:[586,6,172.3],angles:[0,Math.PI/2]}]})
c.wait.push('environment-state/published','time-of-day-lighting/applied')
console.log(c.wait)
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu',
      ...(process.platform==='darwin'?['--use-angle=metal']:[])]})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,
      locale:'en-CA',timezoneId:'America/Toronto',reducedMotion:'reduce'})
    const errors=[]
    page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
    await page.addInitScript(prime,c)
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
    },null,{timeout:100000})
    for(const [id,date,yaw,pitch] of cases){
      const when='2026-12-'+date+':00-05:00',instant=Date.parse(when)
      const sky=id==='covered'?'Overcast':'Clear'
      const global={sky,cloud:sky==='Clear'?0:1,storm:false,precipitation:'none',rateMmH:0,
        snowDepthM:['snow','covered','recovery'].includes(id)?.05:0,wetness:0,wind:[0,0]}
      const fixtures={'game-clock':{instant},'environment-state':{global},'time-of-day-lighting':{}}
      if(id==='day'){
        const start=await page.evaluate(settle,{...c,fixtures})
        console.log(start)
        c.cameras[3].at[1]=start.y+6
      }else await page.evaluate(async({fixtures,sky,wait,seed})=>{
        await capture.prepare(fixtures,seed)
        walk.clockQA.pin(fixtures['game-clock'].instant,sky)
        walk.update(0,true)
        await capture.ready(wait)
        await __take.drain()
      },{fixtures,sky,wait:c.wait,seed:c.seed})
      c.cameras[2].angles=[yaw,pitch]
      const state=await page.evaluate(async views=>{
        await capture.region()
        for(const v of views)if(v.at)await __take.region(v.id,v.at[0],v.at[2])
        await __take.drain()
        const {chase,waterloo,sun,dome}=walk
        const {year,month,day,minute}=waterloo.value
        return {environment:{year,month,day,minute},eye:chase.camera.position.toArray(),
          fov:chase.camera.fov,beam:sun.color.clone().multiplyScalar(sun.intensity).toArray(),
          ground:dome.groundColor.toArray(),axis:sun.position.clone().sub(sun.target.position).normalize().toArray()}
      },c.cameras)
      const data=await page.evaluate(({instant,tiles})=>{
        const {waterloo,ephemerisQA,p,terrain,sun,gfx}=walk
        const service=ephemerisQA.service(),orbit=service.at(p,instant)
        const points=[...Array.from(tiles,k=>k.split('_').map(i=>256*Number(i)+128)),[4207.84,2222.2]]
        const samples=points.map(([x,z])=>service.at({x,z},instant))
        return {conditions:waterloo.value,orbit,active:terrain.all.size,distinct:new Set(samples.map(s=>s.moonAzimuth)).size,
          count:samples.length,shadow:sun.shadow.mapSize.toArray(),snow:gfx.air.snowpack.value}
      },{instant,tiles})
      assert.equal(data.count,tiles.length+1)
      assert.equal(data.distinct,data.count)
      assert.equal(state.environment.year,2026)
      assert.equal(state.environment.month,12)
      assert.equal(data.conditions.sky,sky)
      assert.equal(data.conditions.snowDepthM,global.snowDepthM)
      assert.equal(data.conditions.cloud,global.cloud)
      assert.equal(state.environment.minute,Number(date.slice(3,5))*60+Number(date.slice(6)))
      assert.equal(state.environment.day,Number(date.slice(0,2)))
      const views={}
      for(const view of c.cameras){
        const {png,...metrics}=await page.evaluate(draw,{view,tick:0})
        const path=join(out,id+'-'+view.id+'.png')
        if(png)writeFileSync(path,Buffer.from(png,'base64'))
        else await page.screenshot({path})
        views[view.id]=metrics
      }
      console.log(id,data.orbit.moonAltitude,data.count,data.snow,views)
      writeFileSync(join(out,id+'.json'),JSON.stringify({c,fixtures,data,state,views},null,2)+'\n')
    }
    assert.deepEqual(errors,[])
    await page.evaluate(()=>{__take.close();capture.dispose()})
  }finally{
    try{await browser?.close()}finally{server.kill()}
  }
})
