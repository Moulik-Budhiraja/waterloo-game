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
    save('lot',await reset([-20,-952,-1.5708,.31]))
    save('drop',await page.evaluate(()=>{
      const h=walk.handling,l=walk.bodyLab
      h.place({id:'car',row:'sedan',seat:true,up:1})
      h.script('car',[[0,10,{brake:1}]])
      h.start();l.advance(9,60)
      const trace=h.trace('car').samples
      const i=trace.findIndex(s=>s.wheels.some(w=>w.load>0))
      const y=trace.map(s=>s.position[1]),rest=y.at(-1)
      const drift=trace.slice(i+360).map(s=>Math.hypot(...s.position.map((x,j)=>x-trace[i+360].position[j])))
      const peaks=[]
      for(let j=i+1;j<y.length-1;j++)if(y[j]>y[j-1]&&y[j]>=y[j+1]&&y[j]-rest>.001)peaks.push(y[j]-rest)
      return {i,rest,peaks,drift:Math.max(...drift),error:Math.max(...y.slice(i+84).map(v=>Math.abs(v-rest))),
        loads:h.read('car').wheels.map(w=>w.load),path:y.slice(i,i+150).filter((_,j)=>j%10===0)}
    }))
    image('close',await page.evaluate(()=>walk.bodyLab.record()))
    for(const [row,push] of Object.entries({exotic:7407,sedan:6401,oldsedan:8093})){
      await reset('F')
      save(row,await page.evaluate(({row,push})=>{
        const h=walk.handling,l=walk.bodyLab
        h.place({id:row,row,seat:true})
        l.advance(1);h.script(row,[[0,3,{brake:1}]]);h.start()
        const start=h.read(row)
        l.command(l.time,{kind:'force',id:row,vector:[push,0,0],steps:240})
        l.advance(2)
        const trace=h.trace(row).samples.slice(-60)
        const angle=({orientation:[x,y,z,w]})=>-Math.atan2(2*(x*y+w*z),1-2*(x*x+z*z))*180/Math.PI
        const roll=trace.map(s=>angle(s)-angle(start))
        return {baseline:angle(start),min:Math.min(...roll),max:Math.max(...roll),mean:roll.reduce((a,b)=>a+b)/60,
          start:start.position,end:h.read(row).position,loads:h.read(row).wheels.map(w=>w.load)}
      },{row,push}))
      image(row,await page.evaluate(()=>walk.handling.view([588.2,0,162],[588.2,-1.5,172],40)))
    }
    save('hill',await reset([705.8,-758.2,2.0592,.31]))
    save('grade',await page.evaluate(()=>{
      const h=walk.handling,l=walk.bodyLab
      h.place({id:'car',row:'sedan',seat:true})
      const history=[]
      const sample=()=>{const {position,orientation,velocity,wheels,held}=h.read('car')
        history.push({position,orientation,velocity,held,loads:wheels.map(w=>w.load),z:wheels.map(w=>w.z)})}
      for(let i=0;i<6;i++){l.advance(.5);sample()}
      h.park('car');l.advance(1);sample()
      const before=h.read('car')
      h.enter('car');for(let i=0;i<4;i++){l.advance(.5);sample()}
      const after=h.read('car'),[x,y,z,w]=after.orientation
      const diff=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))
      return {history,pitch:Math.asin(2*(w*x-y*z))*180/Math.PI,loads:after.wheels.map(w=>w.load),
        body:diff(before.position,after.position),wheels:before.wheels.map((w,i)=>diff(w.point,after.wheels[i].point))}
    }))
    image('hill',await page.evaluate(()=>walk.handling.view([699,13.5,-747],[705.8,8,-758],50)))
    const {drop,grade}=results
    assert(drop.i>0&&drop.peaks.length===1&&drop.peaks[0]<=.08&&drop.error<=.02&&drop.drift<.001)
    for(const row of ['exotic','sedan','oldsedan']){
      const target={exotic:.65,sedan:1.9,oldsedan:3}[row]
      near(results[row].min,target,.3);near(results[row].max,target,.3)
    }
    near(grade.pitch,4,.6)
    grade.loads.forEach((n,i)=>near(n,i<2?3744:2642,.03*(i<2?3744:2642)))
    near(grade.loads.reduce((a,b)=>a+b),12770,127.7)
    assert(Math.max(grade.body,...grade.wheels)<=.005)
    assert.deepEqual(errors,[])
  }finally{
    try{await browser?.close()}finally{if(server.exitCode===null){server.kill();await once(server,'exit')}}
  }
})
