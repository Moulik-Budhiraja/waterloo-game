// After building, run node --test tests/pin-clearance-browser.mjs.
import test from 'node:test'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {chromium} from 'playwright-core'

async function measure(page){
  return page.evaluate(()=>{
    const pin=document.querySelector('#pin'),r=pin.getBoundingClientRect()
    const x=r.x+r.width/2,y=r.y+r.height/2,radius=pin.offsetWidth/2
    const buttons=[...document.querySelectorAll('#chart button')].map(b=>{
      const box=b.getBoundingClientRect(),u=box.x+box.width/2,v=box.y+box.height/2
      return {gap:Math.hypot(x-u,y-v)-radius-box.width/2,hit:document.elementFromPoint(u,v)===b}
    })
    // Transform the bottom-left corner, or the end of the tapered extension.
    const stem=getComputedStyle(pin,'::before'),length=parseFloat(stem.height)
    const end=length?new DOMMatrix(stem.transform).transformPoint({x:0,y:length,w:0}):{x:-radius,y:radius}
    const tip=new DOMMatrix(getComputedStyle(pin).transform).transformPoint({x:end.x,y:end.y,w:0})
    const map=document.querySelector('#full').getBoundingClientRect()
    const q=window.selections.at(-1)
    const u=map.x+map.width*(.5+(q.x-95.76)/2949),v=map.y+map.height*(.5+(q.z-30.51)/2949)
    return {buttons,error:Math.hypot(x+tip.x-u,y+tip.y-v),q,count:window.selections.length,
      visible:!!r.width&&!!r.height&&x>=radius&&x<=innerWidth-radius&&y>=radius&&y<=innerHeight-radius,meta:document.querySelector('#pinMeta').textContent}
  })
}

test('pin clears numbered shortcuts and points to the same landing after resize',async t=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',process.env.VIEW_ROOT||'dist'],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']
  })
  t.after(()=>server.kill())
  const [line]=await once(server.stdout,'data')
  const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']})
  t.after(()=>browser.close())
  const page=await browser.newPage({viewport:{width:320,height:480},hasTouch:true,isMobile:true,deviceScaleFactor:2})
  await page.route('**/conditions',route=>route.fulfill({json:{clock:Date.UTC(2026,5,20,19),report:null,stale:true}}))
  await page.goto(line.toString().match(/http:.+\//)[0]+'?qa')
  await page.waitForFunction(()=>document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
  await page.evaluate(()=>{
    window.selections=[]
    const mark=walk.hud.mark
    walk.hud.mark=(x,z)=>{
      const q=mark(x,z)
      window.selections.push(q)
      return q
    }
  })
  await page.tap('#map')
  let count=0,previous
  async function check(width,height,x,y,offset){
    await page.setViewportSize({width,height})
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
    if(x!==undefined){
      if(Number.isInteger(x))await page.touchscreen.tap(x,y)
      else {
        // The accepted panel centering moved the old (464,176) by 123.75 px.
        // Replay the exact fraction through the handler as touch rounds to pixels.
        await page.evaluate(([clientX,clientY])=>document.querySelector('#full').onclick({clientX,clientY}),[x,y])
      }
      count++
    }
    const m=await measure(page)
    const label=width+'x'+height+' '+JSON.stringify(m)
    assert.equal(m.count,count,label)
    if(x===undefined)assert.deepEqual(m.q,previous,label)
    else assert.equal(m.q.offset,offset,label)
    previous=m.q
    assert.ok(m.visible&&m.error<1,label)
    assert.equal(m.buttons.length,10)
    assert.ok(m.buttons.every(b=>b.hit&&b.gap>0),label)
    assert.ok(m.q.offset?m.meta.includes(' '+m.q.offset+' m from pin'):m.meta==='Dropped pin',label)
    t.diagnostic(width+'x'+height+' '+m.q.offset+' m, minimum gap '+Math.min(...m.buttons.map(b=>b.gap)).toFixed(2)+' px, tip error '+m.error.toFixed(3)+' px')
  }
  await check(320,480,220,167,11)
  await check(480,320,431,191,16)
  await check(480,320,454,180,0) // Beside Silver Lake at the right screen edge
  await check(320,480,142,127,24) // Between Student Life Centre and Laurel Creek
  await check(660,600,417,227,14)
  await check(880,800,544,290,20)
  await check(550,500,340,176,22)
  await check(551,500)
  await check(550,500,340.25,176,20)
  assert.ok(Math.hypot(previous.x-1015.787,previous.z-469.480)<.01)
  await check(551,500)
  await check(1376,872,1083,544,20)
  await check(550,500)
  await check(551,500)
  await page.tap('#depart')
  await page.waitForSelector('#overlay',{state:'hidden',timeout:45000})
  const landed=await page.evaluate(()=>walk.info())
  assert.ok(!landed.wet&&!landed.blocked&&Math.hypot(landed.x-previous.x,landed.z-previous.z)<.1)
  await page.tap('#map')
  await check(320,480,220,167,11)
  await page.tap('#chart button[aria-label="Silver Lake"]')
  await page.waitForSelector('#overlay',{state:'hidden',timeout:45000})
  const shortcut=await page.evaluate(()=>walk.info())
  assert.ok(Math.hypot(shortcut.x-1087.094,shortcut.z-376.925)<.1)
})
