// Run from the claimed source with Node 24 and a separate output directory.
// Record the existing Westmount lobby from the visitor and reception ends.
import {withViewBuild} from '../../build.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {chromium} from 'playwright-core'
import {writeFileSync,mkdirSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import assert from 'node:assert/strict'

const arg=k=>process.argv[process.argv.indexOf(k)+1]
const out=resolve(arg('--out')),which=Number(arg('--case'))
assert([0,1,2,3,4,5,6,7,9,10,456,7910].includes(which))
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out,{recursive:true})
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
    {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa&officeControl'
    browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',timeout:90000,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:'America/Toronto',locale:'en-CA'})
    page.setDefaultTimeout(180000)
    const errors=[]
    page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
    const clock=Date.parse('2026-10-06T16:00:00Z')
    await page.clock.setFixedTime(new Date(clock))
    await page.route('**/conditions',r=>r.fulfill({json:{clock,report:null,stale:false}}))
    await page.addInitScript(()=>{
      let s=421
      Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({minute:720,sky:'Clear'}))
      const obs=new MutationObserver(()=>{
        if(document.body?.classList.contains('ready')&&window.walk){walk.freeze();obs.disconnect()}
      })
      obs.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
    })
    console.log('Loading Westmount control')
    await page.goto(url,{waitUntil:'domcontentloaded'})
    await page.waitForFunction(()=>window.walk?.things.ready&&walk.furnitureQA&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    console.log('Ready')
    const points=await import('../../../src/west-office-plan.ts')
    const at=points.officePoint
    const eye=(x,h,z)=>[at(x,z)[0],h,at(x,z)[1]]
    const pose={go:[...at(10,2),points.officeYaw-Math.PI/2,.24],
      wide:eye(5.1,2.59,3.9),look:eye(11,.55,.7),
      reverse:eye(15.45,2.35,2.03),staff:eye(13.6,.3,2.03)}
    console.log(pose)
    await page.evaluate(async p=>{
      walk.freeze()
      await document.fonts.ready
      walk.waterloo.set({sky:'Clear',minute:720})
      if(!await walk.go(...p.go))throw Error('Travel failed')
      walk.update(0,true)
    },pose)
    const ground=await page.evaluate(()=>({y:walk.p.y,inside:!!walk.rooms.active,blocked:walk.phys.blocked(walk.p.x,walk.p.y+.114,walk.p.z,.35,1.8)}))
    assert(Math.abs(ground.y+.44)<.001&&!ground.inside&&!ground.blocked,JSON.stringify(ground))
    const log={ground}
    const invoke=(method,...args)=>page.evaluate(([m,a])=>walk.officeFurnitureQA[m](...a),[method,args])
    const live=[7,9,10,7910].includes(which)
    for(const phase of live?['before','after']:['control']){
    if(phase==='after'){
      assert(await invoke('delay'))
      await invoke('fail')
      assert((await invoke('audit')).fallback)
      assert(await invoke('publish'))
      console.log('Published',await invoke('audit'),await invoke('stats'))
    }
    for(const view of ['normal','wide','reverse']){
      const {data,...result}=await page.evaluate(({view,pose})=>{
        const w=walk,c=w.chase.camera,saved=c.clone(),shown=w.avatar.model.visible
        if(view!=='normal'){
          c.fov=view==='wide'?55:90
          c.updateProjectionMatrix()
          c.position.set(...pose[view])
          c.lookAt(...(view==='wide'?pose.look:pose.staff))
          c.updateMatrixWorld();w.avatar.model.visible=true
        }
        w.render()
        const result={data:w.renderer.domElement.toDataURL(),eye:c.position.toArray(),fov:c.fov,info:w.info()}
        w.avatar.model.visible=shown;c.copy(saved);c.updateMatrixWorld()
        return result
      },{view,pose})
      if(view!=='reverse'){
        const expected=view==='normal'?[377.836606,2.754287,1006.942741]:pose.wide
        assert(result.eye.every((x,i)=>Math.abs(x-expected[i])<=.001))
        assert.equal(result.fov,55)
      }
      log[phase+view]=result
      console.log(view,result.eye)
      writeFileSync(join(out,phase+view+'.png'),Buffer.from(data.split(',')[1],'base64'))
    }
    }
    writeFileSync(join(out,'view.json'),JSON.stringify({pose,log,errors},null,2))
    assert.deepEqual(errors,[])
    if(live){
      const {verify}=await import('./live.mjs')
      await verify(page,invoke,out,at,which,log)
      assert.deepEqual(errors,[])
      return
    }
    async function shot(name,views=['N','W']){
      for(const v of views)writeFileSync(join(out,name+'-'+v+'.jpg'),Buffer.from(await invoke('record',v),'base64'))
    }
    const {run}=await import('./cases.mjs')
    for(const n of which===456?[4,5,6]:[which])await run(n,invoke,shot,out)
    assert.deepEqual(errors,[])
    await invoke('dispose')
  }finally{await browser?.close();server.kill()}
})
