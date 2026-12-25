// Adapted from ../spec-detached-garages/views.mjs for matched camera and performance controls.
// Run with Node 24 from source, passing an empty evidence directory outside source.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'

const visits=[
  ['summer',799387306,-381,431,0,.18,-381,425,'2026-07-17T17:00:00Z',780],
  ['night',799387306,-381,431,0,.18,-381,425,'2026-07-18T03:00:00Z',1380],
  ['winter',799387306,-381,431,0,.18,-381,425,'2026-01-17T18:00:00Z',780]
]
const dir=resolve(process.argv[2])
assert(dir!==process.cwd()&&!dir.startsWith(process.cwd()+sep))
mkdirSync(dir,{recursive:true})
await withViewBuild(dir,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
    {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({executablePath:chromium.executablePath(),headless:true,
      args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    for(const visit of visits){
      const utc=visit[8]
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

      const [key]=visit
      console.log('Travel',key)
      await page.evaluate(async([,,x,z,yaw,pitch,,,stamp,minute])=>{
        walk.clockQA.pin(Date.parse(stamp),'Clear')
        walk.waterloo.set({sky:'Clear',minute})
        if(!await walk.go(x,z,yaw,pitch))throw Error('Travel failed')
        await walk.streaming.drain()
        walk.chase.distance=2.7
        walk.chase.place(yaw,pitch)
        walk.update(0,true)
        walk.render()
      },visit)
      for(const view of ['chase','wide','flight']){
        const row=await page.evaluate(({visit,view})=>{
          const [,id,,,yaw,,x,z]=visit
          const l=walk.plan.layouts.find(l=>l.b.id===id)
          const model=walk.arch.live.get(l)
          const cam=walk.chase.camera,original=cam.clone(),gl=walk.renderer.getContext()
          try{
            if(view==='wide'){
              cam.position.set(x-5,16,z+11)
              cam.lookAt(x,10.2,z)
            }
            if(view==='flight'){
              cam.position.set(x,202,z)
              cam.rotation.set(-Math.PI/2,yaw,0,'YXZ')
            }
            cam.updateProjectionMatrix()
            cam.updateMatrixWorld(true)
            const pixel=new Uint8Array(4),samples=[]
            for(let i=-5;i<20;i++){
              const start=performance.now()
              walk.render()
              gl.readPixels(480,270,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
              if(i>=0)samples.push(performance.now()-start)
            }
            samples.sort((a,b)=>a-b)
            const {x:east,y,z:south,inside,blocked,wet,calls,triangles}=walk.info()
            return {east,y,south,inside,blocked,wet,sky:walk.waterloo.value.sky,minute:walk.waterloo.value.minute,
              date:[walk.waterloo.value.year,walk.waterloo.value.month,walk.waterloo.value.day],
              base:l.b.base,near:model?.near,pool:[walk.phys.height(x,z),walk.phys.wet(x,z),walk.phys.swimmable(x,z)],
              strip:[431,430,429,428,427,426,425].map(v=>[v,walk.phys.height(x,v),walk.phys.wet(x,v),walk.phys.blocked(x,walk.phys.height(x,v)+.2,v)]),
              fov:cam.fov,eye:cam.position.toArray(),calls,triangles,p50:samples[9],p95:samples[18],samples}
          }finally{cam.copy(original);cam.updateMatrixWorld(true)}
        },{visit,view})
        assert.equal(row.sky,'Clear')
        assert.equal(row.minute,visit[9])
        assert.deepEqual(row.date,[2026,key==='winter'?1:7,17])
        assert.ok(row.near&&!row.inside&&!row.blocked&&!row.wet)
        assert.ok(Math.hypot(row.east-visit[2],row.south-visit[3])<.001)

        const name=key+'-'+view
        console.log(name,JSON.stringify({...row,samples:undefined}))
        writeFileSync(resolve(dir,name+'.json'),JSON.stringify({visit,view,...row},null,2)+'\n')
        await page.screenshot({path:resolve(dir,name+'.png')})
      }
      await page.keyboard.down('w')
      const approach=await page.evaluate(()=>{
        const {p,phys}=walk
        let entered=false
        for(let i=0;i<180;i++){
          walk.update(1/60)
          entered||=p.swimming
        }
        return {x:p.x,y:p.y,z:p.z,wet:phys.wet(p.x,p.z),entered}
      })
      await page.keyboard.up('w')
      console.log(key,'W 3s',approach)
      writeFileSync(resolve(dir,key+'-approach.json'),JSON.stringify(approach)+'\n')
      assert.deepEqual(errors,[])
      await page.close()
    }
  }finally{
    try{await browser?.close()}finally{server.kill()}
  }
})
