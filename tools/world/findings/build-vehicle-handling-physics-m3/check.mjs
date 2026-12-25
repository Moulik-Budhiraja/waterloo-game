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
      if(message.includes('Shader Error'))errors.push(message)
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
    for(const row of ['exotic','sedan','oldsedan','rest','pulse']){
      await reset([-20,-952,-1.5708,.31])
      save(row,await page.evaluate(row=>{
        const h=walk.handling,l=walk.bodyLab
        h.place({id:'car',row:['rest','pulse'].includes(row)?'sedan':row,seat:true,speed:row==='rest'?0:50/3.6})
        l.advance(1,60)
        h.script('car',row==='pulse'?[[0,.1,{hold:50,steer:1}],[.1,2,{hold:50}]]:[[0,2,{steer:1,engine:false}]])
        h.start()
        const start=h.read('car')
        l.advance(row==='rest'?.15:1,60)
        const trace=h.trace('car').samples,deg=180/Math.PI
        function angles({orientation:[x,y,z,w]}){
          return [Math.atan2(2*(x*z+w*y),1-2*(x*x+y*y)),Math.atan2(2*(x*y+z*w),1-2*(x*x+z*z))]
        }
        const last=trace.at(-1),a=angles(start)[0]
        const gs=trace.map((s,i)=>{
          const v=trace[i-1]?.velocity??start.velocity,y=angles(s)[0]
          return ((s.velocity[0]-v[0])*Math.cos(y)-(s.velocity[2]-v[2])*Math.sin(y))*120/9.81
        })
        return {n:trace.length,turn:(a-angles(last)[0])*deg,rate:last.spin[1]*deg,peak:Math.max(...trace.map(s=>Math.abs(s.spin[1])*Math.hypot(s.velocity[0],s.velocity[2])/9.81)),lateral:Math.max(...gs),
          roll:Math.max(...trace.map(s=>(angles(s)[1]-angles(start)[1])*deg)),
          min:Math.min(...trace.map(s=>s.wheels.filter(w=>w.load>0).length)),end:last.position,
          rack:last.steerAngle*deg,speed:last.speed*3.6,travel:last.wheels.map(w=>w.z),
          contact:last.wheels.map(w=>w.point),faults:last.faults}
      },row))
      image(row,await page.evaluate(row=>row==='rest'?walk.handling.view([-14.6,8.8,-950],[-18.6,8.3,-951.2],40):
        row==='pulse'?walk.bodyLab.record():walk.handling.view([14,34,-900],[14,0,-945],55),row))
      if(row==='sedan')image('close',await page.evaluate(()=>walk.bodyLab.record()))
    }
    const {exotic,sedan,oldsedan,rest,pulse}=results
    near(exotic.peak,1.35,.135);near(sedan.peak,1.15,.115)
    near(exotic.turn,49,.6);near(sedan.turn,39,.6)
    assert(oldsedan.turn<sedan.turn&&oldsedan.peak<sedan.peak)
    for(const run of [exotic,sedan,oldsedan])assert(run.min>=3&&run.roll>0&&!run.faults)
    near(rest.rack,35);assert(rest.n===18&&rest.min===4)
    near(pulse.turn,4.4,1);assert(Math.abs(pulse.rate)<.5)
    assert.deepEqual(errors,[])
  }finally{
    try{await browser?.close()}finally{if(server.exitCode===null){server.kill();await once(server,'exit')}}
  }
})
