// Run from source with a fresh output directory outside source. See also spec-business-signage-family.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,realpathSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'
const out=resolve(process.argv[2])
mkdirSync(out,{recursive:true})
assert(!((realpathSync(out)+sep).startsWith(realpathSync('.')+sep)))
const rows=[],errors=[],actions=[]
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',headless:true,
      args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    for(const [stage,utc,minute] of [['day','2026-09-17T21:03:00Z',1023],['night','2026-09-18T03:00:00Z',1380]]){
      const page=await browser.newPage({viewport:{width:1060,height:648},deviceScaleFactor:1})
      page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
      await page.clock.setFixedTime(new Date(utc))
      await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(utc),report:null}}))
      await page.addInitScript(()=>{
        let s=12345
        Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
        localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
        const watch=new MutationObserver(()=>{
          if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watch.disconnect()}
        })
        watch.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
      })
      await page.goto(url)
      await page.waitForFunction(()=>{
        if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
        return window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&
          +getComputedStyle(document.querySelector('#loading')).opacity===0
      },null,{timeout:90000})
      for(const site of stage==='day'?['street','tea','cake','nuri','portrait']:['street','tea']){
        if(site==='portrait')await page.setViewportSize({width:392,height:843})
        const pose=await page.evaluate(async site=>{
          const w=walk
          const street=site==='street',tea=site==='tea',cake=site==='cake'
          const id=street||tea?2100280106:cake?2100330009:39606026
          const l=w.plan.layouts.find(l=>l.b.id===id)
          const [u,v]=tea?[1.42,-1.55]:cake?[-2.36,-.18]:[1.016,3.524]
          const loc=street||tea?[505.5,-601.5,-1.074,-.08]:cake?[229,-709,0,.1]:[345.5755,-250.51835,.462,-.08]
          if(!await w.go(...loc))throw Error('go failed')
          const r=w.rooms.load(l,1)
          await r.ready
          await document.fonts.ready
          const [x,z]=r.world(u,v)
          const a=tea?r.yaw+.32:cake?r.yaw-.22:r.yaw-Math.PI/2
          const pitch=tea?-.1:cake?.055:.105
          if(!street){
            w.rooms.enter(r)
            w.p.teleport(x,r.y,z,a)
          }
          w.chase.distance=street?2.7:4.5
          w.chase.place(street?loc[2]:a,street?loc[3]:pitch)
          w.update(0,true)
          const args=[w.p,w.chase,w.rooms,w.site,w.crowd]
          const candidates=w.life.candidates(...args).map(o=>o.label)
          return {id,level:w.rooms.active?.level,roomYaw:r.yaw,base:r.y,candidates,offer:w.life.offer(...args)?.label}
        },site)
        const views=site==='street'?['follow','wide','low','mid','high']:['follow','wide','detail']
        for(const view of views){
          const row=await page.evaluate(({site,view})=>{
            const w=walk,c=w.chase.camera,r=w.rooms.active,old=c.clone()
            const at=(u,y,v)=>{const [x,z]=r.world(u,v);return [x,r.y+y,z]}
            if(view==='wide'){
              const [eye,target]=site==='street'?[[498,19,-594],[510,15.65,-601]]:
                site==='tea'?[at(-.5,2.6,3.5),at(-.43,1.65,-3.5)]:
                site==='cake'?[at(.2,2.55,3.55),at(-1.3,1.5,-1.7)]:
                [at(.58,2.25,6.35),at(2.1,1.77,3.35)]
              c.position.set(...eye);c.lookAt(...target);c.fov=72
            }else if(view==='detail'){
              const [eye,target]=site==='tea'?[at(-2.156,2.479,-3.15),at(-2.156,2.479,-5.491)]:
                site==='cake'?[at(-2.887,1.5,.61),at(-2.887,1.22,-1.289)]:
                [at(.55,2.262,4.261),at(2.119,2.262,4.261)]
              c.position.set(...eye);c.lookAt(...target);c.fov=site==='portrait'?84:46
            }else if(view!=='follow'){
              c.position.set(505.5,{low:32,mid:87,high:202}[view],-601.5)
              c.rotation.set(-Math.PI/2,-1.074,0,'YXZ')
            }
            c.updateProjectionMatrix()
            c.updateMatrixWorld(true)
            const gl=w.renderer.getContext(),pixel=new Uint8Array(4),samples=[]
            const timed=site==='tea'&&view==='follow'
            for(let i=-3;i<(timed?20:1);i++){
              const t=performance.now()
              w.render()
              gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
              if(i>=0)samples.push(performance.now()-t)
            }
            const {x,y,z,yaw,pitch,inside,blocked,wet,calls,triangles,textures}=w.info()
            samples.sort((a,b)=>a-b)
            const result={view,x,y,z,yaw,pitch,inside,blocked,wet,calls,triangles,textures,minute:w.waterloo.value.minute,
              sky:w.waterloo.value.sky,fov:c.fov,eye:c.position.toArray(),aspect:c.aspect,samples:timed?samples:undefined}
            c.copy(old);c.updateMatrixWorld(true)
            return result
          },{site,view})
          rows.push({stage,site,...pose,...row})
          console.log(stage,site,view,row.inside,row.blocked,pose.offer,row.calls,row.triangles)
          await page.screenshot({path:resolve(out,[stage,site,view].join('-')+'.png')})
          assert.equal(row.minute,minute)
          assert.equal(row.sky,'Clear')
          assert.ok(!row.blocked&&!row.wet)
          if(site!=='street')assert.equal(pose.level,1)
        }
        // Exercise ordinary controls only after all the frozen measurements.
        if(stage==='night'&&site==='tea'){
          const read=label=>page.evaluate(label=>{
            const {cash,item,history}=walk.city.state.data
            return {label,cash,item:item?.type,log:history[0],prompt:document.querySelector('#act').innerText}
          },label)
          actions.push(await read('before'))
          for(const press of [1,2]){
            await page.keyboard.press('e')
            await page.evaluate(()=>{for(let i=0;i<60;i++)walk.update(1/60);walk.render()})
            actions.push(await read('E '+press))
          }
          await page.evaluate(async()=>{await walk.go(505.5,-601.5,-1.074,-.08);walk.update(0,true);walk.render()})
          actions.push(await read('outside'))
          console.log(actions)
        }
      }
      await page.close()
    }
    assert.deepEqual(errors,[])
    writeFileSync(resolve(out,'baseline.json'),JSON.stringify({rows,actions},null,2)+'\n')
  }finally{
    try{await browser?.close()}finally{server.kill()}
  }
})
