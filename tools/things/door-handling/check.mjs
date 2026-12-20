import {verify} from './verify.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync,realpathSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {strict as assert} from 'node:assert'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {athletics} from '../../../src/life-desk.ts'
import {unionWorld} from '../../../src/union-plan.ts'
import {local} from '../../../src/geo.ts'

const m4=process.argv[2]==='4',m2=m4||process.argv[2]==='2',m3=process.argv[2]==='3'
assert(m3||m2||process.argv[2]==='1')
assert(process.argv[3]?.startsWith('/'))
const dir=resolve(process.argv[3])
mkdirSync(dir)
assert(realpathSync(dir)!==process.cwd()&&!realpathSync(dir).startsWith(process.cwd()+sep))
const utc='2026-10-06T17:00:00Z',yaw=.463022251
const desk=(x,z)=>unionWorld(...athletics(x,z))
const eit=(x,z)=>local(-10.607905429112236,-197.45402601795905,yaw,x,z)
const xyz=([x,z],y)=>[x,y,z]
const wide=[xyz(eit(.32,2.24),4.18),xyz(eit(-.4,0),3.09)]
const gate=desk(-2.358,5.429),card=desk(-2.563,4.855)
const poses=[
  ['plate',-11.578200961616574,-196.27667195923152,yaw,.47,...wide],
  ['right',...eit(.25,.53),yaw,.42,...wide],
  ['push',...eit(-.25,.53),yaw,.42,...wide],
  ['rightPull',...eit(.25,-.53),yaw+Math.PI,.42,xyz(eit(-1.08,-2.45),4.01),xyz(eit(.4,0),3.09)],
  ['pull',...eit(-.25,-.53),yaw+Math.PI,.42,xyz(eit(1.08,-2.45),4.01),wide[1]],
  ['gate',...card,1.32,.51,xyz(desk(-3.63,2.44),7.15),xyz(gate,6.04)],
  ['slide',...local(5.488019653474011,111.52673065925114,-2.6820630717948974,0,4.25),-2.6820630717948974,.04,[-.3,9,103],[5.488,6,111.527]]
]
await withViewBuild(dir,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
    {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',headless:true,
      args:['--mute-audio','--disable-gpu-rasterization','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
    const errors=[]
    page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,500))})
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
    await page.clock.setFixedTime(new Date(utc))
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(utc),report:null}}))
    await page.addInitScript(()=>{
      if(location.protocol==='about:')return
      window.__take=true
      let s=12345
      window.seedDoors=()=>{s=12345}
      Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
      const watcher=new MutationObserver(()=>{
        if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watcher.disconnect()}
      })
      watcher.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
    })
    // Bound every page operation, including image encoding and scene travel.
    const evaluate=page.evaluate.bind(page)
    const checked=async(...args)=>{
      let timer
      try{
        return await Promise.race([evaluate(...args),new Promise((_,reject)=>{
          timer=setTimeout(()=>reject(Error('Door replay stalled for 90 s')),90000)
        })])
      }finally{clearTimeout(timer)}
    }
    await page.goto(url,{timeout:90000})
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&
        +getComputedStyle(document.querySelector('#loading')).opacity===0
    },null,{timeout:90000})
    await checked(utc=>walk.clockQA.pin(Date.parse(utc),'Clear'),utc)
    // Exercise the ordinary host update with no fixture isolation first.
    const live=await checked(async([,x,z,yaw,pitch])=>{
      walk.waterloo.set({sky:'Clear',minute:780})
      walk.chase.distance=2.7
      if(!await walk.go(x,z,yaw,pitch))throw Error('Live travel failed')
      walk.chase.place(yaw,pitch);walk.update(0,true)
      const gate=walk.doorQA.pose().inside==='SLC'
      for(let i=0;i<(gate?12:30);i++)walk.update(gate?1/120:1/60)
      return walk.doorQA.pose()
    },poses.find(([n])=>n===(m3?'gate':m2?'plate':'push')))
    assert.equal(live.leaves[0].q,0)
    console.log('host setup',live.offered,live.feet)
    assert.equal(live.offered,m3?'Tap card':m2?'Press':'Push')
    await page.keyboard.down('e')
    await checked(()=>{for(let i=0;i<3;i++)walk.update(1/60)})
    await page.keyboard.up('e')
    const actual=await checked(isCard=>{
      for(let i=0;i<(isCard?18:15);i++)walk.update(1/60)
      const contact=walk.doorQA.pose()
      for(let i=0;i<30;i++)walk.update(1/60)
      return {contact,end:walk.doorQA.pose()}
    },m3)
    console.log('host replay',live.offered,actual.contact.fit,actual.end.leaves.map(l=>l.angle))
    writeFileSync(resolve(dir,'host.json'),JSON.stringify({live,...actual},null,2))
    console.log('Host details',JSON.stringify({key:live.offer,choice:actual.contact.choice,position:actual.contact.position,angle:actual.contact.angle}))
    if(m3){
      console.log('Host card',actual.contact.reader,actual.end.leaves)
      assert(actual.contact.reader?.fit&&actual.end.leaves[0].q===1)
    }else assert.equal(actual.contact.fit,'fit')
    if(m2){
      assert.equal(actual.contact.depth,.002)
      const inner=actual.end.leaves.filter(l=>JSON.parse(l.key)[3]==='Domtar')
      assert.equal(inner.length,2)
      assert(inner.every(l=>l.q>0))
      assert(actual.end.leaves.filter(l=>!inner.includes(l)).every(l=>l.q===0))
    }else if(!m3){
      const selected=actual.end.leaves.find(l=>l.key===actual.contact.choice.key)
      assert.equal(Math.abs(selected.angle),1.5)
      assert.equal(actual.end.leaves.find(l=>l!==selected).q,0)
    }
    const logs={}
    const fast=!!process.env.DOOR_SMOKE
    // Limit only image readbacks on a shared GPU. Always replay the
    // complete input sequence, including the other approach direction.
    const pictures=process.env.DOOR_IMAGES?.split(',')
    let run
    const sample=async (name,t,picture=true)=>{
      const row=await checked(t=>walk.doorQA.advanceTo(t),t)
      const id=run+'-'+name
      if(!m4&&picture&&!fast&&(!pictures||pictures.includes(run))){
        const pair=await checked(detail=>walk.doorQA.capturePair(detail),['push-contact','pull-contact','pull-swing','plate-contact','admit-contact','deny-red','offline-dark','two-different'].includes(id))
        assert(pair.chase&&pair.wide)
        for(const [key,{image,...camera}] of Object.entries(pair)){
          const bytes=Buffer.from(image.split(',')[1],'base64')
          assert(bytes.length>20000,'Blank or incomplete image '+id+'-'+key)
          writeFileSync(resolve(dir,id+'-'+key+'.jpg'),bytes)
          row[key]=camera
        }
      }
      row.trace=await checked(()=>walk.doorQA.trace())
      logs[id]=row
      writeFileSync(resolve(dir,'trace.json'),JSON.stringify(logs,null,2))
      console.log(id,JSON.stringify([row.time,row.offered,row.feet,row.weight,row.fit,row.leaves.map(l=>[l.q,l.motion]),row.trace.map(e=>e.event)]))
      return row
    }
    const reset=async (caseName,where,settings={})=>{
      run=caseName
      const pose=poses.find(([n])=>n===where)
      await checked(async({pose:[,x,z,a,b,eye,look],settings,draw})=>{
        walk.controls.arbitration.cancel('travel')
        // The active world store detects external changes. Do not delete
        // its own durable record from beneath it during a reload replay.
        const slot='waterloo.thing.1.door-handling',saved=localStorage.getItem(slot)
        localStorage.clear();sessionStorage.clear();window.seedDoors()
        if(saved!==null)localStorage.setItem(slot,saved)
        walk.waterloo.set({sky:'Clear',minute:780})
        walk.chase.distance=2.7
        if(!await walk.go(x,z,a,b))throw Error('Travel failed')
        if(!walk.doorQA)throw Error('Missing QA '+JSON.stringify(walk.things.trace().filter(e=>e.error)))
        walk.chase.place(a,b)
        walk.update(0,true)
        const id='door-handling'
        await capture.prepare({[id]:{eye,look,...settings}},12345)
        walk.update(0,true)
        if(draw)walk.render()
      },{pose,settings,draw:!fast})
      if(where!=='slide'&&where!=='gate')await page.waitForFunction(()=>walk.rooms.active?.group.getObjectByName('ControlFace')&&
        ['left','right'].every(n=>walk.rooms.active.group.getObjectByName('Domtar inner door · '+n)),null,{timeout:90000})
      await checked(async()=>{
        await capture.ready(['door-handling/ready'])
        if(capture.target('door-handling/grip').length!==3||!capture.observe(0).observations['door-handling'])
          throw Error('Door capture adapter unavailable')
      })
      const row=await sample('setup',0)
      assert(Math.hypot(row.feet[0]-pose[1],row.feet[1]-(where==='slide'?5.353014:where==='gate'?5.009:2.089),row.feet[2]-pose[2])<.001)
      assert.equal(row.owners.bodies,where==='gate'?2:4)
      if(where==='slide'){assert.equal(row.leaves[0].parts.length,4);assert(!row.inside)}
      const state=await checked(()=>[walk.waterloo.value.sky,walk.waterloo.value.minute,
        walk.rooms.active?.level??null,walk.info().wet,walk.info().blocked,!!walk.avatar.body,walk.p.grounded])
      assert.deepEqual(state,['Clear',780,where==='slide'?null:1,false,false,true,true])
      return row
    }
    const advance=t=>checked(t=>walk.doorQA.advanceTo(t),t)
    const edge=async(t,key,down)=>{
      await advance(t)
      await page.keyboard[down?'down':'up'](key)
    }
    const tap=async(t,key='e')=>{await edge(t,key,true);await edge(t+.05,key,false)}
    if(m4){
      if(process.env.DOOR_E3){
        const {e3}=await import('./e3.mjs')
        const next=await e3({checked,page,dir},process.env.DOOR_PANE==='only')
        if(process.env.DOOR_PANE==='both')await e3({checked,page,dir},true,next)
        if(process.env.DOOR_E3==='only'){assert.deepEqual(errors,[]);return}
      }
      const {migration}=await import('./migration.mjs')
      await migration({reset,advance,checked,edge,sample,dir})
      assert.deepEqual(errors,[])
      if(!fast||!process.env.DOOR_REGRESSION)return
      writeFileSync(resolve(dir,'migration.json'),JSON.stringify(logs,null,2))
      for(const id of Object.keys(logs))delete logs[id]
    }
    if(!m3&&!fast&&!process.env.DOOR_SKIP_TIMING){
      await reset('performance','plate')
      // The two passes use one loaded scene. No update, camera placement,
      // room animation or simulation between them, just the owner binding.
      const measure=()=>checked(()=>{
        const gl=walk.renderer.getContext(),buf=new Uint8Array(4),samples=[]
        const ext=gl.getExtension('WEBGL_debug_renderer_info')
        for(let i=-5;i<20;i++){
          const start=performance.now()
          walk.render();gl.readPixels(480,270,1,1,gl.RGBA,gl.UNSIGNED_BYTE,buf)
          if(i>=0)samples.push(performance.now()-start)
        }
        const {calls,triangles,textures}=walk.info()
        samples.sort((a,b)=>a-b)
        return {renderer:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),p50:samples[9],p95:samples[18],calls,triangles,textures,samples}
      })
      assert.equal((await checked(()=>walk.doorQA.fault('unload'))).bodies,0)
      const unbound=await measure()
      assert.equal((await checked(()=>walk.doorQA.fault('restore'))).bodies,4)
      const bound=await measure()
      const perf={unbound,bound,p95Delta:bound.p95-unbound.p95}
      writeFileSync(resolve(dir,'render.json'),JSON.stringify(perf,null,2))
      console.log('performance',JSON.stringify(perf))
    }
    if(m3){
      const {admission}=await import('./admission.mjs')
      const {encounters}=await import('./encounters.mjs')
      const timing=async()=>{
        if(fast||process.env.DOOR_SKIP_TIMING)return
        const off=[],on=[],paired=[]
        for(let i=-5;i<20;i++){
          const pair=await checked(reverse=>{
            const gl=walk.renderer.getContext(),pixel=new Uint8Array(4)
            const draw=visible=>{
              walk.doorQA.visible(visible)
              const t=performance.now()
              walk.render();gl.readPixels(480,270,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
              const ms=performance.now()-t
              if(gl.isContextLost()||!pixel[3])throw Error('Missing frame')
              const {calls,triangles,textures}=walk.info()
              return {ms,calls,triangles,textures}
            }
            try{return reverse?[draw(true),draw(false)].reverse():[draw(false),draw(true)]}
            finally{walk.doorQA.visible(true)}
          },i%2!==0)
          if(i>=0){off.push(pair[0]);on.push(pair[1]);paired.push(pair[1].ms-pair[0].ms)}
        }
        const p95=a=>a.slice().sort((a,b)=>a-b)[18]
        const baseline=p95(off.map(s=>s.ms)),enabled=p95(on.map(s=>s.ms))
        const calls=on[0].calls-off[0].calls,triangles=on[0].triangles-off[0].triangles,textures=on[0].textures-off[0].textures
        // The room lens accumulates colour and shadow passes in one
        // renderer.info frame. Trace two extra untimed draws with the
        // existing shadow map frozen to separate those contributions.
        const colour=await checked(()=>{
          const s=walk.renderer.shadowMap,auto=s.autoUpdate,dirty=s.needsUpdate
          try{
            s.autoUpdate=s.needsUpdate=false
            walk.doorQA.visible(false);walk.render()
            const a=walk.info()
            walk.doorQA.visible(true);walk.render()
            const b=walk.info()
            return {calls:b.calls-a.calls,triangles:b.triangles-a.triangles}
          }finally{walk.doorQA.visible(true);s.autoUpdate=auto;s.needsUpdate=dirty}
        })
        const shadow={calls:calls-colour.calls,triangles:triangles-colour.triangles}
        const result={off:baseline,on:enabled,difference:enabled-baseline,pairedDelta:p95(paired),
          calls,triangles,textures,colour,shadow,samples:{off,on}}
        writeFileSync(resolve(dir,'render.json'),JSON.stringify(result,null,2))
        console.log('desk timing',result.off,result.on,result.difference,result.pairedDelta,off[0],on[0])
        assert.deepEqual(colour,{calls:4,triangles:784})
        assert(shadow.calls>=0&&shadow.calls<=4&&shadow.triangles>=0&&shadow.triangles<=784&&textures===0)
      }
      const suite={reset,advance,tap,edge,checked,sample,page,poses,timing}
      if(!process.env.DOOR_CASES||process.env.DOOR_CASES.split(',').includes('gate'))await admission(suite)
      if(!process.env.DOOR_GATE_ONLY)await encounters(suite)
      assert.deepEqual(errors,[])
      return
    }
    if(m2){
      // A single muted browser can cover both powered mechanisms and the
      // reader on a low-memory host. Keep the two trace files independent.
      if(fast&&process.env.DOOR_REGRESSION){
        const {admission}=await import('./admission.mjs')
        await admission({reset,advance,tap,edge,checked,sample,timing:async()=>{}})
        writeFileSync(resolve(dir,'admission.json'),JSON.stringify(logs,null,2))
        for(const id of Object.keys(logs))delete logs[id]
        if(process.env.DOOR_CASES?.includes('courtesy')){
          const {encounters}=await import('./encounters.mjs')
          await encounters({reset,advance,checked,sample,page,poses})
          writeFileSync(resolve(dir,'encounters.json'),JSON.stringify(logs,null,2))
          for(const id of Object.keys(logs))delete logs[id]
        }
      }
      const {powered}=await import('./powered.mjs')
      await powered({reset,advance,tap,edge,checked,sample,page})
      if(pictures&&!fast)for(const name of pictures)assert(logs[name+'-setup']?.wide,'Missing capture for '+name)
      // A second start from indoors with the bank shut. Exercise the
      // ordinary host, independent of the return through a closing bank.
      const interior=await checked(async()=>{
        walk.doorQA.reset();walk.doorQA.dispose()
        const angle=-2.6820630717948974
        if(!await walk.go(5.488019653474011-2.4*Math.sin(angle),111.52673065925114-2.4*Math.cos(angle),angle+Math.PI,.04))
          throw Error('Indoor travel failed')
        walk.chase.place(angle+Math.PI,.04);walk.update(0,true)
        return walk.doorQA.pose()
      })
      assert.equal(interior.inside,'AL')
      assert.equal(interior.leaves[0].q,0)
      await page.keyboard.down('w')
      const exit=await checked(()=>{
        let first
        for(let i=1;i<=138;i++){
          walk.update(1/60)
          if(!first&&walk.doorQA.pose().leaves[0].q>0)first=i/60
        }
        return {first,final:walk.doorQA.pose()}
      })
      await page.keyboard.up('w')
      writeFileSync(resolve(dir,'exit.json'),JSON.stringify({interior,...exit},null,2))
      assert(exit.first>0&&!exit.final.inside)
      assert.equal(exit.final.leaves[0].q,1)
      console.log('Indoor start from rest',exit.first,exit.final.feet)
      assert.deepEqual(errors,[])
      return
    }
    for(const where of ['push','pull']){
      await reset(where,where)
      await sample('idle',.5)
      await tap(.5)
      await sample('reach',.65)
      await sample('contact',.8)
      await sample('swing',.90)
      await sample('end',1.28)
      await sample('limit',1.288,false)
    }
    await reset('lock','push',{locked:true})
    await tap(.5)
    await sample('rattle',.8)
    await advance(1.1);await checked(()=>walk.doorQA.policy(false))
    await tap(1.2)
    await sample('retry',1.5)
    for(const end of [1,.399,.400]){
      await reset('hold-'+end,'push')
      await edge(.1,'e',true)
      await edge(.2,'e',true)
      if(end===1){
        await sample('fitted',.4)
        await sample('still',.7)
        await edge(.7,'w',true)
        await edge(.82,'w',false)
        await sample('drive',.82)
      }
      await edge(end,'e',false)
      await sample('release',end)
      await sample('recovery',end+.28)
    }
    await reset('blur','push')
    await edge(.1,'e',true)
    await advance(.25);await checked(()=>dispatchEvent(new Event('blur')))
    await sample('cancel',.25)
    await advance(.6);await checked(()=>dispatchEvent(new Event('focus')))
    await edge(1,'e',false);await tap(1.1)
    await sample('retry',1.4)
    for(const material of ['glass','wall','slab']){
      await reset(material,'push')
      await tap(.5)
      await advance(.7)
      await checked(k=>walk.doorQA.obstruction(k),material)
      await sample('miss',.8)
      await sample('finish',.98)
    }
    const pull=await reset('impact','pull')
    await advance(.1)
    await checked(()=>walk.doorQA.drive())
    await sample('blocked',1)
    await edge(1,'s',true)
    await edge(1.5,'s',false)
    await sample('away',1.5)
    await reset('crate','plate')
    const [x,y,z]=pull.feet
    await checked(at=>walk.doorQA.obstruction('crate',at),[x,y+1,z])
    await advance(.1)
    await checked(()=>walk.doorQA.drive())
    await sample('blocked',2)
    await checked(()=>walk.doorQA.obstruction('none'))
    await advance(2.1)
    await checked(()=>walk.doorQA.drive())
    await sample('retry',2.6)
    await reset('touch','push')
    await advance(.5)
    const pointer=async type=>checked(type=>{
      const b=document.querySelector('#act')
      if(b.hidden)throw Error('Context button unavailable')
      const set=b.setPointerCapture
      try{
        b.setPointerCapture=()=>{}
        b.dispatchEvent(new PointerEvent(type,{button:0,pointerId:17,pointerType:'touch',bubbles:true,cancelable:true}))
      }finally{b.setPointerCapture=set}
    },type)
    await pointer('pointerdown');await advance(.55);await pointer('pointerup')
    await sample('contact',.8)
    await sample('end',1.28)
    await sample('limit',1.288)
    const press=async t=>{
      await advance(t);await pointer('pointerdown')
      await advance(t+.05);await pointer('pointerup')
    }
    await reset('touch-pull','pull')
    await press(.5)
    await sample('contact',.8)
    await sample('swing',.9)
    await sample('end',1.28)
    await reset('touch-lock','push',{locked:true})
    await press(.5)
    await sample('rattle',.8)
    await advance(1.1);await checked(()=>walk.doorQA.policy(false))
    await press(1.2)
    await sample('retry',1.5)
    await reset('right','right',{leaf:'both'})
    await tap(.5)
    await sample('contact',.8)
    await sample('end',1.29)
    await reset('right-pull','rightPull',{leaf:'right'})
    await tap(.5)
    await sample('contact',.8)
    await sample('swing',.90)
    await sample('end',1.29)
    await reset('catch','push')
    await tap(.5)
    await sample('returning',9.2)
    await edge(9.2,'e',true)
    await sample('grip',9.5)
    await sample('still',9.8)
    await edge(9.8,'e',false)
    await reset('return','push')
    await tap(.5)
    await sample('open',1.29)
    await sample('waiting',6.27)
    await sample('returning',7.98)
    await sample('closed',9.70)
    await reset('closed','push')
    await edge(.1,'w',true)
    await edge(1.1,'w',false)
    await sample('stop',1.1)
    await reset('cross','push')
    await tap(.5)
    await edge(1.32,'a',true);await edge(1.42,'a',false)
    await edge(1.42,'w',true);await edge(2.32,'w',false)
    await sample('pass',2.32)
    await reset('post-commit','push')
    await tap(.5)
    await advance(.833)
    await checked(()=>dispatchEvent(new Event('blur')))
    await sample('blur',.833)
    await advance(.98)
    await checked(()=>dispatchEvent(new Event('focus')))
    await sample('resume',1.1)
    await reset('threshold','pull')
    console.log('Balance',await checked(()=>walk.doorQA.impulse(239.925)))
    console.log('Takeover',await checked(()=>walk.doorQA.impulse(240)))
    await sample('fall',0)
    assert.deepEqual(errors,[])
    verify(logs)
  }finally{
    try{await browser?.close()}finally{server.kill()}
  }
})
