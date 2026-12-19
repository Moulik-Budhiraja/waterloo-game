import assert from 'node:assert/strict'
import fs from 'node:fs'
import {resolve,join,sep} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {cases} from './cases.mjs'

const out=resolve(process.argv[3])
assert(process.argv[2]==='1'&&out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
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
async function trial(browser,url,i,exercise){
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
    await page.addInitScript(()=>{
      localStorage.setItem('waterloo.atmosphere.v1','{"sky":"Clear","minute":720}')
      let s=12345
      Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
      Object.defineProperty(window,'walk',{configurable:true,set(w){w.freeze();Object.defineProperty(window,'walk',{value:w})}})
    })
    await page.goto(url)
    await page.waitForFunction(()=>window.walk?.things.ready&&document.body.matches('.ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    await page.evaluate(async()=>{
      await document.fonts.ready
      const w=walk
      if(!await w.go(24.5,-24.2,-.28,.21)||!w.site.waste.stations.get('physics'))throw Error('Physics station')
      w.update(0,true)
      await Promise.all(w.terrain.pending.values())
      const {y,wet,blocked,inside}=w.info(),{sky,minute}=w.waterloo.value
      if(Math.abs(y-3.521)>.001||wet||blocked||inside||sky!=='Clear'||minute!==720)throw Error(JSON.stringify({y,wet,blocked,inside,sky,minute}))
    })
    const pair=async phase=>[await expose(page,i,phase,false),await expose(page,i,phase,true)]
    const before=await pair('before')
    await exercise(join(temp,'source'))
    assert.deepEqual(await pair('after'),before)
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
    for(const [i,exercise] of cases.entries())await trial(browser,url,i+1,exercise)
  }finally{try{await browser?.close()}finally{server.kill()}}
})
