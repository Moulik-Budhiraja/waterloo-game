import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
// From source, pass an empty output directory outside source.
if(!process.argv[2])throw Error('Pass an output directory')
const out=resolve(process.argv[2])
if(out.startsWith(process.cwd()+'/')||out===process.cwd())throw Error('Use a directory outside source')
mkdirSync(out,{recursive:true})
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [buf]=await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Server exited')})])
  const url=buf.toString().match(/http:.+\//)[0]+'?qa'
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal']})
  for (const mobile of [false,true]){
   const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},deviceScaleFactor:mobile?2:1,hasTouch:mobile,isMobile:mobile})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
   const t=Date.parse("2026-10-26T17:00Z")
   await page.clock.setFixedTime(t)
   await page.route('**/conditions',r=>r.fulfill({json:{clock:t,stale:false,report:null}}))
   await page.addInitScript(()=>{window.__take=true;let seed=37;Math.random=()=>{let z=seed+=0x6D2B79F5;z=Math.imul(z^(z>>>15),z|1);z^=z+Math.imul(z^(z>>>7),z|61);return ((z^(z>>>14))>>>0)/4294967296}})
   await page.goto(url)
   await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:90000})
   for(let kind of ['C','W','F','N','Z','R','L','X','B','G','A']){
    const {pic,...res}=await page.evaluate(async kind=>{
     let {clockQA,waterloo,p,gfx,chase,renderer,site}=walk; walk.freeze()
     let t=Date.parse("2026-10-26T"+(kind==='N'?'05':kind==='Z'?'22':'17')+':00Z')
     clockQA.pin(t,kind==='R'?'Overcast':'Clear')
     if(kind==='C'&&!await walk.go(17.65,66.70,2.45,.38))throw Error('rejected')
     if(kind==='G'&&!await walk.go(153.918780562,-369.626498451,-2.645225839,-.22))throw Error('Rejected departure')
     if(kind==='A'){
       await walk.travel(0,{label:'Arts Quad',x:17.65,z:66.70,yaw:2.45,pitch:.38})
       if(Math.hypot(p.x-17.65,p.z-66.70)>.001)throw Error('Did not arrive')
     }
     await walk.streaming.drain()
     p.elapsed=0;walk.update(0,true)
     const c=chase.camera
     if(kind==='W') {c.position.set(28,20.6905,55);c.lookAt(19,6.1905,73)}
     if(kind==='F'){c.position.set(0,202,50);c.rotation.set(-Math.PI/2,0,0,'YXZ')}
     if(kind==='L'){c.position.set(9,9,23);c.lookAt(12,5.1,27)}
     if(kind==='X'){c.position.set(40,11,94);c.lookAt(36,5,90)}
     if(kind==='B'){c.position.set(29,20.6905,55);c.lookAt(19,6.1905,73)}
     gfx.sky.position.copy(c.position)
     walk.render()
     let times=[],gl=renderer.getContext(),bytes=new Uint8Array(4)
     if(kind==='W'||kind==='F'){
      for(let i=0;i<21;i++){
       const start=performance.now()
       walk.render()
       gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,bytes)
       times.push(performance.now()-start)
      }
      times.sort((a,b)=>a-b)
     }
     let {year,month,day,minute,sky,up,east,south,lunar,altitude}=waterloo.value
     return {pic:renderer.domElement.toDataURL('image/jpeg',.94),info:walk.info(),fov:c.fov,buffer:[gl.drawingBufferWidth,gl.drawingBufferHeight],camera:c.position.toArray(),year,month,day,minute,sky,up,east,south,lunar,altitude,median:times[10],error:gl.getError(),n:site.furniture?.items?.length}
    },kind)
    if(res.error)throw Error('WebGL error '+res.error)
    if(res.info.blocked||res.info.wet||res.minute!==({N:60,Z:1080}[kind]??780)||res.sky!==(kind==='R'?'Overcast':'Clear'))throw Error('Unexpected conditions at '+kind)
    if(res.year!==2026||res.month!==10||res.day!==26)throw Error('Incorrect date')
    const [x,y,z]=kind==='G'?[153.918780562,6.002,-369.626498451]:[17.65,5.6905,66.7]
    if(Math.hypot(res.info.x-x,res.info.y-y,res.info.z-z)>.001)throw Error('Incorrect position at '+kind)
    console.log(kind,JSON.stringify(res))
    writeFileSync(resolve(out,(mobile?'m':'d')+kind+'.jpg'),Buffer.from(pic.split(',')[1],'base64'))
   }
   if(errors.length)throw Error(errors.join('\n'))
   await page.close()
  }
 }finally{try{await browser?.close()}finally{server.kill()}}
})
