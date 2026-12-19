// After building, run node --test tests/short-map-browser.mjs.
import test from 'node:test'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {chromium} from 'playwright-core'

const sizes=[[550,500],[551,500],[549,500],[528,480],[570,519],[572,520],[573,521],
  [500,500],[495,450],[440,400],[320,480],[480,320],[660,600],[880,800]]

async function check(page,pinned){
  const errors=await page.evaluate(pinned=>{
    const problems=[]
    const credit=document.querySelector('#credit').getBoundingClientRect()
    if(!credit.height||credit.bottom>innerHeight)problems.push('credit')
    const chart=document.querySelector('#full').getBoundingClientRect()
    if(matchMedia('(max-aspect-ratio:11/10)').matches&&Math.abs(chart.x+chart.width/2-innerWidth/2)>1)
      problems.push('stacked chart shifted')
    const targets=[...document.querySelectorAll('nav button,#chart button')]
    if(targets.length!==20)problems.push('missing destination')
    for(const id of pinned?['pinMeta','clearPin','depart']:['conditions'])targets.push(document.getElementById(id))
    for(const el of targets){
      const r=el.getBoundingClientRect()
      if(!r.height||!r.width||r.left<0||r.right>innerWidth||r.top<0||r.bottom>credit.top||
        !el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))
        problems.push(el.id||el.textContent)
    }
    if(pinned){
      // The transformed box includes the tip. Measure the circular head instead.
      const pin=document.querySelector('#pin'),head=pin.getBoundingClientRect()
      for(const button of document.querySelectorAll('#chart button')){
        const r=button.getBoundingClientRect()
        if(!head.width||Math.hypot(head.x+head.width/2-r.x-r.width/2,head.y+head.height/2-r.y-r.height/2)
          <(pin.offsetWidth+r.width)/2)problems.push('pin behind '+button.textContent)
      }
    }
    return problems
  },pinned)
  assert.deepEqual(errors,[],JSON.stringify(page.viewportSize())+' '+errors.join(', '))
}

test('short map keeps destinations, weather and safe landing controls reachable',async t=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',process.env.VIEW_ROOT||'dist'],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']
  })
  t.after(()=>server.kill())
  const [line]=await once(server.stdout,'data')
  const url=line.toString().match(/http:.+\//)[0]+'?qa'
  const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']})
  t.after(()=>browser.close())
  for(const [i,[width,height]] of sizes.entries())await t.test(width+'x'+height,async()=>{
    const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,deviceScaleFactor:2})
    try{
      await page.goto(url)
      await page.waitForSelector('body.ready',{timeout:45000})
      await page.waitForFunction(()=>getComputedStyle(document.querySelector('#loading')).opacity==='0')
      await page.tap('#map')
      await check(page,false)
      await page.tap('#conditions')
      assert.ok(await page.locator('#source').evaluate(link=>{
        const r=link.getBoundingClientRect()
        return r.height>0&&r.bottom<=innerHeight&&r.top>=0&&r.left>=0&&r.right<=innerWidth&&
          link.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
      }),'weather credit outside viewport or covered')
      await page.tap('#returnMap')
      // Aim into Silver Lake relative to the chart, which moves at 11:10.
      const r=await page.locator('#full').boundingBox()
      await page.touchscreen.tap(Math.round(r.x+r.width*.81),Math.round(r.y+r.height*.644))
      const meta=await page.textContent('#pinMeta')
      assert.match(meta,/\d+ m from pin/)
      await check(page,true)
      const [w,h]=sizes[(i+1)%sizes.length]
      await page.setViewportSize({width:w,height:h})
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
      await check(page,true)
      assert.equal(await page.textContent('#pinMeta'),meta)
      if(w===550){
        await page.tap('#depart')
        await page.waitForSelector('#overlay',{state:'hidden',timeout:45000})
        const {x,z,wet,blocked}=await page.evaluate(()=>walk.info())
        assert.ok(!wet&&!blocked&&Math.hypot(x-1011,z-472)<20)
        await page.tap('#map')
      }
      const map=await page.locator('#full').boundingBox()
      await page.touchscreen.tap(map.x+5,map.y+5)
      assert.ok(!await page.isVisible('#depart'))
      assert.ok(await page.isVisible('#clearPin'))
      await page.tap('#clearPin')
      await check(page,false)
    }finally{await page.close()}
  })
})
