import {reflectionRead,trial,movement} from './reflections.mjs'
import {coverage} from './coverage.mjs'
import {recovery} from './recovery.mjs'
import {instrument,bench} from './budget.mjs'
import {preparePairs,fixedPair,flight} from './flight.mjs'
import {liveRead} from './live.mjs'
import {controls} from './controlled.mjs'
// Run from source with a new sibling directory as the argument.
import {withViewBuild} from '../../build.mjs'
import {select} from '../capture-harness/schema.mjs'
import {prime,settle,boundary,draw} from '../../../src/things/capture-harness/browser.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve,join,sep} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

// Uses the same setup as spec-time-of-day-lighting/measure.mjs.
// Share the identical 42 frozen poses on memory-constrained hosts.
// Destructive trials (loss and input) always follow the paired captures.
const spot=process.argv[3]==='doors'
const combined=process.argv[3]==='4+5+6'
const checks=spot?[5]:combined?[4]:process.argv[3].split(',').map(Number),out=resolve(process.argv[5])
assert(process.argv[2]==='--case'&&checks.every(n=>[1,2,3,4,5,6,7,8].includes(n))&&process.argv[4]==='--out')
assert(out!==process.cwd())
assert(!out.startsWith(process.cwd()+sep))
mkdirSync(out,{recursive:true})
const c=select('design/specs/capture-harness.md','quad')
const june='2026-06-21',noon='13:24'
Object.assign(c,{ticks:1,inputs:[],stills:[0],level:'ground',pose:[34.586905,-52.74677,.463022251,.22],when:june+'T'+noon+':00-04:00',
 cameras:[{id:'close',type:'player'},{id:'wide',type:'fixed',at:[32.8,6.7,-48.8],angles:[.25,.28]},{id:"high",type:"fixed",at:[32,155,-54],angles:[0,Math.PI/2]},{id:"rack",type:"fixed",at:[33.695,4.3,-56.772],angles:[.463022251,.19]},{id:"up",type:"fixed",at:[33.695,4.3,-56.772],angles:[.463022251,-.91]},
 {id:'lane',type:'fixed',at:[60,5.4,-92],angles:[2.034,.1]},
 {id:'court',type:'fixed',at:[23,5.4,-73],angles:[.76,.1]}]})
const id='ambient-light-and-occlusion'
c.wait.push('environment-state/published','time-of-day-lighting/applied',id+'/applied')
const cases=[[june,noon],[june,noon,'Overcast'],[june,noon,'Rain'],[june,'23:00','Rain'],['2026-12-21','12:20','Snow'],[june,noon]]
function frozen(){
  const {crowd,traffic,p}=walk
  return JSON.stringify({seed:__take.seed,pose:[p.x,p.y,p.z,p.heading,p.elapsed],
    people:crowd.selected.map(a=>[a.id,a.x,a.y,a.z,a.a,a.action,a.route?.tag,a.route?.phase,a.route?.time]),
    traffic:traffic.visible.map(a=>[a.id,a.x,a.z,a.segment,a.s,a.velocity])})
}
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--disable-accelerated-2d-canvas','--disable-gpu-rasterization','--use-angle=metal']})
  const directory=out
  for(const n of checks){
  const out=checks.length===1?directory:join(directory,String(n))
  mkdirSync(out,{recursive:true})
  console.log('Starting check',spot?'live doors':n)
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto',reducedMotion:'reduce'})
  try{
  const errors=[]
  page.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(m.text().slice(0,1500))})
  page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
  await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
  await page.addInitScript(()=>{window.realTimers=[window.setTimeout,window.clearTimeout]})
  await page.addInitScript(prime,c)
  if(n===8)await instrument(page)
  await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
  await page.waitForFunction(()=>{
   if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
   return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
  },null,{timeout:240000})
  const rows=[],fixed=[],reflections=[]
  let outside
  // A short follow-up after a shared door/controller refresh. The
  // complete numbered checks above always use all six rows.
  for(const [date,time,sky='Clear'] of spot?[cases[0],cases[3],cases[5]]:cases){
   const when=date+'T'+time+':00'+(date.includes('-06-')?'-04:00':'-05:00')
   const fixtures={'game-clock':{instant:Date.parse(when)},'environment-state':{global:{sky,cloud:sky==='Clear'?0:1,storm:false,precipitation:sky==='Snow'?'snow':sky==='Rain'?'rain':'none',rateMmH:sky==='Snow'||sky==='Rain'?3.6792175370199374:0,snowDepthM:sky==='Snow'?.05:0,wetness:sky==="Rain"?1:0,wind:[0,0]}}}
   if(!rows.length)console.log(await page.evaluate(settle,{...c,fixtures}))
   else await page.evaluate(async({fixtures,sky,wait,seed})=>{
    await capture.prepare(fixtures,seed)
    walk.clockQA.pin(fixtures['game-clock'].instant,sky)
    walk.update(0,true)
    await capture.ready(wait)
    await __take.drain()
   },{fixtures,sky,wait:c.wait,seed:c.seed})
   const state=await page.evaluate(boundary,{views:c.cameras,tick:0})
   const sample=await page.evaluate(()=>{
    const {waterloo,sun,dome,renderer}=walk
    return {local:waterloo.value,sun:sun.intensity,dome:dome.intensity,textures:renderer.info.memory.textures}
   })
   assert.equal(sample.local.sky,sky)
   assert.equal(state.environment.minute,Number(time.slice(0,2))*60+Number(time.slice(3)))
   assert.equal(state.environment.year,+date.slice(0,4))
   assert.equal(sample.local.month,+date.slice(5,7))
   assert.equal(sample.local.day,+date.slice(8))
   assert.equal(sample.local.cloud,fixtures['environment-state'].global.cloud)
   assert.equal(sample.local.snowDepthM,fixtures['environment-state'].global.snowDepthM)
   assert.equal(sample.local.wetness,fixtures["environment-state"].global.wetness)
   const views={}
   if(!rows.length){
    const site=await page.evaluate(()=>{
     const tiles=Array.from(walk.terrain.all)
     const gl=walk.renderer.getContext()
     const points=[[34.586905,-52.74677],[33.695,-56.772],[60,-92],[23,-73],[31.02683,-53.76372]]
     return {tiles:tiles.length,units:gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS),
      points:points.map(([x,z])=>{
       const y=walk.terrain.ground.at(x,z)
       const {exposure,clearSky}=walk.environmentQA.at({x,y:y+.1,z})
       return {x,y,z,exposure,clearSky,surface:walk.plan.terrain.surface(x,z)}
      })}
    })
    console.log(site)
    writeFileSync(join(out,'site.json'),JSON.stringify(site,null,2))
   }
   if(!rows.length&&n===7)await preparePairs(page,out)
   if(!rows.length&&n===8)await page.evaluate(()=>{budgetMeter.begin();budgetMeter.finish()})
   for(const view of spot?c.cameras.slice(0,3):c.cameras){
    const before=await page.evaluate(frozen)
    if(n===7){
      const pair=await fixedPair(page,view,draw,rows.length+'-'+view.id)
      fixed.push(pair)
      await page.evaluate(()=>lightingPairs.mode(false))
    }
    // Optional paired rerun for the original regressions and the wet
    // entrance, on the same snapshots as the per-class readbacks.
    if(combined&&process.argv.includes('--recheck')&&
      (rows.length===0&&view.id==='wide'||rows.length===3&&['wide','high'].includes(view.id)))
      await bench(page,view,draw,out,rows.length)
    if(n===8){
      await page.evaluate(i=>ambientStorage.tick=i,rows.length*7+c.cameras.indexOf(view))
      if([0,3].includes(rows.length)&&['close','wide','high'].includes(view.id)){
        await bench(page,view,draw,out,rows.length)
        if(rows.length===3){
          // Secondary attribution control only. Both sides of the graded
          // pair above always retain the actual night-light owner.
          await page.evaluate(()=>{
            const meter=budgetMeter.costs.control('night-light-rendering',[null])
            meter.advance(0)
            window.restoreNight=()=>{meter.finish();delete window.restoreNight}
          })
          try{await bench(page,view,draw,out,'3-lamps-off')}
          finally{await page.evaluate(()=>restoreNight())}
        }
      }
      await page.evaluate(()=>{budgetMeter.finish();ambientQA.prepare({mode:'legacy'})})
      await page.evaluate(draw,{view,tick:0,control:true})
      const legacy=await page.evaluate(()=>{ambientQA.prepare({});return budgetMeter.finish()})
      views[view.id+'Legacy']=legacy
    }
    const {png,...metrics}=await page.evaluate(draw,{view,tick:0})
    const path=join(out,rows.length+'-'+view.id+'.png')
    if(png)writeFileSync(path,Buffer.from(png,'base64'))
    else await page.screenshot({path})
    if(n===8)metrics.raw=await page.evaluate(()=>budgetMeter.finish())
    views[view.id]=metrics
    if(n===4&&['close','wide','rack'].includes(view.id)){
      await page.evaluate(()=>ambientQA.prepare({mode:'legacy'}))
      const original=await page.evaluate(draw,{view,tick:0})
      const file=join(out,rows.length+'-'+view.id+'-legacy.png')
      if(original.png)writeFileSync(file,Buffer.from(original.png,'base64'))
      else await page.screenshot({path:file})
      await page.evaluate(()=>ambientQA.prepare({}))
      const q=await page.evaluate(reflectionRead,{view,row:rows.length})
      reflections.push({view:view.id,row:rows.length,...q})
      writeFileSync(join(out,'reflections.json'),JSON.stringify(reflections,null,2))
      console.log('Reflection',rows.length,view.id,JSON.stringify(q.picks.map(p=>[p.visible,p.changed,p.dryChanged,p.q?.part,p.error,p.gpuError])))
      assert.equal(q.gl,0)
      if(q.offscreen)outside=q.offscreen
      if(outside&&view.id==='rack'&&!rows.length){
        const held=await page.evaluate(({origin,ray})=>ambientQA.probe(origin,ray,0),outside)
        assert.deepEqual(held,outside.q)
      }
    }
    if(n===2&&rows.length===4&&view.id==='up'){
      const value=await page.evaluate(liveRead,{...view,snow:true})
      writeFileSync(join(out,'snow.json'),JSON.stringify(value,null,2))
      assert(value.ratio.every(x=>Math.abs(1.5-x)<.001)&&!value.error)
    }
    if(n===1&&rows.length<2){
      await page.evaluate(()=>ambientQA.prepare({mode:'no-contact'}))
      const pair=await page.evaluate(draw,{view,tick:0})
      const comparison=join(out,rows.length+'-'+view.id+'-off.png')
      if(pair.png)writeFileSync(comparison,Buffer.from(pair.png,'base64'))
      else await page.screenshot({path:comparison})
      await page.evaluate(()=>ambientQA.prepare({}))
      if(rows.length===1&&['lane','up','court','rack'].includes(view.id)){
        const pixel=await page.evaluate(liveRead,view)
        writeFileSync(join(out,view.id+'.json'),JSON.stringify(pixel,null,2))
        console.log('Pixel',view.id,pixel.xy,pixel.formulaError,pixel.rayError,pixel.contacts,pixel.buffers)
        assert(!pixel.error&&pixel.formulaError<=.001&&pixel.rayError<=2/64)
        assert(Object.values(pixel.buffers).every(b=>b.changed===0))
        if(view.id==='lane')assert(pixel.L.slice(0,3).every((v,j)=>v>0&&v<pixel.K[j]))
      }
    }
    if(before!==await page.evaluate(frozen))throw Error('Actor or seed drift at '+rows.length+' '+view.id)
   }
   console.log(rows.length,when,sky,state.observations[id],views)
   rows.push({when,sky,fixtures,views,sample,state})
   writeFileSync(join(out,'baseline.json'),JSON.stringify({c,rows},null,2))
   if(rows.length===1)console.log(await page.evaluate(()=>{
     const {renderer,scene,terrain}=walk,gl=renderer.getContext(),result={}
     for(const {program:p} of renderer.info.programs){
      const samplers=[]
      for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
       const u=gl.getActiveUniform(p,i)
       if([gl.SAMPLER_2D,gl.SAMPLER_CUBE,gl.SAMPLER_2D_SHADOW,gl.SAMPLER_2D_ARRAY].includes(u.type))samplers.push(u.name)
      }
      if(samplers.length>11)result[samplers.join(' ')]=samplers.length
     }
     return {result,error:gl.getError()}
   }))
  }
  if(n===4){
    for(const c of [1,2,3]){
      const entries=reflections.flatMap(q=>q.picks.filter(p=>p.c===c&&p.q))
      assert(entries.some(p=>p.changed>0)&&entries.every(p=>p.dryChanged===0))
      for(const {q,reference,opening,exterior,wet} of entries){
        if(opening){
          assert.deepEqual(opening.L,exterior.L)
          assert.equal(opening.revision,q.revision)
        }
        if(wet){
          assert.equal(wet.revision,q.revision)
          assert(wet.rgb.every((v,i)=>v===wet.environment[i]+wet.emitter[i]))
        }
        assert.equal(q.part,reference.part)
        assert(Math.abs(q.distance-reference.distance)<.02)
        assert(Math.abs(q.skyFraction-reference.skyFraction)<.001)
      }
    }
    assert(outside)
    const all=reflections.flatMap(v=>v.picks.filter(p=>p.q))
    const error=Math.max(...all.map(p=>p.error)),gpu=Math.max(...all.map(p=>p.gpuError))
    console.log('Filtered linear relative errors',error,gpu,'over',all.length,'live samples')
    if(error>.02||gpu>.02)console.warn('Reflection tolerance exceeded',{error,gpu})
  }
  // Recheck the consumer contracts and ordinary controls after the
  // expensive reflection sweep as well as in the standalone trial.
  if(n===4||n===5){
    const q=await page.evaluate(trial)
    writeFileSync(join(out,'probe-controls.json'),JSON.stringify(q,null,2))
    assert(q.edges.every(v=>v.error<=.001&&v.level===7*v.roughness))
    assert.deepEqual(q.revisions.map(v=>v.distance),[4,null,4,4,4])
    assert.deepEqual(q.revisions.map(v=>v.rgb),[0,1,0,0,0].map(b=>[1-b,0,b]))
    assert(q.coating.every((p,i)=>p.film===[0,.76,1][i]&&Math.abs(p.response-[.25,.63,.75][i])<.001))
    assert.equal(q.hit.revision,q.opening.revision)
    assert.deepEqual(q.exterior.L,q.opening.L)
    assert(q.hit.rgb.every((v,i)=>v===q.hit.environment[i]+q.hit.emitter[i]))
    console.log('Probe and coating controls passed')
  }
  if(n===6||combined){
    try{await coverage(page,out,draw,c)}
    catch(error){
      console.error('Failed check 6 coverage',String(error).slice(0,900),error.stack?.slice(-500))
      process.exitCode=1
    }
    await recovery(page,out,errors)
  }
  if(n===4||n===5){
    const walkTest=await movement(page,out)
    writeFileSync(join(out,'movement.json'),JSON.stringify(walkTest,null,2))
    assert(walkTest.distance>.1&&walkTest.recovered>.05&&walkTest.released&&!walkTest.error)
  }
  if(n===7)await flight(page,out,fixed)
  if(n===8){
    const memory=await page.evaluate(()=>{
      const {live,peak,events}=ambientStorage
      const active=ambientQA.observe(),stopped=ambientQA.stop()
      return {active,stopped,live,peak,released:live-ambientStorage.live,events}
    })
    writeFileSync(join(out,'storage.json'),JSON.stringify(memory))
    console.log('Resource peak, live, freed and final',memory.active.peak,memory.active.bytes,memory.released,memory.stopped.bytes)
    const delta=rows.flatMap(r=>c.cameras.map(({id})=>{
      const a=r.views[id].raw,b=r.views[id+'Legacy']
      return [a.calls-b.calls,a.triangles-b.triangles]
    }))
    const all=rows.flatMap(r=>c.cameras.map(({id})=>r.views[id].raw))
    const maximum={calls:Math.max(...all.map(v=>v.calls)),triangles:Math.max(...all.map(v=>v.triangles)),
      extraCalls:Math.max(...delta.map(v=>v[0])),extraTriangles:Math.max(...delta.map(v=>v[1]))}
    console.log('Raw maxima',maximum)
    writeFileSync(join(out,'maximum.json'),JSON.stringify(maximum))
    assert(maximum.extraCalls<=12&&maximum.extraTriangles<=24)
    assert(maximum.calls<=1500&&maximum.triangles<=5000000)
    assert(memory.active.peak<=32000000&&!memory.stopped.bytes&&!memory.stopped.bindings)
  }
  if(n===2||n===3)try{await controls(page,n,out,c,draw)}
  finally{if(n===3)await recovery(page,out,errors)}
  if(n===1){
    for(const [j,yaw] of [1.97,-1.01].entries()){
      const view={...c.cameras[3],id:'approach'+j,angles:[yaw,.33]}
      const {png}=await page.evaluate(draw,{view,tick:0})
      writeFileSync(join(out,view.id+'.png'),Buffer.from(png,'base64'))
    }
  }
  assert.deepEqual(errors,[])
  await page.evaluate(()=>{__take.close();capture.dispose()})
  console.log('Completed check',spot?'live doors':combined?'4+5+6':n)
  }catch(error){
    console.error('Failed check',n,String(error).slice(0,1600),error.stack?.slice(-500))
    process.exitCode=1
  }finally{await page.close()}
  }
 }finally{
  try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}}
 }
})
