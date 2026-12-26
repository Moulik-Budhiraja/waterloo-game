import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'

// Run from source. An explicitly supplied prebuilt root is for diagnostics only.
const out=resolve(process.argv[2])
mkdirSync(out)
if(process.argv[3]){
  console.log('Diagnostic views only. A staged root does not test the current build.')
  await run(resolve(process.argv[3]))
}else await withViewBuild(out,run)

async function run(root){
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
    {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:'America/Toronto'})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
    const date=new Date('2026-10-06T13:00:00-04:00')
    await page.clock.setFixedTime(date)
    await page.route('**/conditions',r=>r.fulfill({json:{clock:+date,report:null}}))
    await page.addInitScript(()=>{
      let s=17
      Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:780}))
      const watcher=new MutationObserver(()=>{
        if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watcher.disconnect()}
      })
      watcher.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
    })
    await page.goto(url,{timeout:90000})
    await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:90000})
    await page.evaluate(async()=>{await document.fonts.ready;walk.freeze();walk.controls.clear()})
    const lake=[1071.4383567266475,399.7322976740415,.6012-Math.PI,.24]
    const wide=[1071,22,373,1080,-6.267,412],high=[1071,114,373,1080,-6.267,412]
    const cases=[
      ['dawn',lake,'2026-07-06T05:55:00-04:00',0,0,wide],
      ['wind',lake,date,5,0,wide,high],
      ['rain',lake,date,5,4,wide],
      ['ice',lake,'2026-01-16T13:00:00-05:00',5,0,wide],
      ['creek',[516.67,333.655,-2.04,.56],date,5,0,[507,14,324,520,-4,335]]
    ]
    for(const [name,pose,when,speed,rate,...cameras] of cases){
      const summary=await page.evaluate(async({pose,t,speed,rate})=>{
        const w=walk,sky=rate?'Rain':'Clear',env=w.environmentQA
        env.release()
        w.clockQA.pin(t,sky)
        env.capture({sky,wind:[speed,0],precipitation:rate?'rain':'none',rateMmH:rate,storm:false,celsius:new Date(t).getUTCMonth()===0?-6:15},[])
        env.refresh()
        if(!await w.go(...pose))throw Error('Rejected pose')
        await w.streaming.drain()
        w.update(0,true)
        const p=w.p,c=env.current(),lake=w.scene.getObjectByName('Silver Lake')
        const probes=[[1074.2665190734108,403.85558492335474],[1084.2665190734108,403.85558492335474],[1080,412],[520,335],[521,336],[522,336],[523,337]]
        return {p:[p.x,p.y,p.z],instant:c.instant,sky:c.sky,wind:c.wind,rate:c.rateMmH,temperature:c.celsius,level:lake.position.y,
          probes:probes.map(([x,z])=>[x,z,w.phys.height(x,z),w.phys.wet(x,z),w.terrain.ground.surface(x,z)])}
      },{pose,t:+new Date(when),speed,rate})
      console.log(name,JSON.stringify(summary))
      for(const [i,eye] of [null,...cameras].entries()){
        const {jpg,...stats}=await page.evaluate(({eye,perf})=>{
          const w=walk,cam=w.chase.camera
          w.update(0,true)
          if(eye){
            cam.position.set(...eye.slice(0,3));cam.lookAt(...eye.slice(3))
            cam.updateMatrixWorld(true);w.gfx.sky.position.copy(cam.position)
            w.woods.update(cam.position.x,cam.position.z,cam);w.atmosphere.view(w.renderer,cam,true)
          }
          const gl=w.renderer.getContext(),px=new Uint8Array(4),times=[]
          for(let j=0;j<(perf?25:1);j++){
            const start=performance.now()
            w.render()
            gl.readPixels(480,270,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
            if(j>=5)times.push(performance.now()-start)
          }
          times.sort((a,b)=>a-b)
          return {jpg:gl.canvas.toDataURL('image/jpeg',.92),eye:cam.position.toArray(),fov:cam.fov,
            size:[gl.drawingBufferWidth,gl.drawingBufferHeight],median:times[9],p95:times[18],gl:gl.getError()}
        },{eye,perf:name==='wind'})
        console.log(name,i,JSON.stringify(stats))
        writeFileSync(resolve(out,name+i+'.jpg'),Buffer.from(jpg.split(',')[1],'base64'))
      }
    }
    if(errors.length)throw Error(errors.join('\n'))
  }finally{
    try{await browser?.close()}finally{server.kill()}
  }
}
