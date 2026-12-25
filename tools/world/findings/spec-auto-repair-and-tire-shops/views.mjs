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
  ['erb',222401116,807.29017,965.25873,-2.60630131349,.04,810.35072,970.41945],
  ['wing',222401116,804.758181,987.455104,-2.60630131349,.04,807.8121,992.60464],
  ['roslin',222401116,826.90,975.94,2.10609,.04,821.73,979.01],
  ['unnamed',43325861,30.4,-758.9,-1.996,.04,33.16,-760.21]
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
    browser=await chromium.launch({executablePath:chromium.executablePath(),headless:true,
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
        walk.controls.clear()
        walk.waterloo.set({sky:'Clear',minute:780})
        if(!await walk.go(x,z,yaw,pitch,true))throw Error('Travel failed')
        walk.chase.distance=2.7
        walk.chase.place(yaw,pitch)
        walk.update(0,true)
        walk.render()
      },visit)
      if(key==='erb'){
        const probes=await page.evaluate(()=>{
          const {phys,plan}=walk,c=9.78/Math.hypot(9.78,5.8),s=5.8/Math.hypot(9.78,5.8)
          function test(u,d,r=.29){
            const x=805.19+c*u+s*d,z=973.48-s*u+c*d,y=plan.floor(x,z)
            return {u,d,x,z,y,wet:phys.wet(x,z),block:phys.blocked(x,y+.14,z,r,1.74,false,true),inside:plan.at(x,z)?.b?.id??null}
          }
          const person=[],road=[],vehicle=[],points=[],wing=[],side=[]
          for(let i=-80;i<=10;i++)person.push(test(8.5,i/10))
          for(let i=-118;i<=10;i++)road.push(test(3,i/10))
          for(let i=-118;i<=10;i++){
            const d=i/10,body=[]
            for(const v of [-1.888,-.94,0,.94,1.888])for(const u of [-.427,.427])body.push(test(3+u,d+v,.535))
            vehicle.push({d,hit:body.some(p=>p.wet||p.inside||p.block)})
          }
          for(const u of [0,3,8.5,11.37])for(const d of [-12,-8,-6,-3,-1,0,1,5,10,17,26])points.push(test(u,d))
          for(let i=-58;i<=190;i++)wing.push(test(-7.5,i/10))
          for(let i=0;i<=45;i++){
            const x=821.73+c*i/10,z=979.01-s*i/10,y=plan.floor(x,z)
            side.push({x,y,z,hit:phys.blocked(x,y+.14,z,.29,1.74,false,true)})
          }
          return {person,road,vehicle,points,wing,side}
        })
        writeFileSync(resolve(dir,'probes.json'),JSON.stringify(probes,null,2))
      }
      for(const view of ['chase','wide','flight']){
        const row=await page.evaluate(({visit,view})=>{
          const [,id,,,yaw,,x,z]=visit
          const l=walk.plan.layouts.find(l=>l.b.id===id)
          const model=walk.arch.live.get(l)
          const cam=walk.chase.camera,original=cam.clone(),gl=walk.renderer.getContext()
          try{
            if(view==='wide'){
              cam.position.set(x+28*Math.sin(yaw),l.b.base+18,z+28*Math.cos(yaw))
              cam.lookAt(x,l.b.base+1.2,z)
            }
            if(view==='flight'){
              cam.position.set(x,202,z)
              cam.rotation.set(-Math.PI/2,yaw,0,'YXZ')
            }
            cam.updateProjectionMatrix()
            cam.updateMatrixWorld(true)
            const pixel=new Uint8Array(4),samples=[]
            for(let i=-2;i<4;i++){
              const start=performance.now()
              walk.render()
              gl.readPixels(480,270,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
              if(i>=0)samples.push(performance.now()-start)
            }
            samples.sort((a,b)=>a-b)
            const {x:east,y,z:south,inside,blocked,wet,calls,triangles}=walk.info()
            return {east,y,south,inside,blocked,wet,sky:walk.waterloo.value.sky,minute:walk.waterloo.value.minute,
              base:l.b.base,near:model?.near,doors:l.edges.filter(e=>e.door).map(e=>[e.x,e.z]),panels:model?.panels?.map(p=>[p.width,p.parts?.length,p.open]),
              fov:cam.fov,eye:cam.position.toArray(),calls,triangles,samples}
          }finally{cam.copy(original);cam.updateMatrixWorld(true)}
        },{visit,view})
        assert.equal(row.sky,'Clear')
        assert.equal(row.minute,780)
        assert.ok(row.near&&!row.inside&&!row.blocked&&!row.wet)
        assert.ok(Math.hypot(row.east-visit[2],row.south-visit[3])<.001)
        const name=key+'-'+view
        console.log(name,JSON.stringify({...row,samples:undefined}))
        writeFileSync(resolve(dir,name+'.json'),JSON.stringify({visit,view,...row},null,2)+'\n')
        await page.screenshot({path:resolve(dir,name+'.png')})
      }
    }
    assert.deepEqual(errors,[])
  }finally{
    try{await browser?.close()}finally{server.kill()}
  }
})
