// Adapted from ../spec-detached-garages/views.mjs. Snapshot the existing exterior, not the future QA room.
// Run with Node 24 from source, passing an empty evidence directory outside source.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'

const single=['single',760090112,638.204859,-703.931502,-2.656851,.04,640.068778,-700.392320]
const dir=resolve(process.argv[2])
assert(dir!==process.cwd()&&!dir.startsWith(process.cwd()+sep))
mkdirSync(dir,{recursive:true})
const utc='2026-10-10T17:00:00Z'
await withViewBuild(dir,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
    {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',headless:true,
      args:['--js-flags=--expose-gc','--mute-audio','--enable-gpu','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:800,height:450},deviceScaleFactor:1})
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
    console.log('Initial',await page.evaluate(()=>{const {x,y,z,yaw,pitch}=walk.info();return {x,y,z,yaw,pitch}}))
    await page.screenshot({path:resolve(dir,'initial.png')})
    const campus=await page.evaluate(async()=>{
      walk.freeze();walk.waterloo.set({sky:'Clear',minute:780})
      walk.renderer.shadowMap.enabled=false
      await walk.materialQA.settled()
      await walk.materialQA.mode({legacy:true})
      const {x,z}=walk.info(),yaw=walk.p.yaw??walk.info().yaw??0,pitch=.04
      walk.chase.distance=2.7;walk.chase.place(yaw,pitch);walk.update(0,true);walk.render()
      globalThis.gc?.()
      return ['spawn',null,x,z,yaw,pitch,x-4*Math.sin(yaw),z-4*Math.cos(yaw)]
    })
    for(const visit of [campus,single]){
      const [key]=visit
      console.log('Travel',key)
      if(key!=='spawn')await page.evaluate(async([,,x,z,yaw,pitch])=>{
        globalThis.gc?.()
        walk.waterloo.set({sky:'Clear',minute:780})
        if(!await walk.go(x,z,yaw,pitch))throw Error('Travel failed')
        walk.chase.distance=2.7
        walk.chase.place(yaw,pitch)
        walk.update(0,true)
        walk.render()
      },visit)
      await page.evaluate(()=>document.fonts.ready.then(()=>true))
      for(const view of ['chase','wide','flight']){
        const {png,...row}=await page.evaluate(({visit,view})=>{
          const [,id,,,yaw,,x,z]=visit
          const l=id===null?{b:{base:walk.p.y}}:walk.plan.layouts.find(l=>l.b.id===id)
          const model=walk.arch.live.get(l)
          const cam=walk.chase.camera,original=cam.clone(),gl=walk.renderer.getContext()
          try{
            if(view==='wide'){
              cam.position.set(x+12*Math.sin(yaw),l.b.base+5,z+12*Math.cos(yaw))
              cam.lookAt(x,l.b.base+1.2,z)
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
              gl.readPixels(400,225,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
              if(i>=0)samples.push(performance.now()-start)
            }
            samples.sort((a,b)=>a-b)
            const {x:east,y,z:south,inside,blocked,wet,calls,triangles}=walk.info()
            return {png:walk.renderer.domElement.toDataURL(),east,y,south,inside,blocked,wet,sky:walk.waterloo.value.sky,minute:walk.waterloo.value.minute,
              base:l.b.base,near:model?.near,panels:model?.panels.map(p=>[p.width,p.parts?.length,p.open]),
              fov:cam.fov,eye:cam.position.toArray(),calls,triangles,p50:samples[9],p95:samples[18],samples}
          }finally{cam.copy(original);cam.updateMatrixWorld(true)}
        },{visit,view})
        assert.equal(row.sky,'Clear')
        assert.equal(row.minute,780)
        if(key!=='spawn')assert.ok(row.near&&!row.inside&&!row.blocked&&!row.wet)
        assert.ok(Math.hypot(row.east-visit[2],row.south-visit[3])<.001)
        if(key!=='spawn')assert.equal(row.panels.length,0)
        const name=key+'-'+view
        console.log(name,JSON.stringify({...row,samples:undefined}))
        writeFileSync(resolve(dir,name+'.json'),JSON.stringify({visit,view,...row},null,2)+'\n')
        writeFileSync(resolve(dir,name+'.png'),Buffer.from(png.split(',')[1],'base64'))
      }
    }
    assert.deepEqual(errors,[])
  }finally{
    try{await browser?.close()}finally{server.kill()}
  }
})
