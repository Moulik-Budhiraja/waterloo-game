// Run against the pre-migration game from source. Keep the frame sequences outside source.
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'
import {resolve} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const out=resolve(process.argv[2])
mkdirSync(out,{recursive:true})
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
    const errors=[]
    page.on('pageerror',e=>errors.push(String(e)))
    const epoch=Date.parse('2026-06-21T17:24:00Z')
    await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
    await page.addInitScript(t=>{
      let s=12345
      Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
      window.at=t
      Date.now=()=>window.at
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
      const raf=requestAnimationFrame.bind(window)
      window.requestAnimationFrame=f=>raf(t=>{if(window.walk)walk.freeze();f(t)})
    },epoch)
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
    await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:90000})
    const snap=async name=>page.screenshot({path:resolve(out,name+'.jpg'),quality:90})
    await page.evaluate(async()=>{
      await document.fonts.ready
      walk.clockQA.live()
      await walk.go(165.0124,-371.311,1.4,.16)
    })
    const tiles=JSON.parse(readFileSync('public/assets/campus.json','utf8')).tiles
    const points=[[165.0124,-371.311],[161.84,0],[4207.84,2222.2],[170.55,123.83],
      [4.299163,-336.341224],[1585.2228,683.3265],[4012.272544,2026.768621],
      ...tiles.map(k=>k.split('_').map(n=>Number(n)*256+128))]
    const rows=[]
    for(const iso of ['2026-06-21T17:24Z','2026-12-21T17:20Z','2026-12-21T22:30Z']){
      const name=iso.slice(5,16).replace(':','')
      const row=await page.evaluate(t=>{
        const w=walk,c=w.chase.camera
        w.clockQA.pin(t,'Clear')
        c.fov=56;c.updateProjectionMatrix()
        w.update(0,true);w.render()
        const {x,y,z}=w.p,{blocked,wet,inside}=w.info()
        const q=w.environmentQA
        const ms=[]
        let sum=0
        for(let i=0;i<6;i++){
          const start=performance.now()
          for(let j=0;j<100000;j++){
            const r=q.current()
            sum+=r.sun[1]+r.moonDirection[1]+r.moonPhase
          }
          ms.push(performance.now()-start)
        }
        return {t,x,y,z,blocked,wet,inside,eye:c.position.toArray(),sun:w.gfx.air.toSun.value.toArray(),
          moon:w.gfx.air.toMoon.value.toArray(),local:w.waterloo.value,instant:q.current().instant,ms,sum}
      },Date.parse(iso))
      console.log(row)
      assert(!row.blocked&&!row.wet&&!row.inside&&row.instant===row.t)
      await snap(name+'-normal')
      row.wide=await page.evaluate(()=>{
        const w=walk,c=w.chase.camera,p=w.p
        c.fov=76
        c.position.set(p.x+4,p.y+3,p.z-2)
        c.lookAt(p.x,p.y+1,p.z)
        c.updateProjectionMatrix();c.updateMatrixWorld()
        w.render()
        return c.position.toArray()
      })
      await snap(name+'-wide')
      if(!rows.length){
        const probe=await page.evaluate(points=>{
          const q=walk.environmentQA,revision=q.current().revision
          const readings=points.map(([x,z])=>{
            const r=q.at({x,y:6.002,z})
            return {x,z,sun:r.sun,moon:r.moonDirection,phase:r.moonPhase,revision:r.revision}
          })
          const clock=walk.clockQA.live()
          const civil=['2026-03-08','2026-11-01'].map(date=>clock.resolve(date,90))
          const sandbox=q.sandbox(q.current().instant,{sky:'Clear'})
          try{
            const p={x:165.0124,y:6.002,z:-371.311,surface:'test'}
            sandbox.supply('test',{exposure:'open',shadow:false})
            sandbox.replacePins('fixture',{global:{sun:[0,1,0],moonPhase:.5},local:[{surface:'test',values:{moonDirection:[1,0,0]}}]})
            const pinned=sandbox.at(p)
            sandbox.capture({sun:[0,-1,0]});sandbox.refresh()
            const held=sandbox.at(p)
            sandbox.release();sandbox.clearPins('fixture')
            return {readings,revision,civil,pinned,held,final:q.current().revision}
          }finally{sandbox.stop()}
        },points)
        assert.equal(probe.revision,probe.final)
        assert(probe.readings.every(r=>r.revision===probe.revision&&[...r.sun,...r.moon,r.phase].every(Number.isFinite)))
        assert.deepEqual(probe.civil.map(a=>a.length),[1,2])
        assert.deepEqual([probe.pinned.altitude,probe.pinned.moonDirection,probe.held.altitude,probe.held.light],[90,[1,0,0],-90,0])
        console.log('Observers',probe.readings.length,'distinct suns',new Set(probe.readings.map(r=>r.sun.join(','))).size)
        writeFileSync(resolve(out,'points.json'),JSON.stringify(probe,null,2))
      }
      rows.push(row)
    }
    assert.deepEqual(errors,[])
    writeFileSync(resolve(out,'readings.json'),JSON.stringify(rows,null,2))
  }finally{try{await browser?.close()}finally{server.kill()}}
})
