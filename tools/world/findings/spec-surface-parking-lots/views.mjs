// Run at the source root with an existing external scratch directory.
import {withViewBuild} from '../../../build.mjs'
import {realpathSync,writeFileSync} from 'node:fs'
import {join,sep} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {chromium} from 'playwright-core'

const out=realpathSync(process.argv[2])
if((out+sep).startsWith(realpathSync('.')+sep))throw Error('Choose a directory outside source')
// Adapted from the curb survey. Tatham local (4.16,9) and the East Campus gravel polygon.
const front=[93.45061125066836,136.56230236785208,.4516,.48]
const back=[88.60650806830814,126.57507730987689,.4516-Math.PI,.48]
const gravel=[237,-480,-1.08,.45]
const views=[['Aisle',front],['Return',back],['Court',front,30],['Flight',front,150],
 ['Gravel',gravel],['Field',gravel,30]]
const epoch=Date.parse('2026-10-06T17:00:00Z')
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
  await page.goto(url+'?qa')
  await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
  for(const [name,pose,up,rain] of views){
   const {png,...result}=await page.evaluate(async({pose,up,rain,name})=>{
    const w=walk,c=w.chase.camera,g=w.terrain.ground
    w.freeze()
    w.waterloo.set(rain?{sky:'Rain',minute:1260}:{sky:'Clear',minute:780})
    if(!await w.go(...pose))throw Error('Rejected '+name)
    w.update(0,true)
    await w.groundQA.settled()
    const {x,y,z,blocked,wet}=w.info()
    if(Math.hypot(x-pose[0],z-pose[1])>.001||blocked||wet)throw Error('Invalid start '+name)
    if(up){c.position.set(x,y+up,z+up/2);c.lookAt(x,y,z);w.gfx.sky.position.copy(c.position)}
    const gl=w.renderer.getContext(),buf=new Uint8Array(4),times=[]
    for(let i=0;i<25;i++){
     const start=performance.now()
     w.render()
     gl.readPixels(720,450,1,1,gl.RGBA,gl.UNSIGNED_BYTE,buf)
     if(i>=5)times.push(performance.now()-start)
    }
    times.sort((a,b)=>a-b)
    const {calls,triangles}=w.renderer.info.render
    const samples=[[x,z],z>0?[91,131]:[241,-482]].map(([u,v])=>
     [u,v,g.at(u,v),w.phys.height(u,v),g.surface(u,v),g.surfaces.groundAt(u,v)?.part])
    const eye=c.position.toArray(),png=w.renderer.domElement.toDataURL().split(',')[1]
    let crossing
    if(name==='Aisle'||name==='Return'){
     const codes=new Set()
     let air=0,peak=0
     window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}))
     try{
      for(let i=0;i<240;i++){
       if(i===180)window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}))
       w.update(1/60)
       const p=w.p
       if(!p.grounded)air++
       peak=Math.max(peak,p.y-g.at(p.x,p.z))
       codes.add(g.surface(p.x,p.z))
      }
     }finally{window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}))}
     crossing={end:[w.p.x,w.p.y,w.p.z],codes:[...codes],air,peak}
    }
    return {png,x,y,z,blocked,wet,samples,eye,fov:c.fov,calls,triangles,median:times[9],p95:times[18],crossing}
   },{pose,up,rain,name})
   console.log(name,JSON.stringify(result))
   writeFileSync(join(out,name+'.png'),Buffer.from(png,'base64'))
  }
  if(errors.length)throw Error(errors.join('\n'))
 }finally{
  try{await browser?.close()}finally{if(server.exitCode===null){const stopped=once(server,'exit');server.kill();await stopped}}
 }
})
