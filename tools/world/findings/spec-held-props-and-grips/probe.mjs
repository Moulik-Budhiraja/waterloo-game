// Node 24, repository root. Drive ordinary desktop inputs on the contact.mjs route.
// Only the recording camera changes between exposures. Keep output outside source.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,realpathSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'

const out=resolve(process.argv[2])
mkdirSync(out,{recursive:true})
assert(!(realpathSync(out)+sep).startsWith(realpathSync('.')+sep))
const utc='2026-10-06T17:00:00Z',trace=[],errors=[]
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',headless:true,
      args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:1200,height:720},deviceScaleFactor:1,
      locale:'en-CA',timezoneId:'America/Toronto'})
    page.on('pageerror',e=>errors.push(e.message))
    page.setDefaultTimeout(90000)
    await page.clock.setFixedTime(new Date(utc))
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(utc),report:null}}))
    await page.addInitScript(()=>{
      let s=37
      Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:780}))
      const watch=new MutationObserver(()=>{
        if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watch.disconnect()}
      })
      watch.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
    })
    await page.goto(url)
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk&&walk.things.ready&&walk.avatar.body&&walk.inventoryQA?.service&&
        walk.city.satchels.model&&document.body.classList.contains('ready')&&
        +getComputedStyle(document.querySelector('#loading')).opacity===0
    })
    const go=async(x,z,yaw)=>page.evaluate(async a=>{
      await document.fonts.ready
      walk.waterloo.set({minute:780,sky:'Clear'})
      if(!await walk.go(...a,.22))throw Error('Travel failed')
      walk.update(0,true)
      walk.render()
    },[x,z,yaw])
    const read=async(label,steps=0)=>{
      const sample=await page.evaluate(steps=>{
        const w=walk,{p,crowd,city,inventoryQA:{service:s}}=w,e=crowd.encounters,b=city.satchels,id=100064
        const events=[]
        for(let i=1;i<=steps;i++){
          const mode=e.active.get(id)?.mode,held=e.carrying,air=b.air.has(id),loose=e.bags.has(id)
          w.update(1/60)
          if(mode!==e.active.get(id)?.mode||held!==e.carrying||air!==b.air.has(id)||loose!==e.bags.has(id))
            events.push([i,e.active.get(id)?.mode,e.carrying,b.air.has(id),e.bags.has(id)])
        }
        w.render()
        const r=crowd.selected.find(r=>r.id===id),{year,month,day,minute,sky}=w.waterloo.value
        const {x,y,z,blocked,wet,yaw,pitch}=w.info(),v=p=>p&&[p.x,p.y,p.z]
        const bag=s.byProvider('satchels').find(u=>u.place.anchor===JSON.stringify(['satchel',id])||u.holder==='player')
        return {steps,events,date:[year,month,day],minute,sky,x,y,z,yaw,pitch,blocked,wet,heading:p.heading,
          body:Object.keys(w.avatar.bones).length,resident:v(r),actor:r?.actor?.person.group.visible,
          a:r?.a,action:r?.action,mode:e.active.get(id)?.mode,held:e.carrying,loose:v(e.bags.get(id)),
          copies:b.pool.filter(o=>o.visible&&Math.hypot(o.position.x-x,o.position.z-z)<3).length,
          target:city.bag()?.id,notice:city.message,unit:bag&&[bag.id,bag.owner,bag.place,bag.grip,bag.revision],
          prompt:document.querySelector('#act').innerText}
      },steps)
      trace.push({label,...sample})
      console.log(label,JSON.stringify(sample))
      return sample
    }
    async function views(label,measure=false){
      for(const view of ['chase','wide','side']){
        const row=await page.evaluate(({view,measure})=>{
          const {avatar,p,chase:{camera:c}}=walk
          const saved=c.clone(),samples=[]
          window.restoreView=()=>{c.copy(saved);c.updateMatrixWorld(true);walk.render();delete window.restoreView}
          if(view!=='chase'){
            if(view==='wide')c.position.set(42.84,p.y+2.68,37.72)
            else c.position.set(47.58,p.y+1.07,44.26)
            c.lookAt(46.2345,p.y+.85,42.404)
            c.updateMatrixWorld(true)
          }
          for(let i=0;i<8;i++){
            walk.render()
            const {calls,triangles,textures}=walk.info()
            samples.push([calls,triangles,textures])
            if(i&&String(samples[i])===String(samples[i-1]))break
          }
          const row={view,eye:c.position.toArray(),fov:c.fov,samples}
          if(measure&&view!=='side'){
            const times=[],a=avatar.bones.HandL,b=avatar.bones.HandR,m=a.matrixWorld.clone()
            for(let i=0;i<35;i++){
              const start=performance.now()
              for(let j=0;j<10000;j++){
                a.updateWorldMatrix(true,false);b.updateWorldMatrix(true,false)
                m.copy(a.matrixWorld).invert().multiply(b.matrixWorld)
              }
              times.push(performance.now()-start)
            }
            const sorted=times.slice(5).sort((a,b)=>a-b)
            row.wristReadMs=[sorted[14],sorted[28]]
            row.separation=m.elements.slice(12,15)
          }
          return row
        },{view,measure})
        trace.push({label,...row})
        await page.screenshot({path:resolve(out,label+'-'+view+'.png')})
        await page.evaluate(()=>window.restoreView())
      }
    }
    const click=()=>page.mouse.click(600,360)
    await go(47.81,42.16,Math.PI/2)
    await read('edge')
    await views('edge')
    await click();await read('miss',30)
    await go(45.899,42.648,5.342)
    await read('start')
    await views('start',true)
    for(let i=1;i<=4;i++){
      await click();await read('hit'+i,30)
      if(i===1)await views('first')
    }
    await page.keyboard.down('Shift');await page.keyboard.down('w');await click()
    await read('chase',30)
    await page.keyboard.up('w');await page.keyboard.up('Shift')
    await read('ground',25)
    await views('ground')
    // The bag can be in Connections.bags without winning the reticle.
    await page.keyboard.press('e')
    await read('offAxis',1)
    for(const k of ['ArrowLeft','ArrowUp'])await page.keyboard.down(k)
    await read('look',40)
    for(const k of ['ArrowLeft','ArrowUp'])await page.keyboard.up(k)
    await read('aim',8)
    await views('aim')
    await page.keyboard.press('e')
    await read('reach',12)
    await page.keyboard.down('s')
    await read('interrupt',1)
    await page.keyboard.up('s')
    await read('recover',35)
    await page.keyboard.press('e')
    await read('again',72)
    await views('again')
    await page.keyboard.press('t')
    await read('released',24)
    const starts=trace.filter(r=>r.steps===0)
    assert.deepEqual(starts.map(r=>r.label),['edge','start'])
    for(const r of starts){
      assert.deepEqual(r.date,[2026,10,6])
      assert.equal(r.minute,780)
      assert.equal(r.sky,'Clear')
      assert(!r.blocked&&!r.wet&&r.actor&&r.body===17)
    }
    await page.close()
    assert.deepEqual(errors,[])
  }finally{
    try{await browser?.close()}finally{
      server.kill()
      writeFileSync(resolve(out,'trace.json'),JSON.stringify({trace,errors},null,2)+'\n')
    }
  }
})
