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
    for(const row of ['sedan','exotic','hatch06','hill','hand']){
      const hill=row==='hill',hand=row==='hand'
      await reset(hill?[705.8,-758.2,2.0592,.31]:[-20,-952,-1.5708,.31])
      const run=await page.evaluate(({row,hill,hand})=>{
        const h=walk.handling,l=walk.bodyLab
        h.place({id:'car',row:hill||hand?'sedan':row,seat:true,speed:hill?0:(hand?60:50)/3.6})
        l.advance(1,60)
        h.script('car',hill?[[0,10,{hand:1}],[10,16,{engine:false}]]:[[0,5,hand?{hand:1}:{brake:1}]])
        h.start()
        const start=h.read('car')
        const dist=s=>Math.hypot(...s.position.map((x,i)=>x-start.position[i]))
        const pitch=({orientation:[x,y,z,w]})=>Math.asin(2*(w*x-y*z))*180/Math.PI
        const lamps=()=>walk.city.drive.moving.brake
        if(hill){
          l.advance(10,60)
          const drift=Math.max(...h.trace('car').samples.map(dist)),held=h.read('car').held
          const frame=h.view([699,13.5,-747],[705.8,8,-758],50)
          l.advance(5,60)
          return {frame,drift,held,end:h.read('car').speed*3.6,light:lamps()}
        }
        l.advance(.5,60)
        const frame=l.record(),light=lamps()
        l.advance(2.5,60)
        const {samples,events}=h.trace('car'),end=samples.at(-1)
        const stopped=samples.findIndex(s=>Math.abs(s.speed)<.15)
        return {frame,light,lastLight:lamps(),distance:dist(end),dive:pitch(start)-Math.min(...samples.map(pitch)),
          pitch:samples.filter((_,i)=>i%24===23).map(s=>+(pitch(start)-pitch(s)).toFixed(3)),
          delay:(samples.findIndex(s=>s.speed===0)-stopped)/120,held:end.held,end:end.speed,
          locks:events.filter(e=>e.type==='lock'),faults:end.faults}
      },{row,hill,hand})
      image(hill?'wide':row==='sedan'?'close':row,run.frame)
      delete run.frame
      save(row,run)
    }
    for(const [name,target] of Object.entries({sedan:10,exotic:7.1,hatch06:10.6})){
      const run=results[name]
      near(run.distance,target,.1*target)
      assert(run.held&&run.end===0&&run.delay>=0&&run.delay<=.4&&!run.faults)
      assert(run.light&&run.lastLight)
    }
    assert(results.sedan.dive<=2.6)
    assert(results.hill.held&&results.hill.drift<.005&&!results.hill.light)
    near(results.hill.end,-10.1,1)
    assert.deepEqual(results.hand.locks.map(e=>e.wheel).sort(),[2,3])
    assert(!results.hand.light)
    assert.deepEqual(errors,[])
  }finally{
    try{await browser?.close()}finally{if(server.exitCode===null){server.kill();await once(server,'exit')}}
  }
})
