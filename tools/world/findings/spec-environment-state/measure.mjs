// Run from source with an empty sibling directory for the frames.
import {withViewBuild} from '../../../build.mjs'
import {select} from '../../../things/capture-harness/schema.mjs'
import {prime,settle,boundary,draw} from '../../../../src/things/capture-harness/browser.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve,join,sep} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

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
    page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
    await page.addInitScript(prime,c)
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
    },null,{timeout:90000})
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
    for(const sky of ['Clear','Rain','Snow','Fog','Partly cloudy','Overcast']){
      if(sky!=='Clear')await page.evaluate(sky=>{walk.waterloo.set({sky,minute:780});walk.update(0,true)},sky)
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
      console.log(sky,views,local.wet,local.snow,local.drops)
      rows.push({sky,views,local,player:state.player,cameras:state.cameras,actors:state.actors})
    }
    await page.evaluate(()=>__take.close())
    const court={...c,pose:[165.0124,-371.311,1.4,.16],sky:'Rain'}
    const arrival=await page.evaluate(settle,court)
    const points=await page.evaluate(()=>{
      const w=walk,r=w.atmosphere.roof,t=r.target
      r.update(w.renderer,w.chase.camera,true)
      const {x:cx,y:cz}=r.centre.value
      return [[160.98249,-378.7517],[165.0124,-371.311],[164.398,-354.216]].map(([x,z])=>{
        const a=new Uint8Array(4)
        w.renderer.readRenderTargetPixels(t,Math.floor((.5+(x-cx)/96)*t.width),Math.floor((.5-(z-cz)/96)*t.height),1,1,a)
        const y=w.plan.terrain.at(x,z)
        return {x,y,z,height:(a[0]+a[1]/255)*.75-36-y}
      })
    })
    const views=[c.cameras[0],{id:'wide',type:'fixed',at:[169.0124,arrival.y+7,-366.311],angles:[.59,.47]}]
    await page.evaluate(boundary,{views,tick:0})
    for(const view of views){
      const {png}=await page.evaluate(draw,{view,tick:0})
      const path=join(dir,'court-'+view.id+'.png')
      if(png)writeFileSync(path,Buffer.from(png,'base64'))
      else await page.screenshot({path})
    }
    console.log({arrival,points,views})
    assert(Math.abs(arrival.y-6.002)<1e-6)
    assert.deepEqual(rows.map(r=>[r.local.wet,r.local.snow,r.local.drops]),[
      [0,0,false],[1,0,true],[0,1,true],[0,0,false],[0,0,false],[0,0,false]
    ])
    assert(points[0].height>3.58&&points[0].height<4.03&&points[1].height<.35&&points[2].height>31)
    assert.deepEqual(errors,[])
    writeFileSync(join(dir,'baseline.json'),JSON.stringify({c,start,rows,arrival,points,views,centres},null,2))
    await page.evaluate(()=>{__take.close();capture.dispose()})
  }finally{
    try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}}
  }
})
