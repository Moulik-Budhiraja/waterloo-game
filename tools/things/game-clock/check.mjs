// Check the detached clock in fresh game contexts and exercise the capture adapter.
import {chromium} from 'playwright-core'
import {withViewBuild as withGame} from '../../build.mjs'
import {resolve} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {prime,settle,boundary} from '../../../src/things/capture-harness/browser.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

import {cases} from './cases.mjs'
import {liveCase} from './live.mjs'
const live=process.argv[2]==='2'
assert(live||process.argv[2]==='1')
const out=resolve(process.argv[3])
mkdirSync(out,{recursive:true})
await withGame(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let expected
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
    for(const n of live?[6,7,'7journal','7home',8,'8pin','8duty',9,'9split','6off','6close','6busy',10,11]:['pin',1,2,3,4,5,10,11]){
      const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
      const errors=[]
      page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
      page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
      const epoch=Date.parse('2026-12-17T14:59:59Z')
      await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
      await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
      const fixture={when:'2026-12-17T09:59:00-05:00',sky:'Clear',seed:12345,pose:[165.0124,-371.311,1.4,.16],
        cameras:[],wait:[],fixtures:{'game-clock':{date:'2026-11-01',minute:90,fold:1}}}
      if(n==='pin')await page.addInitScript(prime,fixture)
      else await page.addInitScript(t=>{
        let s=12345
        Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
        window.at=t
        Date.now=()=>window.at
        localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
        const raf=requestAnimationFrame.bind(window)
        window.requestAnimationFrame=f=>raf(t=>{if(window.walk)walk.freeze();f(t)})
      },epoch)
      await page.goto(url+'?qa')
      await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:90000})
      if(n==='pin'){
        await page.evaluate(settle,fixture)
        for(const tick of [0,1]){
          const state=await page.evaluate(boundary,{tick,views:[]})
          const r=state.observations['game-clock']
          assert.equal(r.instant,Date.parse('2026-11-01T06:30Z'))
          assert.equal(r.fold,1)
          assert.equal(state.updates,tick)
        }
        for(const label of [{date:'2026-03-08',minute:150},{date:'2026-11-01',minute:90,offset:0}]){
          await assert.rejects(page.evaluate(x=>capture.prepare({'game-clock':x},12345),label),/RangeError/)
        }
        await page.evaluate(()=>capture.dispose())
        assert.deepEqual(errors,[])
        await page.close()
        console.log('Capture pin passed')
        continue
      }
      const snap=async name=>page.screenshot({path:resolve(out,name+'.jpg'),quality:90})
      const pose=await page.evaluate(async()=>{
        const w=walk
        await document.fonts.ready
        if(!w.things.ready)throw Error("host")
        await w.go(165.0124,-371.311,1.4,.16)
        w.update(0,true);w.render()
        const c=w.chase.camera
        return {info:w.info(),eye:c.position.toArray(),local:w.waterloo.value,rail:w.transit.shift.now}
      })
      assert(!pose.info.blocked&&!pose.info.wet&&!pose.info.inside&&Math.abs(pose.info.y-6.002)<.001,JSON.stringify(pose))
      await page.waitForLoadState('networkidle')
      await page.evaluate(()=>{walk.render();walk.render()})
      if(n===1||n===6)await snap('player')
      await page.evaluate(()=>{const c=walk.chase.camera;c.fov=56;c.updateProjectionMatrix();walk.render()})
      await page.evaluate(t=>walk.clockQA.create(t)&&null,epoch)
      async function capture(stage){
        const counts=[]
        for(const wide of [false,true]){
          counts.push(await page.evaluate(wide=>{
            const w=walk,c=w.chase.camera
            if(wide){
              window.original=c.clone()
              c.fov=76;c.position.set(169.0124,9.002,-373.311);c.lookAt(165.0124,7.002,-371.311)
              c.updateProjectionMatrix();c.updateMatrixWorld()
            }else if(c.fov!==56){c.fov=56;c.updateProjectionMatrix()}
            function draw(){
              w.render()
              const {calls,triangles}=w.info()
              return [calls,triangles]
            }
            draw();draw();const a=draw(),b=draw()
            if(String(a)!==String(b)||!a[0]||!a[1])throw Error('Draw mismatch '+a+' '+b)
            return a
          },wide))
          const bytes=await snap(n+'-'+stage+'-'+(wide?'wide':'close'))
          assert(bytes.length>10000)
        }
        await page.evaluate(()=>{walk.chase.camera.copy(window.original);walk.chase.camera.updateMatrixWorld();walk.render();walk.render();walk.render()})
        return counts
      }
      const before=await capture('start')
      if(live&&n!==10&&n!==11){
        const result=await liveCase(n,page,snap,capture)
        await page.evaluate(()=>{const c=walk.chase.camera;c.fov=56;c.updateProjectionMatrix();walk.render()})
        if(n===9)expected=result
        if(n==='9split')assert.deepEqual(result,expected)
        const after=await capture('end')
        assert.deepEqual(errors,[])
        writeFileSync(resolve(out,n+'.json'),JSON.stringify({before,after,result}))
        await page.close()
        continue
      }
      const read=()=>page.evaluate(()=>[walk.things.trace().filter(e=>e.phase==='update').length,walk.p.elapsed,walk.scene.children.length,
        walk.info().calls,walk.info().triangles,walk.waterloo.value.minute])
      const start=await read()
      await page.evaluate(()=>{
        window.activity=[]
        for(const [obj,keys] of [[Storage.prototype,['getItem','setItem','removeItem','clear']],[window,['fetch']],[walk,['update','render']],[walk.scene,['add']]]){
          for(const key of keys){
            const fn=obj[key]
            obj[key]=function(...args){window.activity.push(key);return fn.apply(this,args)}
          }
        }
      })
      if(live&&n===10)await page.evaluate(()=>{const q=walk.clockQA;q.create=q.live})
      const result=await page.evaluate(cases,n)
      assert.deepEqual(await page.evaluate(()=>window.activity),[])
      assert(result.assertions>0)
      assert.deepEqual(await read(),start)
      assert.deepEqual(await capture('end'),before)
      assert.deepEqual(errors,[])
      console.log(n,before,result)
      writeFileSync(resolve(out,n+'.json'),JSON.stringify({before,result,pose,start}))
      await page.close()
    }
  }finally{try{await browser?.close()}finally{server.kill()}}
})
