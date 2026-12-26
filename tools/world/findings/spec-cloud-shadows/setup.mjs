// From the source root, pass a fresh output directory and a staged view build.
// The December setup used diagnostic bytes only. This script never builds or patches them.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import {chromium} from 'playwright-core'
import campus from '../../../../public/assets/campus.json' with {type:'json'}
import {load} from '../../wishlist.mjs'

const out=resolve(process.argv[2]),root=resolve(process.argv[3])
mkdirSync(out)
const cancel=process.argv.includes('--cancel')
const flight=cancel||process.argv.includes('--flight')
console.log('consumers',load().filter(i=>i.deps.includes('cloud-shadows')).map(i=>i.id))
for(const k of ['areas','blocks','tiles','streets','trees'])console.log(k,campus[k].length)
console.log('fields',campus.areas.filter(a=>/Playing Field|Warrior Field/.test(JSON.stringify(a))).map(a=>a.name))
console.log('field',JSON.stringify(campus.areas[86]).slice(0,650))
console.log('library',campus.blocks.filter(a=>/Dana Porter/.test(JSON.stringify(a))).map(a=>a.id))
const quad=[57.8,58.1,1.438,.28],field=[-705,-654,0,.42]
const fixtures=[
  ['field',field,[-705,166,-579,0,Math.atan(2)],900,.65],
  ['quad',quad,[57.8,166,58.1,0,Math.PI/2],900,.65],
  ['dark',quad,[57.8,166,58.1,0,Math.PI/2],60,.65],
  ['deck',quad,[57.8,166,58.1,0,Math.PI/2],900,.99]
]
const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
let browser
try{
  const [line]=await once(server.stdout,'data')
  const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--ignore-gpu-blocklist']})
  const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1,timezoneId:'America/Toronto'})
  page.on('pageerror',e=>console.error('error',e.message))
  const date=new Date('2026-07-06T15:00:00-04:00')
  await page.clock.setFixedTime(date)
  await page.route('**/conditions',r=>r.fulfill({json:{clock:+date,report:null}}))
  await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
  await page.addInitScript(()=>{
    window.__take={seed:17}
    let s=17
    Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
    localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:900}))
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
    const info=walk.renderer.info,reset=info.reset.bind(info)
    let calls=0,triangles=0
    info.reset=()=>{calls+=info.render.calls;triangles+=info.render.triangles;reset()}
    window.draw=()=>{reset();calls=triangles=0;walk.render();return {calls:calls+info.render.calls,triangles:triangles+info.render.triangles}}
    const gl=walk.renderer.getContext()
    return [gl.drawingBufferWidth,gl.drawingBufferHeight,gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS)]
  }))
  for(const [name,start,wide,minute,stream] of flight?[fixtures[1]]:fixtures){
    console.log(name,JSON.stringify(await page.evaluate(async({start,minute,stream})=>{
      walk.weatherQA.unbind()
      walk.clockQA.pin(Date.UTC(2026,6,6,4,minute),'Clear')
      walk.weatherQA.bind({'*':{1:.99,2:stream}})
      if(!await walk.go(...start))throw Error('Start unavailable')
      await walk.streaming.drain()
      walk.update(0,true)
      walk.skyQA.reset()
      const c=walk.chase.camera,e=walk.weatherQA.service.current().effective
      const queries=[[1585.2228,683.3265],[4012.272544,2026.768621]].map(([x,z])=>
        walk.environmentQA.at({x,y:0,z,enclosure:{exposure:'open'}}).cloud)
      return [[walk.p.x,walk.p.y,walk.p.z],c.position.toArray(),c.rotation.toArray(),c.fov,c.far,
        new Date(e.instant),e.sky,e.cloud,e.sun,e.wind,queries]
    },{start,minute,stream})))
    for(const [label,pose] of [['near','near'],['high',wide]]){
      const {png,...stats}=await page.evaluate(async({pose,time})=>{
        const q=walk.skyQA,position=q.pose(pose)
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
        return {position,...count,median:times[9],p95:times[18],error:gl.getError(),png:gl.canvas.toDataURL()}
      },{pose,time:!flight&&stream===.65&&minute===900})
      writeFileSync(resolve(out,name+'-'+label+'.png'),Buffer.from(png.split(',')[1],'base64'))
      console.log(label,JSON.stringify(stats))
    }
    await page.evaluate(()=>walk.skyQA.dispose())
  }
  if(flight){
    await page.evaluate(async([x,z,yaw,pitch])=>{
      walk.update(0,true)
      window.gate=walk.skyQA.gate()
      window.trip=walk.travel(0,{label:'Field',x,z,yaw,pitch})
      await Promise.race([gate.ready,trip.then(()=>{throw Error('Missed gate')})])
    },field)
    console.log('held',await page.evaluate(()=>[walk.chase.camera.position.toArray(),walk.environmentQA.current().sky,
      walk.environmentQA.current().cloud,document.body.style.getPropertyValue('--mist')]))
    await page.screenshot({path:resolve(out,cancel?'cancel.png':'flight.png')})
    console.log('end',await page.evaluate(async cancel=>{
      const a=walk.controls.activity
      if(cancel&&!a.cancel(a.read().action.token,'interruption'))throw Error('Cancellation failed')
      gate.open()
      await trip
      return [walk.p.x,walk.p.y,walk.p.z,document.body.classList.contains('flying')]
    },cancel))
  }
}finally{
  try{await browser?.close()}finally{server.kill('SIGTERM')}
}
