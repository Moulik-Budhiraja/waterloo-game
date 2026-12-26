// From the source root, pass a fresh output directory and a staged view build.
// The December setup used diagnostic bytes only. This script never builds or patches them.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve} from 'node:path'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {insideWorld} from '../../../../src/geo.ts'
import {load} from '../../wishlist.mjs'

const out=resolve(process.argv[2]),root=resolve(process.argv[3])
mkdirSync(out)
const sites=JSON.parse(readFileSync(new URL('sites.json',import.meta.url)))
console.log('consumers',load().filter(i=>i.deps.includes('light-pollution-skyglow')).map(i=>i.id))
const poses={quad:[57.8,58.1,1.438,-.18],field:[-706,-654,-1.75,-.18]}
const flight=process.argv.includes('--flight'),reduced=process.argv.includes('--reduced')
const cases=[['clear','Clear',0,0],['bank','Overcast',1,0],['half','Overcast',1,.025],
  ['white','Overcast',1,.05],['clearSnow','Clear',0,.05],['day','Clear',0,0,780],
  ['fog','Fog',1,0],['reset','Clear',0,0]]
const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
let browser
try{
  const [line]=await once(server.stdout,'data')
  const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--ignore-gpu-blocklist']})
  const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1,timezoneId:'America/Toronto'})
  page.on('pageerror',e=>console.error('error',e.message))
  const date=new Date('2026-01-06T00:00:00-05:00')
  await page.clock.setFixedTime(date)
  await page.route('**/conditions',r=>r.fulfill({json:{clock:+date,report:null}}))
  await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
  await page.addInitScript(()=>{
    window.__take={seed:17}
    let s=17
    Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
    localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:0}))
    const watcher=new MutationObserver(()=>{
      if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watcher.disconnect()}
    })
    watcher.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
  })
  await page.goto(url)
  await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:90000})
  console.log('ready',await page.evaluate(async()=>{
    await document.fonts.ready
    walk.controls.clear()
    if(!await walk.go(57.8,58.1,1.438,-.18))throw Error('Quad unavailable')
    await walk.streaming.drain()
    walk.update(0,true)
    walk.skyQA.reset()
    const info=walk.renderer.info,reset=info.reset.bind(info)
    let calls=0,triangles=0
    info.reset=()=>{calls+=info.render.calls;triangles+=info.render.triangles;reset()}
    window.draw=()=>{reset();calls=triangles=0;walk.render();return {calls:calls+info.render.calls,triangles:triangles+info.render.triangles}}
    const gl=walk.renderer.getContext(),c=walk.chase.camera
    return [[walk.p.x,walk.p.y,walk.p.z],c.position.toArray(),c.rotation.toArray(),c.fov,c.far,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS)]
  }))
  for(const [place,pose] of flight||reduced?[]:Object.entries(poses)){
    console.log(place,await page.evaluate(async pose=>{
      walk.skyQA.dispose()
      if(!await walk.go(...pose))throw Error('Travel rejected')
      await walk.streaming.drain()
      walk.update(0,true)
      walk.skyQA.reset(17)
      const {x,y,z,inside,wet,blocked}=walk.info()
      return {x,y,z,inside,wet,blocked,camera:walk.chase.camera.position.toArray()}
    },pose))
    for(const [name,sky,cloud,snowDepthM,minute=0] of place==='quad'?cases:cases.slice(0,2)){
      const data=await page.evaluate(async pins=>{
        walk.skyQA.pin(pins)
        await walk.skyQA.settled()
        const e=walk.environmentQA.current()
        return [new Date(e.instant).toISOString(),e.sky,e.cloud,e.snowDepthM,e.altitude,e.visibilityM]
      },{sky,cloud,snowDepthM,minute,wind:[0,0],storm:false,precipitation:'none',moonDirection:[0,-1,0],
        visibilityM:sky==='Fog'?150:sky==='Clear'?30000:15000})
      console.log(place,name,data)
      const views={near:'near',wide:[pose[0],74,pose[1],-1.75,-.18]}
      if(place==='quad'&&name==='clear')Object.assign(views,{top:'top',zenith:'zenith'})
      if(place==='quad'&&name==='white')views.inside=[57.8,600,58.1,-1.75,0]
      for(const [label,v] of Object.entries(views)){
        const {png,...stats}=await page.evaluate(async({v,time})=>{
          const q=walk.skyQA,eye=q.pose(v)
          await q.settled()
          const gl=walk.renderer.getContext(),pixel=new Uint8Array(4),times=[]
          let count
          for(let i=0;i<(time?25:1);i++){
            const t=performance.now()
            count=draw()
            gl.readPixels(640,360,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
            if(i>=5)times.push(performance.now()-t)
          }
          times.sort((a,b)=>a-b)
          return {eye,...count,median:times[9],p95:times[18],error:gl.getError(),zenith:q.stats().zenith,png:gl.canvas.toDataURL()}
        },{v,time:place==='quad'&&name==='clear'&&label!=='zenith'})
        writeFileSync(resolve(out,[place,name,label].join('-')+'.png'),Buffer.from(png.split(',')[1],'base64'))
        console.log(label,JSON.stringify(stats))
      }
      if(place==='quad'&&name==='clear'){
        console.log('sites',JSON.stringify(await page.evaluate(sites=>sites.map(([id,x,z])=>{
          const p={x,y:74,z},e=walk.environmentQA.at({...p,enclosure:{exposure:'open'}})
          return [id,e.sky,e.instant,walk.skyQA.service.skyAt(p,[0,1,0]).rgb]
        }),sites)))
        console.log('insideWorld',sites.filter(([,x,z])=>insideWorld(x,z)))
      }
    }
  }
  await page.evaluate(()=>walk.skyQA.dispose())
  if(flight||reduced)for(const trial of reduced?['reduced']:['cancel','long']){
    await page.emulateMedia({reducedMotion:trial==='reduced'?'reduce':'no-preference'})
    await page.evaluate(async trial=>{
      walk.waterloo.set({sky:'Clear',minute:0},true,false)
      if(!await walk.go(57.8,58.1,1.438,-.18))throw Error('Missing departure')
      walk.update(0,true)
      const dest={x:246.28,z:-244.24,yaw:-1.15,pitch:.19}
      window.gate=trial==='reduced'?null:walk.skyQA.gate()
      window.trip=walk.travel(0,{label:'test',...dest})
      if(window.stale){window.stale();delete window.stale}
      if(gate)await Promise.race([gate.ready,trip.then(()=>{throw Error('Missed gate')})])
      else await trip
    },trial)
    const held=await page.evaluate(()=>[walk.chase.camera.position.toArray(),document.body.style.getPropertyValue('--mist'),walk.environmentQA.current().instant,walk.environmentQA.current().sky])
    await page.screenshot({path:resolve(out,trial+'.png')})
    console.log(trial,held,await page.evaluate(async trial=>{
      if(trial==='cancel'){
        window.stale=gate.open
        const a=walk.controls.activity
        if(!a.cancel(a.read().action.token,'test interruption'))throw Error('Missed cancellation')
      }else gate?.open()
      await trip
      return [walk.p.x,walk.p.y,walk.p.z,document.body.classList.contains('flying')]
    },trial))
  }
}finally{
  try{await browser?.close()}finally{server.kill('SIGTERM')}
}
