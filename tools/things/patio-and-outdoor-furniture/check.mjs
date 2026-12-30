// Node 24. From source pass a fresh output directory outside the checkout.
// Cases 1 and 2 share the same frozen control from spec-patio-and-outdoor-furniture. Pass 0 for both.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,readFileSync,realpathSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
const out=resolve(process.argv[3])
mkdirSync(out)
assert(!((realpathSync(out)+sep).startsWith(realpathSync('.')+sep)))
const rows=[],errors=[],actions=[]
if(['actions','3','4','5','6'].includes(process.argv[2]))await (await import('./actions.mjs')).actions(out,process.argv[2])
else await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,timeout:90000,
      args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    for(const pass of [0,1]){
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
    page.setDefaultTimeout(90000)
    page.on('response',r=>{if(r.status()>=400)console.log(r.status(),r.url())})
    page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,600))})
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
    if(pass===1)await page.evaluate(()=>patioQA.reset())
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
            for(let i=0;i<1;i++){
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
        assert(record.calls>0&&record.triangles>0&&record.samples[0]>0)
        console.log(JSON.stringify(record));rows.push(record)
      }
      await step(0);await observe(site)
      if(site==='U'){
        for(const key of ['e','Space','e']){
          await page.keyboard.down(key);await step(.01);await page.keyboard.up(key)
          await page.evaluate(()=>{for(let i=0;i<100;i++)walk.update(.01);walk.render()})
          await observe(site+key)
        }
      }
      const mode=process.argv[2]
      const save=(key,jpg)=>{
        const bytes=Buffer.from(jpg.split(',')[1],'base64'),file=resolve(out,key+'.jpg')
        if(!pass)writeFileSync(file,bytes)
        else if(!bytes.equals(readFileSync(file)))throw Error('Changed replay '+key)
      }
      if(site==='U'&&mode!=='2'){
        const before=await page.evaluate(()=>[...new Set([...walk.site.points.cells.values()].flat())].filter(q=>q.seat!==undefined).length)
        const keys=await page.evaluate(()=>patioQA.reset())
        assert.equal(keys.length,80)
        const names=await page.evaluate(()=>patioQA.verify())
        for(const name of names)for(const form of [0,1])for(const finish of [0,1,2,3]){
          const id=[name,form,finish].join('-')
          console.log('inspect',id)
          const views=await page.evaluate(async({name,form,finish})=>{
            await patioQA.stage(name,form,finish)
            if(!patioQA.inspect().every(r=>r.ok))throw Error('fit '+name)
            const camera=walk.chase.camera,original=camera.fov
            try{
              const images=['follow','wide'].map(v=>patioQA.record(v))
              camera.fov=70
              return images.concat(['close','under'].map(v=>patioQA.record(v)))
            }finally{camera.fov=original}
          },{name,form,finish})
          views.forEach((jpg,i)=>save(id+'-'+i,jpg))
        }
        for(const name of names){
          const states=[{stored:true},{sun:120000},{removed:['leg-0']}]
          if(['gas','kettle'].includes(name))states.push({open:.5},{open:1})
          for(const [i,state] of states.entries()){
            const jpg=await page.evaluate(async({name,state})=>{
              await patioQA.stage(name,1,1,0,false,state)
              const camera=walk.chase.camera,original=camera.fov
              try{camera.fov=78;return patioQA.record('close')}finally{camera.fov=original}
            },{name,state})
            save('state-'+name+'-'+i,jpg)
          }
        }
        const after=await page.evaluate(()=>[...new Set([...walk.site.points.cells.values()].flat())].filter(q=>q.seat!==undefined).length)
        assert.equal(after,before)
      }
      if(site==='P'&&mode!=='1'){
        await page.evaluate(()=>patioQA.reset())
        for(const name of ['pair','family']){
          const trials=await page.evaluate(async name=>{
            const slots=await patioQA.stage(name,0,0,0,true)
            const w=name==='pair'?.4:.805,h=name==='pair'?.755:.75
            const cube=x=>[{type:'box',kind:'solid',id:'cube',center:[w+.5-x,h,0],size:[1,1,1],rotation:[0,0,0,1]}]
            return {slots,rows:[[],cube(0),cube(.001),[]].map(o=>patioQA.obstacle(o))}
          },name)
          assert.equal(trials.slots,name==='pair'?2:4)
          assert.deepEqual(trials.rows.map(rs=>rs.every(r=>r.ok)),[true,true,false,true])
          for(const r of trials.rows[0].slice(1))assert(r.entries[0].some(k=>/east|west/.test(k)))
        }
        for(const key of ['pair-set','family-set','shell','sling','pair','family','muskoka','wicker','shade','gas','kettle','tower']){
          const {images,...report}=await page.evaluate(key=>patioQA.compare(key.split('-')[0],key.endsWith('-set')),key)
          console.log(key,JSON.stringify(report))
          images.forEach((jpg,i)=>save('P-'+key+'-'+i,jpg))
          rows.push({key,...report})
        }
      }
    }
    await page.evaluate(()=>patioQA.dispose())
    await page.context().close()
    if(pass===1){
      const events=actions.map(({phase,offer,winner,seat})=>({phase,offer,winner,seat}))
      assert.deepEqual(events.slice(0,5),events.slice(5))
    }
    }
    assert.deepEqual(errors,[])
    writeFileSync(resolve(out,'baseline.json'),JSON.stringify({rows,actions,errors},null,2)+'\n')
  }finally{try{await browser?.close()}finally{server.kill()}}
})
