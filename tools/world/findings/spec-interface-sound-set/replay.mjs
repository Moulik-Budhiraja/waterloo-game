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
    const errors=[],requests=[],film=[],rows=[]
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
    page.on('request',r=>{if(/\.(?:mp3|ogg|wav)$/.test(r.url()))requests.push(r.url())})
    const epoch=Date.parse('2026-12-19T17:00:00Z')
    await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
    await page.addInitScript(t=>{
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
    async function frame(name,seek){
      const row=await page.evaluate(ms=>{
        const w=walk,c=w.chase.camera,el=id=>document.getElementById(id)
        if(ms!=null)w.ui.seek(ms)
        w.render()
        const {x,y,z,yaw,pitch,calls,triangles,blocked,wet}=w.info()
        const {owner,page,focus}=w.ui.read()
        const events=w.ui.trace().map(e=>[e.type,e.serial])
        w.ui.resetTrace()
        return {x,y,z,yaw,pitch,calls,triangles,blocked,wet,owner,page,focus,events,eye:c.position.toArray(),
          level:w.rooms.active?.level,minute:w.waterloo.value.minute,sky:w.waterloo.value.sky,paused:w.sound.isPaused,
          phone:el('phonePanel').innerText.slice(0,120),top:el('phonePanel').getBoundingClientRect().top,
          cash:w.city.state.data.cash,hint:el('routeHint').innerText,pin:el('pinMeta').innerText,
          rows:document.querySelectorAll('nav button').length,buttons:el('stops').childElementCount}
      },seek)
      console.log(rows.length,name,row.owner,row.cash,row.minute,row.top)
      rows.push({name,...row})
      film.push(await page.screenshot({type:'jpeg',quality:85}))
    }
    async function views(name){
      await page.evaluate(async()=>{await walk.streaming.drain();walk.render()})
      await frame(name)
      await page.evaluate(()=>{
        const c=walk.chase.camera,p=walk.p
        window.saved=c.clone()
        c.position.lerp({x:p.x,y:p.y+1.4,z:p.z},.2)
        c.position.y+=.35;c.fov=76;c.lookAt(p.x,p.y+1.2,p.z)
        c.updateProjectionMatrix();c.updateMatrixWorld();walk.render()
      })
      await frame(name+' wide')
      const probe=await page.evaluate(async()=>{
        const {samples}=await walk.audioQA.acousticRender('interface',walk.audioQA.zone())
        const [left,right]=samples
        return {frames:left.length,leftPeak:Math.max(...left.map(Math.abs)),first:right[0],
          tail:Math.max(...right.slice(1).map(Math.abs)),field:walk.audioQA.bench()}
      })
      rows.at(-1).probe=probe
      assert.deepEqual([probe.frames,probe.leftPeak,probe.first,probe.tail],[52800,0,1,0])
      await page.evaluate(()=>{walk.chase.camera.copy(saved);walk.render()})
      await frame(name+' restored')
    }
    const key=k=>page.keyboard.press(k)
    const click=id=>page.locator('#'+id).click({timeout:4000})
    await page.evaluate(async()=>{walk.audioQA.fixture(true);await walk.go(57.8,58.1,1.438,.084)})
    await views('Q')
    await page.keyboard.down('m');await frame('map down')
    await page.keyboard.up('m');await frame('map up')
    await page.locator('nav button').nth(1).hover();await frame('hover')
    await page.locator('#conditions').hover();await page.mouse.down();await frame('press');await frame('hold')
    await page.mouse.up();await frame('select')
    await page.locator('#timeOfDay').focus();await key('ArrowRight');await frame('tick')
    await click('autoClock');await frame('live')
    await click('returnMap');await frame('back')
    const b=await page.locator('#full').boundingBox()
    await page.mouse.click(b.x+5,b.y+5);await page.waitForSelector('#clearPin');await frame('miss')
    await click('clearPin');await frame('clear')
    await page.mouse.click(b.x+.81*b.width,b.y+.644*b.height);await page.waitForSelector('#clearPin');await frame('pin')
    await click('resume');await frame('resume')
    await key('p')
    for(let i=0;i<=7;i++)await frame('phone '+i,i*40)
    await key('2');await frame('wallet')
    await key('Escape');await frame('lower')
    for(const delta of [1,-1]){
      await page.evaluate(d=>{if(!walk.city.state.record('QA',d))throw Error('record')},delta)
      await frame('receipt '+delta)
    }
    await page.evaluate(()=>{walk.city.notify('QA notice');walk.city.refreshHint()})
    await frame('notice');await frame('hold')
    await page.evaluate(async()=>{
      const w=walk,l=w.plan.layouts.find(l=>l.b.ref==='LIB')
      w.waterloo.set({minute:720,sky:'Clear'})
      await w.go(...l.origin,0)
      const r=w.rooms.load(l);w.rooms.enter(r)
      w.p.teleport(r.lift.x,r.y,r.lift.z,r.lift.angle);w.chase.place(r.lift.angle,.063)
      await r.ready;w.update(0,true);w.render()
    })
    await views('L')
    await key('e');await frame('picker')
    await key('ArrowRight');await frame('focus')
    await key('Escape');await frame('dismiss')
    await page.evaluate(()=>{walk.city.devices.a.revoked=true})
    await key('p');await frame('access denied',240)
    await key('Escape');await frame('close')
    await page.evaluate(()=>{walk.city.devices.a.revoked=false})
    await key('p');await frame('access restored',240)
    await key('Escape');await frame('return')
    const proof={rows,requests,errors}
    writeFileSync(resolve(out,'proof.json'),JSON.stringify(proof,null,2))
    writeFileSync(resolve(out,'ui-25fps.mjpeg'),Buffer.concat(film))
    assert.equal(rows.length,40)
    assert.equal(rows[3].paused,true)
    assert.equal(rows[15].paused,false)
    assert.deepEqual(rows.slice(8,11).map(r=>r.minute),[720,721,720])
    assert.notEqual(rows[12].pin,rows[14].pin)
    assert(rows[16].top>rows[19].top&&rows[19].top>rows[22].top)
    assert.equal(rows[22].top,rows[23].top)
    assert.deepEqual(rows.slice(25,28).map(r=>r.cash),[45,46,45])
    assert.equal(rows[28].hint,'QA notice')
    assert.equal(rows[30].level,2)
    assert.deepEqual([rows[33].focus,rows[34].focus],['2','3'])
    assert.deepEqual([rows[36].page,rows[38].page],['Devices','phone-home'])
    assert.deepEqual(errors,[])
    assert.deepEqual(requests,[])
  }finally{try{await browser?.close()}finally{server.kill()}}
})
