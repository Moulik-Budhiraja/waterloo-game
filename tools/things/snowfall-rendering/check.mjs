import {lamp,lighting,manifest,column,checkColumn,compare} from './coverage.mjs'
import {profiles,recovery,costs} from './probes.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,join,sep} from 'node:path'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {select} from '../capture-harness/schema.mjs'
import {prime,settle,boundary,draw} from '../../../src/things/capture-harness/browser.mjs'
import {createCanvas,loadImage} from '@napi-rs/canvas'

assert(['1','2'].includes(process.argv[2]))
const second=process.argv[2]==='2'
const out=resolve(process.argv[3])
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out)
const near=(a,b,t=.0001)=>assert(Math.abs(a-b)<=t,a+' != '+b)
const Q=[[46.24,44.16,.644,.19],[46.24,11.4864,53.16],[0,.5]]
const E=[[165.0124,-371.311,1.4,.16],[169.0124,13.002,-366.311],[.59,.47]]
const G=[[379.68,-977.52,.456,-.15],[400,75,-936],[.456,.84]]
const presets={N:[Q,'Snow','snow',4,-1,1200],F:[Q,'Snow','snow',.25,-6,3000],W:[E,'Snow','snow',4,-1,1200],
  B:[G,'Snow','snow',4,-6,350],D:[Q,'Overcast','none',0,-6,3000],R:[Q,'Rain','rain',1,5,4000]}
function setup(id,on){
  const [[pose,at,angles],sky,precipitation,rateMmH,celsius,visibilityM]=presets[id]
  const c=select('design/specs/capture-harness.md','quad')
  const when=id==='N'?'2026-01-16T20:00:00-05:00':'2026-01-16T12:00:00-05:00',instant=Date.parse(when)
  const global={sky,precipitation,rateMmH,celsius,visibilityM,cloud:1,snowDepthM:0,wetness:0,storm:false}
  const wind={source:'report',base:id==='B'?[4.4,8.98]:[0,0],pulse:{origin:pose.slice(0,2),startMs:instant,amplitude:0}}
  c.wait.push('environment-state/published','wind-field/published','snowfall-rendering/bound')
  if(id==='N')c.wait.push('night-light-rendering/applied')
  const cameras=[{id:'close',type:'player'},{id:'wide',type:'fixed',at,angles}]
  if(second&&id==='B')cameras.push({id:'flight',type:'fixed',at:[400,160,-936],angles:[.456,1.32]})
  return Object.assign(c,{when,sky,pose,ticks:2,seed:17,inputs:[],stills:[0],level:'ground',video:false,
    fixtures:{'game-clock':{instant},'environment-state':{global},'wind-field':wind,'snowfall-rendering':id,
      ...(id==='N'?{'night-light-rendering':{switches:{[lamp]:on}}}:{})},cameras})
}
// Keep the harness's region, observer, actor and camera calculations. Unrelated
// adapters may not support serialization, so read the affected services directly.
const snapshot=Function('return ('+boundary.toString().replace('...capture.observe(tick)','')+')')()
function observe(){
  const {snowQA:q,windQA:w,atmosphere:a,renderer:r}=walk
  const trace=q.trace(),{target,centre}=a.roof
  const sites=[[160.98249,6.395088,-378.7517],[165.0124,6.371245,-371.311]]
  const roofs=sites.map(([x,y,z])=>{
    const bytes=new Uint8Array(4),{x:X,y:Z}=centre.value
    if(Math.max(Math.abs(x-X),Math.abs(z-Z))>48)return null
    r.readRenderTargetPixels(target,Math.floor(target.width*(.5+(x-X)/96)),Math.floor(target.height*(.5-(z-Z)/96)),1,1,bytes)
    return {height:(bytes[0]+bytes[1]/255)*.75-36,site:q.at({x,y,z})}
  })
  const points=[14.1136,40,70].map(y=>{
    const p={x:379.68,y,z:-977.52}
    return {wind:w.sample(p),site:q.at(p)}
  })
  const checks=trace.receipts.map(({point:{x,y,z}})=>Array.from(w.batch([x,y,z],new Float64Array(2))))
  return {trace,points,checks,roofs,textures:r.info.memory.textures,centre:centre.value.toArray()}
}
async function render(page,view,label,mute=false){
  await page.evaluate(m=>{walk.snowQA.mute(m)
    window.previousRender=walk.render
    walk.render=function(){
      previousRender.call(walk)
      window.frame=walk.renderer.domElement.toDataURL().split(',')[1]
    }
  },mute)
  const result=await page.evaluate(draw,{view,tick:0,control:true})
  const air=second?await page.evaluate(column):null
  const {png,trace}=await page.evaluate(()=>{
    walk.render=previousRender
    walk.snowQA.mute(false)
    return {png:frame,trace:walk.snowQA.trace()}
  })
  const data=Buffer.from(png,'base64')
  writeFileSync(join(out,label+'.png'),data)
  if(/^[FN]-0-(close|wide)$/.test(label)){
    const canvas=createCanvas(960,540)
    canvas.getContext('2d').drawImage(await loadImage(data),0,0)
    writeFileSync(join(out,label+'.jpg'),canvas.toBuffer('image/jpeg',96))
  }
  return {...result,column:air,instances:trace.instances}
}
async function check(page,name,c){
  const start=await page.evaluate(settle,c)
  await page.evaluate(async()=>{await walk.skyQA.settled();await __take.drain()
    walk.atmosphere.view(walk.renderer,walk.chase.camera,true)})
  // The occlusion atlas may still be baking after the network
  // drain. Let it commit before freezing the first shadow comparison.
  if(second||name==='B')await page.evaluate(()=>capture.ready(['ambient-light-and-occlusion/applied']))
  const result={start,frames:[]}
  const save=()=>writeFileSync(join(out,name+'.json'),JSON.stringify(result,null,2))
  try{await page.evaluate(()=>{capture.observe(0)})}catch(e){result.aggregate=e.message}
  await page.evaluate(snapshot,{views:c.cameras,tick:0})
  for(const view of c.cameras)await page.evaluate(draw,{view,tick:0,control:true})
  await page.evaluate(async()=>{await walk.skyQA.settled();await __take.drain()})
  if(second&&name==='F')result.manifest=await manifest(page)
  if(name.startsWith('N')){
    result.lamp=await page.evaluate(id=>walk.snowQA.lamp(id),lamp)
    save()
    lighting(result.lamp,name!=='Noff')
  }
  let actors,player,cameras
  for(const ms of ['D','R'].includes(name)?[0]:[0,500,1000]){
    await page.evaluate(ms=>walk.snowQA.stepTo(ms),ms)
    for(const reversed of [false,true]){
      const views=reversed?[...c.cameras].reverse():c.cameras
      const state=await page.evaluate(snapshot,{views,tick:0})
      const f={ms,reversed,state,views:[],...await page.evaluate(observe)}
      result.frames.push(f)
      save()
      assert.equal(state.player.activity,'idle')
      for(const list of [state.actors.people,state.actors.traffic])list.sort(([a],[b])=>String(a).localeCompare(String(b)))
      actors??=state.actors
      player??=state.player
      cameras??=state.cameras
      assert.deepEqual(state.player,player)
      assert.deepEqual(state.cameras,cameras)
      assert.deepEqual(state.actors,actors)
      assert.equal(f.trace.bytes[0],297600)
      assert.equal(f.trace.bytes[1],297600)
      for(const view of views){
        const label=[name,ms,view.id].join('-')+(reversed?'-reverse':'')
        if(!ms&&!reversed)await page.evaluate(draw,{view,tick:0,control:true})
        const sample=await render(page,view,label)
        f.views.push(sample)
        if(second&&!['D','R'].includes(name)){
          assert(f.trace.lighting)
          checkColumn(sample.column,c.fixtures['environment-state'].global.visibilityM)
          sample.detail=await compare(page,view)
        }
        if(!ms&&!reversed&&(['F','W'].includes(name)||second&&['N','B'].includes(name))){
          const muted=await render(page,view,label+'-mute',true)
          sample.muted=muted
          save()
          if(second)assert.deepEqual(sample.column,muted.column)
          assert.equal(sample.calls-muted.calls,view.id==='flight'?0:1)
          assert.equal(sample.triangles-muted.triangles,view.id==='flight'?0:name==='F'?4650:37200)
        }
      }
      save()
      assert.deepEqual((await page.evaluate(observe)).trace.receipts,f.trace.receipts)
      assert.deepEqual(f.trace.errors,[])
    }
    console.log(name,ms,'captured')
  }
  validate(name,result)
  if(second&&['F','N','B'].includes(name)){
    await page.evaluate(name=>{walk.snowQA.reset(name);walk.snowQA.stop();walk.snowQA.restart()},name)
    if(name==='F'){
      result.loss=await page.evaluate(()=>{
        const q=walk.snowQA,states=[q.trace()]
        for(const stage of ['loss','restore','restore','late']){
          q.fault(stage)
          states.push(q.trace())
        }
        return states
      })
      const [before,lost,restored,again,late]=result.loss
      assert(!lost.reading.ready&&restored.reading.ready)
      assert.equal(restored.generation,before.generation+1)
      assert.deepEqual(restored,again)
      assert.deepEqual(again,late)
      assert.deepEqual(restored.receipts,before.receipts)
    }
    result.restart=await costs(page,c,name==='F'?4650:37200)
    save()
  }
  if(name==='W'){
    await page.evaluate(()=>{
      walk.snowQA.reset('W')
      walk.snowQA.stop()
      walk.snowQA.restart()
    })
    result.restart=await costs(page,c,37200)
    save()
  }
  if(name==='F2'){
    result.profiles=await profiles(page)
    result.recovery=await recovery(page,c)
    save()
    assert.deepEqual(result.recovery.replay.receipts.map(r=>r.point),result.frames.at(-1).trace.receipts.map(r=>r.point))
  }
  return result
}
function validate(name,{frames}){
  const initial=frames[0].trace
  for(const {trace:t,points,checks,roofs,ms} of frames){
    const {A,M}=t.reading
    near(t.snowpack,A)
    near(t.phase,ms/1000)
    if(['F','F2'].includes(name)){
      near(A,.515);near(M,2325)
      const p=t.receipts[0].point
      if(!ms)[47.788510,2.305203,35.309226].forEach((v,i)=>near(Object.values(p)[i],v))
      if(ms===1000)['x','y','z'].forEach((k,i)=>near(p[k]-initial.receipts[0].point[k],[-.463016,-.720916,.376366][i]))
    }
    if(name==='W'){
      near(A,1);near(M,18600)
      near(roofs[0].height,9.732353,.001);near(roofs[1].height,6.002941,.001)
      assert.deepEqual(roofs.map(p=>[p.site.exposure,p.site.rateMmH]),[['covered',0],['open',4]])
    }
    if(name==='B'){
      assert.deepEqual(points.map(p=>p.site.exposure),['covered','open','open'])
      for(const [i,p] of points.entries()){
        near(p.wind.wind[0],i===2?4.4:5.5);near(p.wind.wind[1],i===2?8.98:11.225)
      }
      for(const [i,r] of t.receipts.entries())r.velocity.forEach((v,j)=>near(v,.415*checks[i][j]))
      if(!ms){near(t.receipts[0].velocity[0],1.221099);near(t.receipts[1].velocity[0],1.826)}
    }
    if(name==='D'||name==='R'){
      near(A,0);near(M,0);near(t.wetness,name==='R'?.786:0)
    }
  }
}
async function run(root,name){
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  const errors=[]
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu',
      '--disable-accelerated-2d-canvas','--disable-gpu-rasterization',...process.platform==='darwin'?['--use-angle=metal']:[]]})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',
      timezoneId:'America/Toronto',reducedMotion:'reduce'})
    const c=setup(name[0],name!=='Noff')
    page.on('pageerror',e=>errors.push(String(e)))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
    await page.addInitScript(prime,c)
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk?.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
    },null,{timeout:100000})
    console.log(name,'ready')
    const result=await check(page,name,c)
    await page.evaluate(()=>{__take.close();capture.dispose()})
    // The streaming service reports missing classification tiles to the
    // console separately. Preserve that diagnostic with the raw evidence.
    const streaming=errors.filter(e=>/^Error: Missing buildings -?\d+_-?\d+\n/.test(e))
    if(streaming.length){
      writeFileSync(join(out,name+'-streaming-errors.json'),JSON.stringify(streaming))
      console.warn(name,'building-classification errors',streaming.map(e=>e.split('\n')[0]))
    }
    assert.deepEqual(errors.filter(e=>!streaming.includes(e)),[])
    console.log(name,'snowfall checks passed')
    return result
  }catch(e){
    writeFileSync(join(out,name+'-failure.json'),JSON.stringify({error:e.stack,errors}))
    throw e
  }finally{
    try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}}
  }
}
await withViewBuild(out,async root=>{
  const cases=process.argv.slice(4)
  let first,night
  const failures=[]
  for(const name of cases.length?cases:['F','W','B','D','R','F2',...second?['N','Noff','N2']:[]]){
    try{
      const result=await run(root,name)
      if(name.startsWith('N')){
        const history=result.frames.map(({trace:t})=>[
          t.receipts.map(({point,offset,velocity})=>({point,offset,velocity})),t.snowpack,t.reading.M])
        night??=history
        assert.deepEqual(history,night)
      }
      if(name==='F')first=result
      if(name==='F2'&&first)assert.deepEqual(result.frames[0].trace.receipts,first.frames[0].trace.receipts)
    }catch(error){failures.push(error);console.error(name,error.message)}
  }
  if(failures.length)throw new AggregateError(failures,'Snowfall checks failed')
})
