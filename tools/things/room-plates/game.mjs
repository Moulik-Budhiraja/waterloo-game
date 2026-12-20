import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync,realpathSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {chromium} from 'playwright-core'
import {landings,follow} from './landings.mjs'
import {withViewBuild} from '../../build.mjs'
import {prime,settle,boundary} from '../../../src/things/capture-harness/browser.mjs'
import {roomProbe} from '../campus-room-registry/roomProbe.mjs'
import {loadImage,createCanvas} from '@napi-rs/canvas'

const out=resolve(process.argv[2]),draft=resolve(process.argv[3])
assert(!out.startsWith(process.cwd()+sep))
mkdirSync(out,{recursive:true})
assert(!realpathSync(out).startsWith(process.cwd()+sep))
const save=(key,value)=>writeFileSync(join(out,key+'.json'),JSON.stringify(value,null,2)+'\n')
const phone=process.argv.includes('--phone')
const viewport=phone?[844,390]:[1440,900]
const c={device:phone?'phone':'desktop',viewport,when:'2026-12-19T12:00:00-05:00',sky:'Clear',seed:12345,
  pose:[-1.309477,-324.685871,.463022251,.08],wait:['game','fonts','terrain','pose']}
async function trial(browser,url,production){
  const context=await browser.newContext({viewport:{width:viewport[0],height:viewport[1]},deviceScaleFactor:1,hasTouch:phone,isMobile:phone,
    timezoneId:'America/Toronto',locale:'en-CA'})
  const errors=[]
  let timer
  const gate=async promise=>{
    clearTimeout(timer)
    try{return await Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Gate timeout')),150000)})])}
    finally{clearTimeout(timer)}
  }
  try{
    const page=await context.newPage()
    page.setDefaultTimeout(150000)
    page.on('crash',()=>console.error('Chrome renderer crash'))
    page.on('console',m=>{if(/context lost|context restored|CONTEXT_LOST/i.test(m.text()))console.log(m.text().slice(0,180))})
    page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
    page.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(0,1400));errors.push(m.text().slice(0,100))}})
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null,stale:false}}))
    if(!production)await page.route('**/assets/things/campus-room-registry/**',r=>{
      const name=new URL(r.request().url()).pathname.split('/campus-room-registry/')[1]
      assert(/^(release|[a-f0-9]{64}\/(manifest|index|[a-f0-9]{64}))\.json$/.test(name))
      return r.fulfill({path:join(draft,name),contentType:'application/json'})
    })
    await page.addInitScript({content:'window.realNow=performance.now.bind(performance);('+prime+')('+JSON.stringify(c)+');'+
      (production?'':'('+roomProbe+')()')})
    const evaluate=(fn,arg)=>gate(page.evaluate(fn,arg))
    await page.goto(url)
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
    })
    console.log('Loaded')
    await evaluate(settle,c)
    console.log('Placed')
    const initial=await evaluate(async()=>{
      const l=walk.plan.layouts.find(l=>l.b.ref==='DC')
      const r=walk.rooms.load(l,1)
      await Promise.all((r.layers??[r]).map(q=>q.ready))
      walk.rooms.enter(r)
      await __take.drain()
      window.qa=walk.plateQA
      qa.pose()
      window.normal=walk.chase.camera.clone()
      const gl=walk.renderer.getContext()
      return {same:walk.rooms.load(l,1)===r,info:walk.info(),eye:normal.position.toArray(),
        gpu:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),
        state:await qa.settled()}
    })
    const prefix=production?'production':'initial'
    save(prefix,initial)
    console.log(prefix,initial.gpu,initial.eye,initial.state.stage,initial.state.reason,initial.state.ids.length)
    assert(initial.same&&!initial.info.blocked&&!initial.info.wet)
    assert(!/swiftshader|llvmpipe|software/i.test(initial.gpu))
    if(production){
      assert(initial.state.old&&!initial.state.sets&&!initial.state.split)
      assert.deepEqual(errors,[])
      return
    }
    assert.equal(initial.state.stage,'ready')
    assert.equal(initial.state.ids.length,106)
    assert(initial.state.split)
    const runCampus=async()=>{
      const {campus}=await import('./campus.mjs')
      await campus({page,evaluate,save,out,initial,c})
      // prime() raises this exact document error for every lost context.
      // Only the deliberate loss test expects one, all other errors fail.
      assert.deepEqual(errors,process.argv.includes('--restore')?['Lost WebGL context']:[])
    }
    if(process.argv.includes('--campus')&&!process.argv.includes('--pairs'))return await runCampus()
    const sample=await evaluate(()=>qa.sample())
    assert.equal(sample.family,'plastics')
    assert.equal(sample.seed,12345)
    save('surface',sample)
    // Discover both streaming regions first. Switching the player
    // reselects traffic and residents. Freeze after the zero update in
    // each region, and only restore that region's own actor list.
    for(const mode of ['lift-player','player']){
      await evaluate(mode=>qa.pose(mode),mode)
      await evaluate(boundary,{tick:0,views:[]})
    }
    await evaluate(()=>{window.snapshots={}})
    async function take(mode,name=mode){
      const {png,...data}=await evaluate(async mode=>{
        const camera=walk.chase.camera
        camera.copy(normal)
        qa.pose(mode)
        await __take.drain()
        const region=mode.startsWith('lift-')?'lift':'hall'
        const {crowd,traffic}=walk
        snapshots[region]??={
          people:crowd.selected.map(({id,x,y,z,a,action,route})=>[id,x,y,z,a,action,route?.tag,route?.phase,route?.time]),
          traffic:traffic.visible.map(({id,x,z,segment,s,velocity})=>[id,x,z,segment,s,velocity]),seed:__take.seed
        }
        probe.replay(snapshots[region])
        camera.copy(normal)
        qa.pose(mode)
        walk.render();walk.render()
        const info=walk.info(),png=walk.renderer.domElement.toDataURL().split(',')[1]
        const mask=qa.mask()
        const data={png,info,mask,trace:mode==='overhead'?qa.trace(mask.slice(0,10)):[],eye:camera.position.toArray(),matrix:camera.matrixWorld.toArray(),
          projection:camera.projectionMatrix.toArray()}
        camera.copy(normal)
        return data
      },mode)
      writeFileSync(join(out,name+'.png'),Buffer.from(png,'base64'))
      save(name,data)
      console.log(name,data.mask.length,data.info.calls,data.info.triangles,data.eye)
      return data
    }
    const liftViews=['lift-player','lift-wide','lift-detail']
    if(process.argv.includes('--walk')){
      await follow({page,evaluate,save,out})
      assert.deepEqual(errors,[])
      return
    }
    if(process.argv.includes('--inspect')||process.argv.includes('--fixtures')){
      for(const view of liftViews)await take(view)
      if(process.argv.includes('--fixtures'))await landings({evaluate,take,save,out,initial})
      if(process.argv.includes('--route'))await follow({page,evaluate,save,out})
      assert.deepEqual(errors,[])
      return
    }
    const record={views:{},levels:{1:{},2:{},auto:{}},timeline:[],walks:[]}
    const hallViews=['player','wide','detail','overhead'],views=[...hallViews,...liftViews]
    const pixels=async name=>{
      const image=await loadImage(join(out,name+'.png'))
      const ctx=createCanvas(1440,900).getContext('2d')
      ctx.drawImage(image,0,0)
      return ctx.getImageData(0,0,1440,900).data
    }
    // Hold the same resident pool for each pair. A round trip between
    // streamed regions can reassign a pedestrian's rig even at zero dt.
    // Sweep the two regions, and their auto views, in reverse order.
    const measure=process.argv.includes('--measure')
    for(const region of [liftViews,hallViews]){
      const state=await evaluate(async()=>{await qa.level(0);return qa.settled()})
      assert.equal(state.stage,'ready')
      const full={}
      for(const view of region){
        full[view]=await take(view)
        if(view!=='overhead')assert(full[view].mask.length>0,view+' missing mask')
      }
      save('actors',await evaluate(()=>snapshots))
      for(const level of measure?[1]:process.argv.includes('--pairs')?['auto']:[1,2,'auto']){
        const state=await evaluate(async level=>{await qa.level(level);return qa.settled()},level)
        assert.equal(state.stage,'ready')
        for(const view of level==='auto'?[...region].reverse():region){
          const key='level-'+level+'-'+view
          const other=await take(view,key)
          assert.deepEqual(other.matrix,full[view].matrix)
          assert.deepEqual(other.projection,full[view].projection)
          const a=await pixels(view),b=await pixels(key)
          let max=0,changed=0
          for(let i=0;i<a.length;i++)if(a[i]!==b[i]){changed++;max=Math.max(max,Math.abs(a[i]-b[i]))}
          const before=new Set(full[view].mask),after=new Set(other.mask)
          const flips=[...before].filter(k=>!after.has(k)).length+[...after].filter(k=>!before.has(k)).length
          const pass=!flips&&max<=2
          const saved=full[view].info.triangles-other.info.triangles
          console.log('comparison',level,view,{max,changed,flips,saved,pass})
          record.levels[level][view]={max,changed,flips,saved,pass}
          if(level==='auto')assert(pass)
        }
        save('result',record)
      }
    }
    await evaluate(()=>qa.endMasks())
    if(measure){assert.deepEqual(errors,[]);return}
    for(const view of views){
      const result=await evaluate(mode=>{
        const camera=walk.chase.camera
        camera.copy(normal);qa.pose(mode)
        const w=walk.renderer,gl=w.getContext(),sample=new Uint8Array(4)
        const stats=[]
        for(const active of [false,true]){
          qa.visible(active)
          const times=[]
          for(let j=0;j<4;j++){
            const t=realNow()
            walk.render()
            gl.readPixels(720,450,1,1,gl.RGBA,gl.UNSIGNED_BYTE,sample)
            if(j>=2)times.push(realNow()-t)
          }
          const {triangles,calls}=walk.info()
          times.sort((a,b)=>a-b)
          stats.push({triangles,calls,median:times[Math.floor(times.length/2)],max:times.at(-1)})
        }
        camera.copy(normal)
        return {stats,calls:stats[1].calls-stats[0].calls,triangles:stats[1].triangles-stats[0].triangles}
      },view)
      console.log('paired cost',view,result)
      record.views[view]=result
      result.withinBudget=result.calls<=12&&result.triangles<=50000
      save('result',record)
    }
    save('result',record)
    if(process.argv.includes('--pairs')){
      assert(Object.values(record.levels.auto).some(v=>v.pass&&v.saved>0))
      assert.deepEqual(errors,[])
      if(process.argv.includes('--campus')){
        await evaluate(()=>{walk.chase.camera.copy(normal);qa.pose()})
        await runCampus()
      }
      return
    }
    await landings({evaluate,take,save,out,initial})
    const stats=()=>evaluate(()=>qa.stats())
    const wait=async stage=>{
      await page.waitForFunction(stage=>qa.stats().stage===stage,stage)
      return stats()
    }
    const ids=initial.state.ids
    assert(Object.values(record.levels.auto).some(v=>v.pass&&v.saved>0))
    for(const [i,row] of initial.state.rows.slice(0,4).entries()){
      const photo=await evaluate(({position,yaw})=>{
        const c=walk.chase.camera,[x,y,z]=position
        c.position.set(x+.60*Math.sin(yaw),y+.01,z+.60*Math.cos(yaw))
        c.lookAt(x,y,z);c.fov=46;c.updateProjectionMatrix();c.updateMatrixWorld()
        walk.render()
        const png=walk.renderer.domElement.toDataURL().split(',')[1]
        c.copy(normal)
        return png
      },row.mount)
      writeFileSync(join(out,'opening-'+i+'.png'),Buffer.from(photo,'base64'))
    }
    function log(t,state){
      record.timeline.push({t,stage:state.stage,attempts:state.attempts,gen:state.generation,
        published:state.published,count:state.ids.length,old:state.old,reason:state.reason,handles:state.handles})
      console.log('state',JSON.stringify(record.timeline.at(-1)))
    }
    for(const fixture of [{tactile:true},{noHeader:true},{display:'0050'},{display:'3522A'},
                            {fault:'reverse'},{fault:'glass'},{}]){
      const s=await evaluate(async f=>{await qa.fixture(f);return qa.settled()},fixture)
      log('fixture',s)
      assert.deepEqual(s.ids,ids)
      const row=s.rows[0]
      assert.equal(s.stage,fixture.fault?'failed':'ready')
      if(fixture.fault)assert.match(s.reason,/Unsupported/)
      assert.equal(row.number,fixture.display??(fixture.fault?'3522A':'1350'))
      assert.equal(row.domes,fixture.tactile?12:0)
      assert(s.rows.slice(1,4).every(r=>r.number==='1350'&&!r.raised&&r.header==='DC'))
      if(!fixture.fault)await take('detail',fixture.tactile?'tactile':fixture.noHeader?'flat':fixture.display??'restored')
    }
    for(const mode of ['player','wide','detail'])await take(mode,'restored-'+mode)
    // Hold an initial decode, then interrupt its publication. The late
    // transport must be harmless even after a completely new load has won.
    await evaluate(()=>{qa.release();qa.hold();void qa.retry()})
    const cancelled=await wait('held')
    log(3,cancelled)
    assert(cancelled.handles>0)
    await evaluate(()=>{qa.advance(1000);qa.release();qa.release()})
    const dropped=await stats()
    log(4,dropped)
    assert(!dropped.sets&&!dropped.handles&&dropped.old)
    const fresh=await evaluate(async()=>{qa.advance(1000);qa.hold(false);await qa.retry();return qa.settled()})
    log(5,fresh)
    const late=await evaluate(async id=>{qa.advance(1000);qa.complete(id);return qa.settled()},cancelled.generation)
    log(6,late)
    assert.equal(fresh.published,late.published)
    assert.notEqual(late.published,cancelled.generation)
    assert(late.sets===1&&!late.old)
    await evaluate(()=>{qa.release();qa.hold();void qa.retry()})
    log(3,await wait('held'))
    await evaluate(()=>qa.advance(8000))
    log(11,await wait('retrying'))
    await evaluate(()=>qa.advance(2000))
    const second=await wait('held')
    log(13,second)
    assert.equal(second.attempts,2)
    await evaluate(()=>qa.advance(8000))
    const failed=await wait('failed')
    log(21,failed)
    assert(failed.old&&!failed.sets&&!failed.handles)
    assert.match(failed.reason,/Timed out/)
    await take('wide','fallback')
    const retry=await evaluate(async()=>{qa.advance(1000);qa.hold(false);await qa.retry();return qa.settled()})
    log(22,retry)
    assert.deepEqual(retry.ids,ids)
    await evaluate(()=>{qa.release();qa.release()})
    assert.equal((await stats()).handles,0)
    assert((await evaluate(()=>qa.catalogue())).every(x=>x.active&&!x.resident))
    await evaluate(()=>qa.retry())
    assert.equal((await stats()).sets,1)
    await evaluate(()=>qa.damage())
    assert.equal((await stats()).ids.length,ids.length-1)
    const reloaded=await evaluate(async()=>{
      const {rooms}=walk,r=rooms.active,l=r.l
      rooms.enter(undefined)
      rooms.unload(r)
      const next=rooms.load(l,1)
      await Promise.all((next.layers??[next]).map(layer=>layer.ready))
      rooms.enter(next)
      await __take.drain()
      return qa.settled()
    })
    log('reload',reloaded)
    assert.deepEqual(reloaded.ids,ids.slice(1))
    await evaluate(()=>{qa.damage(false);qa.damage(false)})
    const repaired=await stats()
    assert.deepEqual(repaired.ids,ids)
    assert.equal(repaired.sets,1)
    await evaluate(()=>qa.revision('stale'))
    const stale=await stats()
    assert.equal(stale.published,repaired.published)
    assert.match(stale.reason,/Stale revision/)
    await evaluate(()=>qa.revision())
    await evaluate(boundary,{tick:0,views:[]})
    await evaluate(()=>{window.snapshots={}})
    for(const mode of ['player','wide','detail'])await take(mode,'repaired-'+mode)
    save('result',record)
    // Walk the same diagonal under the closer in dry daylight, in rain at
    // night and with only the original numbers. No input is sent to a sign.
    async function walkThrough(sky,minute,fallback=false){
      const start=await evaluate(({sky,minute,fallback})=>{
        walk.waterloo.set({sky,minute},true,false)
        if(fallback)qa.release()
        walk.controls.clear()
        walk.chase.camera.copy(normal)
        qa.pose()
        const r=walk.rooms.active
        return {local:r.toRoom([walk.p.x,walk.p.z]),info:walk.info(),old:qa.stats().old}
      },{sky,minute,fallback})
      await page.keyboard.down('w')
      let end
      try{
        for(let step=0;step<6;step++)await evaluate(()=>{
          window.tick=window.tick??0
          for(let i=0;i<15;i++)__take.advance(++window.tick)
        })
        end=await evaluate(()=>{
          const r=walk.rooms.active
          walk.render()
          return {local:r.toRoom([walk.p.x,walk.p.z]),info:walk.info(),title:walk.rooms.title(walk.p),
            ids:qa.stats().ids,sky:walk.waterloo.value.sky,minute:walk.waterloo.value.minute}
        })
      }finally{await page.keyboard.up('w')}
      console.log('passage',start.old,start.local,end.local,end.title,end.sky,end.minute,end.info.blocked)
      assert(start.local[1]>-53.028&&end.local[1]<-53.028)
      assert.equal(start.old,fallback)
      assert(!end.info.blocked&&!end.info.wet)
      assert.deepEqual(end.ids,fallback?[]:ids)
      record.walks.push({start,end})
    }
    await walkThrough('Clear',720)
    await walkThrough('Rain',1260)
    await walkThrough('Clear',720,true)
    await evaluate(async()=>{await qa.retry();walk.controls.clear()})
    await follow({page,evaluate,save,out})
    const away=await evaluate(async()=>{
      if(!await walk.go(57.8,58.1,1.438,.35))throw Error('Away rejected')
      await __take.drain()
      return {point:[walk.p.x,walk.p.z],rooms:qa.catalogue().map(r=>[r.id,r.resident]),handles:probe.trace().live.handles}
    })
    console.log('unloaded',away)
    assert.equal(away.handles,0)
    assert.deepEqual(away.rooms,ids.slice(0,4).map(id=>[id,false]))
    const back=await evaluate(async c=>{
      if(!await walk.go(...c.pose))throw Error('Return rejected')
      const r=walk.rooms.load(walk.plan.layouts.find(l=>l.b.ref==='DC'),1)
      await Promise.all((r.layers??[r]).map(layer=>layer.ready))
      walk.rooms.enter(r)
      await __take.drain()
      qa.pose()
      return qa.settled()
    },c)
    assert.deepEqual(back.ids,ids)
    assert.equal(back.sets,1)
    record.away=away
    log('return',back)
    save('result',record)
    assert.deepEqual(errors,[])
  }finally{await context.close()}
}
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data',{signal:AbortSignal.timeout(90000)})
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',headless:true,timeout:90000,
      args:['--mute-audio','--enable-gpu','--use-angle=metal','--disable-accelerated-2d-canvas','--disable-gpu-rasterization']})
    try{
      if(!process.argv.includes('--release'))await trial(browser,url,false)
    }finally{
      if(process.argv.includes('--production')||process.argv.includes('--release'))await trial(browser,url,true)
    }
  }finally{
    try{await browser?.close()}finally{
      if(server.exitCode===null&&!server.signalCode){const done=once(server,'exit');server.kill();await done}
    }
  }
})
