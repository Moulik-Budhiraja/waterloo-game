import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve,sep} from 'node:path'
import {mkdirSync,realpathSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {chromium} from "playwright-core"
import {withViewBuild} from "../../../build.mjs"

// Run with Node 24 from the pre-change source. Pass a fresh directory outside it.
// A real staged build serves the streamed world and the normal QA controls.
assert(process.argv[2],'Pass a fresh output directory outside source')
const dir=resolve(process.argv[2])
assert(dir!==process.cwd()&&!dir.startsWith(process.cwd()+sep))
mkdirSync(dir,{recursive:true})
const output=realpathSync(dir)
assert(output!==process.cwd()&&!output.startsWith(process.cwd()+sep))
const utc='2026-10-06T17:00:00Z'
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
  browser=await chromium.launch({executablePath:chromium.executablePath(),timeout:180000,headless:true,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']})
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
  await page.evaluate(utc=>{walk.freeze();walk.clockQA.pin(Date.parse(utc),'Clear');walk.waterloo.set({minute:780,sky:'Clear'});walk.chase.distance=2.7},utc)
  const advance=async(n=5)=>page.evaluate(n=>{for(let i=0;i<n;i++)walk.update(1/30);walk.render()},n)
  const go=async(x,z,a,p=.14)=>{
    await page.evaluate(async v=>{
      if(!await walk.go(...v))throw Error('Travel failed')
      walk.chase.place(v[2],v[3])
      walk.update(0,true)
    },[x,z,a,p])
    await advance()
  }
  for(const [id,x,z,a] of [['outside',1290.05602,569.51614,1.52],['inside',1278.0715,568.90685,1.52],['return',1278.0715,568.90685,1.52-Math.PI]]){
   await go(x,z,a)
   const {b,c,...data}=await page.evaluate(async id=>{
    const {rooms,renderer,chase,p,waterloo}=walk
    const room=[...rooms.live.values()].find(r=>r.l.b.id===109829660)
    if(room)await room.ready
    const cam=chase.camera,orig=cam.clone()
    function capture(){
     walk.render()
     const {calls,triangles,blocked}=walk.info()
     return {image:renderer.domElement.toDataURL('image/jpeg',.9),cam:cam.position.toArray(),calls,triangles,blocked}
    }
    const {image:b,...normal}=capture()
    if(id==='outside'){cam.position.set(1294,0,566);cam.lookAt(1285,-2.2,569)}
    else{cam.position.set(1280,-.6,571);cam.lookAt(1276,-2.35,568)}
    cam.updateMatrixWorld(true)
    const {image:c,...wide}=capture()
    cam.copy(orig);cam.updateMatrixWorld(true)
    return {b,c,normal,wide,active:rooms.active?.l.b.id,level:room?.level,at:[p.x,p.y,p.z],sky:waterloo.value.sky,minute:waterloo.value.minute}
   },id)
   savePair(id,b,c);console.log(id,data)
  }
  assert.deepEqual(errors,[])
 }finally{await browser?.close();server.kill()}
})
