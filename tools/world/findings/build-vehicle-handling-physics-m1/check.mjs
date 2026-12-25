import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'
import {prime,settle} from '../../../../src/things/capture-harness/browser.mjs'

const out=resolve(process.argv[2]??'.')
assert(!((out+sep).startsWith(resolve('.')+sep)),'Pass an output directory outside source')
mkdirSync(out,{recursive:true})
const when='2026-06-16T12:00:00-04:00'
const c={when,seed:138,sky:'Clear',viewport:[960,600],device:'desktop',pose:[588.2,172.3,0,.18],
  fixtures:{'physics-and-ragdoll':{pose:'F'}},wait:['physics-and-ragdoll/ready']}
const results={}
const near=(n,target,tol=.00001)=>assert.ok(Math.abs(n-target)<=tol,n+' != '+target)
const save=(id,value)=>{
  results[id]=value
  writeFileSync(resolve(out,'checks.json'),JSON.stringify(results,null,2)+'\n')
  console.log(id,JSON.stringify(value))
}

await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
    {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',headless:true,timeout:90000,
      args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:600},deviceScaleFactor:1,hasTouch:process.argv.includes('--throws'),timezoneId:'America/Toronto'})
    const errors=[]
    page.setDefaultTimeout(180000)
    page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
    page.on('console',m=>{
      if(/context lost/i.test(m.text()))errors.push('WebGL context lost')
      if(m.type()!=='error')return
      const message=m.text().slice(0,240)
      console.error(message)
      if(process.argv.includes('--cars')&&message.includes('Shader Error'))errors.push(message)
    })
    await page.route('**/conditions*',r=>r.fulfill({json:{clock:Date.parse(when),report:null}}))
    // Save the real monotonic timer before the harness pins performance.now.
    await page.addInitScript({content:'window.wallClock=performance.now.bind(performance);('+prime.toString()+')('+JSON.stringify(c)+')'})
    await page.goto(url)
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
    })
    save('start',await page.evaluate(settle,c))
    const info=await page.evaluate(()=>{
      const gl=walk.renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
      return {renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),
        pixelRatio:walk.renderer.getPixelRatio(),fov:walk.chase.camera.fov}
    })
    save('browser',info)
    assert.equal(info.pixelRatio,1)
    near(info.fov,55)
    const image=(name,url)=>writeFileSync(resolve(out,name+'.jpg'),Buffer.from(url.split(',')[1],'base64'))
    const reset=pose=>page.evaluate(async pose=>{
      const l=walk.bodyLab,h=walk.handling
      if(!h)throw Error('missing handling')
      await l.reset(pose,138);await __take.drain()
      h.surface({kind:'asphalt',wetness:0,snowDepthM:0,ice:0});h.setWind([0,0])
      return l.origin
    },pose)
    save('F',await reset('F'))
    save('spin',await page.evaluate(()=>{
      const l=walk.bodyLab,h=walk.handling
      h.place({id:'spin',row:'sedan',at:[0,1.5,-4],yaw:0,gravity:false,wheels:false})
      l.advance(1);h.start()
      const start=h.read('spin')
      l.command(l.time,{kind:'impulse',id:'spin',point:[0,2.04,-6],vector:[2000,0,0]})
      l.advance(1/120)
      const first=h.read('spin')
      l.advance(119/120)
      const end=h.read('spin')
      return {v:first.velocity,w:first.spin,x:end.position[0]-start.position[0],deg:-2*Math.asin(end.orientation[1])*180/Math.PI,
        steps:h.trace('spin').samples.length,p:end.position}
    }))
    image('wide',await page.evaluate(()=>walk.handling.view([600,8,185],[588,-2,170],55)))
    image('close',await page.evaluate(()=>walk.handling.view([594,1.6,173],[589.7,.05,168.3],43)))
    save('LOT',await reset([-20,-952,-1.5708,.31]))
    save('placed',await page.evaluate(()=>{
      const h=walk.handling,l=walk.bodyLab
      h.place({id:'sedan',row:'sedan',seat:true})
      h.wheelsOff();l.advance(1);h.start()
      return {p:h.read('sedan').position,yaw:walk.p.heading,tune:walk.city.drive.profile}
    }))
    await page.keyboard.down('w')
    try{
      save('drive',await page.evaluate(()=>{
        const l=walk.bodyLab,h=walk.handling
        l.advance(2)
        const read=()=>{const {position,orientation,spin,velocity}=h.read('sedan');return [...position,...orientation,...spin,...velocity]}
        const speed=h.read('sedan').speed
        h.wheelsOn()
        const before=read();h.stop();const off=read();h.restart();const after=read()
        const drift=Math.max(...before.map((v,i)=>Math.max(Math.abs(off[i]-v),Math.abs(after[i]-v))))
        return {speed,before,drift,steps:h.trace('sedan').samples.length}
      }))
    }finally{await page.keyboard.up('w')}
    image('chase',await page.evaluate(()=>walk.bodyLab.record()))
    image('driver',await page.evaluate(()=>walk.handling.view([-5.5,9.4,-955.4],[-8.8,8.9,-952],42)))
    save('edge',await page.evaluate(()=>{
      const h=walk.handling,l=walk.bodyLab
      const invalid=[{front:1.2},{m:NaN},{gears:[1,2]}].map((p,i)=>h.register('bad'+i,{...h.rows.sedan,...p}))
      h.place({id:'unknown',row:'none',at:[0,0,8]})
      const {row,faults}=h.read('unknown')
      l.advance(.2)
      return {invalid,row,faults,speed:h.read('sedan').speed}
    }))
    await reset([-20,-952,-1.5708,.31])
    save('boxes',await page.evaluate(()=>{
      const h=walk.handling,l=walk.bodyLab
      const ids=['minivan','pickup','boxtruck','bus']
      ids.forEach((row,i)=>h.place({id:row,row,at:[5,0,i*5],load:row==='pickup'||row==='bus'}))
      l.advance(1);h.script('minivan',[[0,1,{throttle:1,line:true}]]);h.guide('pickup',[[0,1,{acceleration:1,yaw:0}]])
      h.start();l.advance(.5)
      return ids.map(id=>{const {position,speed,wheels}=h.read(id);return {id,position,speed,load:wheels.reduce((n,w)=>n+w.load,0)}})
    }))
    image('boxes',await page.evaluate(()=>walk.handling.view([1,16,-932],[-15,9,-944],55)))
    assert(results.boxes.every(b=>Number.isFinite(b.speed)&&b.load>0))
    assert(results.boxes[0].speed>0&&results.boxes[1].speed>0)
    await page.evaluate(()=>walk.handling.clear())
    const {spin,drive,edge}=results
    near(spin.v[0],1.533,.01533);near(spin.w[1],-1.42,.0142);near(spin.x,1.533,.01533);near(spin.deg,81,.81)
    near(drive.speed,11.1,.222);near(drive.drift,0,.001)
    assert.equal(spin.steps,120);assert.equal(drive.steps,240)
    assert(edge.invalid.every(r=>!r.ok&&r.reason)&&edge.row==='sedan'&&edge.faults===1)
    assert.deepEqual(errors,[])
  }finally{
    try{await browser?.close()}finally{if(server.exitCode===null){server.kill();await once(server,'exit')}}
  }
})
