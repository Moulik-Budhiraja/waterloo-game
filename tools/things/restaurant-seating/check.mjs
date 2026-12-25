// Node 24. Reuse the menu board probe’s private builds, fixed clock and seed.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,realpathSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {models,finishes} from '../../../src/things/restaurant-seating/catalogue.ts'
const option=k=>process.argv[process.argv.indexOf(k)+1]
const n=Number(option('--case'))
assert.ok([0,1,2,3,4,5,6,7,8,9].includes(n)&&process.argv.includes('--out'))
if(n>=7){
  await import('./city.mjs')
  await import('./rail.mjs')
  await import('./accept.mjs')
  await import('./census.mjs')
}
const frames=n>=3?(await import('./turnover.mjs')).frames:{}
if(n!==2)await import('./rooms.mjs')
if(n===0||n===2){await import('./accept.mjs');await import('./geometry.mjs')}
const out=resolve(option('--out'))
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
    browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),headless:true,
      args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const utc='2026-09-17T21:03:00Z'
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
    async function observe(phase){
      const record=await page.evaluate(()=>{
        const {life,p,rooms,chase,site,crowd,city}=walk
        const r=rooms.active,local=q=>q&&(r?r.toRoom([q.x,q.z]):[q.x,q.z])
        const win=life.offer(p,chase,rooms,site,crowd)
        const q=life.seat?.point
        return {offer:win?.label,point:local(win?.point),prompt:document.querySelector('#act').innerText,
          seat:local(q),left:local(q?.left),right:local(q?.right),feet:local(p),base:p.y-(r?.y??0),
          cash:city.state.data.cash,item:city.state.data.item?.type}
      })
      console.log(phase,JSON.stringify(record))
      actions.push({phase,...record})
      return record
    }
    const advance=ms=>page.evaluate(ms=>{for(let i=0;i<ms;i+=10)walk.update(.01);walk.render()},ms)
    const contact=()=>page.evaluate(()=>{
      const h=walk.avatar.bones.Hips,q=walk.life.seat?.point
      const p=h.localToWorld(h.position.clone().set(0,-.098,.03))
      return {height:p.y-walk.rooms.active.y,legacyError:q?p.y-q.y-.461:null,events:seatCase.events}
    })
    const step=dt=>page.evaluate(dt=>{walk.update(dt);walk.render()},dt)
    for(const site of ['menu','portrait','chairs','patio','shared']){
      const portrait=site==='portrait',shared=site==='shared',chairs=site==='chairs',patio=site==='patio'
      await page.setViewportSize(portrait?{width:392,height:843}:{width:1060,height:648})
      await page.waitForFunction(()=>Math.abs(walk.chase.camera.aspect-innerWidth/innerHeight)<1e-6)
      const pose=await page.evaluate(async({shared,chairs,patio})=>{
        const w=walk,id=shared?39606059:39606026
        if(patio){
          if(!await w.go(278.16846159751657,-276.96553834008245,2.0707963267948966,.42))throw Error('patio travel failed')
          w.chase.distance=4.5
          w.chase.place(2.0707963267948966,.42)
          w.update(0,true)
          return {level:w.rooms.active?.level??0}
        }
        const l=w.plan.layouts.find(l=>l.b.id===id)
        const arrival=shared?[275.5,-261.2,.5,.18]:[345.5755,-250.51835,.462,-.08]
        if(!await w.go(...arrival))throw Error('go failed')
        const r=w.rooms.load(l,1)
        await r.ready
        await document.fonts.ready
        const [u,v]=shared?[2.35,4.36]:chairs?[.982,2.176]:[1.016,3.524]
        const [x,z]=r.world(u,v),yaw=r.yaw+(shared||chairs?1:-1)*Math.PI/2,pitch=shared?.34:.105
        w.rooms.enter(r)
        w.p.teleport(x,r.y,z,yaw)
        w.chase.distance=4.5
        w.chase.place(yaw,pitch)
        w.update(0,true)
        return {id,level:w.rooms.active?.level,roomYaw:r.yaw,u,v}
      },{shared,chairs,patio})
      if(chairs||shared||patio){
        const frame=await page.evaluate(()=>seatCase.snapshot([...walk.site.points.cells.values()].flat()))
        writeFileSync(resolve(out,site+'.json'),JSON.stringify(frame,null,2))
        console.log(site,frame.groups.length,frame.heights.length)
        if(n>=7){
          const audit=await page.evaluate(()=>seatCase.audit('Waterloo'))
          assert.equal(audit.occupied+audit.available,shared?48:patio?116:58)
          const keys=new Set(audit.groups.flatMap(t=>t.places.map(p=>p.key)))
          for(const p of frame.groups.flatMap(t=>t.places))assert.ok(keys.has(p.key),p.key)
          console.log('active',site,audit.groups.length,audit.occupied,audit.available)
        }
      }
      if(shared&&(n===0||n===2)){
        for(const m of models)for(const f of finishes){
          const jpeg=await page.evaluate(([m,f])=>seatCase.render(m,f),[m,f])
          writeFileSync(resolve(out,m+'-'+f+'.jpg'),Buffer.from(jpeg.split(',')[1],'base64'))
        }
        const stack=await page.evaluate(()=>seatCase.render('stacker','quick',false,6))
        writeFileSync(resolve(out,'stack.jpg'),Buffer.from(stack.split(',')[1],'base64'))
      }
      for(const view of patio?['follow','wide','low','middle','high']:['follow','wide']){
        const record=await page.evaluate(({view,shared,patio,n})=>{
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
              c.position.set(...(shared?at(3.85,2.56,8.21):at(1.65,2.35,6.3)))
              c.lookAt(...(shared?at(.491,.82,4.36):at(-1.8,.77,2.55)))
              c.fov=72
              c.updateProjectionMatrix()
              c.updateMatrixWorld(true)
            }
            const gl=w.renderer.getContext(),pixel=new Uint8Array(4),samples=[]
            const timed=shared&&view==='follow'
            for(let i=-3;i<(timed?20:1);i++){
              const t=performance.now()
              w.render()
              gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
              if(i>=0&&timed)samples.push(performance.now()-t)
            }
            // No reduced level is certified. Compare the selected fallback
            // with a second full frame before any screenshot encoding.
            let comparison
            if(n>=7){
              const width=gl.drawingBufferWidth,height=gl.drawingBufferHeight
              const read=()=>{
                const data=new Uint8Array(width*height*4)
                gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,data)
                return data
              }
              const full=read()
              w.render()
              const chosen=read()
              const error=()=>{
                let peak=0
                for(let i=0;i<full.length;i++)peak=Math.max(peak,Math.abs(chosen[i]-full[i]))
                return peak
              }
              const peak=error()
              chosen[0]=full[0]+(full[0]>252?-2:2)
              comparison={peak,rejected:error()>1,nonempty:full.some((x,i)=>i%4!==3&&x>0)}
            }
            const copies=n>=3?0:seatCase.drawCopy(r?.group??w.site.group,()=>w.render())
            const {x,y,z,yaw,pitch,inside,blocked,wet,calls,triangles}=w.info()
            return {view,comparison,copies,x,y,z,yaw,pitch,inside,blocked,wet,calls,triangles,minute:w.waterloo.value.minute,
              sky:w.waterloo.value.sky,fov:c.fov,eye:c.position.toArray(),aspect:c.aspect,samples:samples.sort((a,b)=>a-b)}
          }finally{c.copy(old);c.updateMatrixWorld(true)}
        },{view,shared,patio,n})
        console.log(site,JSON.stringify(record))
        rows.push({site,...pose,...record})
        await page.screenshot({path:resolve(out,site+'-'+view+'.png')})
        if(n>=7)assert.deepEqual(record.comparison,{peak:0,rejected:true,nonempty:true})
        assert.equal(record.minute,1023)
        assert.equal(record.sky,'Clear')
        assert.ok(!record.blocked&&!record.wet)
        assert.equal(pose.level,patio?0:1)
      }
      await step(0)
      const initial=await observe(site)
      if(patio)assert.equal(initial.seat,undefined)
      if(shared){
        assert.equal(initial.offer,'Sit down')
        await advance(200)
        await page.bringToFront()
        await page.keyboard.press('e')
        await advance(1250)
        const seated=await observe('E')
        const hit=await contact()
        async function profile(label){
          const bins=await page.evaluate(()=>seatCase.backProfile())
          console.log(label,bins)
          if(n>=7)assert.ok(Math.max(...bins)>0&&Math.max(...bins)<324)
        }
        console.log('contact',hit)
        await profile('back profile')
        if(n>=3){
          assert.ok(Math.abs(hit.height-.685)<.002)
          assert.ok(Math.abs(seated.base-.224)<.001)
        }
        assert.ok(hit.legacyError!==null&&Math.abs(hit.legacyError)<.005)
        assert.ok(hit.events.some(e=>e.event==='contact'))
        writeFileSync(resolve(out,'contact.json'),JSON.stringify(hit,null,2))
        await page.screenshot({path:resolve(out,'contact.png')})
        assert.ok(seated.seat)
        let previous=seated
        for(let i=1;i<=4;i++){
          await page.keyboard.down('a')
          await advance(10)
          await page.keyboard.up('a')
          await advance(450)
          const next=await observe('A '+i)
          assert.deepEqual(next.seat,previous.left??previous.seat)
          previous=next
        }
        if(n>=3){
          await profile('row end profile')
          const groups=await page.evaluate(()=>seatCase.dining())
          console.log('Live',groups.length,groups[0].places.filter(p=>p.occupied))
          assert.equal(groups[0].places.filter(p=>p.occupied).length,1)
          assert.ok(Math.abs(previous.seat[1]-6.352)<.001)
          await page.keyboard.press('a');await advance(450)
          assert.deepEqual((await observe('end')).seat,previous.seat)
          for(const wide of [false,true]){
            await page.evaluate(wide=>{
              const w=walk,c=w.chase.camera,r=w.rooms.active,old=c.clone()
              const at=(u,y,v)=>{const [x,z]=r.world(u,v);return [x,r.y+y,z]}
              if(wide){c.position.set(...at(3.85,2.56,8.21));c.lookAt(...at(.491,.82,4.36));c.fov=72}
              else{c.position.set(...at(2.4,1.52,7.64));c.lookAt(...at(1.132,.94,6.352))}
              c.updateProjectionMatrix();c.updateMatrixWorld(true);w.render();c.copy(old);c.updateMatrixWorld(true)
            },wide)
            await page.screenshot({path:resolve(out,wide?'wide.jpg':'close.jpg'),quality:94})
          }
        }
        await page.keyboard.press('e')
        await advance(480)
        const returned=await observe('stand')
        assert.equal(returned.seat,undefined)
        assert.ok(Math.hypot(...returned.feet.map((v,i)=>v-initial.feet[i]))<.003)
        await page.keyboard.press('e')
        await advance(1250)
        assert.ok((await observe('repeat')).seat)
        await page.keyboard.down('Space')
        await advance(10)
        await page.keyboard.up('Space')
        await advance(480)
        assert.equal((await observe('Space')).seat,undefined)
        await page.keyboard.press('e')
        await advance(1250)
        assert.ok((await observe('recover')).seat)
        const outside=await page.evaluate(async()=>{
          if(!await walk.go(345.5755,-250.51835,.462,-.08))throw Error('return failed')
          walk.render()
          return {phase:'outside',seat:!!walk.life.seat,cash:walk.city.state.data.cash,inside:walk.info().inside}
        })
        assert.ok(!outside.seat&&!outside.inside&&outside.cash===initial.cash)
        actions.push(outside)
        if(n>=3){
          const results=await page.evaluate(async()=>{
            const w=walk
            await w.go(275.5,-261.2,.5,.18)
            const r=w.rooms.load(w.plan.layouts.find(l=>l.b.id===39606059),1)
            await r.ready;w.rooms.enter(r);const [x,z]=r.world(2.35,4.36)
            w.p.teleport(x,r.y,z,r.yaw);w.update(0,true)
            for(let i=0;i<20;i++)w.update(.01)
            const trial=(...args)=>seatCase.pairTrial(()=>walk.update(0,true),...args)
            return [trial(false,true),trial(false),trial(false,false,true),trial(true)]
          })
            for(const [period,items] of Object.entries(frames))for(const near of [true,false]){
              const jpeg=await page.evaluate(([near,items])=>seatCase.render('pair','formal',near,1,items),[near,items])
              writeFileSync(resolve(out,period+(near?'-near':'-wide')+'.jpg'),Buffer.from(jpeg.split(',')[1],'base64'))
            }
          console.log('pair',JSON.stringify(results))
          assert.ok(results[0].events.some(([t,e])=>t===749&&e==='cancel'))
          for(const result of results.slice(1)){
            assert.deepEqual(result.events.filter(([,e])=>e==='contact'||e==='finish'),[[750,'contact'],[950,'finish'],[1550,'finish']])
            assert.ok(result.exit<.003&&!result.occupied)
          }
        }
      }
    }
    await page.close()
    assert.deepEqual(errors,[])
    writeFileSync(resolve(out,'baseline.json'),JSON.stringify({rows,actions},null,2)+'\n')
  }finally{
    try{await browser?.close()}finally{server.kill()}
  }
})
