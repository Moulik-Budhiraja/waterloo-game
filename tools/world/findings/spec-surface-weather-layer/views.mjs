// Run from source with an empty sibling directory for the frames.
import {withViewBuild} from '../../../build.mjs'
import {select} from '../../../things/capture-harness/schema.mjs'
import {prime,settle,boundary,draw} from '../../../../src/things/capture-harness/browser.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve,join,sep} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const dir=resolve(process.argv[2])
assert(!dir.startsWith(process.cwd()+sep))
mkdirSync(dir)
const c=select('design/specs/capture-harness.md','quad')
Object.assign(c,{ticks:2,inputs:[],stills:[0],level:'ground'})
console.log(JSON.stringify(c))
await withViewBuild(dir,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--disable-accelerated-2d-canvas','--disable-gpu-rasterization','--use-angle=metal']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto'})
    const errors=[]
    page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
    await page.addInitScript(prime,c)
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
    },null,{timeout:180000})
    const rows=[]
    for(const zone of ['quad','court']){
      const court=zone==='court'
      const config=court?{...c,pose:[165.0124,-371.311,1.4,.16],sky:'Rain'}:c
      const start=await page.evaluate(settle,config)
      console.log(start)
      const views=court?[c.cameras[0],{id:'wide',type:'fixed',at:[169.0124,13.002,-366.311],angles:[.59,.47]}]:c.cameras
      if(court)views.push({id:'tree',type:'fixed',at:[164.31,8.0,-369.23],angles:[-1.5708,.28]},{id:'high',type:'fixed',at:[165.0124,126.002,-356.311],angles:[0,1.44]})
      const cases=court?['Rain','Snow','Glaze','Frost','Clear']:['Rain','Snow']
      for(const name of cases){
        const local=await page.evaluate(name=>{
          const sky={Glaze:'Rain',Frost:'Clear'}[name]??name
          const env=walk.environmentQA
          env.clearPins('surface-test')
          walk.waterloo.set({sky,minute:name==='Frost'?420:780})
          const pins={wind:[0,0],celsius:10,humidityPct:80}
          if(name==='Glaze')Object.assign(pins,{precipitation:'freezingRain',rateMmH:4,celsius:-2})
          if(name==='Snow')Object.assign(pins,{celsius:-4})
          if(name==='Frost')Object.assign(pins,{celsius:-4,humidityPct:100,cloud:0,sun:[1,0,0]})
          env.replacePins('surface-test',pins)
          walk.update(0,true)
          const p=walk.info()
          return {tree:walk.woods.grid.at(169.31023,-369.23132)?.filter(t=>Math.abs(t.x-169.31023)<.01).map(({x,y,z,sx,sz,h})=>({x,y,z,sx,sz,h})),info:p,current:env.current(),tiles:walk.terrain.all.size,points:[[165.0124,-371.311],[160.98249,-378.7517],[46.24,44.16],[168.8102278391396,-369.2313185949112]].filter(([x])=>Math.abs(p.x-x)<20).map(([x,z])=>{
            const y=walk.plan.terrain.at(x,z)
            return {x,y,z,code:walk.plan.terrain.surface(x,z),reading:env.at({x,y:y+.5,z})}
          })}
        },name)
        const frame=await page.evaluate(boundary,{views,tick:0})
        const counts={}
        for(const view of views){
          const {png,...result}=await page.evaluate(draw,{view,tick:0})
          counts[view.id]=result
          const path=join(dir,zone+'-'+name+'-'+view.id+'.png')
          if(png)writeFileSync(path,Buffer.from(png,'base64'))
          else await page.screenshot({path})
        }
        console.log(zone,name,local.points.map(p=>[p.code,p.reading.exposure]),counts)
        rows.push({zone,name,start,local,counts,frame})
        writeFileSync(join(dir,'baseline.json'),JSON.stringify(rows,null,2))
      }
      await page.evaluate(()=>__take.close())
    }
    await page.evaluate(()=>capture.dispose())
    assert.deepEqual(errors,[])
  }finally{
    try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}}
  }
})
