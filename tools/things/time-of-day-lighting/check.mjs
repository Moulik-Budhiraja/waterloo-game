// Run from source with --case 1..8 (or all) --out ../fresh-folder.
// The two complete replays use the spec's station pins, then local orbits.
// Add --trip for an extra landing check with the current sky compositor.
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {parseArgs} from 'node:util'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {select} from '../capture-harness/schema.mjs'
import {prime,settle,boundary,draw} from '../../../src/things/capture-harness/browser.mjs'
import {waterlooSun} from '../../../src/weather.ts'
import {grade,extras} from './grade.mjs'
import {trip,budget,watchSnap} from './live.mjs'
import {coverage,restoreContext} from './coverage.mjs'

const {values}=parseArgs({options:{case:{type:'string'},out:{type:'string'},trip:{type:'boolean'},unbound:{type:'boolean'}}})
assert(/^(all|[1-8])$/.test(values.case)&&values.out,'--case 1..8 or all --out DIR')
const out=resolve(values.out),id='time-of-day-lighting'
assert(!out.startsWith(process.cwd()+sep)&&out!==process.cwd())
mkdirSync(out)
const c=select('design/specs/capture-harness.md','quad')
const june='2026-06-21',noon='13:24'
Object.assign(c,{ticks:1,inputs:[],stills:[0],level:'ground',pose:[280.32,-101.35,.67,.16],when:june+'T'+noon+':00-04:00',
  cameras:[{id:'close',type:'player'},{id:'wide',type:'fixed',at:[293,20,-86],angles:[.68,.53]},
    {id:'high',type:'fixed',at:[280.32,202,-101.35],angles:[0,Math.PI/2]}]})
c.wait.push('environment-state/published',id+'/applied')
const cases=[[june,noon],['2026-12-21','12:20'],...['05:40','08:00','20:30','21:27','23:00'].map(t=>[june,t]),
  ['2025-06-20','11:08','Partly cloudy'],['2011-11-12','14:21'],[june,noon,'Overcast'],[june,noon,'Snow'],
  [june,'21:01'],[june,'21:02'],[june,'21:43'],[june,'21:44']]
function fixture([date,time,sky='Clear'],station){
  const instant=Date.parse(date+'T'+time+':00'+(date.includes('-06-')?'-04:00':'-05:00'))
  const {east,up,south,lunar}=waterlooSun(instant)
  const global={sky,cloud:sky==='Clear'?0:sky==='Partly cloudy'?.45:1,storm:false,
    precipitation:sky==='Snow'?'snow':'none',rateMmH:sky==='Snow'?3.6792175370199374:0,
    snowDepthM:sky==='Snow'?.05:0,wetness:0,wind:[0,0]}
  if(station)Object.assign(global,{sun:[east,up,south],moonDirection:[lunar.x,lunar.y,lunar.z]})
  return {'game-clock':{instant},'environment-state':{global},[id]:{points:[]}}
}
async function snap(page,fixtures){
  await page.evaluate(async({fixtures,seed,wait})=>{
    await capture.prepare(fixtures,seed)
    walk.clockQA.pin(fixtures['game-clock'].instant,fixtures['environment-state'].global.sky)
    walk.update(0,true)
    await capture.ready(wait)
    await __take.drain()
  },{fixtures,seed:c.seed,wait:c.wait})
}
async function replay(browser,url,station){
  const dir=station?join(out,'station'):out
  if(station)mkdirSync(dir)
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,
    locale:'en-CA',timezoneId:'America/Toronto',reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
  page.on('console',m=>{if(m.text().includes('lighting'))console.log(m.text())})
  try{
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
    await page.addInitScript(()=>{
      window.realNow=performance.now.bind(performance)
      window.realTimers=[window.setTimeout,window.clearTimeout]
    })
    await page.addInitScript(prime,c)
    await page.goto(url+'?qa')
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
    },null,{timeout:120000})
    if(values.unbound)await page.evaluate(()=>walk.moonQA.bind(false))
    const rows=[]
    const which=n=>values.case==='all'||+values.case===n
    for(const [i,setting] of cases.entries()){
      const fixtures=fixture(setting,station)
      if(!i)console.log(await page.evaluate(settle,{...c,fixtures}))
      else await snap(page,fixtures)
      const state=await page.evaluate(boundary,{views:c.cameras,tick:0})
      const {sample,actual}=state.observations[id]
      const local=await page.evaluate(()=>{
        const {x,y,z}=walk.p
        const {sun,moonDirection,cloud}=walk.environmentQA.at({x,y,z})
        const {map,autoUpdate}=walk.sun.shadow
        return {sun,moonDirection,cloud,shadow:map?.texture.uuid,autoUpdate,textures:walk.renderer.info.memory.textures}
      })
      const views={}
      for(const [j,view] of c.cameras.entries()){
        const checkSnap=!station&&which(8)&&!j&&(i===3||i===6)
        if(checkSnap)await page.evaluate(watchSnap)
        const {png,...metrics}=await page.evaluate(draw,{view,tick:0})
        const path=join(dir,i+'-'+view.id+'.png')
        if(png)writeFileSync(path,Buffer.from(png,'base64'))
        else await page.screenshot({path})
        if(checkSnap){
          await page.evaluate(draw,{view,tick:0,control:true})
          metrics.snap=await page.evaluate(()=>window.lightingSnap)
          console.log('Snap repeat',i,metrics.snap)
        }
        views[view.id]={second:i*3+j,...metrics}
      }
      const after=await page.evaluate(id=>capture.observe(0).observations[id],id)
      assert.deepEqual(after,state.observations[id])
      const {actors,player,held,updates,environment,cameras}=state
      rows.push({fixtures,sample,actual,local,views,actors,player,held,updates,environment,cameras})
      if(!i&&!station&&which(8)){
        const pairs=await budget(page,draw,c.cameras)
        writeFileSync(join(dir,'budget.json'),JSON.stringify(pairs,null,2))
      }
      console.log(i,setting,sample.altitudeDeg,sample.D,sample.K,sample.G,actual.power,sample.providers)
    }
    writeFileSync(join(dir,'trace.json'),JSON.stringify({c,rows},null,2))
    grade(rows,station,values.unbound)
    if(!station&&which(6))await coverage(page,id,dir,c.cameras,draw,true)
    if(!station&&which(7)){
      await coverage(page,id,dir,c.cameras,draw,false)
      const {flight}=await import('./flight.mjs')
      await flight(page,id,dir,c,draw,()=>snap(page,rows[1].fixtures))
    }else if(!station&&values.trip){
      await page.evaluate(pose=>walk.go(...pose),c.pose)
      await snap(page,rows.at(-1).fixtures)
      const {png,...route}=await trip(page,id)
      writeFileSync(join(dir,'trip.json'),JSON.stringify(route,null,2))
      writeFileSync(join(dir,'apex.png'),Buffer.from(png,'base64'))
      await page.screenshot({path:join(dir,'landed.png')})
    }
    if(!station&&which(7)){
      await page.evaluate(pose=>walk.go(...pose),c.pose)
      await snap(page,rows.at(-1).fixtures)
    }
    if(!station)await extras({page,rows,c,dir,id,snap:f=>snap(page,f),draw,which})
    if(!station&&which(6)){
      await snap(page,rows.at(-1).fixtures)
      await restoreContext(page,id,dir,errors)
    }
    assert.deepEqual(errors,[])
    await page.evaluate(()=>{__take.close();capture.dispose()})
    return rows[0].actors
  }finally{await page.close()}
}

await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
    {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--disable-accelerated-2d-canvas','--disable-gpu-rasterization','--use-angle=metal']})
    const actors=await replay(browser,url,true)
    assert.deepEqual(await replay(browser,url,false),actors)
    console.log('Initial actors and seed match')
  }finally{
    try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}}
  }
})
