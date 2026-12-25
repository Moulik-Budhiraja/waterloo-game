// From source, pass an external directory. No device activation or audio playback.
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'

const out=resolve(process.argv[2])
assert(!(out+sep).startsWith(process.cwd()+sep))
mkdirSync(out,{recursive:true})
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({executablePath:process.env.CHROME_PATH||chromium.executablePath(),args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
    const errors=[],rows=[]
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
    const epoch=Date.parse('2026-10-06T16:00:00Z')
    await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
    await page.addInitScript(t=>{
      window.__take=true
      let seed=12345
      Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
      Date.now=()=>t
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:720}))
      Object.defineProperty(window,'walk',{configurable:true,set(w){w.freeze();Object.defineProperty(window,'walk',{value:w})}})
    },epoch)
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
    await page.waitForFunction(()=>window.walk?.things.ready&&walk.ui&&document.body.classList.contains('ready')&&
      getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:90000})
    await page.evaluate(()=>document.fonts.ready)
    await page.evaluate(async()=>{
      const w=walk,l=w.plan.layouts.find(l=>l.b.ref==='LIB')
      await w.go(...l.origin,0)
      await w.streaming.drain()
      window.place=async n=>{
        const r=w.rooms.load(l,n)
        w.rooms.enter(r)
        await r.ready
        w.p.teleport(r.lift.x,r.y,r.lift.z,r.lift.angle)
        w.chase.place(r.lift.angle,.063)
        w.update(0,true);w.update(0,true);w.render()
      }
    })
    async function snap(name,save=true){
      const data=await page.evaluate(()=>{
        const w=walk,c=w.chase.camera
        w.render()
        const {x,y,z,yaw,pitch,calls,triangles,blocked}=w.info()
        const r=w.rooms.active
        return {x,y,z,yaw,pitch,level:r?.level,blocked,calls,triangles,eye:c.position.toArray(),fov:c.fov,
          minute:w.waterloo.value.minute,sky:w.waterloo.value.sky,open:w.lift.visible,
          stops:[...document.querySelectorAll('#stops button')].map(b=>b.dataset.stop),
          prompt:document.querySelector('#act').innerText,reach:w.reachQA?.snapshot().offer?.point}
      })
      rows.push({name,...data})
      console.log(name,JSON.stringify(data))
      if(save)await page.screenshot({path:out+'/'+name+'.jpg'})
    }
    for(const n of [1,3,6,7,8,9,10,2]){
      await page.evaluate(n=>place(n),n)
      await snap('landing'+n)
    }
    await page.evaluate(()=>{
      const c=walk.chase.camera
      c.position.set(-21.850079,9.338,32.412479)
      c.fov=76;c.rotation.set(-.32,2.034216,0,'YXZ')
      c.updateProjectionMatrix();c.updateMatrixWorld()
    })
    await snap('wide')
    await page.evaluate(()=>place(2))
    for(const tag of ['anchor','fitted']){
      if(tag==='fitted')console.log(await page.evaluate(()=>walk.reachQA?.approach('lift')))
      await snap(tag)
      await page.keyboard.down('e')
      for(let i=0;i<=25;i++){
        if(i)await page.evaluate(()=>{if(!walk.lift.visible)for(let j=0;j<5&&!walk.lift.visible;j++)walk.update(.01)})
        if(i===1)await page.keyboard.up('e')
        await snap(tag+i,tag==='fitted'||i===0||i===25)
        if(rows.at(-1).open)break
      }
      await page.keyboard.up('e')
      if(rows.at(-1).open){
        await page.keyboard.press(tag==='anchor'?'Escape':'0')
        await page.evaluate(async()=>{await walk.rooms.active.ready;walk.render()})
        await snap(tag+'choice')
      }
    }
    await page.evaluate(async()=>{await place(2);walk.reachQA.approach('lift')})
    await page.keyboard.down('e')
    await page.evaluate(()=>walk.reachQA.advanceTo(50))
    await page.keyboard.up('e')
    await page.evaluate(()=>walk.reachQA.advanceTo(150))
    await page.keyboard.down('s')
    await page.evaluate(()=>walk.reachQA.advanceTo(400))
    await page.keyboard.up('s')
    await snap('interrupted')
    const interrupted=await page.evaluate(()=>walk.reachQA.snapshot().events)
    console.log('events',interrupted)
    await page.evaluate(async()=>{await place(2)})
    await page.keyboard.down('w')
    await page.evaluate(()=>{for(let j=0;j<100;j++)walk.update(.01)})
    await page.keyboard.up('w')
    await snap('door')
    await page.evaluate(async()=>{walk.waterloo.set({sky:'Clear',minute:510});await place(2)})
    await snap('rush')
    writeFileSync(out+'/frames.json',JSON.stringify({errors,rows,interrupted},null,2))
    assert.deepEqual(errors,[])
    const row=name=>rows.find(q=>q.name===name)
    assert.equal(row('rush').minute,510)
    assert.equal(row('door').level,2)
    assert.equal(row('interrupted').open,false)
    assert(interrupted.some(e=>e.type==='cancel'))
    assert.equal(row('fittedchoice').level,10)
    assert.deepEqual(row('fittedchoice').stops,['1','2','3','6','7','8','9','10'])
  }finally{await browser?.close();server.kill()}
})
