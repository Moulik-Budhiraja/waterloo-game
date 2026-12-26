import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve,sep} from 'node:path'
import {mkdirSync,realpathSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'

// Run with Node 24 from the pre-change source. Pass a fresh directory outside it.
// A real staged build serves the streamed world and the normal QA controls.
assert(process.argv[2],'Pass a fresh output directory outside source')
const dir=resolve(process.argv[2])
assert(dir!==process.cwd()&&!dir.startsWith(process.cwd()+sep))
mkdirSync(dir,{recursive:true})
const output=realpathSync(dir)
assert(output!==process.cwd()&&!output.startsWith(process.cwd()+sep))
const utc='2026-10-27T17:00:00Z'
await withViewBuild(output,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']})
  const page=await browser.newPage({hasTouch:true,viewport:{width:1152,height:720}})
  const errors=[]
  page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
  await page.clock.setFixedTime(new Date(utc))
  await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(utc),report:null}}))
  await page.addInitScript(()=>{
    let s=12345
    Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
    localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
  })
  await page.goto(url)
  await page.waitForFunction(()=>{
    if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
    return window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&
      +getComputedStyle(document.querySelector('#loading')).opacity===0
  },null,{timeout:90000})
  await page.evaluate(utc=>{walk.freeze();walk.clockQA.pin(Date.parse(utc),'Clear');walk.waterloo.set({minute:780,sky:'Clear'});walk.chase.distance=2.7},utc)
  const yaw=2.454
  // The existing counter patron supplies a known point in the shop frame.
  const pt=(u,v)=>[242.73773442733187+Math.cos(yaw)*(u+.794)+Math.sin(yaw)*(v+2.496),-201.55256562972008-Math.sin(yaw)*(u+.794)+Math.cos(yaw)*(v+2.496)]
  const poses=[
    ['bench',-.18,-2.76,yaw-Math.PI,.32],
    ['stock',-.18,-3.72,yaw,.24],
    ['aisle',0,3.4,yaw,.17],
    ['line',-.4,-.52,yaw,.24],
  ]
  for(const [name,u,v,a,p] of poses){
    const pose=[...pt(u,v),a,p]
    const data=await page.evaluate(async ({pose,eye,target})=>{
      const w=walk
      if(!await w.go(...pose))throw Error('go failed')
      w.chase.place(pose[2],pose[3]);w.update(0,true)
      for(const r of w.rooms.live.values())if(r.repair)await r.ready
      const c=w.chase.camera,copy=c.clone()
      function snap(){
        w.render()
        const {x,y,z,inside,blocked,calls,triangles,textures}=w.info()
        return {x,y,z,inside,level:w.rooms.active?.level,id:w.rooms.active?.l.b.id,blocked,calls,triangles,textures,eye:c.position.toArray(),minute:w.waterloo.value.minute,sky:w.waterloo.value.sky,jpg:w.renderer.domElement.toDataURL('image/jpeg',.89)}
      }
      const normal=snap()
      c.position.set(eye[0],9.03,eye[1]);c.lookAt(target[0],7.48,target[1]);c.updateMatrixWorld(true)
      const wide=snap()
      c.copy(copy);c.updateMatrixWorld(true)
      return {normal,wide}
    },{pose,eye:pt(2.94,1.46),target:pt(-.83,-1.92)})
    for(const [view,{jpg,...info}] of Object.entries(data)){
      console.log(name,view,pose,info)
      writeFileSync(resolve(output,name+'-'+view+'.jpg'),Buffer.from(jpg.split(',')[1],'base64'))
    }
  }
  assert.deepEqual(errors,[])
 }finally{try{await browser?.close()}finally{server.kill()}}
})
