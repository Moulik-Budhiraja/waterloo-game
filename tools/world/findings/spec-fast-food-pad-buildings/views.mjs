// Run at the source root with an existing external scratch directory.
import {withViewBuild} from '../../../build.mjs'
import {realpathSync,writeFileSync} from 'node:fs'
import {join,sep} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {chromium} from 'playwright-core'

const out=realpathSync(process.argv[2])
if((out+sep).startsWith(realpathSync('.')+sep))throw Error('Choose a directory outside source')
// The live locations are ownership controls, never a proposed replacement.
const door=[209,-769,-2.67,.12], lane=[235,-756,1.09,.14], court=[526,-284,2.04,.12]
const views=[['Door',door],['Lane',lane],['Wide',lane,52],['Flight',lane,180],['Court',court],['Row',court,52]]
const epoch=Date.parse('2026-10-06T12:00:00Z')
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
  {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('View server stopped')})])
  const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
  browser=await chromium.launch({executablePath:chromium.executablePath(),headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal']})
  const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1})
  page.setDefaultTimeout(180000)
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  await page.clock.setFixedTime(new Date(epoch))
  await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null,stale:false}}))
  await page.addInitScript(()=>{let s=713;Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)})
  page.on("response",r=>{if(r.status()>=400)console.log(r.status(),r.url())})
  await page.goto(url+'?qa')
  await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
  for(const [name,pose,up] of views){
   const {png,...result}=await page.evaluate(async({pose,up,name,epoch})=>{
    const w=walk,c=w.chase.camera,g=w.terrain.ground
    w.freeze()
    w.clockQA.pin(epoch,'Clear')
    if(!await w.go(...pose,true))throw Error('Rejected '+name)
    w.update(0,true)
    await w.groundQA.settled()
    const {x,y,z,blocked,wet}=w.info()
    if(Math.hypot(x-pose[0],z-pose[1])>.001||blocked||wet)throw Error('Invalid pose '+name)
    if(up){const [u,v]=name==="Row"?[510,-283]:[218,-765];c.position.set(u,y+up,v+(up===180?-12:up/2));c.lookAt(u,y,v);w.gfx.sky.position.copy(c.position)}
    const gl=w.renderer.getContext(),buf=new Uint8Array(4),times=[]
    for(let i=0;i<25;i++){
     const start=performance.now()
     w.render()
     gl.readPixels(720,450,1,1,gl.RGBA,gl.UNSIGNED_BYTE,buf)
     if(i>=5)times.push(performance.now()-start)
    }
    times.sort((a,b)=>a-b)
    const {calls,triangles}=w.renderer.info.render
    const samples=[[x,z],[211.227,-764.782],[236.08,-757.71],[225.17,-778.08],[214.52,-779.75],[521.193,-281.308]].map(([u,v])=>
     [u,v,g.at(u,v),w.phys.height(u,v),g.surface(u,v),g.surfaces.groundAt(u,v)?.part])
    const eye=c.position.toArray(),png=w.renderer.domElement.toDataURL().split(',')[1]
    let crossing
    if(name==='Door'||name==='Court'){
     const codes=new Set()
     let air=0,peak=0
     window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}))
     try{
      for(let i=0;i<300;i++){
       if(i===270)window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}))
       w.update(1/60)
       const p=w.p
       if(!p.grounded)air++
       peak=Math.max(peak,p.y-g.at(p.x,p.z))
       codes.add(g.surface(p.x,p.z))
      }
     }finally{window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}))}
     crossing={inside:w.info().inside,end:[w.p.x,w.p.y,w.p.z],codes:[...codes],air,peak}
    }
    return {png,sky:w.waterloo.value.sky,minute:w.waterloo.value.minute,x,y,z,blocked,wet,samples,eye,fov:c.fov,calls,triangles,median:times[9],p95:times[18],crossing}
   },{pose,up,name,epoch})
   console.log(name,JSON.stringify(result))
   if(result.sky!=='Clear'||result.minute!==480||!result.calls||!result.triangles)throw Error('Invalid capture '+name)
   writeFileSync(join(out,name+'.png'),Buffer.from(png,'base64'))
  }
  const refused=await page.evaluate(async()=>[await walk.go(140.45,-1629.8,0,.1,true),await walk.go(1668.22,3258.65,0,.1,true)])
  console.log('pin results',refused)
  if(refused.some(Boolean))throw Error('Travel envelope changed')
  if(errors.length)throw Error(errors.join('\n'))
 }finally{
  try{await browser?.close()}finally{if(server.exitCode===null){const stopped=once(server,'exit');server.kill();await stopped}}
 }
})
