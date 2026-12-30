// Node 24. From source pass a fresh output directory outside the checkout.
// Adapted from spec-restaurant-seating/measure.mjs. No production changes.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,realpathSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'
const out=resolve(process.argv[2])
mkdirSync(out)
assert(!((realpathSync(out)+sep).startsWith(realpathSync('.')+sep)))
const rows=[],errors=[],actions=[]
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({executablePath:chromium.executablePath(),headless:true,
      args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const utc='2026-09-17T21:03:00Z'
    const page=await browser.newPage({viewport:{width:1060,height:648},deviceScaleFactor:1,timezoneId:'America/Toronto'})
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
        return {winner:walk.controls.arbitration.service.current().interact?.key??null,offer:win?.label,point:local(win?.point),prompt:document.querySelector('#act').innerText,
          seat:local(q),left:local(q?.left),right:local(q?.right),feet:local(p),base:p.y-(r?.y??0),
          cash:city.state.data.cash,item:city.state.data.item?.type}
      })
      console.log(phase,JSON.stringify(record))
      actions.push({phase,...record})
      return record
    }
    const step=dt=>page.evaluate(dt=>{walk.update(dt);walk.render()},dt)
    await page.evaluate(()=>document.fonts.ready.then(()=>true))
    const {uWorld,uYaw}=await import(process.cwd()+'/src/west-united-plan.ts')
    const {gWorld,gYaw}=await import(process.cwd()+'/src/west-grebel-plan.ts')
    const {local}=await import(process.cwd()+'/src/geo.ts')
    const {plaza,plazaYaw}=await import(process.cwd()+'/src/plaza.ts')
    const {patioTables}=await import(process.cwd()+'/src/plaza-patio.ts')
    const seats={united:[[18.196,27.764,-.212],[19.415,28.117,-.123],[20.633,28.123,.086],[21.849,27.797,.216],[22.995,27.264,.399],[30.772,20.836,-.442],[32.127,22.115,-.981]].map(([u,v,a])=>[...uWorld(u,v),uYaw+a]),grebel:[[-16.359,.339],[-14.453,-.435],[-10.621,-.236]].map(([x,a])=>[...gWorld(x,-19.362),gYaw+a]),williams:patioTables.flatMap(([x,z,a])=>[-1,1].map(k=>[...local(...plaza(x,z),plazaYaw+a,0,.647*k),plazaYaw+a+(k<0?0:Math.PI)]))}
    const [x,z,a]=seats.united[2]
    const census=await page.evaluate(seats=>{
      const points=[...new Set([...walk.site.points.cells.values()].flat())].filter(q=>q.seat!==undefined)
      return Object.fromEntries(Object.entries(seats).map(([k,v])=>[k,v.map(([x,z,yaw])=>{
        const q=points.find(o=>Math.hypot(o.x-x,o.z-z)<.001&&Math.abs(o.seat-yaw)<.001)
        return q?[q.x,q.y,q.z,q.seat]:null
      })]))
    },seats)
    console.log(census)
    for(const list of Object.values(census))assert(list.every(Boolean))
    for(const [site,pose] of [['U',[...local(x,z,a,0,1.073),a,.42]],['P',[278.16846159751657,-276.96553834008245,2.0707963267948966,.42]]]){
      console.log(site,pose)
      await page.evaluate(async pose=>{
        if(!await walk.go(...pose))throw Error('go')
        walk.waterloo.set({sky:'Clear',minute:1023})
        walk.chase.distance=4.5;walk.chase.place(...pose.slice(2));walk.update(0,true)
      },pose)
      for(const view of site==='P'?['follow','wide','low','middle','high']:['follow','wide']){
        const record=await page.evaluate(({view,site,x,z})=>{
          const w=walk,c=w.chase.camera,old=c.clone()
          try{
            if(view==='wide'){
              if(site==='P'){c.position.set(284,13,-277);c.lookAt(278,8.35,-276)}
              else {c.position.set(x+7,w.p.y+5,z-3);c.lookAt(x,w.p.y+.6,z)}
              c.fov=72
            }else if(view!=='follow'){
              c.position.set(278.16846159751657,{low:28,middle:83,high:198}[view],-276.96553834008245)
              c.rotation.set(-Math.PI/2,.5,0,'YXZ')
            }
            c.updateProjectionMatrix();c.updateMatrixWorld(true)
            const gl=w.renderer.getContext(),pixel=new Uint8Array(4),samples=[]
            for(let i=-3;i<20;i++){
              const t=performance.now()
              w.render()
              gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
              if(i>=0)samples.push(performance.now()-t)
            }
            const {x:X,y,z:Z,yaw,pitch,inside,blocked,wet,calls,triangles,textures}=w.info()
            return {site,view,x:X,y,z:Z,yaw,pitch,inside,blocked,wet,calls,triangles,textures,minute:w.waterloo.value.minute,
              sky:w.waterloo.value.sky,fov:c.fov,eye:c.position.toArray(),aspect:c.aspect,samples:samples.sort((a,b)=>a-b),img:w.renderer.domElement.toDataURL()}
          }finally{c.copy(old);c.updateMatrixWorld(true)}
        },{view,site,x,z})
        writeFileSync(resolve(out,site+'-'+view+'.png'),Buffer.from(record.img.split(',')[1],'base64'))
        delete record.img
        assert(!record.inside&&!record.wet&&!record.blocked)
        assert.equal(record.sky,'Clear')
        assert.equal(record.minute,1023)
        assert(record.calls>0&&record.triangles>0&&record.samples[18]>0)
        console.log(JSON.stringify(record));rows.push(record)
      }
      await step(0);await observe(site)
      if(site==='U'){
        for(const key of ['e','Space','e']){
          await page.keyboard.down(key);await step(.01);await page.keyboard.up(key)
          await page.evaluate(()=>{for(let i=0;i<100;i++)walk.update(.01);walk.render()})
          await observe(site+key)
        }
        const angle=await page.evaluate(()=>{
          for(let i=0;i<=18;i++){
            const pitch=.2+i*.025
            walk.chase.place(2.085528,pitch)
            walk.update(0,true)
            if(walk.controls.arbitration.service.current().interact?.verb==='sit')return pitch
          }
          return null
        })
        if(angle!==null){
          await observe('aimed '+angle)
          for(const key of ['e','Space']){
            await page.keyboard.press(key)
            await page.evaluate(()=>{for(let j=0;j<65;j++)walk.update(.02);walk.render()})
            await observe('aimed '+key)
          }
        }
      }
    }
    assert.deepEqual(errors,[])
    writeFileSync(resolve(out,'baseline.json'),JSON.stringify({census,rows,actions,errors},null,2)+'\n')
  }finally{try{await browser?.close()}finally{server.kill()}}
})
