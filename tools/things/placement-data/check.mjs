import assert from 'node:assert/strict'
import fs from 'node:fs'
import {resolve,join,sep} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {cases} from './cases.mjs'

import {prime,settle} from '../../../src/things/capture-harness/browser.mjs'
import {bundle,configure,instrument,exercise as live} from './live.mjs'
const runtime=process.argv[2]==='2'
const out=resolve(process.argv[3])
assert((runtime||process.argv[2]==='1')&&out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
fs.mkdirSync(out,{recursive:true})
process.env.TMPDIR=out
async function expose(page,i,phase,wide){
  const view=wide?'wide':'close',path=join(out,i+'-'+phase+'-'+view+'.jpg')
  const result=await page.evaluate(({wide,view,phase})=>{
    const w=walk,c=w.chase.camera
    window.saved=c.clone()
    if(wide){
      c.fov=76;c.position.set(20,11.5205,-18);c.lookAt(27.9,4.1205,-26.8)
      c.updateProjectionMatrix();c.updateMatrixWorld()
    }
    w.render()
    const {calls,triangles}=w.info()
    const gl=w.renderer.getContext(),raw=new Uint8Array(960*540*4)
    gl.readPixels(0,0,960,540,gl.RGBA,gl.UNSIGNED_BYTE,raw)
    if(gl.getError()||!raw.some((v,j)=>j%4!==3&&v))throw Error('Empty exposure')
    let max=0
    if(phase==='before')(window.framesByView??={})[view]=raw
    else for(let j=0;j<raw.length;j++)if(j%4!==3)max=Math.max(max,Math.abs(raw[j]-framesByView[view][j]))
    return {calls,triangles,max,fov:c.fov,time:w.p.elapsed}
  },{wide,view,phase})
  assert((await page.screenshot({path,quality:95})).length>10000)
  await page.evaluate(()=>{walk.chase.camera.copy(saved);walk.render()})
  assert.equal(result.time,0);assert.equal(result.fov,wide?76:55)
  assert(result.max<=1,'RGB delta '+result.max)
  console.log(i,phase,view,result)
  return [result.calls,result.triangles]
}
async function trial(browser,url,i,exercise,js){
  const context=await browser.newContext({viewport:{width:960,height:540},deviceScaleFactor:1})
  const temp=fs.mkdtempSync(join(out,'fixtures-'))
  try{
    const page=await context.newPage(),errors=[]
    page.setDefaultTimeout(90000)
    page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
    page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
    const clock=Date.parse('2026-12-19T17:00:00Z')
    await page.clock.setFixedTime(clock)
    await page.route('**/conditions*',r=>r.fulfill({json:{clock,report:null}}))
    const trialRoot=join(temp,'source')
    const requests=runtime?await configure(page,trialRoot,i,js):[]
    const spec={when:'2026-12-19T12:00:00-05:00',sky:'Clear',seed:12345,pose:[24.5,-24.2,-.28,.21],cameras:[],fixtures:{'probe-a':{}},wait:['probe-a/start']}
    if(runtime)await page.addInitScript(prime,spec)
    await page.addInitScript(()=>{
      localStorage.setItem('waterloo.atmosphere.v1','{"sky":"Clear","minute":720}')
      let s=12345
      Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
      Object.defineProperty(window,'walk',{configurable:true,set(w){w.freeze();Object.defineProperty(window,'walk',{value:w})}})
    })
    const start=async()=>{
      await page.goto(url)
      await page.waitForFunction(()=>{if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent);return window.walk?.things.ready&&document.body.matches('.ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'})
      if(runtime){
        await page.evaluate(instrument)
        await page.evaluate(settle,spec)
      }
      await page.evaluate(async runtime=>{
        await document.fonts.ready
        const w=walk
        if((!runtime&&!await w.go(24.5,-24.2,-.28,.21))||!w.site.waste.stations.get('physics'))throw Error('Physics station')
        if(!runtime)w.update(0,true)
        await Promise.all(w.terrain.pending.values())
        const {y,wet,blocked,inside}=w.info(),{sky,minute}=w.waterloo.value
        if(Math.abs(y-3.521)>.001||wet||blocked||inside||sky!=='Clear'||minute!==720)throw Error(JSON.stringify({y,wet,blocked,inside,sky,minute}))
      },runtime)
    }
    await start()
    const pair=async phase=>[await expose(page,i,phase,false),await expose(page,i,phase,true)]
    const before=await pair('before')
    if(runtime){
      assert.equal(requests.length,0)
      console.log(i,await page.evaluate(live,i))
      if(i===5||i===8){
        const n=i===5?3:1
        assert.equal(requests.filter(r=>r.endsWith('manifest.json')).length,n)
        assert.equal(requests.length,n+3)
        assert.equal(new Set(requests).size,requests.length)
      }
      if(i===6){
        assert.deepEqual(await pair('after'),before)
        await start()
        await page.evaluate(async()=>{
          if(probe.service.inspect().some(l=>l.readers||l.cells.length))throw Error('restored cache')
          const h=await probe.service.query('probe-a/bins',[0,-256,256,0],new AbortController().signal)
          if(h.rows[0].id!=='probe-a/bins/physics')throw Error('reload')
          h.release()
        })
      }
    }else await exercise(trialRoot)
    if(i!==6)assert.deepEqual(await pair('after'),before)
    assert.deepEqual(errors,[])
  }finally{await context.close();fs.rmSync(temp,{recursive:true,force:true})}
}
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('server exited')})])
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']})
    if(runtime){
      const js=await bundle(out)
      for(const i of [5,6,7,8])await trial(browser,url,i,null,js)
    }else for(const [i,exercise] of cases.entries())await trial(browser,url,i+1,exercise)
  }finally{try{await browser?.close()}finally{server.kill()}}
})
