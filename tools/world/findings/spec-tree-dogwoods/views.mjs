// From source with a fresh absolute output directory beside it. Captures only the existing game.
import {withViewBuild} from '../../../build.mjs'
import {prime,settle,draw} from '../../../../src/things/capture-harness/browser.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve,join,dirname} from 'node:path'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const out=resolve(process.argv[2])
assert.equal(dirname(out),dirname(process.cwd()))
mkdirSync(out)
const c=JSON.parse(readFileSync('tools/things/seasonal-phenology/april.json'))
c.when='2026-06-06T12:00:00-04:00'
c.fixtures['game-clock']={instant:Date.parse(c.when)}
c.level='ground'
const anchor=[-775.36,261.83]
c.pose=[-776.7,266,0,-.10]
c.cameras=[{id:'player',type:'player'}]
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto',reducedMotion:'reduce'})
    const errors=[]
    page.on('pageerror',e=>errors.push(String(e)))
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
    await page.addInitScript(prime,c)
    await page.goto(url)
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
    },null,{timeout:100000})
    const start=await page.evaluate(settle,c)
    console.log('setup',JSON.stringify(start))
    const site=await page.evaluate(([x,z])=>{
      const g=walk.terrain.ground
      const stems=[...walk.woods.grid.around(x,z,10)].filter(t=>Math.hypot(t.x-x,t.z-z)<8)
        .map(({row,x,y,z,h,type,variant,sx,sz})=>({row,x,y,z,h,type,variant,sx,sz}))
      return {stems,grade:g.at(x,z),surface:g.surface(x,z),layer:g.surfaces.groundAt(x,z)}
    },anchor)
    console.log('site',JSON.stringify(site))
    assert(site.stems.some(t=>t.x===anchor[0]&&t.z===anchor[1]))
    c.cameras.push(
      {id:'wide',type:'fixed',at:[anchor[0],site.grade+12,275.83],angles:[0,.65]},
      {id:'detail',type:'fixed',at:[anchor[0],site.grade+2.1,263.83],angles:[0,0]},
      {id:'flight',type:'fixed',at:[anchor[0],545,anchor[1]],angles:[0,Math.PI/2]})
    for(const date of ['06-06','08-10','09-15','10-15','11-20']){
      const instant=Date.parse('2026-'+date+'T12:00:00'+(date==='11-20'?'-05:00':'-04:00'))
      const sample=await page.evaluate(async t=>{
        walk.clockQA.live()
        walk.clockQA.pin(t,'Clear')
        walk.update(0,true)
        await __take.drain()
        const env=walk.environmentQA.current(),s=walk.phenologyQA.service
        const {instant,spring,autumn}=s.current(),{inside,blocked,wet}=walk.info()
        const stages=['pagoda','kousa','flowering'].map(name=>{
          const {cover,flower,K,release}=s.plant(name+'-dogwood')
          return {name,cover,flower,K,release}
        })
        return {instant,spring,autumn,sky:env.sky,wind:env.wind,inside,blocked,wet,stages}
      },instant)
      console.log(date,JSON.stringify(sample))
      assert.equal(sample.instant,instant)
      assert.equal(sample.sky,'Clear')
      assert.deepEqual(sample.wind,[0,0])
      assert(!sample.inside&&!sample.blocked&&!sample.wet&&!sample.spring&&!sample.autumn)
      const state=await page.evaluate(async views=>{
        await capture.region()
        await __take.drain()
        __take.animations(0)
        const seed=__take.seed
        for(const v of views)if(v.at)await __take.region(v.id,v.at[0],v.at[2])
        await __take.drain()
        __take.seed=seed
        const {crowd,traffic,chase}=walk
        return {seed,info:walk.info(),playerCamera:chase.camera.position.toArray(),views,
          people:crowd.selected.map(({id,x,y,z,a,action,route})=>[id,x,y,z,a,action,route?.tag,route?.phase,route?.time]),
          traffic:traffic.visible.map(({id,x,z,segment,s,velocity})=>[id,x,z,segment,s,velocity])}
      },c.cameras)
      const metrics={}
      for(const view of c.cameras){
        const {png,calls,triangles,draws}=await page.evaluate(draw,{view,tick:0})
        const path=join(out,date+'-'+view.id+'.png')
        if(png)writeFileSync(path,Buffer.from(png,'base64'))
        else await page.screenshot({path})
        metrics[view.id]={calls,triangles,draws}
      }
      console.log(date,JSON.stringify(metrics))
      writeFileSync(join(out,date+'.json'),JSON.stringify({state,site,sample,metrics},null,2))
    }
    assert.deepEqual(errors,[])
    await page.evaluate(()=>{__take.close();capture.dispose()})
  }finally{
    try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}}
  }
})
