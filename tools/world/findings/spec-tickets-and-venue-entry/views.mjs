// Run from source with a fresh output directory. A caller can supply a staged build via withStagedViews.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve,sep} from 'node:path'
import {mkdirSync,realpathSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'

const output=resolve(process.argv[2])
assert(!output.startsWith(process.cwd()+sep)&&output!==process.cwd())
mkdirSync(output)
assert.equal(output,realpathSync(output))
const utc='2026-09-19T16:00:00Z'
await withViewBuild(output,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
    const page=await browser.newPage({viewport:{width:1152,height:720},deviceScaleFactor:1})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
    await page.clock.setFixedTime(new Date(utc))
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(utc),report:null}}))
    await page.addInitScript(()=>{
      let s=12345
      Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
    })
    page.setDefaultTimeout(100000)
    await page.goto(url)
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&
        +getComputedStyle(document.querySelector('#loading')).opacity===0
    })
    await page.evaluate(async utc=>{
      await document.fonts.ready
      walk.freeze()
      walk.clockQA.pin(Date.parse(utc),'Clear')
      walk.waterloo.set({minute:720,sky:'Clear'})
      walk.chase.distance=2.7
    },utc)
    for(const [name,x,z,yaw] of [['front',-625,-479,0],['side',-621,-479,0],['back',-625,-482,Math.PI],['approach',-598.348,-542.084,.454487]]){
      const {images,...result}=await page.evaluate(async pose=>{
        if(!await walk.go(...pose))throw Error('Travel failed')
        const {chase,renderer,p,waterloo}=walk
        chase.place(pose[2],pose[3])
        walk.update(0,true)
        const cam=chase.camera,orig=cam.clone(),images=[]
        function capture(){
          walk.render()
          const {calls,triangles,textures,blocked,wet,inside}=walk.info()
          images.push(renderer.domElement.toDataURL('image/jpeg',.94))
          return {position:cam.position.toArray(),fov:cam.fov,calls,triangles,textures,blocked,wet,inside}
        }
        const normal=capture()
        if(pose[1]<-500){
          cam.position.set(-587,p.y+7,-533)
          cam.lookAt(-599,p.y+1,-546)
        }else{
          cam.position.set(-615,p.y+6,-472)
          cam.lookAt(-623,p.y+1,-480.5)
        }
        cam.updateMatrixWorld(true)
        const wide=capture()
        cam.copy(orig)
        cam.updateMatrixWorld(true)
        return {images,normal,wide,feet:[p.x,p.y,p.z],sky:waterloo.value.sky,minute:waterloo.value.minute}
      },[x,z,yaw,name==='approach'?-.15:.14])
      console.log(name,JSON.stringify(result))
      images.forEach((uri,i)=>writeFileSync(resolve(output,name+(i?'-wide':'')+'.jpg'),Buffer.from(uri.split(',')[1],'base64'),{flag:'wx'}))
      assert.equal(result.normal.blocked,false)
      assert.equal(result.minute,720)
      assert.equal(result.sky,'Clear')
      assert(Math.hypot(x-result.feet[0],z-result.feet[2])<.1)
    }
    assert.deepEqual(errors,[])
  }finally{await browser?.close();server.kill()}
})
