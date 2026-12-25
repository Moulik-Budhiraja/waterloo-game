// Based on the adjacent strip-plaza camera replay. B = crafts, G/H = grocery, R = rear.
// From source with an existing external output directory. Standard temporary build.
import {withViewBuild} from '../../../build.mjs'
import {realpathSync,writeFileSync} from 'node:fs'
import {join,sep} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {chromium} from 'playwright-core'
const out=realpathSync(process.argv[2])
if((out+sep).startsWith(realpathSync('.')+sep))throw Error('Use an external directory')
const views=[
 ['B',414.812464,1030.842978,-.8892163],
 ['G',323.36169,845.412257,.677],
 ['H',327.61216,841.996104,.677],
 ['R',355.662266,803.642158,2.247796327]
]
const epoch=Date.parse('2026-10-06T17:00:00Z')
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
  {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
  console.log(url)
  browser=await chromium.launch({executablePath:chromium.executablePath(),headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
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
   await page.evaluate(async({x,z,yaw,epoch})=>{
    walk.freeze()
    walk.clockQA.pin(epoch,'Clear')
    walk.waterloo.set({sky:'Clear',minute:780})
    if(!await walk.go(x,z,yaw,-.08,true))throw Error('Travel failed')
    walk.chase.distance=2.7
    walk.chase.place(yaw,-.08)
    walk.update(0,true)
    await walk.groundQA.settled()
   },{x,z,yaw,epoch})
   console.log(name,'approach',await page.evaluate(name=>{
    const {plan,phys,arch}=walk
    const l=plan.layouts.find(l=>l.b.id===(name==='B'?225058919:225058918))
    if(name==='R')return {edge:l.edges[6].length,doors:l.doors.map(d=>d.edge),rise:l.b.base-phys.height(355.662266,803.642158)}
    const d=l.doors[name==='H'?1:0],c=Math.cos(d.yaw),s=Math.sin(d.yaw)
    function line(a,b,n){
     const blocked=[]
     for(let j=0;j<=n;j++){
      const [u,v]=a.map((t,i)=>t+(b[i]-t)*j/n)
      const x=d.x+c*u+s*v,z=d.z-s*u+c*v,y=phys.height(x,z)
      if(phys.blocked(x,y+.2,z)||phys.wet(x,z))blocked.push(j)
     }
     return [n+1,blocked]
    }
    return {panels:arch.live.get(l)?.panels.length,doors:l.doors.length,
      direct:line([0,10],[0,1.5],85),side:line([3.5,10],[3.5,1.5],85),
      walk:line([3.5,1.5],[0,1.5],35),across:line([-3.5,1.5],[0,1.5],35)}
   },name))
   for(const up of [0,52,150]){
    const {png,...result}=await page.evaluate(({x,z,up})=>{
     const w=walk,c=w.chase.camera,i=w.info()
     if(Math.hypot(i.x-x,i.z-z)>.001||i.blocked||i.wet)throw Error(JSON.stringify(i))
     if(up){c.position.set(x,i.y+up,z+up/2);c.lookAt(x,i.y,z);w.gfx.sky.position.copy(c.position)}
     const gl=w.renderer.getContext(),buf=new Uint8Array(4),times=[]
     for(let j=0;j<12;j++){
      const start=performance.now()
      w.render()
      gl.readPixels(480,270,1,1,gl.RGBA,gl.UNSIGNED_BYTE,buf)
      if(j>=3)times.push(performance.now()-start)
     }
     const {calls,triangles}=w.renderer.info.render
     return {png:w.renderer.domElement.toDataURL().split(',')[1],x:i.x,y:i.y,z:i.z,blocked:i.blocked,wet:i.wet,
      minute:w.waterloo.value.minute,sky:w.waterloo.value.sky,eye:c.position.toArray(),fov:c.fov,
      calls,triangles,median:times.sort((a,b)=>a-b)[4],surface:w.terrain.ground.surface(x,z)}
    },{x,z,up})
    console.log(name,up,JSON.stringify(result))
    writeFileSync(join(out,name+up+'.png'),Buffer.from(png,'base64'))
   }
   console.log(name,'walk',await page.evaluate(()=>{
    const send=type=>window.dispatchEvent(new KeyboardEvent(type,{code:'KeyW'}))
    send('keydown')
    try{for(let i=0;i<12;i++)walk.update(1/60)}finally{send('keyup')}
    for(let i=0;i<24;i++)walk.update(1/60)
    const {x,y,z,blocked,wet}=walk.info()
    return {x,y,z,blocked,wet}
   }))
  }
  if(errors.length)throw Error(errors.join('\n'))
 }finally{
  try{await browser?.close()}finally{if(server.exitCode===null){const stopped=once(server,'exit');server.kill();await stopped}}
 }
})
