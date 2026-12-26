// Node 24. Reuse the seating and menu probes’ private builds, fixed clock and seed.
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
const rows=[],errors=[]
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',headless:true,
      args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const utc='2026-10-06T12:15:00Z'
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
    for(const site of ['shared','cake','patio']){
      const shared=site==='shared',patio=site==='patio'
      const pose=await page.evaluate(async({shared,patio})=>{
        const w=walk,id=shared?39606059:2100330009
        if(patio){
          if(!await w.go(278.16846159751657,-276.96553834008245,2.0707963267948966,.42))throw Error('patio travel failed')
          w.chase.distance=4.5
          w.chase.place(2.0707963267948966,.42)
          w.update(0,true)
          return {level:w.rooms.active?.level??0}
        }
        const l=w.plan.layouts.find(l=>l.b.id===id)
        const arrival=shared?[275.5,-261.2,.5,.18]:[229,-709,0,.1]
        if(!await w.go(...arrival))throw Error('go failed')
        const r=w.rooms.load(l,1)
        await r.ready
        await document.fonts.ready
        const [u,v]=shared?[2.35,4.36]:[-2.36,-.18]
        const [x,z]=r.world(u,v),yaw=r.yaw+(shared?Math.PI/2:-.22),pitch=shared?.34:.055
        w.rooms.enter(r)
        w.p.teleport(x,r.y,z,yaw)
        w.chase.distance=4.5
        w.chase.place(yaw,pitch)
        w.update(0,true)
        return {id,level:w.rooms.active?.level,roomYaw:r.yaw,base:r.y,u,v,offer:w.life.offer(w.p,w.chase,w.rooms,w.site,w.crowd)?.label}
      },{shared,patio})
      for(const view of patio?['follow','wide','low','middle','high']:['follow','wide']){
        const record=await page.evaluate(({view,shared,patio})=>{
          const w=walk,c=w.chase.camera,r=w.rooms.active,old=c.clone()
          const at=(u,y,v)=>{const [x,z]=r.world(u,v);return [x,r.y+y,z]}
          try{
            if(patio&&view!=='follow'){
              if(view==='wide'){
                c.position.set(284,13,-277)
                c.lookAt(278,8.35,-276)
                c.fov=72
              }else{
                c.position.set(278.16846159751657,{low:28,middle:83,high:198}[view],-276.96553834008245)
                c.rotation.set(-Math.PI/2,.5,0,'YXZ')
              }
              c.updateProjectionMatrix()
              c.updateMatrixWorld(true)
            }else if(view==='wide'){
              c.position.set(...(shared?at(3.85,2.56,8.21):at(.2,2.55,3.55)))
              c.lookAt(...(shared?at(.491,.82,4.36):at(-1.3,1.5,-1.7)))
              c.fov=72
              c.updateProjectionMatrix()
              c.updateMatrixWorld(true)
            }
            const gl=w.renderer.getContext(),pixel=new Uint8Array(4),samples=[]
            const timed=view==='follow'
            for(let i=-3;i<(timed?20:1);i++){
              const t=performance.now()
              w.render()
              gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
              if(i>=0&&timed)samples.push(performance.now()-t)
            }
            const {x,y,z,yaw,pitch,inside,blocked,wet,calls,triangles}=w.info()
            return {view,x,y,z,yaw,pitch,inside,blocked,wet,calls,triangles,minute:w.waterloo.value.minute,
              sky:w.waterloo.value.sky,fov:c.fov,eye:c.position.toArray(),aspect:c.aspect,samples:samples.sort((a,b)=>a-b)}
          }finally{c.copy(old);c.updateMatrixWorld(true)}
        },{view,shared,patio})
        console.log(site,JSON.stringify(record))
        rows.push({site,...pose,...record})
        await page.screenshot({path:resolve(out,site+'-'+view+'.png')})
        assert.equal(record.minute,495)
        assert.equal(record.sky,'Clear')
        assert.ok(!record.blocked&&!record.wet)
        assert.equal(pose.level,patio?0:1)
      }
    }
    assert.deepEqual(errors,[])
    writeFileSync(resolve(out,'baseline.json'),JSON.stringify(rows,null,2)+'\n')
  }finally{
    try{await browser?.close()}finally{server.kill()}
  }
})
