import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve,sep} from 'node:path'
import {mkdirSync,realpathSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'

// Adapted from the landmark-interior-standard replay for the Knox approaches.
// Run with Node 24 from the pre-change source. Pass a fresh directory outside it.
// A real staged build serves the streamed world and the normal QA controls.
assert(process.argv[2],'Pass a fresh output directory outside source')
const dir=resolve(process.argv[2])
assert(dir!==process.cwd()&&!dir.startsWith(process.cwd()+sep))
mkdirSync(dir,{recursive:true})
const output=realpathSync(dir)
assert(output!==process.cwd()&&!output.startsWith(process.cwd()+sep))
const utc='2026-10-04T14:00:00Z'
function savePair(name,chase,wide){
  for(const [suffix,shot] of [['',chase],['-wide',wide]]){
    const bytes=Buffer.from(shot.split(',')[1],'base64')
    writeFileSync(resolve(output,name+suffix+'.jpg'),bytes,{flag:'wx'})
  }
}
await withViewBuild(output,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
  browser=await chromium.launch({channel:'chrome',timeout:180000,headless:true,args:[...(process.platform==='darwin'?['--use-angle=metal']:[]),'--enable-gpu','--ignore-gpu-blocklist','--mute-audio']})
  const page=await browser.newPage({hasTouch:false,viewport:{width:1152,height:720}})
  const errors=[]
  page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
  await page.clock.setFixedTime(new Date(utc))
  await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(utc),report:null}}))
  await page.addInitScript(()=>{
    let s=12345
    Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
    localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
  })
  page.setDefaultTimeout(240000)
  await page.goto(url)
  await page.waitForFunction(()=>{
    if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
    return window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&
      +getComputedStyle(document.querySelector('#loading')).opacity===0
  },null,{timeout:240000})
  await page.evaluate(utc=>{walk.freeze();walk.clockQA.pin(Date.parse(utc),'Clear');walk.waterloo.set({minute:600,sky:'Clear'});walk.chase.distance=2.7},utc)
  const go=async(x,z,a,p=.04)=>{
    await page.evaluate(async v=>{
      if(!await walk.go(...v))throw Error('Travel failed')
      walk.chase.place(v[2],v[3])
      walk.update(0,true)
    },[x,z,a,p])
  }
  for(const [id,x,z,a] of [['erb',1386,604,.56],['lot',1385.825,555,2.1107],['west',1326,585,-1.18]]){
   await go(x,z,a)
   const {b,c,...data}=await page.evaluate(async id=>{
    const {rooms,renderer,chase,p,waterloo}=walk
    const room=[...rooms.live.values()].find(r=>r.l.b.id===43250652)
    if(room)await room.ready
    const cam=chase.camera,orig=cam.clone()
    function capture(){
     walk.render()
     const {calls,triangles,blocked}=walk.info()
     return {image:renderer.domElement.toDataURL('image/jpeg',.9),cam:cam.position.toArray(),calls,triangles,blocked}
    }
    const {image:b,...normal}=capture()
    if(id==='erb'){cam.position.set(1430,65,669);cam.lookAt(1367,0,551)}
    else{cam.position.set(1425,104,459);cam.lookAt(1359,0,587)}
    cam.updateMatrixWorld(true)
    const {image:c,...wide}=capture()
    cam.copy(orig);cam.updateMatrixWorld(true)
    const ground=Array.from({length:11},(_,i)=>{
      const x=1380.68+i*.8578,z=558.085-i*.514,y=walk.plan.terrain.at(x,z)
      return [i,y,walk.phys.blocked(x,y+.2,z)]
    })
    const layout=walk.plan.layouts.find(l=>l.b.id===43250652)
    const nearby=walk.plan.layouts.filter(l=>[43251385,-4009933,43250652,109829660].includes(l.b.id))
    return {b,c,normal,wide,ground,
      front:layout?.b.city?.front,entry:layout?.b.visit??false,door:layout?.edges.filter(e=>e.door).length,
      nearby:nearby.map(l=>[l.b.id,l.origin]),wet:walk.info().wet,fov:cam.fov,active:rooms.active?.l.b.id,level:room?.level,
      at:[p.x,p.y,p.z],sky:waterloo.value.sky,minute:waterloo.value.minute}
   },id)
   assert.equal(data.normal.blocked,false)
   assert.equal(data.wet,false)
   assert.equal(data.sky,'Clear')
   assert.equal(data.minute,600)
   assert(Math.hypot(data.at[0]-x,data.at[2]-z)<.001)
   assert(data.nearby.some(([key])=>key===43250652))
   savePair(id,b,c)
   console.log(id,JSON.stringify(data))
  }
  assert.deepEqual(errors,[])
 }finally{await browser?.close();server.kill()}
})
