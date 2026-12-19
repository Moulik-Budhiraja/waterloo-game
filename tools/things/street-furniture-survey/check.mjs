import assert from 'node:assert/strict'
import fs from 'node:fs'
import {join,resolve,sep} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {prime,settle} from '../../../src/things/capture-harness/browser.mjs'
import {physics,municipal} from './cases.mjs'

import {streetCheck,wholeCity} from './checks.mjs'
import {configure,runtime} from './live.mjs'
const second=process.argv[2]==='2'
const out=resolve(process.argv[3])
assert((second||process.argv[2]==='1')&&out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
fs.mkdirSync(out,{recursive:true})
const spec={when:'2026-12-19T12:00:00-05:00',sky:'Clear',seed:12345,level:'ground',
  pose:[24.5,-24.2,-.28,.21],cameras:[],fixtures:{},wait:['level-of-detail/settled']}

function state(){
  const w=walk,stations=w.site.waste.stations,station=stations.get('physics')
  const {y,wet,blocked,inside}=w.info()
  if(Math.abs(y-3.521)>.001||wet||blocked||inside||w.p.elapsed!==0||w.terrain.pending.size||
    w.controls.keys.size||document.fonts.status!=='loaded'||station.barriers.length!==4)throw Error('Physics setup')
  if((window.originalStation??=station)!==station)throw Error('Station replaced')
  return {y,stations:stations.size,barriers:station.barriers.length,storage:Object.keys(localStorage).sort(),
    colliders:Object.values(w.phys).filter(v=>v?.grid?.cells).map(v=>[...v.grid.cells.values()].reduce((n,a)=>n+a.length,0)),
    sound:document.querySelector('#audio').getAttribute('aria-label'),hud:document.body.innerText}
}

async function expose(page,i,phase,view){
  const metrics=await page.evaluate(({phase,view})=>{
    const w=walk,c=w.chase.camera
    window.saved=c.clone()
    if(view==='wide'){
      c.fov=76
      c.position.set(20,11.5205,-18)
      c.lookAt(27.9,4.1205,-26.8)
      c.updateProjectionMatrix()
      c.updateMatrixWorld()
    }
    w.render()
    const {calls,triangles}=w.info()
    const gl=w.renderer.getContext(),raw=new Uint8Array(960*540*4)
    gl.readPixels(0,0,960,540,gl.RGBA,gl.UNSIGNED_BYTE,raw)
    if(gl.getError()||!raw.some((v,j)=>j%4!==3&&v))throw Error('Empty exposure')
    let max=0
    if(phase==='before')(window.baseline??={})[view]=raw
    else for(let j=0;j<raw.length;j++)if(j%4!==3)max=Math.max(max,Math.abs(raw[j]-baseline[view][j]))
    return {calls,triangles,max,time:w.p.elapsed,fov:c.fov,at:c.position.toArray()}
  },{phase,view})
  const path=join(out,i+'-'+phase+'-'+view+'.jpg')
  assert((await page.screenshot({path,quality:95})).length>10000)
  await page.evaluate(()=>{walk.chase.camera.copy(saved);walk.render()})
  console.log(i,phase,view,metrics)
  assert.equal(metrics.time,0)
  assert.equal(metrics.fov,view==='wide'?76:55)
  assert(metrics.max<=1,'RGB delta '+metrics.max)
  const {max,...matched}=metrics
  return matched
}

async function trial(browser,url,i,exercise,idle){
  const context=await browser.newContext({viewport:{width:960,height:540},deviceScaleFactor:1})
  const tmp=fs.mkdtempSync(join(out,'fixtures-'))
  try{
    const page=await context.newPage(),errors=[]
    page.setDefaultTimeout(90000)
    page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
    page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
    const clock=Date.parse('2026-12-19T17:00:00Z')
    await page.clock.setFixedTime(clock)
    await page.route('**/conditions*',r=>r.fulfill({json:{clock,report:null}}))
    const requests=i===4?await configure(page,join(tmp,'source')):[]
    await page.addInitScript(prime,spec)
    await page.addInitScript(()=>{
      Object.defineProperty(window,'walk',{configurable:true,set(w){
        w.freeze()
        Object.defineProperty(window,'walk',{value:w})
      }})
    })
    await page.goto(url)
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk?.things.ready&&document.body.matches('.ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
    })
    const pose=await page.evaluate(settle,spec)
    assert.deepEqual([pose.sky,pose.minute,pose.level],['Clear',720,'ground'])
    console.log(i,pose,await page.evaluate(()=>{
      const gl=walk.renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
      return ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
    }))
    const pair=async phase=>[await expose(page,i,phase,'close'),await expose(page,i,phase,'wide')]
    const initial=await page.evaluate(state)
    const before=await pair('before')
    const ordinary=async phase=>{
      assert.deepEqual(await pair(phase),before)
      assert.deepEqual(await page.evaluate(state),initial)
    }
    if(i!==4){
      console.log(i,await exercise(join(tmp,'source')))
      await ordinary('after')
    }else console.log(i,await runtime(page,requests,()=>ordinary('queried')))
    if(second){
      // A whole-host restart also rebuilds unrelated systems. Compare one idle
      // restart (case 3) and one with a pending read (case 4) in fresh contexts.
      // Both still check every RGB sample against their own cold start.
      if(i===3)await page.evaluate(async()=>{walk.things.stop();await walk.things.restart()})
      await page.evaluate(settle,spec)
      const frames=await pair(i===3?'idle-restart':'after')
      const after=await page.evaluate(state)
      const restarted={frames,after}
      if(i===4)assert.deepEqual(restarted,idle)
      assert.deepEqual(errors,[])
      return restarted
    }
    assert.deepEqual(errors,[])
  }finally{
    try{await context.close()}finally{fs.rmSync(tmp,{recursive:true,force:true})}
  }
}

process.env.TMPDIR=out
if(second){
  const report=wholeCity()
  fs.writeFileSync(join(out,'coverage.json'),JSON.stringify(report,null,2)+'\n')
  console.log(report.counts,report.osm,report.streetChecks,report.cells,report.unaccounted)
}
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  const exited=once(server,'exit')
  try{
    const [line]=await Promise.race([once(server.stdout,'data'),exited.then(()=>{throw Error('server exited')})])
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']})
    if(second){
      const idle=await trial(browser,url,3,streetCheck)
      await trial(browser,url,4,null,idle)
    }else{
      await trial(browser,url,1,physics)
      await trial(browser,url,2,municipal)
    }
  }finally{
    try{await browser?.close()}finally{server.kill();await exited}
  }
})
