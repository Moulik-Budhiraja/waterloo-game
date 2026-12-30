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
    await reset([-1309.12,-48.95,-1.1157,.31])
    const sprint=await page.evaluate(async()=>{
      const h=walk.handling,l=walk.bodyLab
      h.place({id:'car',row:'exotic',seat:true})
      l.advance(1,60)
      h.script('car',[[0,30,{throttle:1,line:true}]])
      h.start()
      const start=h.read('car').position,a=-1.1157
      function distances(){
        const [x,,z]=h.read('car').position.map((v,i)=>v-start[i])
        return [-x*Math.sin(a)-z*Math.cos(a),x*Math.cos(a)-z*Math.sin(a)]
      }
      // A stream boundary can pause physics until the next ground page arrives.
      async function advance(i){
        const tick=l.tick
        l.advance(1/60,60)
        if(i%60===0||l.tick===tick){
          await __take.drain()
          // Let image decoding and page commits finish outside the microtask queue.
          await new Promise(resolve=>{
            const {port1,port2}=new MessageChannel()
            port1.onmessage=()=>{port1.close();port2.close();resolve()}
            port2.postMessage(null)
          })
        }
      }
      let wide,close
      for(let i=0;i<1500;i++){
        await advance(i)
        if(!wide&&distances()[0]>=800){
          wide=h.view([-578.8,20,-422],[-590.5,15.7,-400.6],60)
          close=l.record()
        }
        if(h.read('car').speed*3.6>=250)break
      }
      const [metres]=distances()
      h.script('car',[[0,50,{brake:1,line:true}]])
      for(let i=0;i<600&&h.read('car').speed>.005;i++)await advance(i)
      const [stop,offset]=distances(),{samples}=h.trace('car')
      const time=k=>(samples.findIndex(s=>s.speed*3.6>=k)+1)/120
      return {wide,close,data:{t200:time(200),t250:time(250),metres,stop,offset,braking:stop-metres,
        ticks:l.tick,missing:l.service.regions?.missing(),speed:h.read('car').speed,faults:h.read('car').faults}}
    })
    save('sprint',sprint.data)
    if(sprint.wide){image('wide',sprint.wide);image('close',sprint.close)}
    await reset([-20,-952,-1.5708,.31])
    const turn=await page.evaluate(()=>{
      const h=walk.handling,l=walk.bodyLab
      h.place({id:'car',row:'sedan',speed:60/3.6,seat:true})
      l.advance(1,60)
      h.script('car',[[0,.8,{hand:1,steer:1}]])
      h.start()
      l.advance(1.1,60)
      const peak=l.record()
      l.advance(1.9,60)
      const {samples}=h.trace('car'),end=samples.at(-1)
      const angles=samples.map(s=>Math.abs(s.slideAngle)*180/Math.PI)
      const [x,y,z,w]=end.orientation
      const yaw=Math.atan2(2*(x*z+y*w),1-2*(x*x+y*y))
      return {peak,exit:l.record(),data:{onset:(angles.findIndex(v=>v>5)+1)/120,max:Math.max(...angles),
        time:(angles.indexOf(Math.max(...angles))+1)/120,heading:(-1.5708-yaw)*180/Math.PI,
        speed:end.speed*3.6,slide:angles.at(-1),faults:end.faults}}
    })
    save('turn',turn.data)
    image('peak',turn.peak);image('exit',turn.exit)
    const a=sprint.data,b=turn.data
    near(a.t200,10.5,1.05);near(a.t250,17.7,1.77);near(a.metres,827,82.7)
    near(a.braking,169,16.9);near(a.stop,996,99.6);near(a.offset,0,.5);near(a.speed,0,.005)
    near(b.onset,.51,.051);near(b.max,30,6);near(b.time,1.1,.2)
    near(b.heading,76,10);near(b.speed,25,5);near(b.slide,0,.6)
    assert(!a.faults&&!b.faults)
    assert.deepEqual(errors,[])
  }finally{
    try{await browser?.close()}finally{if(server.exitCode===null){server.kill();await once(server,'exit')}}
  }
})
