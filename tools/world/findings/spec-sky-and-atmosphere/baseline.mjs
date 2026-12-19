import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve} from 'node:path'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
const {chromium}=await import(resolve('node_modules/playwright-core/index.mjs'))
const {withViewBuild:withGame}=await import(resolve("tools/build.mjs"))
// Run from the source root with a fresh output directory outside source.
// This measures the existing game. No prospective sky controls are required.
const out=resolve(process.argv[2])
mkdirSync(out)
const data=JSON.parse(readFileSync('public/assets/campus.json'))
const {load}=await import('../../wishlist.mjs')
console.log('inventory',{tiles:new Set(data.tiles).size,blocks:data.blocks.length,
  towers:data.blocks.filter(b=>b.city&&b.h>=12&&b.ref!=='CSB').length,
  stacks:data.blocks.filter(b=>b.ref==='CSB').length,trees:data.trees.length,
  consumers:load().filter(i=>i.deps.includes('sky-and-atmosphere')).map(i=>i.id)})
await withGame(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1,timezoneId:'America/Toronto'})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))})
    const date=new Date('2026-10-06T13:00:00-04:00')
    await page.clock.setFixedTime(date)
    await page.route('**/conditions',r=>r.fulfill({json:{clock:+date,report:null}}))
    await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
    await page.addInitScript(()=>{
      let s=17
      Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:780}))
      const watcher=new MutationObserver(()=>{
        if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watcher.disconnect()}
      })
      watcher.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
    })
    await page.goto(url)
    await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:90000})
    console.log('ready')
    const start=await page.evaluate(async()=>{
      await document.fonts.ready
      walk.controls.clear()
      await walk.go(57.8,58.1,1.438,-.18)
      await walk.terrain.loadStart(57.8,58.1,410)
      while(walk.terrain.pending.size)await Promise.all(walk.terrain.pending.values())
      walk.update(0,true)
      const info=walk.renderer.info,reset=info.reset.bind(info)
      let calls=0,triangles=0
      info.reset=()=>{calls+=info.render.calls;triangles+=info.render.triangles;reset()}
      window.draw=()=>{reset();calls=triangles=0;walk.render();return {calls:calls+info.render.calls,triangles:triangles+info.render.triangles}}
      const gl=walk.renderer.getContext()
      return {...walk.info(),...draw(),camera:walk.chase.camera.position.toArray(),fov:walk.chase.camera.fov,far:walk.chase.camera.far,skylines:walk.arch.skyline.parts.length,tiles:walk.terrain.tiles.size,buffer:[gl.drawingBufferWidth,gl.drawingBufferHeight],samplers:gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS),weather:walk.environmentQA?.current()}
    })
    console.log('start',JSON.stringify(start))
    for(const [label,minute,sky,pose] of [
      ['near',780,'Clear'],['wide',780,'Clear',[57.8,74,58.1,-2.15,.045]],['top',780,'Clear',[57.8,545,58.1,1.438,Math.PI/2]],['zenith',780,'Clear',[57.8,74,58.1,0,-Math.PI/2]],
      ['sunset',1130,'Clear',[57.8,74,58.1,1.69,-.18]],['twilight',1165,'Clear',[57.8,74,58.1,1.69,-.18]],['night',0,'Clear'],['fog',780,'Fog'],['cloud',780,'Partly cloudy'],['overcast',780,'Overcast'],['rain',780,'Rain'],['snow',780,'Snow'],['return',780,'Clear']
    ]){
      const {jpg,...trace}=await page.evaluate(async({minute,sky,pose})=>{
        walk.waterloo.set({sky,minute});walk.update(0,true)
        const cam=walk.chase.camera
        if(pose){cam.position.set(...pose.slice(0,3));cam.rotation.set(-pose[4],pose[3],0,'YXZ');cam.updateMatrixWorld(true);walk.gfx.sky.position.copy(cam.position);walk.woods.update(cam.position.x,cam.position.z,cam);walk.atmosphere.view(walk.renderer,cam,true)}
        const gl=walk.renderer.getContext(),px=new Uint8Array(4),times=[]
        let counts
        for(let i=0;i<25;i++){
          const t=performance.now();counts=draw();gl.readPixels(640,360,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);const ms=performance.now()-t
          if(i>=5)times.push(ms)
        }
        times.sort((a,b)=>a-b)
        const c=walk.waterloo.value
        return {jpg:gl.canvas.toDataURL('image/jpeg',.84),...counts,pos:cam.position.toArray(),angles:cam.rotation.toArray(),time:c.minute,alt:c.altitude,sun:[c.east,c.up,c.south],sky:c.sky,vis:walk.environmentQA?.current().visibilityM,m:times[9],p:times[18],gl:gl.getError()}
      },{minute,sky,pose})
      writeFileSync(resolve(out,label+'.jpg'),Buffer.from(jpg.split(',')[1],'base64'));console.log(label,JSON.stringify(trace))
    }
    for(let k of [0,1]){
      let label='trip'+k
      await page.evaluate(async k=>{
        walk.waterloo.set({sky:'Clear',minute:780})
        await walk.go(57.8,58.1,1.438,-.18)
        const dest=k?{x:246.28,z:-244.24,yaw:-1.15,pitch:.19}:{x:46.24,z:44.16,yaw:.644,pitch:.19}
        const terrain=walk.terrain,load=terrain.loadStart
        terrain.loadStart=async function(...args){terrain.loadStart=load;await new Promise(resolve=>window.releaseTile=resolve);return load.apply(this,args)}
        window.trip=walk.travel(0,{label:'test',...dest})
      },k)
      await page.waitForFunction(()=>window.releaseTile&&walk.chase.camera.position.y>190,null,{timeout:35000})
      await page.waitForTimeout(1150) // Deliberate load stall after reaching the destination.
      console.log(label,await page.evaluate(()=>[walk.chase.camera.position.toArray(),document.body.style.getPropertyValue('--mist')]))
      await page.screenshot({path:resolve(out,label+'.jpg')})
      console.log('landed',await page.evaluate(async()=>{releaseTile();delete window.releaseTile;await window.trip;return walk.info()}))
    }
    for (let [label,pose] of [['lake',[1087.094,376.925,-2.77,.10]],['tower',[57.8,58.1,1.438,-.18]]]){
      const {jpg,...stats}=await page.evaluate(async({label,pose})=>{
        walk.waterloo.set({sky:'Clear',minute:780})
        await walk.go(...pose);await walk.streaming.drain();walk.update(0,true)
        const cam=walk.chase.camera
        if(label==='tower'){cam.position.set(57.8,74,58.1);cam.rotation.set(-.045,-2.15,0,'YXZ');cam.updateMatrixWorld(true);walk.gfx.sky.position.copy(cam.position);walk.woods.update(cam.position.x,cam.position.z,cam);walk.atmosphere.view(walk.renderer,cam,true)}
        const gl=walk.renderer.getContext()
        const count=draw()
        const towers=walk.arch.skyline.parts.filter(n=>n.visible).map(n=>{let l=n.l;return [l.b.name,l.b.h,l.origin,cam.position.clone().set(l.origin[0],l.b.base+l.b.h,l.origin[1]).project(cam).toArray()]}).filter(n=>Math.abs(n[3][0])<1&&Math.abs(n[3][1])<1&&n[3][2]<1).sort((a,b)=>b[1]-a[1])
        return {jpg:gl.canvas.toDataURL('image/jpeg',.9),...count,pos:cam.position.toArray(),info:walk.info(),water:walk.phys.wet(1101,421),towers:towers.slice(0,4),n:towers.length}
      },{label,pose})
      writeFileSync(resolve(out,label+'.jpg'),Buffer.from(jpg.split(',')[1],'base64'));console.log(label,JSON.stringify(stats))
    }
    console.log('optical inputs',await page.evaluate(()=>{
      const env=walk.environmentQA
      const observers=[[1585.2228,683.3265],[4012.272544,2026.768621]]
      const points=observers.map(([x,z])=>{
        const q=env.at({x,y:0,z,enclosure:{exposure:'open'}})
        const d=Math.hypot(x-57.8,z-58.1)
        return {x,z,d,visibility:q.visibilityM,green:Math.pow(20,-d/q.visibilityM)}
      })
      const range=[0,1,150,30000,200000].map(visibilityM=>{
        env.replacePins('sky-check',{visibilityM})
        return env.current().visibilityM
      })
      env.clearPins('sky-check')
      return {points,range}
    }))
    if(errors.length)throw Error(errors.join('\n'))
  }finally{
    try{await browser?.close()}finally{server.kill('SIGTERM')}
  }
})
