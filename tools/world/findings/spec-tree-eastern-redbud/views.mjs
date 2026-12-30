// Reuse the tree-framework probe's real player, fixed observers and tick-zero state.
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
const when='2026-05-15T12:00:00-04:00'
const cameras=[{id:'chase',type:'player'},
  {id:'wide',type:'fixed',at:[-742.15,35,421.59],angles:[0,Math.PI/2]},
  {id:'ring',type:'fixed',at:[-742.15,18.30165,422.59],angles:[0,0]},
  {id:'flight',type:'fixed',at:[-742.15,545,421.59],angles:[0,Math.PI/2]}]
Object.assign(c,{seed:17,ticks:1,inputs:[],stills:[0],pose:[-740.15,426.59,0,-.12],level:'ground',when,sky:'Clear',cameras,
  fixtures:{'game-clock':{instant:Date.parse(when)},'seasonal-phenology':{march:0,september:0}}})
c.wait.push('environment-state/published')
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  const exited=once(server,'exit')
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu',
      ...(process.platform==='darwin'?['--use-angle=metal']:[])]})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',
      timezoneId:'America/Toronto',reducedMotion:'reduce'})
    const errors=[]
    page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(when),report:null}}))
    await page.addInitScript(prime,c)
    await page.goto(url)
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&
        +getComputedStyle(document.querySelector('#loading')).opacity===0
    },null,{timeout:90000})
    console.log(await page.evaluate(settle,c))
    const trials=['05-15','05-08','05-12','05-19','05-22','06-04','10-15','11-20'].map(d=>[d,0,0])
    trials.push(['05-15',2,0],['05-15',-2,0],['05-15',0,5])
    for(const [day,march,wind] of trials){
      const name=day+'-m'+march+'-w'+wind
      const instant=Date.parse('2026-'+day+'T12:00:00'+(day==='11-20'?'-05:00':'-04:00'))
      const result=await page.evaluate(({instant,march,wind})=>{
        walk.clockQA.pin(instant,undefined)
        walk.phenologyQA.setDepartures(march,0)
        walk.environmentQA.replacePins('season-check',{wind:[wind,0],celsius:15,humidityPct:60,
          sky:'Clear',precipitation:'none',rateMmH:0,cloud:0,storm:false})
        walk.update(0,true)
        const row=Array.from(walk.woods.grid.around(-742.15,421.59,2)).find(t=>t.row===3024)
        const service=walk.phenologyQA.service
        return {row,env:walk.environmentQA.current(),date:service.current(),plant:service.plant('redbud'),info:walk.info()}
      },{instant,march,wind})
      const {row,env,date,plant,info}=result
      assert(!info.blocked&&!info.wet&&!info.inside)
      assert.equal(row.h,3.65)
      assert.equal(date.instant,instant)
      assert.equal(env.instant,instant)
      assert.deepEqual([env.sky,env.celsius,env.humidityPct,env.cloud,env.storm,env.precipitation,env.rateMmH,...env.wind],
        ['Clear',15,60,0,false,'none',0,wind,0])
      // Sample the redbud and actor state directly. No unrelated feature observations are needed.
      const state=await page.evaluate(async views=>{
        await capture.region()
        await __take.drain()
        const seed=__take.seed
        for(const v of views)if(v.at)await __take.region(v.id,v.at[0],v.at[2])
        await __take.drain()
        __take.seed=seed
        const {crowd,traffic,chase,p}=walk
        return {seed,heading:p.heading,grounded:p.grounded,at:chase.camera.position.toArray(),
          people:crowd.selected.map(({id,x,y,z,a,action,route})=>[id,x,y,z,a,action,route?.tag,route?.phase,route?.time]),
          traffic:traffic.visible.map(({id,x,z,segment,s,velocity})=>[id,x,z,segment,s,velocity])}
      },cameras)
      writeFileSync(join(out,name+'.json'),JSON.stringify({result,state},null,2))
      console.log(name,plant.cover,plant.flower,plant.K,plant.D)
      for(const view of cameras){
        const {png,calls,triangles}=await page.evaluate(draw,{view,tick:0})
        const path=join(out,name+'-'+view.id+'.png')
        if(png)writeFileSync(path,Buffer.from(png,'base64'))
        else await page.screenshot({path})
        console.log(view.id,calls,triangles)
      }
      assert.equal(await page.evaluate(()=>walk.renderer.getContext().getError()),0)
    }
    assert.deepEqual(errors,[])
    await page.evaluate(()=>{__take.close();capture.dispose()})
  }finally{
    try{await browser?.close()}finally{server.kill();await exited}
  }
})
