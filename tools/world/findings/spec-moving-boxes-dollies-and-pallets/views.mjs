// T&T approach, adapted from spec-big-box-stores. Pass --legacy for the QA material fallback.
// From source with an existing external output directory. Standard temporary build.
import {withViewBuild} from '../../../build.mjs'
import {realpathSync,writeFileSync} from 'node:fs'
import {join,sep} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {chromium} from 'playwright-core'
const out=realpathSync(process.argv[2])
if((out+sep).startsWith(realpathSync('.')+sep))throw Error('Use an external directory')
const views=[['G',323.36169,845.412257,.677]]
const epoch=Date.parse('2026-09-04T17:00:00Z')
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
  {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
  console.log(url)
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
  page.setDefaultTimeout(150000)
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,400))})
  await page.clock.setFixedTime(new Date(epoch))
  await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null,stale:false}}))
  await page.addInitScript(()=>{
   let s=713
   Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
   const observer=new MutationObserver(()=>{
    if(window.walk&&walk.things.ready&&document.body.classList.contains('ready')){walk.freeze();observer.disconnect()}
   })
   observer.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
  })
  await page.goto(url+'?qa')
  await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
  for(const [name,x,z,yaw] of views){
   await page.evaluate(async({x,z,yaw,epoch,legacy})=>{
    walk.freeze()
    walk.clockQA.pin(epoch,'Clear')
    walk.waterloo.set({sky:'Clear',minute:780})
    if(!await walk.go(x,z,yaw,.45,true))throw Error('Travel failed')
    walk.chase.distance=2.7
    walk.chase.place(yaw,.45)
    walk.update(0,true)
    await walk.groundQA.settled()
    await walk.materialQA.settled()
    if(legacy)await walk.materialQA.mode({legacy:true})
    await document.fonts.ready
   },{x,z,yaw,epoch,legacy:process.argv.includes('--legacy')})
   console.log('yard',await page.evaluate(({x,z,yaw})=>{
    const {phys,plan}=walk,blocked=[],ys=[],s=Math.sin(yaw),c=Math.cos(yaw)
    for(let a=-20;a<=20;a++)for(let b=-10;b<=40;b++){
     const u=x+(c*a-s*b)/10,v=z-(s*a+c*b)/10,y=phys.height(u,v)
     ys.push(y)
     if(phys.blocked(u,y+.2,v)||phys.wet(u,v))blocked.push([a,b])
    }
    const store=plan.layouts.find(l=>l.b.id===225058918).b
    return {store:[store.name,store.shop,store.kind],n:ys.length,min:Math.min(...ys),max:Math.max(...ys),blocked:blocked.length,first:blocked.slice(0,3)}
   },{x,z,yaw}))
   for(const up of [0,5,52,150]){
    const {png,...result}=await page.evaluate(({x,z,up})=>{
     const w=walk,c=w.chase.camera,i=w.info()
     if(Math.hypot(i.x-x,i.z-z)>.001||i.blocked||i.wet)throw Error(JSON.stringify(i))
     if(up){c.position.set(x+(up===5?4:0),i.y+up,z+up/2);c.lookAt(x-.65,i.y+.45,z-.8);w.gfx.sky.position.copy(c.position)}
     const gl=w.renderer.getContext(),buf=new Uint8Array(4),times=[]
     for(let j=0;j<12;j++){
      const start=performance.now()
      w.render()
      gl.readPixels(480,270,1,1,gl.RGBA,gl.UNSIGNED_BYTE,buf)
      if(j>=3)times.push(performance.now()-start)
     }
     const {calls,triangles}=w.renderer.info.render
     return {png:w.renderer.domElement.toDataURL().split(',')[1],x:i.x,y:i.y,z:i.z,blocked:i.blocked,wet:i.wet,
      date:[w.waterloo.value.year,w.waterloo.value.month,w.waterloo.value.day],minute:w.waterloo.value.minute,sky:w.waterloo.value.sky,eye:c.position.toArray(),fov:c.fov,
      calls,triangles,median:times.sort((a,b)=>a-b)[4],surface:w.terrain.ground.surface(x,z)}
    },{x,z,up})
    console.log(name,up,JSON.stringify(result))
    writeFileSync(join(out,name+up+'.png'),Buffer.from(png,'base64'))
   }
  }
  if(errors.length)throw Error(errors.join('\n'))
 }finally{
  try{await browser?.close()}finally{if(server.exitCode===null){const stopped=once(server,'exit');server.kill();await stopped}}
 }
})
