// Run from source with an empty sibling directory for the frames.
import {withViewBuild} from '../../build.mjs'
import {select} from '../capture-harness/schema.mjs'
import {prime,settle,boundary,draw} from '../../../src/things/capture-harness/browser.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve,join,sep} from 'node:path'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createCanvas,loadImage} from '@napi-rs/canvas'

async function difference(one,two){
  const canvas=createCanvas(960,540),ctx=canvas.getContext('2d')
  async function read(path){
    ctx.drawImage(await loadImage(path),0,0)
    return ctx.getImageData(0,0,960,540).data
  }
  const a=await read(one),b=await read(two)
  let max=0,pixels=0
  for(let i=0;i<a.length;i+=4){
    const d=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))
    max=Math.max(max,d);if(d)pixels++
  }
  return {max,pixels}
}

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
    page.on('console',m=>{if(m.type()==='error'||m.text().includes('surface-weather-layer')){errors.push(m.text());console.error(m.text().slice(0,1400))}})
    page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
    await page.addInitScript(prime,c)
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
    },null,{timeout:180000})
    const results={},points=[[165.0124,6.371245,-371.311],[160.98249,6.395088,-378.7517],[168.8102278391396,6.381738,-369.2313185949112]]
      .map(([x,y,z])=>({x,y,z,normal:[0,1,0]}))
    const close=(a,b,tol=.00001)=>assert.ok(Math.abs(a-b)<=tol,a+' != '+b)
    async function conditions(name){
      await page.evaluate(async name=>{
        const env=walk.environmentQA
        env.release()
        walk.waterloo.set({sky:name,minute:780})
        await capture.prepare({'environment-state':{global:{wind:[0,0],celsius:name==='Snow'?-4:10,humidityPct:80}}},17)
        env.refresh()
        walk.update(0,true)
        await __take.drain()
        await capture.prepare({'surface-weather-layer':{row:name}},17)
        await capture.ready(['environment-state/published','surface-weather-layer/committed'])
      },name)
    }
    async function take(view,label,active=true,tier='auto'){
      await page.evaluate(async({active,tier})=>{
        const q=walk.surfaceWeatherQA
        q.mode(active,tier)
        await q.ready()
        const r=walk.renderer
        const before=r.render,lens=walk.lens.draw
        const gl=r.getContext(),create=gl.createTexture
        let inside=false,passes=0,allocations=0
        gl.createTexture=function(){allocations++;return create.call(this)}
        walk.lens.draw=function(...args){inside=true;try{return lens.apply(this,args)}finally{inside=false}}
        r.render=function(...args){if(!inside)passes++;return before.apply(this,args)}
        window.endDraw=()=>{
          r.render=before;walk.lens.draw=lens
          gl.createTexture=create
          return {passes,allocations,textures:r.info.memory.textures,stats:q.stats(),gl:r.getContext().getError()}
        }
      },{active,tier})
      const {png,...counts}=await page.evaluate(draw,{view,tick:0})
      const record={...counts,...await page.evaluate(()=>endDraw())}
      const file=join(dir,label+'.png')
      if(png)writeFileSync(file,Buffer.from(png,'base64'))
      else await page.screenshot({path:file})
      results[label]=record
      console.log(label,counts,record.allocations,record.passes,record.textures,record.stats.failures)
      assert.equal(record.gl,0)
      assert.deepEqual(record.stats.failures,[])
      assert.equal(record.stats.enabled,active)
      return record
    }
    const Q=await page.evaluate(settle,c)
    await conditions('Rain')
    const quad=await page.evaluate(boundary,{tick:0,views:c.cameras})
    results.Q={Q,quad}
    for(const seconds of [0,180,360,600]){
      const pair=await page.evaluate(async seconds=>{
        const qa=walk.surfaceWeatherQA
        if(!seconds)qa.force({patch:[46.24,44.16,24],regular:true,initial:1,supply:0})
        qa.advance(seconds-qa.stats().seconds)
        await qa.ready()
        return [0,.5,1].map(x=>[qa.probe({rest:[x,0]}),qa.diagnostic([x,0])])
      },seconds)
      results['strip'+seconds]=pair
      for(const [i,[probe,shader]] of pair.entries()){
        const T=[600,360,120][i],wet=Math.max(0,1-seconds/T)
        close(probe.T,T);close(probe.wetness,wet);close(shader.wetness,wet,.002)
      }
      for(const v of c.cameras)await take(v,'quad-'+seconds+'-'+v.id)
    }
    results.rewet=await page.evaluate(async()=>{
      const q=walk.surfaceWeatherQA
      q.reset('Rain');q.force({regular:true,initial:1,supply:0})
      q.advance(180);q.force({supply:1});q.advance(15)
      await q.ready()
      const read=()=>[0,.5,1].map(x=>q.probe({rest:[x,0]}).wetness)
      const first=read()
      q.advance(0)
      return [first,read()]
    })
    assert.deepEqual(results.rewet,[[1,1,.5],[1,1,.5]])
    await conditions('Snow')
    await page.evaluate(boundary,{tick:0,views:c.cameras})
    await page.evaluate(()=>{walk.environmentQA.release();__take.close()})
    const E=await page.evaluate(settle,{...c,pose:[165.0124,-371.311,1.4,.16],sky:'Rain'})
    const views=[c.cameras[0],{id:'wide',type:'fixed',at:[169.0124,13.002,-366.311],angles:[.59,.47]},
      {id:'tree',type:'fixed',at:[164.31,8,-369.23],angles:[-1.5708,.28]},
      {id:'high',type:'fixed',at:[165.0124,126.002,-356.311],angles:[0,1.44]}]
    await conditions('Rain')
    const frame=await page.evaluate(boundary,{tick:0,views})
    results.E={E,frame}
    const probes=async()=>page.evaluate(points=>points.map(p=>walk.surfaceWeatherQA.probe(p)),points)
    results.hits=await probes()
    results.shaderHits=await page.evaluate(points=>points.map(p=>walk.surfaceWeatherQA.worldDiagnostic(p)),points)
    console.log('E7',results.hits.map(p=>[p.E,p.wetness]),results.shaderHits)
    for(const [i,p] of results.hits.entries()){
      close(p.E,[1,0,.373392][i]);close(p.wetness,p.E)
      close(results.shaderHits[i].wetness,p.E,.002)
    }
    await take(views[0],'before-switch')
    for(const [i,v] of views.entries()){
      await page.evaluate(async seconds=>{const qa=walk.surfaceWeatherQA;qa.advance(seconds);await qa.ready()},i?1:0)
      // Load lazily visible scene resources on the original path first.
      await page.evaluate(()=>walk.surfaceWeatherQA.mode(false))
      await page.evaluate(draw,{view:v,tick:0,control:true})
      const original=await take(v,'disabled-'+v.id,false)
      const on=await take(v,'rain-'+v.id)
      const full=await take(v,'full-'+v.id,true,'full')
      on.difference=await difference(join(dir,'rain-'+v.id+'.png'),join(dir,'full-'+v.id+'.png'))
      console.log('detail',v.id,on.difference)
      assert.ok(on.difference.max<=1)
      for(const key of ['calls','triangles','draws','passes','textures','allocations']){
        assert.equal(on[key],original[key],v.id+' '+key)
        assert.equal(on[key],full[key])
      }
      assert.deepEqual(await probes(),results.hits)
    }
    await page.evaluate(async()=>{
      const qa=walk.surfaceWeatherQA
      qa.reset('Rain');qa.advance(1);await qa.ready()
    })
    await take(views[2],'tree-at-one')
    await page.evaluate(()=>walk.surfaceWeatherQA.advance(1))
    await take(views[0],'chase-return')
    results.switch=await difference(join(dir,'before-switch.png'),join(dir,'rain-close.png'))
    assert.equal(results.switch.max,0)
    results.return=await difference(join(dir,'rain-close.png'),join(dir,'chase-return.png'))
    assert.deepEqual(await probes(),results.hits)
    assert.equal(results.return.max,0)
    results.witness=await page.evaluate(async()=>{
      const q=walk.surfaceWeatherQA
      const snapshots=[]
      async function check(delta,input={}){
        q.advance(delta)
        q.force(input);await q.ready()
        snapshots.push({cpu:q.probe(),shader:q.diagnostic()})
      }
      q.reset('Rain')
      await check(0,{regular:true,initial:1,rest:[1,0],supply:1})
      await check(1,{light:0})
      await check(1,{supply:0,E:0})
      await check(60)
      await check(60)
      await check(1,{slab:{clearance:.35},supply:1,initial:null})
      await check(1,{slab:{clearance:.351},order:'reverse',initial:null})
      await check(1,{slab:{clearance:.351,missing:true},initial:null})
      return snapshots
    })
    for(const [i,{cpu,shader}] of results.witness.entries()){
      const expected=[1,1,1,.5,0,1,0,1][i]
      close(cpu.wetness,expected);close(shader.wetness,expected,.002)
      close(cpu.E,[1,1,0,0,0,1,0,1][i])
      if(i<2){
        for(const v of shader.colour)close(v,.252,.002)
        close(shader.roughness,.18,.002);close(shader.reflection,.32,.002)
        for(const v of shader.direct)close(v,i?0:.252,.002)
      }
    }
    results.signed=await page.evaluate(async()=>{
      const q=walk.surfaceWeatherQA
      q.reset('Rain')
      q.force({initial:1,supply:0})
      q.advance(180);await q.ready()
      return [[-256.001,7.123],[-255.999,7.123],[.23,-.91],[46.24,44.16],[165.0124,-371.311]]
        .map(rest=>({cpu:q.probe({rest}),shader:q.diagnostic(rest)}))
    })
    for(const {cpu,shader} of results.signed){
      close(cpu.T/600,shader.T/600,.002)
      close(cpu.wetness,shader.wetness,.002)
    }
    console.log('diagnostics',results.witness.map(v=>[v.cpu.seconds,v.cpu.E,v.shader.wetness]))
    results.live=await page.evaluate(async points=>{
      const env=walk.environmentQA,q=walk.surfaceWeatherQA
      const automatic=()=>{
        walk.waterloo.set({minute:780,sky:undefined});walk.update(0,true)
        return {simulated:env.trace().simulated,source:env.current().origins.precipitation,failures:env.trace().failures}
      }
      env.release()
      const before=automatic()
      const rows=[]
      for(const sky of ['Rain','Snow','Clear']){
        walk.waterloo.set({sky,minute:780})
        walk.update(0,true);q.reset(sky);await q.ready()
        const {precipitation,wetness,snowDepthM}=env.current()
        rows.push({sky,precipitation,wetness,snowDepthM,film:points.map(p=>q.probe(p).wetness),
          falling:walk.atmosphere.drops.visible,snow:walk.gfx.air.snowpack.value})
      }
      return {before,rows,after:automatic()}
    },points)
    console.log('weather',results.live)
    for(const auto of [results.live.before,results.live.after]){
      assert.equal(auto.simulated,true);assert.equal(auto.source,'provider');assert.deepEqual(auto.failures,[])
    }
    assert.deepEqual(results.live.rows.map(s=>[s.falling,s.film[0],s.snow]),[[true,1,0],[true,0,1],[false,0,0]])
    await page.evaluate(()=>{__take.close();capture.dispose()})
    writeFileSync(join(dir,'measurements.json'),JSON.stringify(results,null,2))
    if(process.argv[3]){
      const reference=JSON.parse(readFileSync(resolve(process.argv[3],'baseline.json')))
      // The reference driver serializes empty actor slots as null in baseline.json.
      const recorded=actors=>JSON.parse(JSON.stringify(actors))
      assert.deepEqual(recorded(quad.actors),reference[0].frame.actors)
      assert.deepEqual(recorded(frame.actors),reference[2].frame.actors)
      console.log('Actors and seed match the reference at Quad and E7')
    }
    assert.deepEqual(errors,[])
  }finally{
    try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}}
  }
})
