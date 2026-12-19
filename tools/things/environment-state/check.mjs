// Run from source with an empty sibling directory for the frames.
import {withViewBuild} from '../../build.mjs'
import {select} from '../capture-harness/schema.mjs'
import {prime,settle,boundary,draw} from '../../../src/things/capture-harness/browser.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve,join,sep} from 'node:path'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const dir=resolve(process.argv[2])
assert(!dir.startsWith(process.cwd()+sep))
mkdirSync(dir)
const c=select('design/specs/capture-harness.md','quad')
Object.assign(c,{ticks:2,inputs:[],stills:[0],level:'ground'})
const mode=process.argv[3]??'live'
const pins={celsius:-4,humidityPct:93,wind:[3,4],precipitation:'none',rateMmH:0,storm:false,cloud:.25,visibilityM:812,wetness:.6,snowDepthM:.025,ice:.75,light:.2,sun:[0,1,0],moonDirection:[1,0,0],moonPhase:.5}
if(mode!=='base')c.wait.push('environment-state/published')
if(mode==='pin')c.fixtures={'environment-state':{global:pins},'game-clock':{instant:Date.parse(c.when)}}
const near=(a,b)=>assert(Math.abs(a-b)<=1e-6,a+' versus '+b)
await withViewBuild(dir,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--disable-accelerated-2d-canvas','--disable-gpu-rasterization','--use-angle=metal']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto'})
    page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.error(m.text().slice(0,800))})
    const errors=[]
    page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
    await page.addInitScript(prime,c)
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
    },null,{timeout:180000})
    if(mode==='base')await page.evaluate(()=>{walk.environmentQA.detach()})
    const start=await page.evaluate(settle,c)
    console.log(start)
    assert.equal(start.minute,780)
    assert.equal(start.offset,-240)
    assert(Math.abs(start.y-5.4864)<1e-6)
    const tileKeys=await page.evaluate(()=>Array.from(walk.terrain.all).sort())
    const centres=tileKeys.map(key=>key.split('_').map(n=>Number(n)*256+128))
    assert(centres.every(a=>a.length===2&&a.every(Number.isFinite)))
    console.log('Tile centres',centres.length)
    const rows=[]
    if(mode!=='base')await page.evaluate(()=>{
      window.eventsSeen=[]
      walk.environmentQA.subscribe('check',e=>eventsSeen.push(e))
    })
    for(const sky of mode==='pin'?['Clear']:['Clear','Rain','Snow','Fog','Partly cloudy','Overcast']){
      if(sky!=='Clear')await page.evaluate(sky=>{walk.waterloo.set({sky,minute:780});walk.update(0,true)},sky)
      if(mode!=='base')await page.evaluate(()=>{
        const q=walk.environmentQA,s=q.current()
        if(!Object.isFrozen(s)||!Object.isFrozen(s.sun)||q.current()!==s)throw Error('reading mutated')
        window.before=s
      })
      const state=await page.evaluate(boundary,{views:c.cameras,tick:0})
      const local=await page.evaluate(()=>{
        const {waterloo,atmosphere,gfx}=walk
        return {conditions:waterloo.value,wet:gfx.air.wetness.value,snow:gfx.air.snowpack.value,drops:atmosphere.drops.visible,info:walk.info()}
      })
      assert.equal(local.conditions.sky,sky)
      assert(!local.info.blocked&&!local.info.wet&&!local.info.inside)
      const views={}
      for(const view of c.cameras){
        const {png,...metrics}=await page.evaluate(draw,{view,tick:0})
        views[view.id]=metrics
        const path=join(dir,sky+'-'+view.id+'.png')
        if(png)writeFileSync(path,Buffer.from(png,'base64'))
        else await page.screenshot({path})
      }
      const textures=await page.evaluate(()=>walk.renderer.info.memory.textures)
      const observed=state.observations['environment-state']
      if(mode!=='base'){
        const events=await page.evaluate(()=>{
          if(before!==walk.environmentQA.current())throw Error('draw changed reading')
          return eventsSeen.length
        })
        assert.equal(events,rows.length)
        const s=observed.current
        assert.equal(s.instant,1791306000000)
        assert.equal(s.sky,sky)
        if(mode==='pin'){
          for(const [key,v] of Object.entries(pins))assert.deepEqual(s[key],v)
          assert.deepEqual([s.altitude,local.wet,local.snow,local.drops,s.rain],[90,.6,.5,false,0])
        }else{
          const i=rows.length
          assert.deepEqual([s.celsius,s.humidityPct,s.cloud,s.visibilityM,s.light,s.ice],[
            [19,9,-3,19,19,19][i],[45,95,85,100,55,75][i],[0,1,1,1,.45,1][i],[30000,4000,1200,150,25000,15000][i],1,0])
          near(s.wind[0],2.435925*(i===1?2:1));near(s.wind[1],-.562378*(i===1?2:1))
          const actual=[...s.sun,...s.moonDirection,s.moonPhase,s.altitude,s.mist,s.rain,s.snow]
          ;[.044364,.658247,.751494,-.671096,.669582,.318260,.863420,41.166289,[0,.2236,.3612,1,0,0][i],i===1?.86:0,i===2?.86:0].forEach((v,k)=>near(actual[k],v))
          assert.deepEqual([local.wet,local.snow,local.drops,s.wetness,s.snowDepthM],[+(i===1),+(i===2),i===1||i===2,+(i===1),i===2?.05:0])
        }
      }
      console.log(sky,views,textures)
      rows.push({sky,observed,textures,views,local,player:state.player,cameras:state.cameras,actors:state.actors})
    }
    if(process.argv[4]){
      const baseline=JSON.parse(readFileSync(join(process.argv[4],'rows.json')))
      for(const [i,row] of rows.entries()){
        assert.deepEqual(JSON.parse(JSON.stringify(row.actors)),baseline[i].actors)
        if(mode==='live')assert.deepEqual([row.views,row.textures],[baseline[i].views,baseline[i].textures])
        if(mode==='pin')assert.deepEqual(row.observed,baseline[i].observed)
      }
    }
    if(mode==='live')await page.evaluate(()=>{
      walk.waterloo.set({sky:'Overcast',minute:780});walk.update(0,true)
      if(eventsSeen.length!==5)throw Error('duplicate publication')
    })
    if(mode==='pin'){
      const original=await page.evaluate(()=>walk.environmentQA.current())
      await page.evaluate(()=>{
        const w=walk.waterloo
        w.accept({report:{time:w.wall(),source:'Open-Meteo',code:63,celsius:6,cloud:90,rate:2,wind:18,direction:270},stale:false})
        w.tick(true)
        walk.update(0,true)
      })
      for(const view of [...c.cameras].reverse()){
        const {png}=await page.evaluate(draw,{view,tick:0})
        const path=join(dir,'late-'+view.id+'.png')
          if(png)writeFileSync(path,Buffer.from(png,'base64'))
          else await page.screenshot({path})
      }
      assert.deepEqual(await page.evaluate(()=>walk.environmentQA.current()),original)
      const clear=await page.evaluate(()=>{
        const q=walk.environmentQA
        q.release()
        walk.update(0,true)
        return q.current()
      })
      assert.deepEqual([clear.celsius,clear.humidityPct,clear.sky,clear.cloud,clear.wetness,clear.snowDepthM],[19,45,'Clear',0,0,0])
      for(const [key,value] of Object.entries({...pins,precipitation:'rain',rateMmH:1,windEast:3,windSouth:4,storm:true})){
        const sample=await page.evaluate(({key,value})=>{
          walk.environmentQA.replacePins('debug',{[key]:value})
          walk.update(0,true)
          return walk.environmentQA.current()
        },{key,value})
        if(key==='windEast'||key==='windSouth')assert.equal(sample.wind[key==='windEast'?0:1],value)
        else assert.deepEqual(sample[key],value)
        const falling=key==='precipitation'||key==='rateMmH'
        if(falling){
          assert.equal(sample.precipitation,'rain')
          near(sample.rain,key==='rateMmH'?.546:.27)
          near(sample.wetness,key==='rateMmH'?.786:.51)
          near(sample.cloud,.83)
        }
        for(const field of Object.keys(pins)){
          if(field===key||field==='wind'&&key.startsWith('wind')||falling&&['cloud','wetness','precipitation','rateMmH'].includes(field))continue
          assert.deepEqual(sample[field],clear[field])
        }
        await page.evaluate(boundary,{views:c.cameras,tick:0})
        for(const view of c.cameras){
          const {png}=await page.evaluate(draw,{view,tick:0})
          const path=join(dir,key+'-'+view.id+'.png')
          if(png)writeFileSync(path,Buffer.from(png,'base64'))
          else await page.screenshot({path})
        }
      }
      await page.evaluate(()=>walk.environmentQA.clearPins('debug'))
    }
    if(mode==='live'){
      const results=await page.evaluate(()=>{
        const t=1791306000000,q=walk.environmentQA.sandbox(t)
        const report={time:t,code:63,celsius:6,humidityPct:82,visibilityM:1250,cloud:90,rate:2,wind:18,direction:270}
        const records=[]
        for(const [source,age] of [['Open-Meteo',55],['CYKF',92]]){
          records.push(q.inject({...report,source},t+age*60000),q.advanceWall(t+age*60000+1),q.advanceWall(t+10800000),q.advanceWall(t+10800001))
        }
        let events=0
        const before=q.current()
        q.subscribe('guard',()=>events++)
        for(const bad of [{humidityPct:101},{snowDepthM:-1},{wind:[25,1]},{sun:[0,0,0]},{rateMmH:Infinity},{precipitation:'none',rateMmH:1}]){
          try{q.replacePins('debug',bad);throw Error('accepted invalid pins')}catch(e){if(!(e instanceof RangeError))throw e}
          if(events||before!==q.current())throw Error('partial change')
        }
        q.stop()
        return records
      })
      results.forEach((s,i)=>{
        assert.equal(s.instant,1791306000000)
        assert.equal(s.source,['report','cached','cached','offline'][i%4])
        if(i%4===3)assert.equal(s.sky,'Partly cloudy')
        else{
          near(s.wetness,.927661);near(s.rain,.687661);near(s.wind[0],5);near(s.wind[1],0)
          assert.deepEqual([s.celsius,s.humidityPct,s.visibilityM,s.cloud,s.rateMmH],[6,82,1250,.9,2])
        }
      })
    }
    if(mode==='live'){
      const audit=await page.evaluate(async centres=>{
        const q=walk.environmentQA,t=q.current().instant
        const assert=(b,label)=>{if(!b)throw Error(label)}
        const point={x:46.24,y:5.4864,z:44.16,surface:'ground/92/88'}
        const {surface}=point,values={wetness:0,ice:.5,snowDepthM:.01}
        const attach=s=>s.register('layer','surface-weather-layer',()=>undefined)
        const save=s=>{s.change('layer',[{surface,values}]);s.flush()}
        let s=q.sandbox(t,{sky:'Clear'})
        const unload=attach(s)
        save(s);unload()
        assert(s.at(point).ice===.5&&s.at(point).snowDepthM===.01&&s.at({...point,surface:'upper'}).ice===0,'wrong layer')
        attach(s)
        let refused=false
        try{attach(s)}catch(e){refused=e instanceof RangeError}
        assert(refused,'duplicate writer')
        s.replacePins('debug',{ice:1});s.flush()
        assert(s.at(point).ice===1,'pin')
        const old=s,late=s.deferred('layer')
        s=s.restart()
        const before=s.current()
        late()
        assert(before===s.current()&&s.at(point).ice===.5&&JSON.parse(s.bytes().bytes).data.changes.length===1&&!Object.keys(s.trace().pins).length,'restart')
        try{old.at(point);throw Error('not stale')}catch(e){assert(e.name==='AbortError','old service')}
        attach(s)
        s.change('layer',[{surface,values:null}]);s.flush();s=s.restart()
        assert(!s.at(point).ice&&!s.at(point).snowDepthM&&!s.save().changes.length,'remove')
        assert(await s.interrupt()===0,'interrupted setup')
        const remote={x:5000,y:0,z:5000,surface:'offscreen'}
        assert(s.at(remote).exposure==='unknown','unknown')
        s.supply('offscreen',{exposure:'covered'})
        assert(s.at(remote).exposure==='covered','supply')
        s.stop()
        for(const config of [{denied:true},{bytes:JSON.stringify({version:2,data:{changes:[]}})}]){
          const v=q.sandbox(t,config)
          attach(v);save(v)
          assert(v.at(point).ice===.5&&v.bytes().bytes===(config.bytes??null)&&!v.bytes().writes,'protected storage')
          v.stop()
        }
        const initial=performance.getEntriesByType('resource').length
        const pass=points=>points.map(([x,z])=>JSON.stringify(q.at({x,y:0,z}),(_,v)=>{
          if(typeof v==='number')assert(Number.isFinite(v),'nonfinite')
          return v
        }))
        const first=pass(centres)
        for(let i=0;i<2;i++){
          if(i)q.evict()
          const forward=i?pass(centres):first,reverse=pass([...centres].reverse()).reverse()
          assert(first.every((v,j)=>v===forward[j]&&v===reverse[j]&&JSON.parse(v).instant===t),'order')
        }
        assert(initial===performance.getEntriesByType('resource').length,'unexpected load')
        return {centres:first.length,samples:4*first.length}
      },centres)
      console.log('storage and coverage',audit)
      assert.equal(audit.centres,141)
      await page.evaluate(()=>__take.close())
      const court={...c,pose:[165.0124,-371.311,1.4,.16],sky:'Rain'}
      const arrival=await page.evaluate(settle,court)
      near(arrival.y,6.002)
      const views=[c.cameras[0],{id:'wide',type:'fixed',at:[169.0124,13.002,-366.311],angles:[.59,.47]}]
      const points=await page.evaluate(()=>[[165.0124,-371.311],[160.98249,-378.7517]].map(([x,z])=>({x,z,y:walk.plan.terrain.at(x,z)+.5})))
      points.push({...points[1],y:points[1].y+4})
      const receipts=[]
      for(const stage of ['court','reverse','pinned']){
        if(stage==='pinned')await page.evaluate(points=>{
          return capture.prepare({'environment-state':{local:[{surface:'ground/321/-758',values:{wetness:.4,snowDepthM:.02,ice:.9}}],points:points.map((p,i)=>({...p,id:'p'+i}))}},17)
        },points)
        if(stage==='pinned')await page.evaluate(async()=>{walk.update(0,true);await capture.ready(['environment-state/published'])})
        const result=await page.evaluate(({points,stage})=>{
          const q=walk.environmentQA
          const read=p=>({s:q.at(p),calls:['yard','driver','foot','listener'].map(k=>q.probe(k,p))})
          const rows=stage==='reverse'?points.reverse().map(read).reverse():points.map(read)
          const v=q.sandbox(q.current().instant,{sky:'Rain'})
          const inside=v.probe('listener',{...points[1],enclosure:{exposure:'inside'}})
          v.stop()
          return {rows,inside,info:walk.info()}
        },{points,stage})
        console.log(stage,result.rows.map(({s})=>[s.exposure,s.surface,s.rain,s.wetness,s.light]))
        assert(!result.info.blocked&&!result.info.wet&&!result.info.inside)
        assert.deepEqual([result.inside.indoor,result.inside.wind,result.inside.wetness],[true,[0,0],0])
        near(result.inside.rain,.86)
        for(const [i,{s,calls}] of result.rows.entries()){
          const under=i===1,coat=under&&stage==='pinned'
          assert.equal(s.exposure,under?'covered':'open')
          assert.equal(s.precipitation,under?'none':'rain')
          near(s.rateMmH,under?0:3.679218)
          if(under)assert.equal(s.surface,'ground/321/-758')
          assert.deepEqual(s.wind,result.rows[0].s.wind)
          for(const r of [s,...calls]){
            assert.deepEqual([r.revision,r.wetness,r.ice,r.snowDepthM],[result.rows[0].s.revision,coat?.4:+!under,coat?.9:0,coat?.02:0])
            near(r.rain,under?0:.86)
          }
        }
        if(stage==='reverse')assert.deepEqual(result.rows,receipts[0].rows)
        const b=await page.evaluate(boundary,{views,tick:0})
        if(stage==='pinned')assert.equal(b.observations['environment-state'].points[1].ice,.9)
        receipts.push(result)
        for(const view of stage==='reverse'?[...views].reverse():views){
          const {png}=await page.evaluate(draw,{view,tick:0})
          const path=join(dir,stage+'-'+view.id+'.png')
          if(png)writeFileSync(path,Buffer.from(png,'base64'))
          else await page.screenshot({path})
        }
      }
      writeFileSync(join(dir,'contacts.json'),JSON.stringify({audit,arrival,receipts}))
    }
    await page.evaluate(()=>{__take.close();capture.dispose()})
    assert.deepEqual(errors,[])
    writeFileSync(join(dir,'rows.json'),JSON.stringify(rows))
  }finally{
    try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}}
  }
})
