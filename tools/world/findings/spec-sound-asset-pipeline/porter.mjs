// Reproduce the pre-pipeline baseline from the source root. Supply a new output folder outside source.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withGame} from '../eit-exit-frame-height/view.mjs'
import {pack} from '../../../things/world-streaming/pack.mjs'
import {pack as navigation} from '../../../things/navigation/pack.mjs'

const out=resolve(process.argv[2])
assert(!(out+sep).startsWith(process.cwd()+sep))
mkdirSync(out,{recursive:true})
await withGame(out,async root=>{
  pack(root)
  navigation(root)
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
    const errors=[],requests=[],views={}
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
    const epoch=Date.parse('2026-12-19T17:00:00Z')
    await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
    await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
    let fail=true
    await page.route('**/assets/sound/*.mp3',r=>{
      const name=r.request().url().split('/').at(-1)
      requests.push(name)
      if(name==='hall.mp3'&&fail){fail=false;return r.fulfill({status:404,body:''})}
      return r.continue()
    })
    await page.addInitScript(t=>{
      let s=12345
      Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
      Date.now=()=>t
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:720}))
      const raf=requestAnimationFrame.bind(window)
      window.requestAnimationFrame=f=>raf(t=>{if(window.walk)walk.freeze();f(t)})
    },epoch)
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
    await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:90000})
    const O=[-13.771073584,49.693757157,.46342,.146],P=[-22.71,39.35,1.54,.14]
    const pose=where=>page.evaluate(async at=>{
      walk.audioQA.fixture(true)
      const {ear}=await walk.audioQA.pose(...at)
      const {blocked,wet}=walk.info()
      return {ear,blocked,wet,room:walk.rooms.active?.l.b.ref,level:walk.rooms.active?.level}
    },where)
    const snap=name=>page.screenshot({path:resolve(out,name+'.jpg'),quality:85})
    const click=()=>page.click('#audio')
    const running=async()=>{
      await page.evaluate(()=>walk.sound.engine.ready)
      await page.waitForFunction(()=>walk.sound.engine.ctx.state==='running')
      return page.evaluate(()=>{
        const e=walk.sound.engine
        return {seconds:e.steps.duration,rate:e.ctx.sampleRate,beds:[...e.layers].filter(([,v])=>v.started).map(([k])=>k)}
      })
    }
    await pose(O)
    assert.equal(requests.length,0)
    await click()
    await page.waitForFunction(()=>!walk.sound.enabled&&!walk.sound.engine)
    assert(!fail)
    const failed=requests.splice(0)
    await click()
    const enabled=await running()
    assert.equal(enabled.beds.length,4)
    for(const [name,where] of [['O',O],['P',P]]){
      const v=views[name]=await pose(where)
      assert(!v.wet&&!v.blocked)
      await snap(name)
      v.wide=await page.evaluate(name=>{
        const w=walk,c=w.chase.camera
        window.keep=c.clone()
        c.fov=76
        if(name==='O'){c.position.set(-10.193976,9.763,52.377853);c.lookAt(-13.771074,7.763,49.693757)}
        else{c.position.set(-19.7,9.2,37.9);c.lookAt(-24.45,8.15,38.69)}
        c.updateProjectionMatrix();c.updateMatrixWorld();w.render()
        const {calls,triangles}=w.info()
        const {median,sums}=w.audioQA.bench()
        return {calls,triangles,median,sum:sums[1],field:w.sound.field.sample(w.p.x,w.p.z,w.chase.yaw,w.rooms.active)}
      },name)
      await snap(name+'-wide')
      await page.evaluate(()=>{walk.chase.camera.copy(keep);walk.render()})
    }
    await pose(O)
    await page.evaluate(()=>{
      window.events=[]
      window.frame=0
      walk.sound.service.observe(e=>{
        if(e.phase==='start'&&['foot','tone-184'].includes(e.kind))events.push([frame,e.kind,e.sequence])
      })
      window.initial=walk.sound.engine
    })
    const rows=[],movie=[]
    for(let i=0;i<=105;i++){
      if(i===1)await page.keyboard.down('w')
      if(i===48)await page.keyboard.up('w')
      if(i===57||i===94){
        await page.evaluate(()=>document.exitPointerLock())
        await page.waitForFunction(()=>!document.pointerLockElement)
      }
      if(i===58||i===95)await page.locator('#audio').hover()
      if(i===59||i===96)await page.mouse.down()
      if(i===61||i===98)await page.mouse.up()
      if(i===62)await page.waitForFunction(()=>walk.sound.engine.ctx.state==='suspended')
      if(i===63)await page.keyboard.down('w')
      if(i===91)await page.keyboard.up('w')
      if(i===98){
        assert(await page.evaluate(()=>walk.sound.enabled),'Unmute click missed')
        await running()
      }
      rows.push(await page.evaluate(async i=>{
        window.frame=i
        const w=walk,e=w.sound.engine
        if(i===62)await w.audioQA.pose(-13.771073584,49.693757157,.46342,.146)
        if(i>0){w.update(1/30);await w.rooms.active?.ready;w.render()}
        return [i,w.rooms.active?.level??null,w.sound.enabled,e.ctx.state,e.footsteps,w.p.x,w.p.z]
      },i))
      movie.push(await page.screenshot({type:'jpeg',quality:68}))
    }
    await pose(P);await pose(P)
    const result=await page.evaluate(()=>({events,same:initial===walk.sound.engine,
      steps:initial.footsteps,layouts:walk.plan.layouts.length,conditions:walk.waterloo.value}))
    const changes=rows.filter((r,i)=>!i||r.slice(1,5).join()!==rows[i-1].slice(1,5).join())
    console.log(JSON.stringify({failed,requests,enabled,views,changes,result,errors}))
    writeFileSync(resolve(out,'porter.mjpeg'),Buffer.concat(movie))
    writeFileSync(resolve(out,'proof.json'),JSON.stringify({failed,requests,enabled,views,rows,result,errors},null,2))
    assert(result.same)
    assert.equal(enabled.seconds,6)
    assert.deepEqual(requests.slice().sort(),['creek.mp3','feet.mp3','hall.mp3','park.mp3','road.mp3'])
    assert.deepEqual(result.events.map(([i,kind])=>[i,kind]),[[15,'foot'],[17,'tone-184'],[28,'foot'],[41,'foot']])
    assert.equal(result.steps,3)
    assert.equal(rows[79][1],2)
    assert.equal(rows[79][2],false)
    assert.equal(rows[98][2],true)
    assert.equal(result.conditions.sky,'Clear')
    assert.equal(result.conditions.minute,720)
    assert.deepEqual(errors,[])
  }finally{
    try{await browser?.close()}finally{server.kill()}
  }
})
