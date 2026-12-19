// Run from source with node tools/world/findings/spec-performance-budget/probe.mjs ../probe
// Both contexts run on the same host. This is a setup check, never device certification.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {chromium} from 'playwright-core'
import {withGame} from '../eit-exit-frame-height/view.mjs'
import {load} from '../../wishlist.mjs'

const out=resolve(process.argv[2])
mkdirSync(out)
const users=load().filter(i=>i.deps.includes('performance-budget')).map(i=>i.id).sort()
console.log(users.length,users)
await withGame(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    for(const scene of [
      {id:'quad',pose:[46.24,44.16,.644,.19],y:5.4864,hour:13,sky:'Clear'},
      {id:'shops',pose:[246.28,-244.24,-1.15,.19],y:7.546431,hour:16,sky:'Rain'}
    ])for(const phone of [false,true]){
      const mode=scene.id+(phone?'-touch':'-desktop')
      const viewport=phone?{width:844,height:390}:{width:1280,height:720}
      const page=await browser.newPage({viewport,deviceScaleFactor:1,isMobile:phone,hasTouch:phone,locale:'en-CA',timezoneId:'America/Toronto'})
      page.on('pageerror',console.error)
      const date=new Date('2026-10-06T'+scene.hour+':00:00-04:00')
      await page.clock.setFixedTime(date)
      await page.route('**/conditions',r=>r.fulfill({json:{clock:+date,report:null}}))
      await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
      await page.addInitScript(({sky,hour})=>{
        let s=17
        Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
        localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky,minute:hour*60}))
        const watcher=new MutationObserver(()=>{
          if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watcher.disconnect()}
        })
        watcher.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
      },scene)
      await page.goto(url)
      await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:90000})
      const setup=await page.evaluate(async({pose})=>{
        await document.fonts.ready
        walk.controls.clear()
        await walk.go(...pose)
        await walk.terrain.loadStart(pose[0],pose[1],410)
        while(walk.terrain.pending.size)await Promise.all(walk.terrain.pending.values())
        walk.update(0,true)
        const info=walk.renderer.info,reset=info.reset.bind(info)
        // The lens resets after the reflection pass. Count both intervals.
        let calls=0,triangles=0
        info.reset=()=>{calls+=info.render.calls;triangles+=info.render.triangles;reset()}
        window.draw=()=>{
          reset();calls=triangles=0
          walk.render()
          return {calls:calls+info.render.calls,triangles:triangles+info.render.triangles}
        }
        const gl=walk.renderer.getContext()
        return {total:draw(),...walk.info(),time:new Date().toISOString(),minute:walk.waterloo.value.minute,sky:walk.waterloo.value.sky,
          coarse:matchMedia('(pointer:coarse)').matches,buffer:[gl.drawingBufferWidth,gl.drawingBufferHeight]}
      },scene)
      console.log(mode,setup)
      assert.equal(setup.coarse,phone)
      assert.equal(setup.minute,scene.hour*60)
      assert.equal(setup.sky,scene.sky)
      assert.ok(!setup.blocked&&Math.abs(setup.y-scene.y)<.001)
      await page.screenshot({path:resolve(out,mode+'-player.jpg')})
      const takeWide=async(angle,label)=>{
        const cost=await page.evaluate(({pose,y,angle})=>{
          const c=walk.chase.camera,p=c.position.clone(),q=c.quaternion.clone()
          c.position.set(pose[0],y+6,pose[1]+9)
          c.rotation.set(-.5,angle,0,'YXZ')
          c.updateMatrixWorld(true)
          const total=draw()
          c.position.copy(p);c.quaternion.copy(q);c.updateMatrixWorld(true)
          return total
        },{...scene,angle})
        await page.screenshot({path:resolve(out,mode+label+'.jpg')})
        return cost
      }
      const wide=await takeWide(0,'-wide')
      const session=await page.context().newCDPSession(page)
      const heap=await session.send('Runtime.getHeapUsage')
      const frames=await page.evaluate(async()=>{
        const rows=[]
        const next=()=>new Promise(resolve=>requestAnimationFrame(()=>resolve(performance.now())))
        draw()
        let t=await next()
        for(let i=0;i<120;i++){
          if(i===0||i===15)window.dispatchEvent(new KeyboardEvent(i===0?'keydown':'keyup',{code:'ArrowLeft'}))
          walk.update(1/60)
          const counters=draw(),yaw=walk.chase.yaw
          const end=await next()
          rows.push({...counters,yaw,ms:end-t})
          t=end
        }
        return rows
      })
      assert.ok(Math.abs(frames.at(-1).yaw-(scene.pose[2]+.54))<1e-5)
      const after=await session.send('Runtime.getHeapUsage')
      const turn=await takeWide(.2,'-turn')
      const ms=frames.map(r=>r.ms).sort((a,b)=>a-b)
      const stats={wide,turn,heap,after,p95:ms[113],max:ms.at(-1),calls:Math.max(...frames.map(r=>r.calls)),triangles:Math.max(...frames.map(r=>r.triangles))}
      console.log(mode,browser.version(),stats)
      writeFileSync(resolve(out,mode+'.json'),JSON.stringify({chrome:browser.version(),users,setup,stats,frames},null,2))
      await page.close()
    }
  }finally{
    try{await browser?.close()}finally{
      if(server.exitCode===null&&server.signalCode===null){const done=once(server,'exit');server.kill();await done}
    }
  }
})
