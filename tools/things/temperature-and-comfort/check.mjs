// From source: node tools/things/temperature-and-comfort/check.mjs ../comfort-proof
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {dirname,join,resolve} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {constrain,readFront} from '../../../src/things/temperature-and-comfort/air.ts'
import {extremes,normals} from './probes.mjs'
import {departure,water,measure,consumers} from './applications.mjs'

const out=resolve(process.argv[2])
assert.equal(dirname(out),dirname(process.cwd()))
mkdirSync(out)
const winter=Date.parse('2026-01-15T06:00-05:00'),summer=Date.parse('2026-07-15T16:00-04:00')
const tiles=JSON.parse(readFileSync('public/assets/campus.json')).tiles.sort()
const near=(a,b)=>assert(Number.isFinite(a)&&Math.abs(a-b)<=.0001,a+' vs '+b)
const save=(name,value)=>writeFileSync(join(out,name+'.json'),JSON.stringify(value,null,2))
const pair=(s,t,r)=>{near(s.celsius,t);near(s.humidityPct,r)}

async function setup(page,url,instant){
  await page.clock.setFixedTime(summer)
  await page.route('**/conditions',r=>r.fulfill({json:{clock:summer,report:null}}))
  await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
  await page.addInitScript(()=>{
    let seed=17
    Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
    const watch=new MutationObserver(()=>{
      if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watch.disconnect()}
    })
    watch.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
  })
  await page.goto(url)
  await page.waitForFunction(()=>{
    if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
    return window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&
      +getComputedStyle(document.querySelector('#loading')).opacity===0
  },null,{timeout:180000})
  await page.evaluate(async instant=>{
    walk.controls.clear()
    await document.fonts.ready
    walk.clockQA.live()
    if(!await walk.go(57.8,58.1,1.438,.084))throw Error('Travel failed')
    await walk.terrain.loadStart(57.8,58.1,410)
    await walk.streaming.drain()
    while(walk.terrain.pending.size)await Promise.all(walk.terrain.pending.values())
    walk.weatherQA.bind({'*':{1:.99,2:.2}})
    walk.clockQA.pin(instant,undefined)
    walk.environmentQA.replacePins('comfort-check',{wind:[3,4],sky:'Clear',precipitation:'none',rateMmH:0,cloud:0,storm:false})
    walk.comfortQA.setDraw(.5)
    walk.update(0,true)
  },instant)
}

async function frame(page,instant,name,wide,draw){
  const {jpg,...row}=await page.evaluate(({wide,draw})=>{
    const qa=walk.comfortQA
    if(draw!==undefined)qa.setDraw(draw)
    walk.update(0,true)
    const s=qa.current(),cam=walk.chase.camera
    if(wide){
      cam.position.set(69,18,63)
      cam.lookAt(57.8,6.4,58.1)
      cam.updateMatrixWorld(true)
      walk.gfx.sky.position.copy(cam.position)
      walk.woods.update(cam.position.x,cam.position.z,cam)
      walk.atmosphere.view(walk.renderer,cam,true)
    }
    walk.render()
    const gl=walk.renderer.getContext()
    return {jpg:gl.canvas.toDataURL('image/jpeg',.91),s,info:walk.info(),camera:cam.position.toArray(),
      stable:qa.current()===s,conditions:walk.waterloo.value.celsius,environment:walk.environmentQA.current(),
      failures:walk.environmentQA.trace().failures,curve:qa.curve(s.instant),error:gl.getError()}
  },{wide,draw})
  const {info,s}=row
  writeFileSync(join(out,name+'.jpg'),Buffer.from(jpg.split(',')[1],'base64'))
  save(name,row)
  console.log(name,s.revision,s.celsius,s.humidityPct,s.apparent,info.calls,info.triangles,info.textures)
  assert(!info.blocked&&!info.inside&&!info.wet&&!row.error&&row.stable)
  assert.deepEqual(row.failures,[])
  near(info.x,57.8);near(info.z,58.1);near(info.y,5.207);near(info.yaw,1.438);near(info.pitch,.084)
  assert.equal(s.instant,instant)
  assert.equal(s.source,'offline')
  assert.equal(s.sky,'Clear')
  assert.equal(s.precipitation,'none')
  assert.equal(s.rateMmH,0)
  assert.equal(s.cloud,0)
  assert.equal(s.storm,false)
  assert.deepEqual(s.wind,[3,4])
  assert.equal(s.windKmh,18)
  assert.equal(s.celsius,row.conditions)
  assert.equal(s.celsius,row.environment.celsius)
  assert.equal(s.humidityPct,row.environment.humidityPct)
  assert.equal(s.revision,row.environment.revision)
  assert.deepEqual(s.inferred,['celsius','humidityPct'])
  return {...s,draw:row.curve.from.draw}
}

async function january(page){
  const a=await frame(page,winter,'1-0-winter-follow',false)
  pair(a,-10.3,85.2);near(a.windChill,-17.821933);assert.equal(a.humidex,null)
  assert.equal((await frame(page,winter,'1-1-winter-wide',true)).revision,a.revision)
  const b=await frame(page,winter,'1-2-cold',false,0)
  pair(b,-28.3,85.2);near(b.windChill,-40.342309)
  const c=await frame(page,winter,'1-3-release',false,null)
  pair(c,-10.3,85.2);near(c.draw,.598371);near(c.apparent,a.windChill)
  // Use the same point and time with an actual simulated freezing-rain phase,
  // a manual preset, and the restored phase. No direct air or phase pins.
  const live=await page.evaluate(instant=>{
    const {environmentQA:env,comfortQA:qa,weatherQA:weather}=walk
    env.clearPins('comfort-check')
    weather.unbind()
    weather.bind({'*':{1:.55,2:.2,6:0,8:.2}})
    const p={x:57.8,y:5.207,z:58.1}
    function read(sky){
      walk.clockQA.pin(instant,sky)
      walk.update(0,true)
      walk.render()
      const s=qa.current(),hit=walk.surfaceWeatherQA.probe(p),pair=weather.service.current()
      const local=qa.at(p),room=qa.at({...p,enclosure:{exposure:'inside'}})
      const film=qa.film(local,{liquidMm:1,iceMm:0,contactC:null,hours:1})
      const warm=qa.film(local,{liquidMm:1,iceMm:0,contactC:4,hours:1})
      return {s,hit,local,room,film,warm,decision:qa.resident(local,false,.5),
        phase:pair.natural.phaseId,conditions:walk.waterloo.value.celsius,
        effective:pair.effective.celsius,failures:env.trace().failures}
    }
    return [read(),read('Clear'),read()]
  },winter)
  save('live',live)
  for(const row of live){
    assert.deepEqual(row.failures,[])
    for(const v of [row.conditions,row.effective,row.hit.celsius,row.local.celsius,row.room.celsius])near(v,row.s.celsius)
    assert.equal(row.s.instant,winter)
    assert.equal(row.hit.instant,winter)
    assert.equal(row.local.ice,row.hit.ice)
    assert.equal(row.local.wetness,row.hit.wetness)
    assert.equal(row.film.contactC,row.hit.celsius)
    assert.equal(row.film.inferred,true)
    assert.equal(row.warm.frozenMm,0)
    assert.equal(row.room.windChill,null)
    assert.equal(row.room.precipitation,'none')
    assert.equal(row.phase,live[0].phase)
  }
  assert(live[0].phase)
  for(const row of [live[0],live[2]]){
    assert.equal(row.s.precipitation,'freezingRain')
    pair(row.s,-5,95)
    assert(row.s.windChill< -5)
    assert.equal(row.decision.target,'parka')
    assert.equal(row.film.frozenMm,1)
    assert.equal(row.warm.driedMm,0)
  }
  pair(live[1].s,19,45)
  assert.equal(live[1].decision.target,'light')
  assert(live[1].film.driedMm>0)
  assert.deepEqual(live[0].film,live[2].film)
  console.log('weather and surface',live.map(row=>[row.s.precipitation,row.hit.celsius,row.s.windChill]))
  // Repeat the warm-contact input across a real canopy edge on that front.
  const points=await page.evaluate(async()=>{
    if(!await walk.go(165.0124,-371.311,1.4,.16))throw Error('Engineering travel failed')
    await walk.streaming.drain()
    while(walk.terrain.pending.size)await Promise.all(walk.terrain.pending.values())
    walk.update(0,true)
    walk.render()
    const qa=walk.comfortQA,phase=walk.weatherQA.service.current().natural.phaseId
    return [{x:165.0124,y:6.371245,z:-371.311},{x:160.98249,y:6.395088,z:-378.7517}].map(p=>{
      const local=qa.at(p),hit=walk.surfaceWeatherQA.probe(p)
      const film=qa.film(local,{liquidMm:1,iceMm:0,contactC:4,hours:1})
      return {phase,local,hit,film}
    })
  })
  save('canopy',points)
  for(const [i,{phase,local,hit,film}] of points.entries()){
    assert.equal(phase,live[0].phase)
    assert.equal(local.instant,winter)
    assert.equal(hit.celsius,local.celsius)
    assert.equal(hit.ice,local.ice)
    assert.equal(hit.wetness,local.wetness)
    assert.equal(local.revision,points[0].local.revision)
    assert.equal(local.exposure,i?'covered':'open')
    assert.equal(local.precipitation,i?'none':'freezingRain')
    assert.equal(film.frozenMm,0)
    assert.equal(film.driedMm>0,!!i)
  }
}

async function july(page){
  const a=await frame(page,summer,'2-0-summer-wide',true)
  pair(a,26.6,55.5);near(a.vapourHPa,19.288586);near(a.dewPointC,16.946451)
  near(a.humidex,31.760326);assert.equal(a.windChill,null)
  assert.equal((await frame(page,summer,'2-1-summer-follow',false)).revision,a.revision)
  const b=await frame(page,summer,'2-2-humid',false,0)
  pair(b,30.6,65.5);near(b.vapourHPa,28.695276);near(b.apparent,40.986264)
  pair(await frame(page,summer,'2-3-cool',false,45/181),22.6,55.5)
  const qa=await page.evaluateHandle(()=>walk.comfortQA)
  save('anchors',await page.evaluate(normals,qa))
  const coverage=await page.evaluate(keys=>{
    walk.update(0,true)
    walk.render()
    const qa=walk.comfortQA,city=qa.current(),loaded=walk.terrain.all.size
    for(const key of [...keys,...keys.toReversed()]){
      const [x,z]=key.split('_').map(n=>Number(n)*256+128)
      const s=qa.at({x,y:0,z,enclosure:{exposure:'open'}})
      if(s.revision!==city.revision||s.celsius!==26.6||s.humidityPct!==55.5||s.apparent!==city.apparent)
        throw Error('Mismatch at '+key)
    }
    return {count:keys.length,loaded,after:walk.terrain.all.size,revision:city.revision}
  },tiles)
  assert.equal(coverage.loaded,coverage.after)
  console.log(coverage)
  save('coverage',coverage)
  const choices=await page.evaluate(instant=>{
    const qa=walk.comfortQA,env=walk.environmentQA
    env.capture({})
    env.refresh()
    const held=qa.current()
    try{
      qa.setDraw(0)
      walk.update(0,true)
      walk.render()
      if(qa.current()!==held)throw Error('Capture moved')
    }finally{env.release()}
    const released=qa.current()
    env.clearPins('comfort-check')
    const presets=['Clear','Rain','Snow','Fog','Partly cloudy','Overcast'].map(sky=>{
      walk.clockQA.pin(instant,sky)
      walk.update(0,true)
      walk.render()
      const s=qa.current()
      if(s.source!=='manual'||s.sky!==sky||s.celsius!==walk.waterloo.value.celsius)throw Error(sky)
      return [s.celsius,s.humidityPct]
    })
    return {held,released,presets}
  },summer)
  pair(choices.held,26.6,55.5);pair(choices.released,30.6,65.5)
  assert.deepEqual(choices.presets,[[19,45],[9,95],[-3,85],[19,100],[19,55],[19,75]])
  save('choices',choices)
}

async function recovery(page){
  const scene=await frame(page,summer,'3-0-summer-follow',false)
  const result=await page.evaluate(instant=>{
    const qa=walk.comfortQA
    let env=walk.environmentQA.sandbox(instant),child=qa.attach(env)
    try{
      child.setDraw(.5)
      env.inject({source:'Open-Meteo',time:instant,code:0,celsius:20,humidityPct:50,cloud:0,rate:0,wind:18,direction:270})
      const fresh=child.current()
      env.advanceWall(instant+10800000)
      const cached=child.current()
      env.advanceWall(instant+10800001)
      const expired=child.current()
      let rejected=false,stale=false
      try{env.replacePins('check',{humidityPct:101})}catch(e){rejected=e instanceof RangeError&&expired===child.current()}
      const deferred=env.deferred('temperature-and-comfort'),old=child
      env=env.restart()
      child=qa.attach(env)
      child.setDraw(.5)
      stale=[old.current,()=>old.curve(instant),()=>old.derive(expired),()=>old.resident(expired,false,.5),
        ()=>old.film(expired,{liquidMm:1,iceMm:0,hours:1,contactC:null}),()=>old.setDraw(0)].every(call=>{
        try{call();return false}catch(e){return e.name==='AbortError'}
      })
      const reset=child.current()
      deferred()
      const stable=reset===child.current()
      const outgoing={sky:'Clear',precipitation:'none',rateMmH:0},incoming={sky:'Snow',precipitation:'snow',rateMmH:1}
      const blend=[0,.5,1].map(weight=>{
        child.setFront({instant,weight,outgoing,incoming})
        return child.current()
      })
      child.setFront(null)
      return {fresh,cached,expired,rejected,stale,reset,stable,blend,writes:env.bytes().writes}
    }finally{child.stop();env.stop()}
  },summer)
  const {fresh,cached,expired,rejected,stale,reset,stable,blend,writes}=result
  assert.deepEqual([fresh.source,cached.source,expired.source],['report','cached','offline'])
  for(const s of [fresh,cached]){
    pair(s,20,50);near(s.vapourHPa,11.674157);assert.equal(s.humidex,null)
    assert.deepEqual(s.inferred,[])
  }
  assert(rejected&&stale&&stable&&!writes)
  for(const s of [expired,reset])pair(s,26.6,55.5)
  pair(blend[0],26.6,55.5);pair(blend[1],13.8,70.25);pair(blend[2],1,85)
  const fixture=[0,.5,1].map(weight=>constrain({celsius:2,humidityPct:60},reset,readFront({instant:summer,weight,
    outgoing:{sky:'Clear',precipitation:'none',rateMmH:0},incoming:{sky:'Snow',precipitation:'snow',rateMmH:1}})))
  pair(fixture[0],2,60);pair(fixture[1],1.5,72.5);pair(fixture[2],1,85)
  const limits=await page.evaluate(extremes,await page.evaluateHandle(()=>walk.comfortQA))
  assert.equal(await page.evaluate(()=>walk.comfortQA.current().revision),scene.revision)
  save('recovery',{...result,fixture,limits})
  console.log('report / expiry / restart',fresh.source,cached.source,expired.source,stable,limits.length,fixture)
}

async function decisions(page){
  const a=await frame(page,winter,'4-0-winter-follow',false)
  const result=await page.evaluate(departure)
  save('4-decisions',result)
  const {first,outside,inside,coat,covered,parka,proposals,retry}=result
  assert.equal(outside.revision,a.revision)
  assert.equal(outside.exposure,'open')
  near(first.apparent,-17.821933)
  assert.equal(first.target,'parka')
  assert.deepEqual(first.wait,['sheltered'])
  assert.equal(inside.windChill,null)
  assert.equal(inside.windKmh,0)
  assert.equal(coat.apparent,-10)
  assert.equal(coat.target,'coat')
  assert.equal(covered.windKmh,9)
  near(parka.apparent,-14.890286)
  assert.equal(parka.target,'parka')
  assert.deepEqual(proposals.map(p=>[p.target,p.shorts]),[['jacket',true],['jacket',false]])
  assert(retry.revision>result.before)
  assert.equal(retry.target,'light')
  assert.equal(result.shortest,2)
  assert(result.fallback)
  assert.equal(result.writes,0)
  assert.deepEqual(result.failures,[])
  console.log('departure, indoor, covered, cancelled retry',first,coat,parka,retry)
}

async function transfers(page){
  const a=await frame(page,summer,'5-0-summer-wide',true)
  const decide=()=>page.evaluate(()=>walk.comfortQA.resident(walk.comfortQA.current(),false,.5))
  const ordinary=await decide()
  near(ordinary.apparent,31.760326)
  assert.equal(ordinary.revision,a.revision)
  assert.equal(ordinary.target,'summer')
  assert.deepEqual(ordinary.wait,['shade'])
  const b=await frame(page,summer,'5-1-humid-wide',true,0)
  const humid=await decide()
  near(humid.apparent,40.986264)
  near(b.dewPointC,23.379765)
  assert.equal(humid.revision,b.revision)
  assert.deepEqual(humid.wait,['indoors','shade'])
  const steps=await page.evaluate(water)
  save('5-transfers',{ordinary,humid,...steps})
  const {freeze,thaw,result,zero,boundary,rejected,writes}=steps
  assert.deepEqual([freeze.frozenMm,freeze.liquidMm,freeze.iceMm,freeze.condensation],[1,0,1,'frost'])
  assert.deepEqual([thaw.thawedMm,thaw.liquidMm,thaw.iceMm,thaw.driedMm,thaw.condensation],[1,1,0,0,'dew'])
  near(result.driedMm,.233483)
  near(result.liquidMm,.766517)
  assert.equal(result.iceMm,0)
  for(const s of [zero,boundary])assert.deepEqual([s.liquidMm,s.iceMm,s.driedMm],[result.liquidMm,0,0])
  assert(rejected&&!writes)
  console.log('thermal choices and film',ordinary.wait,humid.wait,freeze,thaw,result)
}

async function manifest(page){
  assert(tiles.length>=141&&new Set(tiles).size===tiles.length)
  let revision
  for(const [i,wide] of [false,true,true,false].entries()){
    const name='6-'+i+'-summer-'+(wide?'wide':'follow')
    const s=await frame(page,summer,name,wide)
    pair(s,26.6,55.5)
    near(s.humidex,31.760326)
    assert.equal(s.windChill,null)
    revision??=s.revision
    const row=await page.evaluate(measure,{keys:tiles,timed:i>=2})
    save(name+'-reads',row)
    assert.deepEqual(row.before,row.after)
    assert(row.stable)
    assert.equal(row.revision,revision)
    assert.deepEqual(row.failures,[])
    console.log(name,row.before,row.count,row.sum,row.p95)
    if(i<2)assert.equal(row.count,2*tiles.length)
    else{
      near(row.sum,412566)
      assert(row.p95<=5,'95th of 100 loops took '+row.p95+' ms')
    }
  }
  const result=await page.evaluate(consumers)
  const absent=Object.keys(result.example).filter(id=>!existsSync('src/things/'+id+'/thing.ts'))
  save('6-consumers',{...result,absent})
  const {s,hit}=result
  assert.equal(s.instant,hit.instant)
  assert.equal(s.celsius,hit.celsius)
  assert.equal(s.wetness,hit.wetness)
  assert.equal(s.ice,hit.ice)
  assert.equal(hit.activeOwner,'surface-weather-layer')
  assert.equal(result.example['surface-weather-layer'].contactC,s.celsius)
  console.log('absent owners',absent)
}

await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    for(const check of [january,july,recovery,decisions,transfers,manifest]){
      const page=await browser.newPage({viewport:{width:960,height:540},timezoneId:'America/Toronto',deviceScaleFactor:1})
      const errors=[]
      page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
      try{
        await setup(page,url,check===january||check===decisions?winter:summer)
        await check(page)
        await page.evaluate(()=>{
          walk.environmentQA.clearPins('comfort-check')
          walk.comfortQA.setDraw(null)
          walk.weatherQA.unbind()
          walk.clockQA.unpin()
        })
        assert.deepEqual(errors,[])
      }finally{await page.close()}
    }
  }finally{
    try{await browser?.close()}finally{server.kill('SIGTERM')}
  }
})
