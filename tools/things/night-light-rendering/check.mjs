// node tools/things/night-light-rendering/check.mjs --case 1 --out ../night-1
// --case 6 --stress also repeats check 8 on the recovered player.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import {parseArgs} from 'node:util'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {select} from '../capture-harness/schema.mjs'
import {prime,settle,boundary,draw} from '../../../src/things/capture-harness/browser.mjs'
import {recover} from './recover.mjs'
import {scenarios} from './scenarios.mjs'

const {values}=parseArgs({options:{case:{type:'string'},out:{type:'string'},replay:{type:'string'},device:{type:'string'},stress:{type:'boolean'},overlap:{type:'boolean'},interrupt:{type:'boolean'}}})
const number=Number(values.case),out=resolve(values.out)
assert(!values.stress||number===6)
assert(!values.interrupt||number===7&&values.device==='desktop')
assert(!values.overlap||number===8&&values.device==='desktop')
assert(!values.device||['desktop','phone'].includes(values.device))
assert([1,2,3,4,5,6,7,8].includes(number)&&out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out)
const id='night-light-rendering'
const views=[{id:'close',type:'player'},{id:'wide',type:'fixed',at:[293,20,-86],angles:[.68,.53]},
  {id:'roof',type:'fixed',at:[293,55,-86],angles:[.68,.28]},
  {id:'high',type:'fixed',at:[280.32,202,-101.35],angles:[0,Math.PI/2]}]
const settings=[['23:00','Clear'],['13:24','Clear'],['23:00','Snow'],['23:00','Clear']]
const time=t=>'2026-06-21T'+t+':00-04:00'
const near=(a,b,tolerance=.00001)=>assert(Math.abs(a-b)<=tolerance,a+' vs '+b)

async function compare(a,b,box){
  const image=async file=>{
    const img=await loadImage(file),ctx=createCanvas(img.width,img.height).getContext('2d')
    ctx.drawImage(img,0,0)
    const [x,y,w,h]=box??[0,0,1,1]
    return ctx.getImageData(x*img.width,y*img.height,w*img.width,h*img.height).data
  }
  const left=await image(a),right=await image(b)
  assert.equal(left.length,right.length)
  let max=0,pixels=0,change=0
  for(let i=0;i<left.length;i+=4){
    let d=0
    for(let c=i;c<i+3;c++){
      d=Math.max(d,Math.abs(left[c]-right[c]))
      change+=left[c]-right[c]
    }
    max=Math.max(d,max)
    if(d>1)pixels++
  }
  return {max,pixels,change}
}

async function run(browser,url,phone,replay){
  const viewport=phone?{width:844,height:390}:{width:1280,height:720}
  const c=Object.assign(select('design/specs/capture-harness.md','quad'),{
    device:phone?'phone':'desktop',viewport:[viewport.width,viewport.height],ticks:1,inputs:[],stills:[0],
    level:'ground',pose:[280.32,-101.35,.67,.16],when:time('13:24'),cameras:views})
  c.wait.push('environment-state/published',id+'/applied')
  const file=name=>join(out,c.device+'-'+name)
  const save=(name,v)=>writeFileSync(file(name+'.json'),JSON.stringify(v))
  const page=await browser.newPage({viewport,hasTouch:phone,isMobile:phone,deviceScaleFactor:1,
    locale:'en-CA',timezoneId:'America/Toronto',reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
  page.on('console',m=>{
    if(m.type()==='error'&&/Shader Error|VALIDATE_STATUS/.test(m.text()))errors.push(m.text())
    if(m.type()==='error'||/GL_INVALID|INVALID_OPERATION|INVALID_VALUE/.test(m.text()))console.error(m.text().slice(0,1500))
  })
  try{
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
    await page.addInitScript(()=>{window.realTimers=[setTimeout,clearTimeout];window.wallNow=performance.now.bind(performance)})
    await page.addInitScript(prime,c)
    await page.addInitScript({content:'window.drawNight=('+draw+');window.boundaryNight=('+boundary+')'})
    await page.goto(url,{timeout:120000,waitUntil:'domcontentloaded'})
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
    },null,{timeout:240000})
    const start=await page.evaluate(settle,c)
    near(start.y,2.9486)
    const layout=await page.evaluate(()=>{
      const gl=walk.renderer.getContext()
      return [gl.drawingBufferWidth,gl.drawingBufferHeight,matchMedia('(pointer:coarse)').matches]
    })
    assert.deepEqual(layout,[...c.viewport,phone])
    const initial=await page.evaluate(boundary,{tick:0,views})
    if(!replay){
      save('actors',initial.actors)
      return initial.actors
    }
    // JSON encodes empty optional route slots in a saved array as null.
    const serialized=a=>JSON.parse(JSON.stringify(a,(_key,value)=>{
      if(typeof value==='number')assert(Number.isFinite(value))
      return value
    }))
    if(values.replay)assert.deepEqual(serialized(initial.actors),replay)
    else assert.deepEqual(initial.actors,replay)
    console.log(c.device,'identical actor and generator replay')
    save('actors',initial.actors)
    save('views',initial.cameras)
    const results=[]
    async function snap(label,params={},[minute,sky]=settings[0]){
      const instant=Date.parse(time(minute)),snow=sky==='Snow'
      const fixtures={'game-clock':{instant},'environment-state':{global:{sky,cloud:+snow,storm:false,
        precipitation:snow?'snow':'none',rateMmH:snow?3.6792175370199374:0,snowDepthM:snow?.05:0,wetness:0,wind:[0,0]}},[id]:params}
      await page.evaluate(async({encoded,seed,wait,sky})=>{
        const fixtures=JSON.parse(encoded)
        window.nightPairs?.reset()
        const random=__take.seed
        try{
          // The high camera can retire the PSE opening. Restore C's room
          // selection before the next update, including after a thrown view.
          walk.render()
          await __take.drain()
          await capture.prepare(fixtures,seed)
          walk.clockQA.pin(fixtures['game-clock'].instant,sky)
          walk.update(0,true)
          await walk.skyQA.settled()
          await capture.ready(wait)
          await __take.drain()
        }finally{__take.seed=random}
      },{encoded:JSON.stringify(fixtures),seed:c.seed,wait:c.wait,sky})
      // Encode large inventories once rather than expanding every coordinate
      // as a separate Playwright protocol object.
      const state=JSON.parse(await page.evaluate(async views=>
        JSON.stringify(await boundaryNight({tick:0,views})),views))
      const data=state.observations[id],sun=state.observations['time-of-day-lighting'].sample
      assert.equal(data.instant,instant)
      assert.equal(data.ready,data.revision)
      assert.equal(data.twilight,sun.twilight)
      assert.equal(state.environment.sky,sky)
      assert.equal(state.environment.minute,minute==='23:00'?1380:804)
      assert.deepEqual(state.held,[])
      assert.equal(state.updates,0)
      const frames={},paths={}
      for(const view of views){
        const {png,...metrics}=await page.evaluate(({view,read,id})=>{
          window.nightPairs?.reset()
          const result=drawNight({view,tick:0})
          const {renderer}=walk,gl=renderer.getContext()
          return {...result,gl:gl.getError(),points:renderer.info.render.points,
            ...(read?{pixels:capture.observe(0).observations[id].pixels}:{})}
        },{view,read:!!params.pixels&&view.id==='close',id})
        if(metrics.pixels){
          assert(metrics.pixels.every(p=>p[3]===255))
          data.pixels=metrics.pixels
        }
        assert.equal(metrics.gl,0)
        frames[view.id]=metrics
        const path=paths[view.id]=file(label+'-'+view.id+'.png')
        if(png)writeFileSync(path,Buffer.from(png,'base64'))
        else await page.screenshot({path})
      }
      const {sources,keys,...summary}=data
      if(sources)save(label+'-inventory',{sources,keys})
      const row={label,minute,sky,altitude:sun.altitudeDeg,frames,summary,actors:state.actors}
      results.push(row)
      save('results',results)
      console.log(c.device,label,data.count,sun.altitudeDeg,frames.close,data.samples.map(s=>s.lux))
      assert.deepEqual(errors,[])
      return {...row,paths,data}
    }
    const [x,y,z]=await page.evaluate(()=>{
      const distance=([x,,z])=>Math.hypot(x-280.32,z+101.35)
      return walk.gfx.air.fittings.filter(a=>a[5]).sort((a,b)=>distance(a)-distance(b))[0]
    })
    const params={points:[{position:{x,y:y-4.38,z},normal:{x:0,y:1,z:0},ids:[[x,y,z].join(',')]}]}
    // The first observation may retire origin pages after go(). Resolve
    // the destination's final detail set before comparing clock changes.
    await page.evaluate(async views=>{
      for(const view of views)drawNight({view,tick:0,control:true})
      await __take.drain()
      walk.update(0,true)
    },views)
    const series=[]
    for(const [i,setting] of settings.entries()){
      const row=await snap('clock'+i,number===7&&i===3?{...params,inventory:true}:params,setting)
      const sample=row.data.samples[0],gate=i===1?0:1
      near(sample.lux,18.2*gate)
      for(const [j,v] of [1,.695,.392].entries())near(sample.shader[j],.91*v*gate,.001)
      series.push(row)
    }
    const [night,noon,snow,clear]=series
    near(night.altitude,-15.35955,.1)
    near(noon.altitude,69.96464,.1)
    assert.deepEqual(series.map(r=>r.data.twilight),[1,0,1,1])
    const inventory=await page.evaluate(()=>({fittings:walk.gfx.air.fittings.length,
      halos:walk.gfx.air.sources.length/3,lamps:walk.site.lamps.length,
      kinds:walk.site.lamps.reduce((counts,lamp)=>{
        counts[lamp.kind]=(counts[lamp.kind]??0)+1
        return counts
      },{})}))
    assert.equal(night.data.air,inventory.fittings)
    assert(noon.data.costs.points<night.data.costs.points)
    assert.equal(snow.data.costs.points,clear.data.costs.points)
    assert.equal(clear.data.air,night.data.air)
    assert(night.data.costs.points>=inventory.halos)
    save('totals',inventory)
    const repeat={}
    for(const v of views)repeat[v.id]=await compare(night.paths[v.id],clear.paths[v.id])
    // The legacy roof view includes a distant detail refresh. Verify the
    // actual pool in the player and wide views and retain every difference.
    console.log('Clear return',repeat)
    save('repeat',repeat)
    assert.equal(repeat.close.pixels+repeat.wide.pixels,0)
    const verge=[.64,.512,.19,.045]
    const coating=await compare(snow.paths.close,clear.paths.close,verge)
    assert(coating.change>0)
    const runCase=number===6?(await import('./city.mjs')).city:
      number===7?(await import('./journey.mjs')).flight:
      number===8?(await import('./density.mjs')).density:scenarios
    const env={number,snap,page,compare,near,verge,id,c,views,save,clear,out,overlap:values.overlap,interrupt:values.interrupt}
    const result=await runCase(env)
    save('evidence',{start,layout,coating,result})
    if(number===3)await snap('normal')
    if(!phone&&(number===1||number===3||number===6)){
      const extra=[{id:'reverse',type:'fixed',at:[269,5.8,-119],angles:[-2.23,.16]},
        {id:'fixture',type:'fixed',at:[280.88,5.6,-110.15],angles:[.59,-.01]}]
      await page.evaluate(boundary,{tick:0,views:extra})
      for(const view of extra){
        const {png}=await page.evaluate(draw,{view,tick:0})
        const path=file(view.id+'.png')
        if(png)writeFileSync(path,Buffer.from(png,'base64'))
        else await page.screenshot({path})
      }
    }
    if(number===5||!phone&&(number===1||number===6))await recover(page,id,out,errors,c.device)
    if(values.stress){
      const recovered=await snap('before-stress')
      near(recovered.data.power,clear.data.power)
      assert.equal(recovered.data.costs.bindings,1)
      const {density}=await import('./density.mjs')
      save('stress',await density({...env,clear:recovered}))
    }
    if(number===5){
      const before=await page.evaluate(id=>capture.observe(0).observations[id],id)
      await page.reload({timeout:120000,waitUntil:'domcontentloaded'})
      await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&
        getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:240000})
      await page.evaluate(settle,c)
      await page.evaluate(boundary,{tick:0,views})
      await page.evaluate(async views=>{
        for(const view of views)drawNight({view,tick:0,control:true})
        await __take.drain()
        walk.update(0,true)
      },views)
      await snap('reload-night')
      const fresh=await snap('reload')
      assert.equal(fresh.data.count,before.count)
      assert.equal(fresh.data.costs.bindings,1)
      near(fresh.data.power,before.power)
    }
    assert.deepEqual(errors,[])
    return initial.actors
  }finally{
    try{await page.evaluate(()=>{window.__take?.close?.();window.capture?.dispose()})}
    finally{await page.close()}
  }
}

await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data',{signal:AbortSignal.timeout(90000)})
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu',
      '--disable-accelerated-2d-canvas','--disable-gpu-rasterization','--use-angle=metal']})
    for(const phone of [false,true]){
      const device=phone?'phone':'desktop'
      if(values.device&&values.device!==device)continue
      const actors=values.replay?JSON.parse(readFileSync(join(values.replay,device+'-actors.json'))):
        await run(browser,url,phone)
      await run(browser,url,phone,actors)
    }
  }finally{
    try{await browser?.close()}finally{
      if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}
    }
  }
})
