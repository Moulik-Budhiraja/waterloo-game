// node tools/things/subtitles-and-captions/check.mjs 3 ../caption-proof
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync,statSync} from 'node:fs'
import {resolve} from 'node:path'
import {chromium} from 'playwright-core'
import {withGame} from './build.mjs'
import {speech,lift,switches,mixer} from './checks.mjs'

import {directions,effects,recovery} from './spatial.mjs'
import {languages,fallback,budget,originals} from './coverage.mjs'
import {audit} from './inventory.mjs'
const milestone=Number(process.argv[2])
assert([1,2,3].includes(milestone))
const cases=[speech,lift,switches]
if(milestone>=2)cases.push(directions,effects,recovery)
if(milestone===3)cases.push(languages,fallback,budget)
const out=resolve(process.argv[3])
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+'/'))
mkdirSync(out,{recursive:true})
if(milestone===3)writeFileSync(resolve(out,'sources.json'),JSON.stringify(audit(originals),null,2))
const epoch=Date.parse('2026-12-19T17:00:00Z')
await withGame(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',args:['--disable-partial-raster','--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    for(const [width,height] of [[960,540],[320,480],[480,320]])for(const test of cases){
      if(process.env.CAPTION_CASES&&!process.env.CAPTION_CASES.split(',').includes(test.name+'-'+width))continue
      const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,hasTouch:width!==960,
        isMobile:width!==960,timezoneId:'UTC',reducedMotion:'reduce'})
      try{await run(page,url,width,test)}finally{await page.close()}
    }
  }finally{try{await browser?.close()}finally{server.kill()}}
})

async function run(page,url,width,test){
  const prefix=test.name+'-'+width,rows=[],errors=[]
  console.log(prefix)
  page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
  page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,250))})
  await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
  await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
  await page.addInitScript(t=>{
    let s=12345
    Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
    window.__take=true
    window.at=t
    Date.now=()=>t
    localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:720}))
    Object.defineProperty(window,'walk',{configurable:true,set(w){w.freeze();Object.defineProperty(window,'walk',{value:w})}})
  },epoch)
  const cdp=await page.context().newCDPSession(page)
  let generation=0
  const events=()=>page.evaluate(()=>({captions:window.captionProbe?.trace(),ui:window.walk?.ui?.trace()}))
  async function load(){
    if(generation)save('events-'+generation,await events())
    generation++
    await page.goto(url,{timeout:120000})
    await page.waitForFunction(()=>window.walk?.things.ready&&walk.ui&&window.captionProbe?.ready&&document.body.classList.contains('ready')&&
      getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:180000})
    await page.evaluate(async library=>{
      const w=walk,c=w.chase.camera,p=w.p
      w.waterloo.set({sky:'Clear',minute:720})
      w.chase.distance=4.85
      await w.go(57.8,58.1,1.438,.084)
      if(library){
        const l=w.plan.layouts.find(l=>l.b.ref==='LIB')
        await w.go(...l.origin,0)
        const r=w.rooms.load(l);w.rooms.enter(r)
        p.teleport(r.lift.x,r.y,r.lift.z,r.lift.angle);w.chase.place(r.lift.angle,.063)
        await r.ready;w.update(0,true)
      }
      c.fov=56;c.updateProjectionMatrix();c.updateMatrixWorld()
      // The harness overrides Chase's aspect-dependent FOV after the snap.
      // Commit that gameplay lens before borrowing the camera for recordings.
      w.sound.pose(p,c,true)
      w.render();w.ui.resetTrace()
      await captionProbe.settled()
    },test===lift)
  }
  const save=(name,value)=>writeFileSync(resolve(out,prefix+'-'+name+'.json'),JSON.stringify(value))
  async function frame(name,ms,action){
    if(ms!==null)await page.evaluate(t=>captionProbe.clock(t),ms)
    await action?.()
    const row=await page.evaluate(async()=>{
      await captionProbe.settled()
      const {x,y,z,yaw,pitch}=walk.info()
      return {...captionProbe.snapshot(),position:[x,y,z,yaw,pitch],place:document.querySelector('h1').textContent}
    })
    row.name=name
    row.views=[]
    if(!rows.length){
      const pose=test===lift?[-25.07038,6.788,34.02171]:[57.8,5.207,58.1]
      pose.forEach((v,i)=>assert(Math.abs(v-row.position[i])<.01,JSON.stringify(row.position)))
      if(test!==lift)assert.equal(row.place,'Arts Quad')
    }
    rows.push(row)
    for(const wide of [false,true]){
      const view=await page.evaluate(async wide=>{
        const original=captionProbe.snapshot().active.map(e=>e.sector)
        if(wide)textProbe.camera(true)
        function read(){
          walk.render()
          const {calls,triangles,textures}=walk.info()
          return [calls,triangles,textures]
        }
        let before=read(),same=0
        for(let i=0;i<40&&same<2;i++){
          await new Promise(requestAnimationFrame)
          const next=read()
          same=String(before)===String(next)?same+1:0
          before=next
        }
        if(!same)throw Error('Render did not settle')
        const n=document.querySelector('#cc-band')
        n.style.opacity='0'
        const hidden=read()
        n.style.removeProperty('opacity')
        const after=read(),camera=walk.chase.camera
        if(JSON.stringify(original)!==JSON.stringify(captionProbe.snapshot().active.map(e=>e.sector)))throw Error('Recording changed a direction')
        return {eye:camera.position.toArray(),fov:camera.fov,before,hidden,after}
      },wide)
      row.views.push(view)
      assert.deepEqual(view.before,view.hidden)
      assert.deepEqual(view.before,view.after)
      const path=resolve(out,prefix+'-'+name+(wide?'-wide':'')+'.jpg')
      await page.screenshot({path,quality:91,timeout:90000})
      assert(statSync(path).size>1000)
      if(wide)await page.evaluate(()=>textProbe.camera(false))
    }
    const {nodes}=await cdp.send('Accessibility.getFullAXTree')
    row.accessibility=nodes.filter(n=>!n.ignored&&n.name?.value).map(n=>[n.role.value,n.name.value])
    assert(row.accessibility.length)
    if(row.lines.length){
      assert(row.lines.length<=3)
      for(const l of row.lines){
        assert.equal(l.visible,'visible')
        assert.equal(l.background,'rgb(23, 34, 34)')
        assert(l.overflow<=1,JSON.stringify(l))
      }
      const b=row.bounds,{safe,occupied}=row.ui
      assert(b.x>=safe.x-.1&&b.y>=safe.y-.1&&b.right<=safe.x+safe.width+.1&&b.bottom<=safe.y+safe.height+.1,JSON.stringify([name,b,safe]))
      const blocks=Object.entries(occupied).filter(([k])=>!k.includes('subtitles-and-captions'))
      if(row.ui.owner==='play'){
        const {width:w,height:h}=page.viewportSize()
        blocks.push(['aim',{x:w/2-22,y:h/2-22,width:44,height:44}])
        if(row.primary?.width)blocks.push(['primary',row.primary])
      }
      for(const [k,r] of blocks)assert(b.right+7.9<=r.x||r.x+r.width+7.9<=b.left||b.bottom+7.9<=r.y||r.y+r.height+7.9<=b.top,JSON.stringify([name,k,r,b]))
    }
    return row
  }
  try{
    await load()
    await frame('before',0)
    await test({page,width,frame,load,save,cdp})
    if(milestone===1&&width===960&&test===speech)await mixer({page,save})
    assert.deepEqual(errors,[])
    console.log(prefix,'passed',rows.length*2,'views')
  }finally{
    save('frames',rows)
    save('events',await events())
  }
}
