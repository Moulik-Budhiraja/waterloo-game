import assert from 'node:assert/strict'
import {reflections} from './water.mjs'
import {detail} from './detail.mjs'
import {coverage} from './coverage.mjs'
import {travel} from './travel.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve} from 'node:path'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
const {chromium}=await import(resolve('node_modules/playwright-core/index.mjs'))
const {withViewBuild:withGame}=await import(resolve("tools/build.mjs"))
// Run from the source root with a fresh output directory outside source.
// Keep the real performance clock for the synchronous readback comparison.
const out=resolve(process.argv[2])
mkdirSync(out)
const data=JSON.parse(readFileSync('public/assets/campus.json'))
const {load}=await import('../../world/wishlist.mjs')
console.log('inventory',{tiles:new Set(data.tiles).size,blocks:data.blocks.length,
  towers:data.blocks.filter(b=>b.city&&b.h>=12&&b.ref!=='CSB').length,
  stacks:data.blocks.filter(b=>b.ref==='CSB').length,trees:data.trees.length,
  consumers:load().filter(i=>i.deps.includes('sky-and-atmosphere')).map(i=>i.id)})
await withGame(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1,timezoneId:'America/Toronto'})
    const errors=[]
    page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
    page.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(0,1500));errors.push(m.text().slice(0,1500))}})
    const date=new Date('2026-10-06T13:00:00-04:00')
    await page.clock.setFixedTime(date)
    await page.route('**/conditions',r=>r.fulfill({json:{clock:+date,report:null}}))
    await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
    await page.addInitScript(()=>{
      window.__take={seed:17}
      let s=17
      Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
      if(!localStorage.getItem('waterloo.atmosphere.v1'))localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:780}))
      const watcher=new MutationObserver(()=>{
        if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watcher.disconnect()}
      })
      watcher.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
    })
    await page.goto(url)
    await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:160000})
    console.log('ready')
    const start=await page.evaluate(async()=>{
      await document.fonts.ready
      walk.controls.clear()
      if(!await walk.go(57.8,58.1,1.438,-.18))throw Error("Rejected quad")
      await walk.streaming.drain()
      await walk.terrain.loadStart(57.8,58.1,410)
      while(walk.terrain.pending.size)await Promise.all(walk.terrain.pending.values())
      walk.update(0,true)
      const info=walk.renderer.info,reset=info.reset.bind(info)
      let calls=0,triangles=0
      info.reset=()=>{calls+=info.render.calls;triangles+=info.render.triangles;reset()}
      window.draw=()=>{reset();calls=triangles=0;walk.render();return {calls:calls+info.render.calls,triangles:triangles+info.render.triangles}}
      const gl=walk.renderer.getContext()
      return {...walk.info(),...draw(),camera:walk.chase.camera.position.toArray(),fov:walk.chase.camera.fov,far:walk.chase.camera.far,skylines:walk.arch.skyline.parts.length,tiles:walk.terrain.tiles.size,buffer:[gl.drawingBufferWidth,gl.drawingBufferHeight],samplers:gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS),weather:walk.environmentQA?.current()}
    })
    console.log('start',JSON.stringify(start))
    const results={start}
    const output=(name,r)=>{
      const {png,fullPng,...data}=r
      if(fullPng)writeFileSync(resolve(out,name+'-full.png'),Buffer.from(fullPng.split(',')[1],'base64'))
      if(png)writeFileSync(resolve(out,name+'.png'),Buffer.from(png.split(',')[1],'base64'))
      results[name]=data
      writeFileSync(resolve(out,'results.json'),JSON.stringify(results,null,2))
    }
    await page.evaluate(async()=>{
      const id='sky-and-atmosphere',qa=walk.skyQA
      await capture.prepare({[id]:{pose:'near',mode:'full',weather:{sky:'Clear',minute:780}}},17)
      await capture.ready([id+'/skyReady'])
      const gl=walk.renderer.getContext(),pixels=new Uint8Array(100)
      window.suns={780:[.044363631,.658246644,.751493995],1130:[-.991716086,-.001343511,.128442205],
        1165:[-.993450909,-.111700307,.024048569],0:[-.301064173,-.750213749,-.588676222]}
      window.set=async (pose,minute,sky='Clear',pinned=true)=>{
        qa.pin({sky,minute,...(pinned?{sun:suns[minute]}:{})})
        qa.pose(pose)
        await qa.settled()
      }
      window.square=(x=640,y=360)=>{
        gl.readPixels(x-2,y-2,5,5,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
        return [0,1,2].map(i=>pixels.filter((_,j)=>j%4===i).sort()[12])
      }
      window.only=()=>{
        const c=walk.skyQA.camera,s=walk.gfx.sky,a=c.layers.mask,b=s.layers.mask
        try{
          c.layers.set(31);s.layers.enable(31)
          walk.render()
        }finally{c.layers.mask=a;s.layers.mask=b}
      }
      window.snap=()=>gl.canvas.toDataURL()
    })
    async function inspectLake(){
      const lake=await page.evaluate(async()=>{
        walk.waterloo.set({sky:'Clear',minute:780},true,false)
        if(!await walk.go(1087.094,376.925,-2.77,.1))throw Error('Rejected quay')
        await walk.streaming.drain()
        await walk.skyQA.settled()
        walk.update(0,true)
        const counts=draw()
        const sample=square(365,630)
        return {sample,counts,png:snap(),water:walk.phys.wet(1101,421),ground:walk.p.y,
          stats:walk.skyQA.stats(),error:walk.renderer.getContext().getError()}
      })
      output('lake',lake)
      console.log('lake',lake.ground,lake.stats.origin,lake.water,lake.error)
      assert.ok(lake.sample.some(c=>c>20),'Missing open sky on the lake frame')
      assert.ok(lake.water&&lake.ground<0&&lake.stats.origin.y<0&&!lake.error)
      if(process.argv.includes('--reflections'))await reflections(page,output)
    }
    if(process.argv.includes('--detail')){
      await detail(page,out,output,process.argv.includes('--flight'))
      if(errors.length)throw Error(errors.join('\n'))
      return
    }
    if(process.argv.includes('--flight')){
      await travel(page,output)
      if(process.argv.includes('--lake'))await inspectLake()
      if(process.argv.includes('--restore'))await restore(page,output)
      if(errors.length)throw Error(errors.join('\n'))
      return
    }
    if(process.argv.includes('--coverage')){
      await coverage(page,output)
      await page.evaluate(()=>walk.skyQA.dispose())
      if(process.argv.includes('--lake'))await inspectLake()
      if(errors.length)throw Error(errors.join('\n'))
      return
    }
    if(process.argv.includes('--smoke')){
      for(const pose of ['near','wide','top']){
        const row=await page.evaluate(async pose=>{
          await set(pose,780)
          return {counts:draw(),stats:walk.skyQA.stats(),sample:square(),png:snap(),gl:walk.renderer.getContext().getError()}
        },pose)
        output(pose,row)
        console.log(pose,row.sample,row.gl)
      }
      await page.evaluate(()=>walk.skyQA.dispose())
      if(process.argv.includes('--lake'))await inspectLake()
      if(errors.length)throw Error(errors.join('\n'))
      return
    }
    // Repeat complete pairs in an otherwise fresh game to quantify
    // variation under contention. Keep every sample, including outliers.
    if(process.argv.includes('--timings')){
      for(let i=1;i<=3;i++)await measure(page,(name,row)=>output(name+'-'+i,row))
      await page.evaluate(()=>walk.skyQA.dispose())
      if(process.argv.includes('--lake'))await inspectLake()
      if(process.argv.includes('--restore'))await restore(page,output)
      if(errors.length)throw Error(errors.join('\n'))
      return
    }
    const cases=[['near',780],['wide',780],['zenith',780],['west',1130],['west',1165],['near',0],['top',780]]
    for(const [pose,minute] of cases){
      const label=pose+minute
      const r=await page.evaluate(async ([pose,minute])=>{
        const q=walk.skyQA,gl=walk.renderer.getContext()
        await set(pose,minute)
        const images=[],counts=[]
        const read=()=>{
          const bytes=new Uint8Array(1280*720*4)
          gl.readPixels(0,0,1280,720,gl.RGBA,gl.UNSIGNED_BYTE,bytes)
          return bytes
        }
        let full,open,fullPng
        for(const mode of ['full','automatic','constrained']){
          q.mode(mode)
          counts.push(draw())
          const current=read()
          if(!full){full=current;open=square(365,630);fullPng=snap()}
          let max=0
          for(let i=0;i<full.length;i++)max=Math.max(max,Math.abs(full[i]-current[i]))
          images.push({mode,max,stats:q.stats()})
        }
        const png=snap()
        only()
        const sky=square(365,630)
        await set(pose,minute,'Clear',false)
        walk.render()
        const detached=q.camera.position
        const orbit=walk.ephemerisQA.service().at(detached,q.stats().instant)
        return {png,fullPng,counts,images,open,sky,unpinned:q.stats().sun,orbit:orbit.sun,error:gl.getError()}
      },[pose,minute])
      console.log(label,r.images.map(d=>d.max),r.open,r.sky,r.error)
      output(label,r)
    }
    for(const [minute,yaw,angle] of [[780,0,90],[780,-2.15,1],[1130,1.69,3],[1130,1.69,12],[1165,1.69,30]]){
      const r=await page.evaluate(async ([minute,yaw,angle])=>{
        const q=walk.skyQA
        const pitch=-angle*Math.PI/180
        await set([57.8,74,58.1,yaw,pitch],minute)
        q.mode('full',true);only()
        const codes=square()
        const dir=q.camera.getWorldDirection(q.camera.position.clone()).toArray()
        const probe=q.probe({dir})
        q.mode('automatic')
        return {codes,dir,probe}
      },[minute,yaw,angle])
      console.log('colour',minute,angle,r.codes,r.probe.gpu.I,r.probe.reference.I)
      output('color'+minute+'-'+angle,r)
    }
    for(const sky of ['Partly cloudy','Overcast','Fog','Rain','Snow','Clear']){
      const r=await page.evaluate(async sky=>{
        await set('near',780,sky)
        walk.render()
        return {png:snap(),stats:walk.skyQA.stats(),drops:walk.atmosphere.drops.visible}
      },sky)
      console.log(sky,r.stats.visibilityM,r.drops)
      output(sky,r)
    }
    await exercise(page,output)
    if(process.argv.includes('--travel'))await travel(page,output)
    if(process.argv.includes('--lake'))await inspectLake()
    if(process.argv.includes('--restore'))await restore(page,output)
    validate(results)
    if(errors.length)throw Error(errors.join('\n'))
  }finally{
    try{await browser?.close()}finally{server.kill('SIGTERM')}
  }
})

async function measure(page,output){
  for(const pose of ['near','wide','top']){
    const r=await page.evaluate(async pose=>{
      const q=walk.skyQA,gl=walk.renderer.getContext(),pixel=new Uint8Array(4)
      await set(pose,780)
      // A mode change invalidates all six reflection faces. Warm each
      // complete path before measuring the stationary, unchanged scene.
      const cost={original:{times:[]},automatic:{times:[]}}
      for(const mode of ['original','automatic']){
        q.mode(mode)
        for(let i=0;i<25;i++){
          const start=performance.now()
          const counts=draw()
          gl.readPixels(640,360,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
          const ms=performance.now()-start
          if(i>=5)cost[mode].times.push(ms)
          Object.assign(cost[mode],counts)
        }
      }
      for(const row of Object.values(cost)){
        row.times.sort((a,b)=>a-b)
        row.median=row.times[9]
        row.p95=row.times[18]
      }
      q.fault('refresh')
      const refresh=draw()
      // Count linked active samplers only after the timed section. Includes
      // vertex samplers, so this is an upper bound on fragment units.
      const types=new Set([gl.SAMPLER_2D,gl.SAMPLER_3D,gl.SAMPLER_CUBE,gl.SAMPLER_2D_ARRAY,
        gl.SAMPLER_2D_SHADOW,gl.SAMPLER_2D_ARRAY_SHADOW,gl.SAMPLER_CUBE_SHADOW,
        gl.INT_SAMPLER_2D,gl.UNSIGNED_INT_SAMPLER_2D,gl.INT_SAMPLER_3D,gl.UNSIGNED_INT_SAMPLER_3D,
        gl.INT_SAMPLER_CUBE,gl.UNSIGNED_INT_SAMPLER_CUBE,gl.INT_SAMPLER_2D_ARRAY,gl.UNSIGNED_INT_SAMPLER_2D_ARRAY])
      const samplers=walk.renderer.info.programs.map(({program})=>{
        const n=gl.getProgramParameter(program,gl.ACTIVE_UNIFORMS)
        let count=0
        for(let i=0;i<n;i++){
          const uniform=gl.getActiveUniform(program,i)
          if(uniform&&types.has(uniform.type))count+=uniform.size
        }
        return count
      })
      return {...cost,refresh,samplers,stats:q.stats(),error:gl.getError()}
    },pose)
    output('cost-'+pose,r)
    const {original:a,automatic:b,refresh:c}=r
    console.log('cost',pose,[a.median,a.p95],[b.median,b.p95],b.calls-a.calls,b.triangles-a.triangles,c.calls-b.calls,c.triangles-b.triangles)
  }
}

async function exercise(page,output){
  const numeric=await page.evaluate(async()=>{
    const q=walk.skyQA
    await set('wide',780)
    const from={x:57.8,y:0,z:58.1},dir=[1,0,0],up=[0,1,0]
    const species=[{}, {rayleigh:false},{mie:false},{rayleigh:false,mie:false},{}].map(opt=>q.probe({dir:up,...opt}).gpu)
    const rows=[]
    for(const v of [0,1,150,30000,200000]){
      q.pin({minute:780,sky:'Clear',visibilityM:v})
      rows.push([0,.5,1].map(f=>q.probe({dir,from,distance:f*Math.max(1,v)})))
    }
    q.pin({minute:780,sky:'Clear'})
    const vertical=q.probe({dir:[0,-1,0],from:{...from,y:545},distance:545})
    const horizontal=q.probe({dir,from,distance:545})
    const extra=q.probe({dir,from:{...from,y:-4.821},distance:4417.41})
    const joins=[]
    for(const a of [{...from,y:545},{...from,x:from.x+545}]){
      const b={...from},mid={x:(a.x+b.x)/2,y:a.y/2,z:a.z}
      const segment=q.service.segment,full=segment(a,b),near=segment(a,mid),far=segment(mid,b)
      const layers=[]
      for(const t of [1,0]){
        const remove=q.service.registerLayer('half',(_,__,[,d])=>({distance:d/2,T:[t,t,t],I:[0,0,0]}))
        layers.push(segment(a,b));remove()
      }
      joins.push({full,near,far,layers,restored:segment(a,b)})
    }
    const wrap=[]
    for(let i=0;i<=24;i++){
      q.pose([57.8,74,58.1,1.69+Math.PI*2*i/24,-.18])
      only()
      wrap.push(square())
      q.advance(2/24)
    }
    return {rows,vertical,horizontal,extra,joins,species,phase:[-1,0,1].map(q.phase),wrap}
  })
  output('numeric',numeric)
  console.log('range',numeric.rows.map(row=>row.map(v=>v.gpu.T[1])),numeric.vertical.gpu.T,numeric.horizontal.gpu.T)
  const close=(a,b,tol)=>assert.ok(Math.abs(a-b)<=tol,a+' vs '+b)
  numeric.rows.forEach(row=>row.forEach((r,i)=>{
    close(r.gpu.T[1],20**(-.5*i),.001)
    r.gpu.T.forEach((t,j)=>close(t,r.reference.T[j],.001))
  }))
  close(numeric.vertical.gpu.T[1],.95605,.001)
  close(numeric.horizontal.gpu.T[1],.947032,.001)
  for(const {full,near,far,layers,restored} of numeric.joins)for(let i=0;i<3;i++){
    close(full.T[i],near.T[i]*far.T[i],.001)
    close(full.I[i],near.I[i]+near.T[i]*far.I[i],.003)
    close(layers[0].I[i],full.I[i],.003)
    close(layers[1].I[i],near.I[i],.003)
    close(restored.I[i],full.I[i],.003)
  }
  numeric.wrap[0].forEach((c,i)=>close(c,numeric.wrap.at(-1)[i],1))
  await measure(page,output)
  const faults=await page.evaluate(async()=>{
    const q=walk.skyQA,log=[],events=[]
    const off=q.service.subscribe(s=>events.push(s))
    await set('near',780)
    const record=async name=>{
      await Promise.resolve();await Promise.resolve()
      walk.render()
      const {event,mode,reason,generation,pending,allocated}=q.resources()
      log.push({name,event,mode,reason,generation,pending,allocated,color:square(365,630)})
    }
    q.fault('hold');q.fault('bad-link');await record('link')
    q.advance(1);q.fault('hold');q.fault('restart');await q.settled()
    q.fault('obsolete');await record('obsolete')
    q.fault('hold')
    for(const seconds of [5,2,5]){q.advance(seconds);await record('advance-'+seconds)}
    q.advance(1);q.fault('analytic');await record('original')
    q.advance(1);q.fault('retry');await q.settled();await record('retry')
    q.fault('hold');q.fault('lost');q.fault('restore');await q.settled()
    q.fault('obsolete');await record('restored')
    const remove=q.service.registerLayer('broken',()=>{throw Error('offline')})
    let rejected=0
    for(const dir of [[0,0,0],[NaN,0,0],[1,Infinity,0]]){
      try{q.service.skyAt(walk.p,dir)}catch{rejected++}
    }
    const samples=[0,1].map(()=>q.service.skyAt(walk.p,[0,1,0]).rgb)
    remove();off()
    return {log,events,rejected,samples,errors:q.stats().errors,preference:localStorage.getItem('waterloo.atmosphere.v1')}
  })
  console.log('recovery',faults.log)
  output('faults',faults)
  assert.equal(faults.errors,1)
  assert.equal(faults.rejected,3)
  assert.deepEqual(faults.log.map(r=>r.mode),['analytic','table','analytic','analytic','analytic','original','table','table'])
  const release=await page.evaluate(async()=>{
    const q=walk.skyQA
    q.fault('hold')
    q.dispose()
    await q.settled()
    walk.render()
    const active=q.resources()
    walk.things.stop()
    const stopped=q.resources()
    await walk.things.restart()
    await walk.skyQA.settled()
    walk.update(0,true);walk.render()
    return {active,stopped,after:walk.skyQA.resources(),preference:localStorage.getItem('waterloo.atmosphere.v1')}
  })
  output('release',release)
  console.log('release',release)
  assert.ok(!release.active.pending&&release.active.allocated===1&&release.active.mode==='table')
  assert.equal(release.stopped.bytes+release.stopped.allocated+release.stopped.callbacks,0)
}

function validate(results){
  assert.deepEqual(results.start.buffer,[1280,720])
  for(const [time,angle,target] of [[780,90,[76,135,207]],[780,1,[207,221,232]],
    [1130,3,[250,157,91]],[1130,12,[222,138,160]],[1165,30,[34,57,109]]]){
    const {codes,probe}=results['color'+time+'-'+angle]
    assert.ok(codes.every((c,i)=>Math.abs(c-target[i])<=24))
    const [r,g,b]=codes
    if(angle===90)assert.ok(b>g&&g>r)
    if(angle===1)assert.ok(Math.max(...codes)-Math.min(...codes)<=40)
    if(angle===3)assert.ok(r>g&&g>b)
    if(angle===12)assert.ok(r>b&&b>g)
    if(angle===30)assert.ok(b-g>=30)
    assert.ok(probe.reference.change<=.0005)
  }
  for(const name of ['near780','wide780','zenith780','west1130','west1165','near0','top780']){
    const q=results[name]
    assert.equal(q.error,0)
    assert.ok(q.images.every(i=>i.max<=2&&i.stats.mode==='table'))
    assert.ok(q.images[0].stats.bytes>q.images[1].stats.bytes)
    assert.ok(q.orbit.every((x,i)=>Math.abs(x-q.unpinned[i])<1e-6))
    if(name!=='top780')assert.deepEqual(q.open,q.sky)
  }
  for(const [sky,v] of Object.entries({Clear:30000,'Partly cloudy':25000,Overcast:15000,Fog:150,Rain:4000,Snow:1200})){
    const {stats,drops}=results[sky]
    assert.equal(stats.visibilityM,v)
    assert.equal(drops,sky==='Rain'||sky==='Snow')
  }
  const {species}=results.numeric
  assert.deepEqual(species[0],species[4])
  assert.deepEqual(species[3].I,[0,0,0])
  assert.ok(species[1].I.every((v,i)=>v>0&&species[2].I[i]>0&&Math.abs(v+species[2].I[i]-species[0].I[i])<.001))
  for(const pose of ['near','wide','top']){
    const {stats,original:a,automatic:b,refresh:c,error}=results['cost-'+pose]
    assert.equal(error,0)
    assert.ok(stats.peak<=1658880&&stats.mode==='table')
    assert.ok(c.calls-b.calls<=6&&c.triangles-b.triangles<=6)
    assert.equal(b.calls,a.calls);assert.equal(b.triangles,a.triangles)
    if(b.median-a.median>2||b.p95-a.p95>4)console.warn('Timing over budget',pose,b.median-a.median,b.p95-a.p95)
  }
  assert.equal(results.release.preference,JSON.stringify({sky:'Clear',minute:780}))
  for(const id of ['short','long']){
    const pairs=results['sky-'+id]?.pairs
    if(pairs)assert.ok(pairs.every(({row})=>row.every(r=>r.max<=2)))
  }
}

async function restore(page,output){
  const loss=await page.evaluate(async()=>{
    const q=walk.skyQA,renderer=walk.renderer,c=renderer.domElement
    const once=type=>new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(Error(type+' timed out')),45000)
      c.addEventListener(type,()=>{clearTimeout(timer);resolve()},{once:true})
    })
    const wait=once('webglcontextlost')
    q.fault('hold')
    renderer.forceContextLoss()
    await wait
    const interrupted=q.resources()
    await new Promise(resolve=>setTimeout(resolve,300))
    const restored=once('webglcontextrestored')
    renderer.forceContextRestore()
    await restored
    await q.settled()
    q.fault('obsolete')
    walk.update(0,true);walk.render()
    return {interrupted,restored:q.resources(),color:square(365,630),gl:renderer.getContext().getError()}
  })
  console.log('real context',loss)
  output('real-loss',loss)
  assert.equal(loss.interrupted.allocated,0);assert.equal(loss.restored.mode,'table')
  assert.ok(loss.color.some(c=>c>20)&&loss.gl===0,'Black or invalid restored frame')
  await page.reload()
  await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:160000})
  const restored=await page.evaluate(async()=>{
    await document.fonts.ready
    await walk.go(57.8,58.1,1.438,-.18)
    await walk.streaming.drain()
    await walk.skyQA.settled()
    walk.update(0,true);walk.render()
    const gl=walk.renderer.getContext(),pixel=new Uint8Array(4)
    gl.readPixels(365,630,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
    return {stats:walk.skyQA.stats(),pixel:[...pixel],pref:localStorage.getItem('waterloo.atmosphere.v1'),
      position:[walk.p.x,walk.p.z],light:walk.gfx.air.toSun.value.toArray()}
  })
  await page.keyboard.down('w')
  try{
    await page.evaluate(()=>{for(let i=0;i<20;i++)walk.update(1/60);walk.render()})
  }finally{await page.keyboard.up('w')}
  const after=await page.evaluate(()=>({position:[walk.p.x,walk.p.z],light:walk.gfx.air.toSun.value.toArray(),
    sun:walk.environmentQA.at(walk.p).sun,status:walk.skyQA.resources()}))
  output('reload',{restored,after})
  console.log('reload',restored.pref,restored.pixel,after)
  assert.equal(restored.pref,JSON.stringify({sky:'Clear',minute:780}))
  assert.equal(restored.stats.allocated,1)
  assert.ok(restored.pixel.slice(0,3).some(c=>c>20),'Black frame on reload')
  assert.ok(after.sun.every((v,i)=>Math.abs(after.light[i]-v)<1e-6))
  assert.notDeepEqual(restored.position,after.position)
}
