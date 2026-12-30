import {ordinarySeat} from './baseline.mjs'
// Reuse the finish check build and the furnishing check RSH poses.
import {withViewBuild} from '../../build.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {chromium} from 'playwright-core'
import {readFileSync,writeFileSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {run} from './cases.mjs'
const out=resolve(process.argv[process.argv.indexOf('--out')+1])
const requested=process.argv[process.argv.indexOf('--case')+1]
mkdirSync(out,{recursive:true})
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
if(requested==='coverage')(await import('./census.mjs')).census(out)
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
  const windows=process.platform==='win32'
  browser=await chromium.launch({channel:'chrome',timeout:360000,headless:true,
   ignoreDefaultArgs:windows?['--headless=new']:[],args:['--mute-audio','--enable-gpu','--ignore-gpu-blocklist',
    ...windows?['--headless','--use-angle=swiftshader']:['--use-angle=metal']]})
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
  page.setDefaultTimeout(360000)
  const errors=[]
  page.on('console',msg=>{
   if(msg.type()==='error'||/GL_INVALID|context lost|shader error|shader failed/i.test(msg.text())){
    errors.push(msg.text());console.error(msg.text().slice(0,400))
   }
  })
  page.on('pageerror',error=>{errors.push(String(error));console.error(error)})
  const clock=Date.parse('2026-12-19T17:00:00Z')
  await page.clock.setFixedTime(new Date(clock))
  await page.route('**/conditions',r=>r.fulfill({json:{clock,report:null,stale:false}}))
  await page.addInitScript(()=>{
   let seed=12345
   Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
   localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({minute:720,sky:'Clear'}))
   const observer=new MutationObserver(()=>{
    if(document.body?.classList.contains('ready')&&window.walk){walk.freeze();observer.disconnect()}
   })
   observer.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
  })
  console.log('Loading game',browser.version())
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:360000})
  await page.waitForFunction(()=>window.walk?.shellQA&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
  console.log('Shell ready')
  const setup=await page.evaluate(async()=>{
   const w=walk
   w.waterloo.set({sky:'Clear',minute:720})
   await w.go(-391.6,72.27,0)
   const layout=w.plan.layouts.find(l=>l.b.ref==='RSH')
   const room=w.rooms.load(layout,1)
   await room.ready
   w.rooms.enter(room)
   // Transform the Community Kitchen drawing axes as west-jerome-residence.ts does.
   const a=-Math.atan2(30.725,36.811),c=Math.cos(a),s=Math.sin(a)
   const q=(u,v)=>room.world(-105.687+c*u+s*v,-12.644-s*u+c*v)
   const [x,z]=q(41.65,-6.55),[b,d]=q(40.371,-4.797+6.946*.198)
   const yaw=Math.atan2(x-b,z-d)
   w.p.teleport(x,room.y,z,yaw)
   w.chase.place(yaw,.14)
   w.update(0,true)
   w.render()
   return {id:layout.b.id,level:room.level,info:w.info(),r:room.y,sky:w.waterloo.value.sky,
     min:w.waterloo.value.minute,angle:yaw,eye:q(44.1,-7.9),target:q(41.4,-3.8)}
  })
  assert.equal(setup.id,440380006)
  assert.equal(setup.level,1)
  assert.equal(setup.info.blocked,false)
  assert.equal(setup.info.wet,false)
  assert.equal(setup.sky,'Clear')
  assert.equal(setup.min,720)
  await page.waitForFunction(()=>!!walk.scene.getObjectByName('WashPlate'))
  await page.evaluate(()=>document.fonts.ready.then(()=>true))
  await page.evaluate(()=>walk.materialQA.settled())
  await page.waitForFunction(()=>!!walk.homeTablesQA)
  await ordinarySeat(page,out)
  // This is an in-build regression check, not a separate feature-disabled control.
  const result={setup,comparison:'same build before/after',before:{},after:{}}
  const save=()=>writeFileSync(join(out,'baseline.json'),JSON.stringify(result,null,2))
  save()
  assert.deepEqual(errors,[])
  for(const pass of ['before','after']){
  await page.evaluate(()=>{walk.chase.place(1.9173197024,.14);walk.chase.camera.fov=68;walk.chase.camera.updateProjectionMatrix()})
  for(const mode of ['follow','wide']){
   result[pass][mode]=await page.evaluate(({mode,setup,samples})=>{
    const w=walk,c=w.chase.camera
    w.update(0,true)
    const origin=c.position.clone(),rotation=c.quaternion.clone(),fov=c.fov
    const gl=w.renderer.getContext(),pixel=new Uint8Array(4)
    // Drain outside the stopwatch: time CPU submissions, not a backlog of GPU work.
    function drain(){
     if(gl.getParameter(gl.READ_FRAMEBUFFER_BINDING)!==null)throw Error('Expected the kitchen canvas, not an offscreen target')
     gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
     const error=gl.getError()
     if(error||gl.isContextLost())throw Error('Invalid kitchen frame: GL '+error)
    }
    try{
    if(mode==='wide'){
     const [x,z]=setup.eye,[b,d]=setup.target
     c.position.set(x,setup.r+2.68,z)
     c.lookAt(b,setup.r+.95,d)
     c.fov=76
     c.updateProjectionMatrix()
     c.updateMatrixWorld()
    }
    w.render();drain()
    const times=[]
    let info
    for(let i=0;i<samples;i++){
     const start=performance.now()
     w.render()
     const ms=performance.now()-start
     info=w.info();times.push(ms);drain()
    }
    const plate=w.scene.getObjectByName('WashPlate').getWorldPosition(c.position.clone()).toArray()
    const width=gl.drawingBufferWidth,height=gl.drawingBufferHeight,rgba=new Uint8Array(width*height*4)
    gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,rgba)
    const image=w.renderer.domElement.toDataURL('image/png')
    drain()
    // Reject clears, dithering and isolated stray pixels. Still inspect both images.
    let sum=0,squares=0
    for(let i=0;i<rgba.length;i+=4){
     const y=(rgba[i]+2*rgba[i+1]+rgba[i+2])/4
     sum+=y;squares+=y*y
    }
    const n=width*height,variance=squares/n-(sum/n)**2
    if(!(variance>=16)||!image.startsWith('data:image/png;base64,iVBORw0KGgo'))throw Error('Blank or invalid kitchen frame')
    const prompt=w.lift.prompt
    return {image,width,height,variance,info,camera:c.position.toArray(),rotation:c.quaternion.toArray(),fov:c.fov,plate,prompt:prompt.hidden||!prompt.getClientRects().length?null:prompt.textContent.trim(),median:[...times].sort((a,b)=>a-b)[samples>>1],times}
    }finally{
     c.position.copy(origin);c.quaternion.copy(rotation);c.fov=fov;c.updateProjectionMatrix();c.updateMatrixWorld()
    }
   },{mode,setup,samples:requested==='coverage'?31:3})
   const take=result[pass][mode]
   console.log(mode,take.info.calls,take.info.triangles,take.info.textures,take.median,take.prompt)
   writeFileSync(join(out,pass+'-'+mode+'-canvas.png'),Buffer.from(take.image.split(',')[1],'base64'))
   delete take.image;save()
   await page.screenshot({path:join(out,pass+'-'+mode+'.png')})
   assert.deepEqual([take.width,take.height],[960,540])
   assert.deepEqual(errors,[])
   assert.equal(take.prompt,'E Open')
   assert.equal(take.fov,mode==='wide'?76:68)
   assert(take.info.calls>0&&take.info.triangles>0&&take.info.textures>0)
   for(const [key,value] of Object.entries({x:-390.091959,y:3.099,z:71.183208,yaw:1.9173197024,pitch:.14}))assert(Math.abs(take.info[key]-value)<.00001,key)
   if(mode==='wide'){
    const eye=[-387.447883,5.779,72.096370]
    assert(eye.every((v,i)=>Math.abs(take.camera[i]-v)<.00001),'Wrong wide pose')
    assert(!readFileSync(join(out,pass+'-follow-canvas.png')).equals(readFileSync(join(out,pass+'-wide-canvas.png'))),'Identical C and W frames')
   }
   assert.equal(take.info.wet,false);assert.equal(take.info.blocked,false)
  }
  if(pass==='before'){
   if(requested==='coverage')await (await import('./coverage.mjs')).coverage(page,out)
   else await run(page,out,requested)
  }
  }
  for(const mode of ['follow','wide']){
   const before=readFileSync(join(out,'before-'+mode+'.png'))
   const a=result.before[mode],b=result.after[mode]
   const canvas=readFileSync(join(out,'before-'+mode+'-canvas.png'))
   result[mode]={unchanged:before.equals(readFileSync(join(out,'after-'+mode+'.png'))),canvas:canvas.equals(readFileSync(join(out,'after-'+mode+'-canvas.png'))),delta:b.median-a.median}
   console.log(mode,result[mode]);save()
   assert(result[mode].unchanged&&result[mode].canvas,'Changed residence view '+mode)
   if(requested==='coverage')assert(result[mode].delta<=2,'CPU regression '+mode)
   assert.deepEqual(a.camera,b.camera);assert.deepEqual(a.rotation,b.rotation);assert.deepEqual(a.plate,b.plate)
   for(const key of ['calls','triangles','textures'])assert.equal(a.info[key],b.info[key])
  }
  assert.deepEqual(errors,[])
  writeFileSync(join(out,'baseline.json'),JSON.stringify(result,null,2))
 }finally{try{await browser?.close()}finally{server.kill()}}
})
