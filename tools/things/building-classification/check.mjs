// Run from source with the output directory outside the checkout.
import {withViewBuild as withGame} from '../../build.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {realpathSync,readFileSync} from 'node:fs'
import {join,sep} from 'node:path'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {entry,difference} from '../capture-harness/compare.mjs'
import {cases} from './cases.mjs'
import {driver} from './driver.mjs'
import {surveyReads,lifetime} from './live.mjs'
import {decisions} from './decisions.mjs'
import {joins,locality} from './consumers.mjs'
assert(['1','2','3'].includes(process.argv[2]))
const selected=process.argv[2]==='1'?cases:[...cases,surveyReads,decisions,lifetime,...(process.argv[2]==='3'?[joins,locality]:[])]
mkdirSync(process.argv[3])
const out=realpathSync(process.argv[3])
assert(!(out+sep).startsWith(realpathSync('.')+sep))
// Chromium's Linux singleton socket has a 108-byte path limit.
if(process.platform!=='linux')process.env.TMPDIR=out
await withGame(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  const linux=process.platform==='linux'
  browser=await chromium.launch({
   ...(linux?{executablePath:chromium.executablePath()}:{channel:'chrome'}),
   headless:true,args:['--mute-audio','--enable-gpu',linux?'--use-angle=gl-egl':'--use-angle=metal','--ignore-gpu-blocklist']
  })
  const harness=driver(),report=[],failures=[]
  for(const [i,check] of selected.entries()){
  harness.setCase(check.name)
  const errors=[],page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
  page.on('pageerror',e=>errors.push(String(e)))
  page.setDefaultTimeout(120000)
  const epoch=Date.parse('2026-12-19T17:00:00Z')
  await page.clock.setFixedTime(new Date(epoch))
  await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
  await page.addInitScript(()=>{
   let s=12345
   Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
   localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:720}))
   const raf=requestAnimationFrame.bind(window)
   window.requestAnimationFrame=f=>raf(t=>{window.walk?.freeze();f(t)})
  })
  await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa&quality=high')
  await page.waitForFunction(()=>{if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent);return window.walk?.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'},null,{timeout:90000})
  const ready=await page.evaluate(async()=>{
   const w=walk
   w.freeze()
   const gl=w.renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info')
   window.gpu=debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)
   await document.fonts.ready
   if(!await w.go(57.8,58.1,1.438,.084))throw Error('Arrival failed')
   await w.terrain.loadStart(57.8,58.1,410)
   w.update(0,true)
   await Promise.all([...w.terrain.pending.values()])
   await w.streaming.drain()
   window.original=w.chase.camera.clone()
   const {sky,minute}=w.waterloo.value
   return {sky,minute,library:w.plan.data.blocks.find(b=>b.ref==='LIB').id,ready:w.things.ready}
  })
  console.log('GPU',await page.evaluate(()=>window.gpu))
  assert.deepEqual(ready,{sky:'Clear',minute:720,library:43250626,ready:true})
  const live=await page.evaluate(async()=>{
    const ticket=walk.streaming.prepare({x:57.8,z:58.1})
    try{
      await ticket.staged
      return ticket.sample('0_0','building-classification')?.find(r=>r.attributes.legacy===43250626)?.attributes.storeys
    }finally{ticket.cancel()}
  })
  assert.equal(live,10)
  const expose=wide=>page.evaluate(wide=>{
    const w=walk,c=w.chase.camera
    c.copy(window.original)
    if(wide){
      c.fov=76
      c.position.set(36,67,79)
      c.lookAt(-20,18,29)
    }
    c.updateProjectionMatrix()
    c.updateMatrixWorld()
    w.render()
    const {x,y,z,wet,blocked,inside,calls,triangles,textures,geometries}=w.info()
    const fov=c.fov
    const canvas=w.renderer.domElement,pixels=canvas.toDataURL()
    const detail=window.detailQA?.service
    if(detail&&detail.snapshot().some(([,p])=>p?.level)){
      const copy=document.createElement('canvas')
      copy.width=canvas.width;copy.height=canvas.height
      const ctx=copy.getContext('2d',{willReadFrequently:true})
      const sample=()=>{
        ctx.drawImage(canvas,0,0)
        return ctx.getImageData(0,0,copy.width,copy.height).data
      }
      const original=sample()
      try{
        detail.full=true
        w.render()
        if(sample().some((v,i)=>Math.abs(original[i]-v)>1))throw Error('Full detail pixel mismatch')
      }finally{detail.full=false;w.render()}
    }
    c.copy(window.original)
    c.updateProjectionMatrix()
    c.updateMatrixWorld()
    const scene=new Set(),collision=new Set()
    w.scene.traverse(o=>scene.add(o))
    for(const bounds of Object.values(w.phys))if(bounds?.grid?.cells instanceof Map){
      for(const list of bounds.grid.cells.values())for(const item of list)collision.add(item)
    }
    const sets=[scene,collision]
    if(window.members)sets.forEach((set,i)=>{
      const prior=window.members[i]
      if(set.size!==prior.size||[...set].some(o=>!prior.has(o)))throw Error('Membership changed '+i)
    })
    return {pixels,x,y,z,wet,blocked,inside,calls,triangles,textures,geometries,fov,time:w.p.elapsed,
      scene:scene.size,collision:collision.size}
  },wide)
  await expose(false)
  await expose(true)
  await page.evaluate(()=>{
    const scene=new Set(),collision=new Set()
    walk.scene.traverse(o=>scene.add(o))
    for(const bounds of Object.values(walk.phys))if(bounds?.grid?.cells instanceof Map){
      for(const list of bounds.grid.cells.values())for(const item of list)collision.add(item)
    }
    window.members=[scene,collision]
  })
  const before=[],frames=[]
  for(const phase of ['before','after']){
    if(phase==='after'){
      const gate=harness.hold('survey')
      harness.deliver('survey',join(out,check.name))
      console.log(check.name,await check(await gate))
      await harness.drain()
    }
    for(const wide of [false,true]){
      const {pixels,...stats}=await expose(wide)
      console.log(phase,stats)
      assert(!stats.wet&&!stats.blocked&&!stats.inside&&Math.abs(stats.y-5.207)<=.001)
      assert.equal(stats.time,0)
      assert.equal(stats.fov,wide?76:55)
      assert(stats.collision&&stats.scene&&stats.calls&&stats.triangles&&stats.textures&&stats.geometries)
      const name=i+1+'-'+phase+'-'+(wide?'context':'close')+'.jpg'
      await page.screenshot({path:join(out,name),quality:96})
      frames.push(await entry(out,name))
      if(phase==='before')before.push({stats,pixels})
      else{
        assert.equal(difference(before[+wide].stats,stats),undefined)
        assert(pixels===before[+wide].pixels,'canvas changed')
      }
    }
  }
  assert.equal(frames.length,4)
  report.push({frames,stats:before.map(b=>b.stats)})
  await page.close()
  if(errors.length)failures.push({check:check.name,errors})
  }
  assert.equal(report.length,selected.length)
  writeFileSync(join(out,'report.json'),JSON.stringify({report,failures,trace:harness.trace()}))
  harness.reset()
  assert.deepEqual(failures,[])
  if(process.argv[2]==='3'){
   const audit=JSON.parse(readFileSync(join(out,'joins.json')))
   assert.deepEqual(audit.coverage,['surveyed','surveyed'],'Both municipalities must be fully reconciled')
  }
 }finally{
  try{await browser?.close()}finally{server.kill('SIGTERM')}
 }
})
