import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
const {chromium}=await import(resolve('node_modules/playwright-core/index.mjs'))
const {withViewBuild:withGame}=await import(resolve("tools/build.mjs"))
// Adapted from ../spec-water-bodies-system/baseline.mjs for a live controller replay.
// Run from the source root with a fresh output directory outside source.
// This measures the existing game. No prospective water controls are required.
const out=resolve(process.argv[2])
mkdirSync(out)
await withGame(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({executablePath:chromium.executablePath(),headless:true,timeout:120000,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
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
    await page.goto(url,{timeout:180000})
    await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:240000})
    console.log('ready')
    await page.evaluate(async t=>{
      await document.fonts.ready
      walk.freeze();walk.controls.clear();walk.clockQA.pin(t,'Clear')
      await walk.go(1071.4383567266475,399.7322976740415,.6012-Math.PI,.24)
      await walk.streaming.drain();walk.update(0,true)
    },+date)
    for(const wide of [false,true]){
      const {jpg,...stats}=await page.evaluate(wide=>{
        const {p,phys,renderer,chase,waterloo,scene}=walk,cam=chase.camera
        walk.update(0,true)
        if(wide){
          cam.position.set(1071,22,373);cam.lookAt(1080,-6.267,412)
          cam.updateMatrixWorld(true);walk.gfx.sky.position.copy(cam.position)
          walk.woods.update(cam.position.x,cam.position.z,cam);walk.atmosphere.view(renderer,cam,true)
        }
        const gl=renderer.getContext(),px=new Uint8Array(4),times=[]
        for(let i=0;i<25;i++){
          const t=performance.now();walk.render();gl.readPixels(640,360,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
          if(i>=5)times.push(performance.now()-t)
        }
        times.sort((a,b)=>a-b)
        const c=waterloo.value
        return {jpg:gl.canvas.toDataURL('image/jpeg',.9),date:[c.year,c.month,c.day,c.minute,c.sky],p:[p.x,p.y,p.z],cam:cam.position.toArray(),rot:cam.rotation.toArray(),y:scene.getObjectByName('Silver Lake').position.y,probes:[[p.x,p.z],[1072.2868054306764,400.9692838488355],[1074.2665190734108,403.85558492335474],[1101,421]].map(([x,z])=>[x,z,phys.height(x,z),phys.wet(x,z),phys.swimmable(x,z)]),median:times[9],p95:times[18],gl:gl.getError()}
      },wide)
      console.log({wide,...stats})
      writeFileSync(resolve(out,wide?'wide.jpg':'near.jpg'),Buffer.from(jpg.split(',')[1],'base64'))
    }
    await page.evaluate(()=>walk.update(0,true))
    async function advance(label,n){
      const {jpg,...data}=await page.evaluate(n=>{
        for(let i=0;i<n;i++)walk.update(1/60)
        walk.render()
        const {p,phys,renderer,controls}=walk
        return {feet:[p.x,p.y,p.z],floor:phys.height(p.x,p.z),swim:p.swimming,
          depth:p.swimDepth,dive:p.dive,speed:p.speed,ground:p.grounded,body:controls.activity?.read().body,
          jpg:renderer.domElement.toDataURL('image/jpeg',.9)}
      },n)
      console.log(label,JSON.stringify(data))
      writeFileSync(resolve(out,label+'.jpg'),Buffer.from(jpg.split(',')[1],'base64'))
    }
    const press=k=>page.keyboard.down(k),release=k=>page.keyboard.up(k)
    await press('w')
    await advance('approach',30)
    await advance('entry',60)
    await advance('stroke',90)
    await press('Shift')
    await advance('sprint',60)
    await press('Space')
    await advance('rise',16)
    await release('Space')
    await advance('dip',30)
    await advance('recover',20)
    await page.evaluate(()=>walk.controls.clear())
    await advance('interrupted',120)
    await release('Shift');await release('w')
    await press('Space');await advance('idleRefusal',6);await release('Space')
    await press('s')
    await advance('reverse',60)
    await advance('back',360)
    await release('s')
    await advance('rest',60)
    await page.evaluate(async()=>{
      await walk.go(1071.4383567266475,399.7322976740415,.6012-Math.PI,.24)
      await walk.streaming.drain();walk.update(0,true)
    })
    await advance('return',1)
    // Repeat the same approach, then clear input during the launch and travel while afloat.
    await press('w');await advance('secondStroke',180)
    await press('Shift');await advance('secondSprint',60)
    await press('Space');await advance('secondRise',16)
    await page.evaluate(()=>walk.controls.clear())
    await release('Space');await release('Shift');await release('w')
    await advance('lostInput',120)
    await page.evaluate(async()=>{
      await walk.go(1071.4383567266475,399.7322976740415,.6012-Math.PI,.24)
      await walk.streaming.drain();walk.update(0,true)
    })
    await advance('dryTravel',6)
    if(errors.length)throw Error(errors.join('\n'))
  }finally{
    try{await browser?.close()}finally{server.kill('SIGTERM')}
  }
})
