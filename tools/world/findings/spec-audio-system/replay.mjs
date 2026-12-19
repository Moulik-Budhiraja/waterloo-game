// Replay the original sound triggers and render both camera baselines. Pass an output folder outside source.
import {chromium} from 'playwright-core'
import {withGame} from '../eit-exit-frame-height/view.mjs'
import {resolve} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const out=resolve(process.argv[2])
mkdirSync(out,{recursive:true})
await withGame(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
    const errors=[]
    page.on('pageerror',e=>errors.push(String(e)))
    const epoch=Date.parse('2026-12-19T17:00:00Z')
    await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
    await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
    await page.addInitScript(t=>{
      let s=12345
      Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
      window.at=t
      Date.now=()=>window.at
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:720}))
      const raf=requestAnimationFrame.bind(window)
      window.requestAnimationFrame=f=>raf(t=>{if(window.walk)walk.freeze();f(t)})
    },epoch)
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
    await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:90000})
    const snap=async name=>page.screenshot({path:resolve(out,name+'.jpg'),quality:90})
    await page.click('#audio')
    await page.evaluate(()=>walk.sound.engine.ready)
    await page.waitForFunction(()=>walk.sound.engine.ctx.state==='running')
    const setup=await page.evaluate(async()=>{
      const w=walk,e=w.sound.engine,d=w.plan.layouts.find(l=>l.b.ref==='LIB').doors[0]
      const pose=[d.x+Math.sin(d.yaw)*.884,d.z+Math.cos(d.yaw)*.884,d.yaw,.146]
      await w.go(...pose)
      w.update(0,true);w.render()
      window.events=[]
      for(const key of ['foot','door','mix','tone']){
        const orig=e[key].bind(e)
        e[key]=(...args)=>{events.push([window.frameNo,key,...args]);return orig(...args)}
      }
      const ear=w.p.y+1.6
      const barriers=[...new Set(w.phys.walls.grid.around(d.x,d.z,5))].filter(b=>b.base<=ear&&b.top>=ear&&b.owner?.b.ref==='LIB').map(b=>[b.a,b.b,b.r])
      const data=w.plan.data
      return {layouts:w.plan.layouts.length,roads:data.streets.filter(s=>s.type==='road').length,streams:data.streets.filter(s=>s.type==='stream').length,water:data.areas.filter(s=>s.type==='water').length,barriers,pose,door:[d.x,d.z,d.w],weather:w.waterloo.value,hz:e.ctx.sampleRate,seconds:e.steps.duration,layers:[...e.layers.keys()]}
    })
    const views={}
    for(const name of ['O','P']){
      views[name]=await page.evaluate(async name=>{
        const w=walk,c=w.chase.camera,p=w.p
        if(name==='P'){
          await w.go(-22.71,39.35,1.54,.14)
          await w.rooms.active.ready
        }
        w.update(0,true);w.render()
        const read=()=>({info:w.info(),eye:c.position.toArray(),fov:c.fov,level:w.rooms.active?.level,field:w.sound.field.sample(p.x,p.z,w.chase.yaw,w.rooms.active)})
        const normal=read()
        window.keep=c.clone()
        return normal
      },name)
      await snap(name)
      views[name].wide=await page.evaluate(name=>{
        const w=walk,c=w.chase.camera,p=w.p
        c.fov=76
        if(name==='P'){
          c.position.set(-19.7,9.2,37.9);c.lookAt(-24.45,8.15,38.69)
        }else{
          c.position.set(p.x+4*Math.sin(w.chase.yaw)+2*Math.cos(w.chase.yaw),p.y+3,p.z+4*Math.cos(w.chase.yaw)-2*Math.sin(w.chase.yaw))
          c.lookAt(p.x,p.y+1,p.z)
        }
        c.updateProjectionMatrix();c.updateMatrixWorld();w.render()
        const info=w.info(),eye=c.position.toArray(),ms=[]
        let sum=0
        for(let pass=0;pass<6;pass++){
          const t=performance.now()
          for(let i=0;i<10000;i++)sum+=w.sound.field.sample(p.x,p.z,w.chase.yaw,w.rooms.active).park
          ms.push(performance.now()-t)
        }
        return {info,eye,ms,sum}
      },name)
      await snap(name+'-wide')
      await page.evaluate(()=>{walk.chase.camera.copy(keep);walk.render()})
      assert(!views[name].info.blocked&&!views[name].info.wet)
    }
    console.log(JSON.stringify({setup,views}))
    await page.evaluate(async pose=>{
      await walk.go(...pose);walk.update(0,true);walk.render()
      events.length=0
    },setup.pose)
    const readings=[],movie=[]
    for(let i=0;i<=145;i++){
      if(i===1)await page.keyboard.down('w')
      if(i===48)await page.keyboard.up('w')
      if(i===60)await page.keyboard.down('s')
      if(i===108)await page.keyboard.up('s')
      if(i===132)await page.mouse.down()
      if(i===134)await page.mouse.up()
      if(i===130){
        await page.evaluate(()=>document.exitPointerLock())
        await page.waitForFunction(()=>!document.pointerLockElement)
      }
      if(i===131)await page.locator('#audio').hover()
      if(i===145)await page.waitForFunction(()=>walk.sound.engine.ctx.state==='suspended',null,{timeout:2000})
      const v=await page.evaluate(async i=>{
        window.frameNo=i
        const w=walk
        if(i>0&&i<=131){
          if(i>115&&i<=125)w.chase.yaw+=Math.PI/10
          w.update(1/30)
          if(w.rooms.active)await w.rooms.active.ready
          w.render()
        }
        return [i,w.p.x,w.p.z,w.chase.yaw,w.rooms.active?.level??null,w.sound.enabled,w.sound.engine.ctx.state,w.sound.engine.ctx.currentTime,w.sound.engine.output.gain.value]
      },i)
      readings.push(v)
      const img=await page.screenshot({quality:72,type:'jpeg'})
      movie.push(img)
      if(i%10===0||i>130)writeFileSync(resolve(out,i+'.jpg'),img)
    }
    const events=await page.evaluate(()=>window.events)
    writeFileSync(resolve(out,'porter-30fps.mjpeg'),Buffer.concat(movie))
    writeFileSync(resolve(out,'readings.json'),JSON.stringify({setup,views,events,readings,errors},null,2))
    console.log(events,readings.filter((r,i)=>i===0||r.slice(4,7).join()!==readings[i-1].slice(4,7).join()),errors)
    const geometry=[]
    await page.evaluate(async pose=>{await walk.go(...pose);walk.update(0,true)},setup.pose)
    for(const [open,dt] of [[false,1],[true,.5/3.9],[true,1]]){
      const panels=await page.evaluate(([open,dt])=>{
        const w=walk,l=w.plan.layouts.find(l=>l.b.ref==='LIB')
        w.arch.doors(w.p,dt,undefined,q=>q===l?open:undefined)
        w.render()
        return w.arch.live.get(l).panels.map(d=>[...d.center,d.width,d.open,d.timber??false])
      },[open,dt])
      geometry.push(panels)
      await snap('door-'+geometry.length)
    }
    const plates=await page.evaluate(async()=>{
      await walk.go(-22.71,39.35,1.54,.14)
      const r=walk.rooms.active
      await r.ready
      return (r.layers??[r]).map(q=>[q.level,q.y,q.floorVoids.length,q.toRoom([walk.p.x,walk.p.z])])
    })
    console.log({geometry:JSON.stringify(geometry),plates})
    writeFileSync(resolve(out,'geometry.json'),JSON.stringify({geometry,plates},null,2))
    assert.deepEqual(geometry.map(a=>a[0][3]),[0,.5,1])
    assert.deepEqual(errors,[])
  }finally{try{await browser?.close()}finally{server.kill()}}
})
