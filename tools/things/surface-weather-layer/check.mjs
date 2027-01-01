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
    page.on('console',m=>{if(m.type()==='warning'&&m.text().includes('WebGL'))console.warn(m.text().slice(0,400));if(m.type()==='error'||m.text().includes('surface-weather-layer')){errors.push(m.text());console.error(m.text().slice(0,1400))}})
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
        const sky={Glaze:'Rain',Frost:'Clear'}[name]??name
        walk.waterloo.set({sky,minute:name==='Frost'?420:780})
        const global={wind:[0,0],celsius:name==='Snow'?-4:10,humidityPct:80}
        if(name==='Glaze')Object.assign(global,{precipitation:'freezingRain',rateMmH:4,celsius:-2})
        if(name==='Frost')Object.assign(global,{celsius:-4,humidityPct:100,cloud:0,sun:[1,0,0]})
        await capture.prepare({'environment-state':{global}},17)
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
    // Measure the layer's own estimate. snow-cover-accumulation has its own check.
    await page.evaluate(()=>walk.snowQA.bind(false))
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
    for(const v of c.cameras)await take(v,'quad-snow-'+v.id)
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
    async function flight(row){
      const names=[]
      for(const tier of ['auto','full']){
        const png=await page.evaluate(async tier=>{
          const qa=walk.surfaceWeatherQA
          qa.mode(true,tier);await qa.ready()
          return qa.flight()
        },tier)
        const path=join(dir,row+'-flight-'+tier+'.png')
        writeFileSync(path,Buffer.from(png,'base64'))
        names.push(path)
      }
      const delta=await difference(...names)
      assert.ok(delta.max<=1)
      results[row+'Flight']=delta
    }
    await flight('rain')
    async function row(name){
      await conditions(name)
      await page.evaluate(boundary,{tick:0,views})
      const data=await probes()
      const gpu=await page.evaluate(points=>points.map(p=>walk.surfaceWeatherQA.worldDiagnostic(p)),points)
      for(let i=0;i<data.length;i++)for(const k of ['wetness','ice','snowDepthM','frost'])close(data[i][k],gpu[i][k],.002)
      results[name]={data,gpu}
      console.log(name,data.map(s=>[s.wetness,s.snowDepthM,s.ice,s.frost]))
      return data
    }
    const snow=await row('Snow')
    close(snow[0].snowDepthM,.05);close(snow[1].snowDepthM,0)
    for(const [i,v] of views.entries()){
      await page.evaluate(dt=>walk.surfaceWeatherQA.advance(dt),i?1:0)
      // As above, distant trees settle only after the first frame of a view.
      await page.evaluate(draw,{view:v,tick:0,control:true})
      const a=await take(v,'snow-'+v.id)
      await take(v,'snow-full-'+v.id,true,'full')
      a.difference=await difference(join(dir,'snow-'+v.id+'.png'),join(dir,'snow-full-'+v.id+'.png'))
      assert.ok(a.difference.max<=1)
    }
    await flight('snow')
    results.snowTest=await page.evaluate(async()=>{
      const q=walk.surfaceWeatherQA
      q.reset('Snow')
      const slopes=[]
      for(const u of [-1,0,.2,.5,.8,1]){
        q.force({normal:[Math.sqrt(1-u*u),u,0],initial:null})
        await q.ready();slopes.push(q.probe().snowDepthM)
      }
      q.advance(2)
      q.force({initial:0,deposits:{snowDepthM:0}})
      const series=[]
      for(const [dt,next] of [[300,{}],[60,{precipitation:'none'}],[900,{celsius:10}]]){
        q.force(next);q.advance(dt);await q.ready()
        series.push(q.probe().snowDepthM)
      }
      return {slopes,series}
    })
    results.snowTest.slopes.forEach((v,i)=>close(v,[0,0,0,.025,.05,.05][i]))
    results.snowTest.series.forEach((v,i)=>close(v,[.025,.025,0][i]))
    const glaze=await row('Glaze')
    for(const field of ['wetness','ice']){close(glaze[0][field],1);close(glaze[1][field],0)}
    for(const v of views.slice(0,2))await take(v,'glaze-'+v.id)
    results.freeze=await page.evaluate(async()=>{
      const q=walk.surfaceWeatherQA
      q.force({initial:null});await q.ready()
      const finish=q.diagnostic()
      q.force({initial:0,deposits:{ice:0}})
      const series=[]
      for(const dt of [60,60,300]){
        if(dt===300)q.force({celsius:10,precipitation:'none',E:0})
        q.advance(dt);await q.ready()
        series.push(q.probe())
      }
      return {finish,series}
    })
    close(results.freeze.finish.roughness,.06,.002);close(results.freeze.finish.reflection,.6736,.002)
    results.freeze.series.forEach((s,i)=>{close(s.ice,[.5,1,.5][i]);if(i<2)close(s.wetness,1)})
    const frost=await row('Frost')
    close(frost[0].frost,1);close(frost[1].frost,0)
    for(const v of views.slice(0,3))await take(v,'frost-'+v.id)
    results.frostTest=await page.evaluate(async()=>{
      const q=walk.surfaceWeatherQA,series=[]
      for(const input of [{normal:[1,0,0]},{normal:[0,1,0],humidityPct:90},{sun:[-1,0,0]},{sun:[1,0,0],celsius:1}]){
        if(series.length)q.advance(1)
        q.force(input);await q.ready()
        series.push(q.probe().frost)
      }
      return series
    })
    results.frostTest.forEach((v,i)=>close(v,[.25,.5,0,0][i]))
    await row('Clear')
    await page.evaluate(()=>walk.surfaceWeatherQA.fault())
    await take(views[0],'fallback',false)
    results.recovery=await page.evaluate(async()=>{
      const q=walk.surfaceWeatherQA
      q.mode(true)
      const stale=q.restart()
      q.fault();q.fault()
      const fresh=await q.restart()
      return {fresh,stale:await stale}
    })
    assert.deepEqual(results.recovery,{fresh:true,stale:false})
    await take(views[0],'recovered')
    results.families=await page.evaluate(()=>walk.surfaceWeatherQA.families())
    assert.equal(results.families.length,30)
    for(const {base,dry,wet} of results.families){
      const k=['wood','fabric','vegetation'].includes(base.family)?.28:['metals','glass','plastics'].includes(base.family)?.12:.37
      base.colour.forEach((value,i)=>{close(dry.colour[i],value,.002);close(wet.colour[i],value*(1-k),.002)})
      close(wet.reflection,.32,.002);close(dry.reflection,0,.002)
    }
    results.bindings=await page.evaluate(()=>walk.surfaceWeatherQA.bindings())
    assert.equal(results.bindings.length,30)
    for(const {family,dry,wet} of results.bindings){
      const k=['wood','fabric','vegetation'].includes(family)?.28:['metals','glass','plastics'].includes(family)?.12:.37
      assert.deepEqual(dry.identity,[family,'plate','calibration'])
      assert.deepEqual(wet.identity,dry.identity)
      close(dry.alpha,family==='glass'?.18:1,.002);close(dry.alpha,wet.alpha)
      assert.ok(dry.emission.every(v=>v>0))
      assert.deepEqual(dry.emission,wet.emission)
      dry.colour.forEach((c,i)=>close(wet.colour[i],c*(1-k),.002))
      close(wet.lobe,.32,.002);close(dry.lobe,0,.002)
    }
    const {png,records}=await page.evaluate(()=>walk.surfaceWeatherQA.rig())
    writeFileSync(join(dir,'rig.png'),Buffer.from(png,'base64'))
    for(const family of ['wood','glass','metals','generic'])assert.ok(records.some(r=>r.family===family),family)
    for(const {family,roughness,colour,dry,wet} of records){
      const scale=['glass','metals'].includes(family)?.88:.72
      colour.forEach((value,i)=>{close(dry.colour[i],value,.002);close(wet.colour[i],value*scale,.002)})
      close(dry.roughness,roughness,.002);close(wet.roughness,Math.min(roughness,.18),.002)
      close(dry.reflection,0,.002);close(wet.reflection,.32,.002)
    }
    results.rig=records
    console.log('Rig',records.map(r=>r.part))
    writeFileSync(join(dir,'measurements.json'),JSON.stringify(results,null,2))
    if(!process.env.SKIP_SURFACE_SCAN){
      console.log('Surveying preview pages')
      results.scan=await page.evaluate(()=>walk.surfaceWeatherQA.scan())
      const {pages,staged,...report}=results.scan
      writeFileSync(join(dir,'scan.json'),JSON.stringify(results.scan))
      console.log('Scanned',Object.keys(pages).length,report)
      assert.equal(Object.keys(pages).length,141)
      assert.deepEqual(Object.keys(staged),Object.keys(pages))
      for(const k of ['missed','duplicate','additionalHandles','retained'])assert.equal(report[k],0,k)
      assert.deepEqual(report.unsupported,{})
    }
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
      const p=points[0],surface='ground/330/-743'
      const local=[]
      for(const values of [{wetness:.6,snowDepthM:.025,ice:.5},{ice:0},null]){
        if(values)env.replacePins('surface-test',{local:[{surface,values}]})
        else env.clearPins('surface-test')
        env.refresh();await q.ready()
        const cpu=q.probe(p),gpu=q.worldDiagnostic(p)
        const channels=s=>[s.wetness,s.ice,s.snowDepthM]
        local.push([channels(cpu),channels(gpu)])
      }
      return {before,rows,local,after:automatic()}
    },points)
    console.log('weather',results.live)
    results.live.local.forEach((pair,i)=>{
      const expected=i===0?[.6,.5,.025]:[0,0,0]
      for(const values of pair)values.forEach((v,j)=>close(v,expected[j],.002))
    })
    for(const auto of [results.live.before,results.live.after]){
      assert.equal(auto.simulated,true);assert.equal(auto.source,'provider');assert.deepEqual(auto.failures,[])
    }
    assert.deepEqual(results.live.rows.map(s=>[s.falling,s.film[0],s.snow]),[[true,1,0],[true,0,1],[false,0,0]])
    await page.evaluate(()=>{__take.close();capture.dispose()})
    // The Playwright context has its own fresh save. Commit through
    // production storage, cross streaming windows, then rebuild the host.
    results.trip=await page.evaluate(async p=>{
      const q=walk.surfaceWeatherQA,env=walk.environmentQA
      const surface='ground/330/-743',values={wetness:.6,ice:.5,snowDepthM:.025}
      walk.waterloo.set({sky:'Clear',minute:780})
      walk.update(0,true);q.reset('Clear');await q.ready()
      if(q.probe(p).key!==surface)throw Error('Plaza identity changed')
      q.correct([{surface,values}]);await walk.things.flush()
      const read=async()=>{
        await q.ready()
        const s=q.probe(p),g=q.worldDiagnostic(p)
        return [s.wetness,s.ice,s.snowDepthM,g.wetness,g.ice,g.snowDepthM]
      }
      const initial=await read()
      const saved=JSON.stringify(env.save())
      let rejected=false
      try{q.correct([{surface,values:{snowDepthM:21}}])}catch{rejected=true}
      const protectedSave=rejected&&saved===JSON.stringify(env.save())
      const travel=async(...pose)=>{
        if(!await walk.go(...pose))throw Error('Route unavailable')
        await __take.drain();walk.update(0,true);await q.ready();walk.render()
      }
      await travel(1219.8,505.07,1.353,-.167)
      const evicted=!walk.terrain.tiles.has('0_-2')
      await travel(p.x,p.z,1.4,.16)
      return {initial,protectedSave,evicted,returned:await read(),failures:q.stats().failures}
    },points[0])
    console.log('Trip',results.trip)
    assert.ok(results.trip.evicted&&results.trip.protectedSave)
    assert.deepEqual(results.trip.failures,[])
    results.host=await page.evaluate(async p=>{
      const old=walk.surfaceWeatherQA
      walk.things.stop();walk.things.stop()
      let stale=''
      try{old.stats()}catch(e){stale=e.name}
      await walk.things.restart()
      await __take.drain()
      const q=walk.surfaceWeatherQA
      await q.ready()
      walk.update(0,true);walk.render()
      const s=q.probe(p),g=q.worldDiagnostic(p)
      const restored=[s.wetness,s.ice,s.snowDepthM,g.wetness,g.ice,g.snowDepthM]
      q.correct([{surface:s.key,values:null}]);await walk.things.flush()
      q.reset('Clear');await q.ready()
      const end=q.probe(p)
      return {stale,replaced:q!==old,enabled:q.stats().enabled,failures:q.stats().failures,
        restored,removed:[end.wetness,end.ice,end.snowDepthM]}
    },points[0])
    console.log('Restart',results.host)
    const {restored,removed,...host}=results.host
    assert.deepEqual(host,{stale:'AbortError',replaced:true,enabled:true,failures:[]})
    for(const a of [results.trip.initial,results.trip.returned,restored])
      a.forEach((v,i)=>close(v,[.6,.5,.025][i%3],.002))
    assert.deepEqual(removed,[0,0,0])
    results.walk=[]
    for(const sky of ['Clear','Snow']){
      const start=await page.evaluate(async sky=>{
        walk.waterloo.set({sky,minute:780})
        if(!await walk.go(165.0124,-371.311,1.4,.16))throw Error('Plaza unavailable')
        walk.update(0,true)
        await __take.drain()
        const q=walk.surfaceWeatherQA
        q.reset(sky);await q.ready()
        walk.render()
        const {x,y,z}=walk.p
        return [x,y,z]
      },sky)
      await page.keyboard.down('w')
      try{
        const finish=await page.evaluate(()=>{
          for(let i=0;i<18;i++)walk.update(1/60)
          walk.render()
          const {x,y,z}=walk.p
          return [x,y,z]
        })
        results.walk.push({sky,start,finish})
        console.log('Walk',sky,start,finish)
        assert.ok(Math.hypot(finish[0]-start[0],finish[2]-start[2])>.1)
      }finally{await page.keyboard.up('w')}
    }
    results.walk[0].finish.forEach((v,i)=>close(v,results.walk[1].finish[i],.001))
    if(results.scan){
      // Preview tickets never attach props. Exercise the actual street
      // renderer over overlapping streamed windows, keeping each inventory.
      const route=[[-1024,0],[-768,-768],[0,-768],[768,-768],[1024,0],[1024,512],[768,768],[0,1024],[-768,768]]
      const seen=new Set()
      results.windows=[]
      for(const [i,[x,z]] of route.entries()){
        const {png,...inventory}=await page.evaluate(async({x,z,sky})=>{
          const q=walk.surfaceWeatherQA
          walk.waterloo.set({sky,minute:780})
          if(!await walk.go(x,z,Math.atan2(x,z),.16))throw Error('Survey window unavailable')
          await __take.drain();walk.update(0,true);q.reset(sky);await q.ready()
          walk.render()
          const png=walk.renderer.domElement.toDataURL('image/png').split(',')[1]
          const keys=walk.streaming.stats().keys
          return {png,x,z,sky,keys,...q.receivers(),failures:q.stats().failures}
        },{x,z,sky:i%2?'Rain':'Snow'})
        writeFileSync(join(dir,'window-'+i+'.png'),Buffer.from(png,'base64'))
        for(const k of inventory.keys)seen.add(k)
        results.windows.push(inventory)
        console.log('Window',i,x,z,inventory.keys.length,inventory.failures,inventory.unsupported)
        assert.deepEqual(inventory.failures,[])
        assert.deepEqual(inventory.unsupported,{})
      }
      assert.deepEqual(Object.keys(results.scan.pages).filter(k=>!seen.has(k)),[])
    }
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
