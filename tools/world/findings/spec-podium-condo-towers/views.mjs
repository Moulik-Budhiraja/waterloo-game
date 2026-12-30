// Adapted from ../spec-stacked-back-to-back-townhouses/views.mjs for tower baseline views.
// Run with Node 24 from source, passing an empty evidence directory outside source.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'

const visits=[
 ['albert',1086329663,812.777,-385.301,-2.690920,-.17,[745,67,-444],[829,43,-368]],
 ['society',957225261,286.469,-743.999,-1.077275,-.17,[425,92,-815],[296,44,-749]],
 ['icon',553423731,263.233,-623.679,-1.071671,-.17,[108,94,-618],[259,46,-683]],
 ['lester',204016365,684.714,-236.622,.673,-.17,[758,71,-219],[661,30,-267]]
]
const dir=resolve(process.argv[2])
assert(dir!==process.cwd()&&!dir.startsWith(process.cwd()+sep))
mkdirSync(dir,{recursive:true})
const utc='2026-10-06T17:00:00Z'
await withViewBuild(dir,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
    {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({executablePath:process.env.CHROME_PATH||chromium.executablePath(),headless:true,
      args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
    const errors=[]
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
    await page.clock.setFixedTime(new Date(utc))
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(utc),report:null}}))
    await page.addInitScript(()=>{
      let seed=12345
      Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
      const watch=new MutationObserver(()=>{
        if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watch.disconnect()}
      })
      watch.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
    })
    await page.goto(url)
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&
        +getComputedStyle(document.querySelector('#loading')).opacity===0
    },null,{timeout:90000})
    await page.evaluate(utc=>walk.clockQA.pin(Date.parse(utc),'Clear'),utc)
    for(const visit of visits){
      const [key]=visit
      console.log('Travel',key)
      await page.evaluate(async([,,x,z,yaw,pitch])=>{
        walk.waterloo.set({sky:'Clear',minute:780})
        if(!await walk.go(x,z,yaw,pitch))throw Error('Travel failed')
        await walk.terrain.loadStart(x,z,410)
        await Promise.all([...walk.terrain.pending.values()])
        walk.chase.distance=2.7
        walk.chase.place(yaw,pitch)
        walk.update(0,true)
        walk.render()
      },visit)
      for(const view of key==='albert'?['chase','wide','flight']:['chase','wide']){
        const row=await page.evaluate(({visit,view})=>{
          const [,id,,,yaw]=visit
          const l=walk.plan.layouts.find(l=>l.b.id===id)
          const model=walk.arch.live.get(l)
          const cam=walk.chase.camera,original=cam.clone(),gl=walk.renderer.getContext()
          const info=walk.renderer.info,reset=info.reset
          let calls=0,triangles=0
          function count(){calls+=info.render.calls;triangles+=info.render.triangles}
          info.reset=()=>{count();reset.call(info)}
          try{
            if(view==='wide'){
              cam.fov=54
              cam.position.set(...visit[6])
              cam.lookAt(...visit[7])
            }
            if(view==='flight'){
              cam.fov=54
              cam.position.set(829,220,-368)
              cam.rotation.set(-Math.PI/2,yaw,0,'YXZ')
            }
            cam.updateProjectionMatrix()
            cam.updateMatrixWorld(true)
            const pixel=new Uint8Array(4),samples=[]
            for(let i=-2;i<10;i++){
              const start=performance.now()
              reset.call(info)
              calls=triangles=0
              walk.render()
              count()
              gl.readPixels(480,270,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
              if(i>=0)samples.push(performance.now()-start)
            }
            samples.sort((a,b)=>a-b)
            const {x:east,y,z:south,inside,blocked,wet}=walk.info()
            return {east,y,south,inside,blocked,wet,sky:walk.waterloo.value.sky,minute:walk.waterloo.value.minute,
              base:l.b.base,near:model?.near,panels:model?.panels.map(p=>[p.width,p.parts?.length,p.open]),
              fov:cam.fov,eye:cam.position.toArray(),calls,triangles,p50:samples[4],p95:samples[9],samples}
          }finally{info.reset=reset;window.restoreCamera=()=>{cam.copy(original);cam.updateMatrixWorld(true)}}
        },{visit,view})
        assert.equal(row.sky,'Clear')
        assert.equal(row.minute,780)
        assert.ok(row.near&&!row.inside&&!row.blocked&&!row.wet)
        assert.ok(Math.hypot(row.east-visit[2],row.south-visit[3])<.001)
        const name=key+'-'+view
        console.log(name,JSON.stringify({...row,samples:undefined}))
        writeFileSync(resolve(dir,name+'.json'),JSON.stringify({visit,view,...row},null,2)+'\n')
        await page.screenshot({path:resolve(dir,name+'.png')})
        await page.evaluate(()=>window.restoreCamera())
      }
    }
    assert.deepEqual(errors,[])
  }finally{
    try{await browser?.close()}finally{server.kill()}
  }
})
