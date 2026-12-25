// From source, pass an external directory. No device activation or audio playback.
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'

import {build} from 'esbuild'
import {generator} from './audit.mjs'
import {timing,measureBank} from './proof.mjs'
import {quad,library} from './screens.mjs'
const second=process.argv[2]==='2'
assert(second||process.argv[2]==='1')
const out=resolve(process.argv[3])
assert(!(out+sep).startsWith(process.cwd()+sep))
mkdirSync(out,{recursive:true})
const save=(name,data)=>writeFileSync(resolve(out,name+'.json'),JSON.stringify(data,null,2))
save('generator',generator())
const script=(await build({entryPoints:['tools/things/interface-sound-set/qa.mjs'],bundle:true,write:false})).outputFiles[0].text
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({executablePath:process.env.CHROME_PATH||chromium.executablePath(),args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,hasTouch:true})
    const errors=[],requests=[],rows=[]
    page.on('console',m=>{if(m.type()==='error')console.error(m.text())})
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
    page.on('request',r=>{if(/\.(?:mp3|ogg|wav)$/.test(r.url()))requests.push(r.url())})
    const epoch=Date.parse('2026-12-19T17:00:00Z')
    await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
    await page.addInitScript(t=>{
      window.devices=0
      const Device=window.AudioContext
      window.AudioContext=class extends Device{constructor(...args){super(...args);window.devices++}}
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
    await page.addScriptTag({content:script})
    const at=ms=>page.evaluate(t=>interfaceQA.current.at(t),ms)
    const reset=options=>page.evaluate(o=>interfaceQA.reset(o),options)
    const send=(id,ms)=>page.evaluate(([id,t])=>interfaceQA.current.send(id,t),[id,ms])
    const key=k=>page.keyboard.press(k)
    const cdp=await page.context().newCDPSession(page)
    async function frame(name,wide=false){
      const row=await page.evaluate(wide=>{
        const w=walk,c=w.chase.camera,p=w.p,saved=c.clone()
        if(wide){
          c.position.lerp({x:p.x,y:p.y+1.4,z:p.z},.2)
          c.position.y+=.35;c.fov=76;c.lookAt(p.x,p.y+1.2,p.z)
          c.updateProjectionMatrix();c.updateMatrixWorld()
        }
        w.render()
        const {x,y,z,yaw,pitch,calls,triangles,textures}=w.info()
        const {owner,focus}=w.ui.read()
        const state=interfaceQA.current.state()
        const result={x,y,z,yaw,pitch,calls,triangles,textures,eye:c.position.toArray(),owner,focus,
          level:w.rooms.active?.level,stops:document.querySelectorAll('#stops button').length,
          current:document.querySelector('#stops .current')?.dataset.stop,devices,live:interfaceProbe.service.read(),
          state,heading:document.querySelector('h1').innerText,prompt:document.querySelector('#act').innerText}
        c.copy(saved)
        return result
      },wide)
      const file=name+(wide?'-wide':'')
      rows.push({file,...row})
      save('proof',{rows,errors,requests})
      await page.screenshot({path:resolve(out,file+'.jpg'),quality:90})
      if(wide)await page.evaluate(()=>walk.render())
      assert.equal(row.devices,0)
      assert.equal(Object.values(row.live.admitted).reduce((a,b)=>a+b,0),0)
      return row
    }
    const pair=async name=>[await frame(name),await frame(name,true)]
    const starts=s=>s.trace.filter(e=>e.phase==='start').map(e=>e.kind)
    async function pose(place){
      // A streamed replacement can land several frames after room.ready.
      // Warm both cameras before measuring, with simulation still frozen.
      await page.evaluate(async()=>{
        await walk.streaming.drain()
        const c=walk.chase.camera,p=walk.p,saved=c.clone()
        // A worker upload can finish after the initial render burst. Check
        // elapsed presentation time as well as consecutive matching frames.
        const start=performance.now()
        let previous='',stable=0
        while(performance.now()-start<30000){
          await new Promise(requestAnimationFrame)
          const counts=[]
          for(const wide of [false,true]){
            if(wide){
              c.position.lerp({x:p.x,y:p.y+1.4,z:p.z},.2)
              c.position.y+=.35;c.fov=76;c.lookAt(p.x,p.y+1.2,p.z)
              c.updateProjectionMatrix();c.updateMatrixWorld()
            }
            walk.render()
            const {calls,triangles,textures}=walk.info()
            counts.push(calls,triangles,textures)
            c.copy(saved)
          }
          const now=counts.join()
          stable=previous===now?stable+1:0
          previous=now
          if(stable>=12&&performance.now()-start>=3000)return
        }
        throw Error('Unstable scene')
      })
      const probe=await page.evaluate(async()=>{
        const {samples:[left,right]}=await walk.audioQA.acousticRender('interface',walk.audioQA.zone())
        return {frames:left.length,leftPeak:Math.max(...left.map(Math.abs)),first:right[0],
          tail:Math.max(...right.slice(1).map(Math.abs)),field:walk.audioQA.bench()}
      })
      console.log(place,probe)
      save(place,probe)
      assert.deepEqual([probe.frames,probe.leftPeak,probe.first,probe.tail],[52800,0,1,0])
      assert(probe.field.median<10&&probe.field.sums.every(v=>Math.abs(v-(place==='Q'?1190:104.72))<.00001))
      for(const full of [false,true]){
        await reset({full})
        const label=place+(full?'-full':'-free')
        const rest=await pair(label+'-0')
        const r=rest[0]
        console.log(label,r.x,r.y,r.z,r.heading,r.prompt,r.calls,r.triangles)
        const expected=place==='Q'?[57.8,5.207,58.1,1.438,.084]:[-25.07038,6.788,34.02171,2.034216,.063]
        assert([r.x,r.y,r.z,r.yaw,r.pitch].every((n,i)=>Math.abs(n-expected[i])<.002))
        if(place==='Q')assert.match(r.heading,/Arts Quad/i)
        else {assert.equal(r.level,2);assert.match(r.heading,/Porter Library/i)}
        await send('select',250)
        const active=await pair(label+'-250')
        await at(500)
        const after=await pair(label+'-500')
        const counts=r=>[r.calls,r.triangles,r.textures]
        for(const [i,row] of rest.entries()){
          assert.deepEqual(counts(row),counts(active[i]))
          assert.deepEqual(counts(row),counts(after[i]))
          assert.deepEqual(starts(active[i].state),full?[]:['select'])
          assert.equal(after[i].state.active,0)
          assert.equal(after[i].state.pool.handles,full?48:0)
          assert.deepEqual(after[i].state.pool.active,row.state.pool.active)
        }
      }
    }
    await page.evaluate(async()=>{walk.audioQA.fixture(true);await walk.go(57.8,58.1,1.438,.084)})
    await pose('Q')
    const replay={page,at,key,reset,send,pair,save,out,starts}
    if(second)await quad(replay)
    await timing(page,out)
    await measureBank(page,out)
    console.log('Bank and timing passed')
    await page.evaluate(async()=>{
      const w=walk,l=w.plan.layouts.find(l=>l.b.ref==='LIB')
      await w.go(...l.origin,0)
      const r=w.rooms.load(l);w.rooms.enter(r)
      w.p.teleport(r.lift.x,r.y,r.lift.z,r.lift.angle);w.chase.place(r.lift.angle,.063)
      await r.ready;w.update(0,true);w.render()
    })
    await pose('L')
    if(second)await library(replay)
    // The reach-and-press owner now needs a physical call button. Keep
    // the centre measurements above, then take the owner's legal approach.
    const reach=await page.evaluate(()=>!walk.lift.prompt.innerText.match(/Elevator/i))
    for(const mode of ['keyboard','touch','cold']){
      if(reach){
        const approach=await page.evaluate(()=>walk.reachQA.approach('lift'))
        save(mode+'-approach',approach)
        console.log('Approach',approach.tried)
        assert.match(approach.offer?.label??'',/Elevator/i)
      }
      await reset({cold:mode==='cold'})
      await page.keyboard.down('e')
      if(reach){
        await page.evaluate(()=>walk.reachQA.advanceTo(40))
        await page.keyboard.down('e')
        await page.evaluate(()=>walk.reachQA.advanceTo(80))
        await page.keyboard.up('e')
        const contact=await page.evaluate(()=>{
          for(let i=90;i<=1100&&!walk.lift.visible;i+=10)walk.reachQA.advanceTo(i)
          const {elapsed,events,last}=walk.reachQA.snapshot()
          return {elapsed,events,last,open:walk.lift.visible}
        })
        save(mode+'-contact',contact)
        assert(contact.open)
      }
      const [open]=await pair(mode+'-open')
      assert.deepEqual([open.owner,open.stops,open.focus,open.current],['lift',8,'2','2'])
      if(!reach){await at(40);await page.keyboard.down('e');await at(80);await page.keyboard.up('e')}
      if(mode==='touch'){
        await page.locator('[data-stop="3"]').focus()
        await page.locator('[data-stop="2"]').focus()
        const b=await page.locator('[data-stop="3"]').boundingBox()
        const touch=type=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchStart'?[{x:b.x+b.width/2,y:b.y+b.height/2}]:[]})
        await page.evaluate(()=>window.addEventListener('pointercancel',e=>window.cancelledTouch=e.pointerId,{capture:true,once:true}))
        await at(200);await touch('touchStart')
        await at(240);await touch('touchCancel')
        // CDP terminates the contact on cancel. Inject a stale release
        // with that exact identity to exercise the framework's lost arm.
        await at(280)
        await page.evaluate(()=>{
          document.querySelector('[data-stop="3"]').dispatchEvent(new PointerEvent('pointerup',{
            bubbles:true,pointerId:window.cancelledTouch,pointerType:'touch'}))
        })
        const [cancel]=await pair('touch-cancel')
        assert.deepEqual(starts(cancel.state),['select'])
        assert.equal(cancel.owner,'lift')
      }else{
        for(const [time,k,stop] of [[200,'ArrowRight','3'],[400,'ArrowLeft','2']]){
          await at(time);await key(k)
          assert.equal((await pair(mode+'-'+stop))[0].focus,stop)
        }
      }
      await at(600);await key('Escape')
      const [closed]=await pair(mode+'-closed')
      assert.deepEqual(starts(closed.state),mode==='cold'?[]:mode==='touch'?['select','back']:['select','hover','hover','back'])
      assert.equal(closed.level,2);assert.equal(closed.owner,'play')
      assert.deepEqual([closed.x,closed.y,closed.z],[open.x,open.y,open.z])
      await at(900)
    }
    // Additional regression: commit a real trip. The lift owns this result.
    await reset()
    if(reach)await page.evaluate(()=>walk.reachQA.approach('lift'))
    await key('e')
    if(reach)await page.evaluate(()=>{
      for(let i=10;i<=1100&&!walk.lift.visible;i+=10)walk.reachQA.advanceTo(i)
    })
    await at(200);await key('ArrowRight')
    await at(400);await key('Enter')
    const [trip]=await pair('floor-change')
    assert.deepEqual(starts(trip.state),['select','hover'])
    assert.equal(trip.level,3)
    assert.deepEqual(errors,[]);assert.deepEqual(requests,[])
    console.log('Picker and resource checks passed')
  }finally{try{await browser?.close()}finally{server.kill()}}
})
