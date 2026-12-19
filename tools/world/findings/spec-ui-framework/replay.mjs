// Run against the pre-migration game from source. Keep the frame sequences outside source.
import {chromium} from 'playwright-core'
import {withGame} from '../eit-exit-frame-height/view.mjs'
import {resolve} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const out=resolve(process.argv[2])
assert(!out.startsWith(process.cwd()+'/')&&out!==process.cwd(),'Keep output outside source')
mkdirSync(out,{recursive:true})
await withGame(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    for(const [width,height,touch] of [[960,540,false],[320,480,true],[480,320,true]]){
      const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,hasTouch:touch,isMobile:touch})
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
      const snap=async name=>page.screenshot({path:resolve(out,width+"-"+name+'.jpg'),quality:90})
      await page.evaluate(()=>document.fonts.ready)
      const rows=[]
      const record=async(name,ms)=>{
        const data=await page.evaluate(ms=>{
          const el=id=>document.getElementById(id)
          const phone=el('phonePanel')
          if(ms!=null){
            const a=phone.getAnimations().find(a=>a.animationName==='pickUp')
            if(a){a.pause();a.currentTime=ms}
          }
          const w=walk,c=w.chase.camera
          w.render()
          const warm=w.info()
          w.render()
          const {x,y,z,calls,triangles,yaw,pitch,inside}=w.info()
          return {x,y,z,yaw,pitch,inside,warm:[warm.calls,warm.triangles],pin:el('pinMeta').innerText,level:w.rooms.active?.level,eye:c.position.toArray(),calls,triangles,
            minute:w.waterloo.value.minute,sky:w.waterloo.value.sky,body:document.body.className,
            title:document.querySelector('h1').textContent,act:el('act').innerText,focus:document.activeElement.id,
            phoneTop:phone.getBoundingClientRect().top,phone:phone.innerText.slice(0,170),stops:el('stops').childElementCount,
            weather:!el('weather').hidden,rows:document.querySelectorAll('nav button').length,pins:document.querySelectorAll('#chart button').length}
        },ms)
        rows.push({name,...data})
        return snap(name)
      }
      const wide=()=>page.evaluate(()=>{
        const {camera:c}=walk.chase
        c.fov=76;c.updateProjectionMatrix()
        const p=walk.p
        c.position.lerp({x:p.x,y:p.y+1.4,z:p.z},.2)
        c.position.y+=.35
        c.lookAt(p.x,p.y+1.2,p.z);c.updateMatrixWorld()
        walk.render()
      })
      await page.evaluate(async()=>{await walk.go(57.8,58.1,1.438,.084)})
      const film=[]
      const frame=async ms=>film.push(await record('f'+film.length,ms))
      await frame()
      if(touch)await page.tap('#map')
      else await page.keyboard.down('m')
      await frame()
      if(!touch)await page.keyboard.up('m')
      await frame()
      const b=await page.locator('#conditions').boundingBox()
      await page.mouse.move(b.x+b.width/2,b.y+b.height/2)
      await page.mouse.down();await frame();await frame();await page.mouse.up();await frame()
      await page.locator('#returnMap').click();await frame()
      await page.locator('#resume').click();await frame()
      if(touch)await page.tap('#phone')
      else await page.keyboard.press('p')
      for(let i=0;i<=7;i++)await frame(i*40)
      await page.keyboard.press('2');await frame()
      await page.keyboard.press('Escape');await frame()
      await wide();await record('quad-wide')
      await page.keyboard.press('p');await record('phone-wide',240);await page.keyboard.press('Escape')
      await page.keyboard.press('m');await record('map-wide');await page.keyboard.press('Escape')
      await page.evaluate(async()=>{
        const w=walk,l=w.plan.layouts.find(l=>l.b.ref==='LIB')
        w.chase.camera.fov=56;w.chase.camera.updateProjectionMatrix()
        await w.go(...l.origin,0)
        const r=w.rooms.load(l);w.rooms.enter(r)
        w.p.teleport(r.lift.x,r.y,r.lift.z,r.lift.angle);w.chase.place(r.lift.angle,.063)
        await r.ready;w.update(0,true);w.render()
      })
      await frame()
      if(touch)await page.tap('#act')
      else await page.keyboard.down('e')
      await frame()
      if(!touch)await page.keyboard.up('e')
      await frame()
      await page.keyboard.press('Escape');await frame()
      await wide();await record('porter-wide')
      await page.keyboard.press('e');await record('lift-wide')
      await page.keyboard.press('Escape')
      await page.evaluate(async()=>{
        walk.chase.camera.fov=56;walk.chase.camera.updateProjectionMatrix()
        walk.waterloo.set({minute:1140,sky:'Rain'});await walk.go(57.8,58.1,1.438,.084)
      })
      await page.emulateMedia({reducedMotion:'reduce'})
      await page.keyboard.press('p');await record('evening')
      assert(await page.locator('#phonePanel.evening').isVisible())
      await page.keyboard.press('Escape')
      await page.keyboard.press('m')
      const chart=await page.locator('#full').boundingBox()
      await page.mouse.click(chart.x+5,chart.y+5)
      assert(await page.locator('#clearPin').isVisible())
      assert(!await page.locator('#depart').isVisible())
      await record('miss')
      await page.locator('#clearPin').click()
      await page.mouse.click(chart.x+.81*chart.width,chart.y+.644*chart.height)
      await record('hit')
      assert(await page.locator('#depart').isVisible())
      if(width===320){
        const meta=await page.locator('#pinMeta').textContent()
        for(const w of [550,551]){
          await page.setViewportSize({width:w,height:500})
          await page.waitForFunction(w=>innerWidth===w&&document.getElementById('full').width===document.getElementById('chart').clientWidth,w)
          await record('resize-'+w)
          assert.equal(await page.locator('#pinMeta').textContent(),meta)
        }
      }
      await page.keyboard.press('Escape')
      writeFileSync(resolve(out,width+'-25fps.mjpeg'),Buffer.concat(film))
      writeFileSync(resolve(out,width+'.json'),JSON.stringify(rows,null,2))
      console.log(width,film.length,rows.length)
      assert.deepEqual(errors,[])
      assert.equal(film.length,22)
      const at=i=>rows.find(r=>r.name==='f'+i)
      assert.equal(at(0).title,'Arts Quad')
      assert.equal(at(1).rows,10)
      assert.equal(at(1).pins,10)
      assert(!at(4).weather)
      assert.equal(at(14).phoneTop,at(15).phoneTop)
      assert.match(at(16).phone,/Wallet/)
      assert.equal(at(18).level,2)
      assert.match(at(18).act,/Elevator/)
      assert.equal(at(19).stops,8)
      assert(!at(21).body.includes('lifting'))
      assert(rows.find(r=>r.name==='f5').weather)
      for(const name of ['quad-wide','phone-wide','porter-wide','lift-wide','f14','f19']){
        const r=rows.find(v=>v.name===name)
        assert.deepEqual(r.warm,[r.calls,r.triangles],name)
      }
      await page.close()
    }
  }finally{try{await browser?.close()}finally{server.kill()}}
})
