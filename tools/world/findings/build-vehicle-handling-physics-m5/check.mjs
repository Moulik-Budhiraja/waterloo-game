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
    for(const [row,line] of [['ev',false],['sedan',false],['hatch06',false],['sedan',true],['ev',true]]){
      await reset(line?[-1309.12,-48.95,-1.1157,.31]:[-20,-952,-1.5708,.31])
      const run=await page.evaluate(({row,line})=>{
        const h=walk.handling,l=walk.bodyLab
        h.place({id:'car',row,seat:true})
        l.advance(1,60)
        h.script('car',[[0,11,{throttle:1,line}]])
        h.start()
        const start=h.read('car')
        l.advance(line?5.4:3,60)
        const frame=line?l.record():h.view([14,34,-900],[14,0,-945],55)
        const close=!line&&row==='ev'?l.record():null
        if(line)l.advance(4.6,60)
        const {samples,events}=h.trace('car'),end=samples.at(-1)
        const index=samples.findIndex(s=>s.shifting>0)
        return {frame,close,distance:Math.hypot(...end.position.map((n,i)=>n-start.position[i])),
          speed:end.speed*3.6,faults:end.faults,shifts:events.filter(e=>e.type==='shift'),
          shiftTime:(index+1)/120,shiftSpeed:index<0?0:samples[index].speed*3.6,
          gap:samples.filter(s=>s.shifting&&!s.driveTorque).length/120,
          hundred:(samples.findIndex(s=>s.speed*3.6>=100)+1)/120}
      },{row,line})
      const id=(line?'run':'lot')+row
      image(id,run.frame)
      if(run.close)image('close',run.close)
      delete run.frame;delete run.close
      save(id,run)
      assert(!run.faults)
    }
    for(const [name,m,v] of [['ev',33,77],['sedan',19,41],['hatch06',15,32]]){
      near(results['lot'+name].distance,m,.1*m)
      near(results['lot'+name].speed,v,.1*v)
    }
    const {runsedan:a,runev:b}=results
    assert.equal(a.shifts.length,1)
    near(a.shiftTime,5.2,.52);near(a.shiftSpeed,69,6.9);near(a.gap,.5);near(a.hundred,9.9,.99)
    assert(!b.shifts.length&&!b.gap);near(b.hundred,4.2,.42)
    assert.deepEqual(errors,[])
  }finally{
    try{await browser?.close()}finally{if(server.exitCode===null){server.kill();await once(server,'exit')}}
  }
})
