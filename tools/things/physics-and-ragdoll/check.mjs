import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {prime,settle} from '../../../src/things/capture-harness/browser.mjs'
import {soccer} from '../../../src/park-plan.ts'

const out=resolve(process.argv[2]??'.')
assert(!((out+sep).startsWith(resolve('.')+sep)),'Pass an output directory outside source')
mkdirSync(out,{recursive:true})
const when='2026-06-16T12:00:00-04:00'
const c={when,seed:138,sky:'Clear',viewport:[960,600],device:'desktop',pose:[588.2,172.3,0,.18],
  fixtures:{'physics-and-ragdoll':{pose:'F'}},wait:['physics-and-ragdoll/ready']}
const results={}
const field=soccer[0],post=field.at(field.length/2,3.66),inside=field.at(field.length/2,2.66)
const near=(n,target,tol=.00001)=>assert.ok(Math.abs(n-target)<=tol,n+' != '+target)
const save=(id,value)=>{
  results[id]=value
  writeFileSync(resolve(out,'checks.json'),JSON.stringify(results,null,2)+'\n')
  console.log(id,JSON.stringify(value))
}

await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
    {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',headless:true,timeout:90000,
      args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:600},deviceScaleFactor:1,hasTouch:process.argv.includes('--throws'),timezoneId:'America/Toronto'})
    const errors=[]
    page.setDefaultTimeout(180000)
    page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
    page.on('console',m=>{
      if(/context lost/i.test(m.text()))errors.push('WebGL context lost')
      if(m.type()!=='error')return
      const message=m.text().slice(0,240)
      console.error(message)
      if(process.argv.includes('--cars')&&message.includes('Shader Error'))errors.push(message)
    })
    await page.route('**/conditions*',r=>r.fulfill({json:{clock:Date.parse(when),report:null}}))
    // Save the real monotonic timer before the harness pins performance.now.
    await page.addInitScript({content:'window.wallClock=performance.now.bind(performance);('+prime.toString()+')('+JSON.stringify(c)+')'})
    await page.goto(url)
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
    })
    save('start',await page.evaluate(settle,c))
    const info=await page.evaluate(()=>{
      const gl=walk.renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
      return {renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),
        pixelRatio:walk.renderer.getPixelRatio(),fov:walk.chase.camera.fov}
    })
    save('browser',info)
    assert.equal(info.pixelRatio,1)
    near(info.fov,55)
    async function snap(name,view){
      if(process.argv.includes('--metrics'))return
      const data=await page.evaluate(view=>{
        if(!Array.isArray(view))return walk.bodyLab.record(view)
        const [x,y,z]=view,camera=walk.chase.camera,old=camera.clone()
        try{
          if(view.length===6)camera.position.fromArray(view,3)
          else camera.position.set(x+.44,y+.14,z-.26)
          camera.lookAt(x,y,z);camera.fov=55;camera.updateProjectionMatrix()
          walk.render()
          return walk.renderer.domElement.toDataURL('image/jpeg',.94)
        }finally{camera.copy(old);camera.updateMatrixWorld()}
      },view)
      const bytes=Buffer.from(data.split(',')[1],'base64')
      assert(bytes.length>5000)
      writeFileSync(resolve(out,name+'.jpg'),bytes)
    }
    const reset=async pose=>{
      const p=await page.evaluate(async pose=>{
        const {bodyLab:lab}=walk
        const origin=await lab.reset(pose,138)
        await __take.drain()
        if(!lab.ready||!walk.p.grounded||lab.tick!==0)throw Error('fixture not ready')
        return origin
      },pose)
      near(p[1],pose==='F'?-2.1355:-2.685314,.005)
    }
    const advance=(seconds,hz)=>page.evaluate(([s,hz])=>walk.bodyLab.advance(s,hz),[seconds,hz])
    if(process.argv.includes('--coverage')){
      const {coverage}=await import('./coverage.mjs')
      await coverage({page,save,snap,reset,advance,near,post})
      assert.deepEqual(errors,[])
      return
    }
    if(process.argv.includes('--grid')){
      const {grid}=await import('./grid.mjs')
      await grid({page,save,snap,reset,advance,out})
      assert.deepEqual(errors,[])
      return
    }
    if(process.argv.includes('--falls')){
      const {falls}=await import('./falls.mjs')
      await falls({page,save,snap,reset,advance,near})
      assert.deepEqual(errors,[])
      return
    }
    if(process.argv.includes('--cars')){
      const {cars}=await import('./cars.mjs')
      await cars({page,save,snap,reset,advance,near})
      assert.deepEqual(errors,[])
      return
    }
    if(process.argv.includes('--throws')){
      const {throws}=await import('./throws.mjs')
      await throws({page,save,snap,reset,advance,near,c,settle})
      assert.deepEqual(errors,[])
      return
    }
    const summary=()=>page.evaluate(()=>{
      const lab=walk.bodyLab,{states,events,steps}=lab.trace()
      const poses={}
      for(const b of states)poses[b.id]={p:b.position.map((v,i)=>v-lab.origin[i]),v:b.velocity,mode:b.mode}
      return {tick:lab.tick,steps:steps.length,poses,events:events.filter(e=>!['roll','slide','support','supportChange'].includes(e.kind))
        .map(e=>({k:e.kind,t:e.time,a:e.a.id,b:e.b?.id,j:e.impulse,E:e.energy,c:e.closing,exit:e.exit,parts:e.parts,reaction:e.reaction}))}
    })
    const setupPair=({mass,speed,sensor})=>{
      const lab=walk.bodyLab
      const shape={kind:'sphere',radius:.2}
      if(!lab.service.surface('hard','hard',{restitution:.5,friction:0}).ok)throw Error('surface')
      for(const id of ['A','B']){
        const d=lab.place({id,mass:id==='A'?2:mass,position:[id==='A'?-1.4:0,1,-3],gravity:false,
          mode:id==='B'&&sensor?'sensor':'awake',parts:[{id:'ball',shape}]})
        if(!d.ok)throw Error(d.reason)
      }
      lab.command(0,{id:'A',kind:'impulse',vector:[speed*2,0,0]})
    }
    for(const [mass,speed,hz] of [[2,4,60],[6,4,60],[2,8,60],[2,4,30],[2,4,120],[2,4,144],[2,4,0]]){
      await reset('F')
      await page.evaluate(setupPair,{mass,speed})
      if(hz===60&&mass===2&&speed===4){
        await advance(.25,hz)
        await snap('follow','normal');await snap('wide','wide')
        await advance(1/120);await snap('close','contact')
        await advance(.25-1/120,hz)
      }else if(hz)await advance(.5,hz)
      else{await advance(.4,2.5);await advance(.1,10)}
      const s=await summary()
      save('pair-'+[mass,speed,hz].join('-'),s)
      assert.equal(s.tick,60);assert.equal(s.steps,60)
      assert.deepEqual(s.events.map(e=>e.k),['contactBegin','impact','contactEnd'])
      const hit=s.events[1],K=.5+1/mass,j=1.5*speed/K,t=1/speed
      near(hit.t,t);near(hit.j,j);near(hit.E,speed*speed/(2*K))
      near(s.poses.A.v[0],speed-j/2);near(s.poses.B.v[0],j/mass)
      near(s.poses.A.p[0],-.4+(.5-t)*(speed-j/2));near(s.poses.B.p[0],(.5-t)*j/mass)
    }

    for(const [hz,miss] of [[60,false],[30,false],[144,false],[60,true]]){
      await reset('P')
      const direction=await page.evaluate(({post,inside,miss})=>{
        const lab=walk.bodyLab,[x,,z]=lab.origin
        const dx=(post[0]-x)/5,dz=(post[1]-z)/5
        const shift=miss?1:0
        const position=[.5*dx+shift*(inside[0]-post[0]),1,.5*dz+shift*(inside[1]-post[1])]
        const d=lab.place({id:'A',position,gravity:false,parts:[{id:'shot',shape:{kind:'sphere',radius:.04}}]})
        if(!d.ok)throw Error(d.reason)
        lab.service.surface('hard','wall',{friction:0,restitution:.2})
        lab.command(0,{kind:'impulse',id:'A',vector:[90*dx,0,90*dz]})
        return [dx,dz]
      },{post,inside,miss})
      if(hz===60&&!miss){
        await advance(.05);await snap('post','wide');await snap('post-follow','normal')
        // The presentation trail is one simulation step behind the solved state.
        await advance(.0491+1/120-.05);await snap('post-detail','contact')
        await advance(.075-.0491-1/120)
      }else await advance(miss?.055:.1,hz)
      const s=await summary()
      save(miss?'clear':'post-'+hz,s)
      const hits=s.events.filter(e=>e.k==='impact')
      if(miss){assert.equal(hits.length,0);continue}
      assert.equal(hits.length,1)
      const hit=hits[0]
      assert.equal(hit.parts[0][1],'outdoor')
      near(hit.t,4.419/90);near(hit.j,108,.01)
      near(Math.hypot(...hit.reaction[1]),108,.01)
      near(s.poses.A.v[0]*direction[0]+s.poses.A.v[2]*direction[1],-18,.01)
      const pole=await page.evaluate(({post,id})=>{
        const [x,z]=post
        const w=walk.phys.outdoor.grid.at(x,z).find(w=>w.r===.041&&w.a[0]===x&&w.a[1]===z)
        return [w.a,w.r,w.camera,id==='outdoor/'+[...w.a,...w.b,w.r,w.base,w.top].join('/')]
      },{post,id:hit.b})
      assert.deepEqual(pole,[post,.041,false,true])
    }
    await reset('F')
    await page.evaluate(()=>{
      const lab=walk.bodyLab
      lab.service.surface('hard','hard',{friction:.6,restitution:0})
      for(const [i,h] of [.35,.6,1,1.4].entries()){
        const d=lab.place({id:i?String(i):'slab',position:[0,h,-4],mode:i?'awake':'static',
          parts:[{id:'cube',shape:{kind:'box',half:i?[.2,.2,.2]:[1.5,.05,1.5]}}]})
        if(!d.ok)throw Error(d.reason)
      }
    })
    await advance(2)
    const still=await summary()
    save('stack',still)
    assert.equal(still.events.filter(e=>e.k==='sleep').length,3)
    assert.equal(still.events.filter(e=>e.k==='impact').length,0)
    await snap('stack','wide')
    assert(await page.evaluate(()=>{
      const l=walk.bodyLab,s=JSON.stringify(l.service.states())
      const d=l.place({id:'fourth',position:[0,1.4,-4],parts:[{id:'box',shape:{kind:'box',half:[.2,.2,.2]}}]})
      l.command(2,{kind:'remove',id:'slab'})
      return !d.ok&&d.reason.includes('deep overlap')&&s===JSON.stringify(l.service.states())
    }))
    await advance(.1)
    const fall=await summary()
    save('fall',fall)
    assert.equal(fall.events.filter(e=>e.k==='wake').length,3)
    for(let i=1;i<4;i++){
      const b=still.poses[i]
      assert.equal(b.mode,'sleeping');near(b.p[1],.2+i*.4,.005)
      if(i>1)near(b.p[1]-still.poses[i-1].p[1],.4,.005)
      near(b.p[1]-fall.poses[i].p[1],.04905,.005)
    }
    await reset('F')
    await page.evaluate(setupPair,{mass:2,speed:4,sensor:true})
    await advance(.5)
    const sensor=await summary()
    save('sensor',sensor)
    near(sensor.poses.A.v[0],4)
    assert.deepEqual(sensor.events.map(e=>e.k),['contactBegin','contactEnd'])
    near(sensor.events[0].t,.25);near(sensor.events[1].exit,.45)
    for(const limit of [3,2]){
      await reset('F')
      await page.evaluate(limit=>{
        const lab=walk.bodyLab
        for(const [id,d] of [['A',-1],['B',1]]){
          const r=lab.place({id,gravity:false,mass:2,position:[d*.5,1,-3],parts:[{id:'ball',shape:{kind:'sphere',radius:.2}}]})
          if(!r.ok)throw Error(r.reason)
          lab.command(0,{kind:'impulse',id,vector:[d*2,0,0]})
        }
        lab.command(0,{id:'A',kind:'joint',other:'B',joint:{id:'rope',kind:'rope',length:1.2,breakImpulse:limit}})
        lab.command(.2,{id:'A',kind:'impulse',vector:[-1,0,0]})
      },limit)
      await advance(.1)
      const taut=await summary()
      near(taut.poses.A.p[0],-.6);near(taut.poses.B.p[0],.6)
      near(taut.poses.A.v[0],0);near(taut.poses.B.v[0],0)
      if(limit===2)await snap('rope','wide')
      await advance(.2)
      const s=await summary()
      save('rope-'+limit,s)
      assert.equal(s.events.length,limit===2?1:0)
      if(limit===2){near(s.events[0].j,2);near(s.events[0].t,.1)}
      near(s.poses.A.v[0],limit===2?-.5:-.25)
      near(s.poses.B.v[0],limit===2?0:-.25)
    }
    await reset('F')
    await page.evaluate(setupPair,{mass:2,speed:4})
    await advance(.1)
    save('pause',await page.evaluate(()=>{
      const l=walk.bodyLab,start=JSON.stringify(l.trace())
      walk.update(0,true);walk.render()
      if(start!==JSON.stringify(l.trace()))throw Error('zero-time update moved bodies')
      return {tick:l.tick,time:l.time}
    }))
    await advance(.4)
    assert.deepEqual(await summary(),results['pair-2-4-60'])
    await reset('F')
    save('terrain',await page.evaluate(()=>{
      const l=walk.bodyLab,[x,y,z]=l.origin
      const hit=l.service.ray([x,y+2,z],[x,y-2,z],{owner:'world'})[0]
      if(!hit||Math.abs(hit.point[1]-y)>.005)throw Error('wrong floor '+JSON.stringify(hit))
      const r=l.place({id:'drop',position:[0,1,-3],parts:[{id:'drop',shape:{kind:'sphere',radius:.1}}]})
      if(!r.ok)throw Error(r.reason)
      l.advance(.5)
      const contact=l.trace().events.find(e=>e.kind==='impact')
      if(!contact||contact.b.owner!=='world')throw Error('missing ground')
      return {point:hit.point,part:hit.part,time:contact.time,energy:contact.energy}
    }))
    for(const count of [0,2,16]){
      await reset('F')
      save('profile-'+count,await page.evaluate(count=>{
        const lab=walk.bodyLab
        for(let i=0;i<count;i++)lab.place({id:String(i),gravity:false,position:[-3+2*(i%4),1,-3-2*Math.floor(i/4)],velocity:[.1,0,0],
          parts:[{id:'ball',shape:{kind:'sphere',radius:.2}}]})
        const ms=[]
        for(let i=0;i<21;i++){
          const start=wallClock()
          for(let j=0;j<30;j++)walk.update(1/60)
          if(i)ms.push((wallClock()-start)/30)
        }
        ms.sort((a,b)=>a-b)
        if(lab.tick!==1260||lab.service.states().length!==count)throw Error('lost time')
        if(!ms[18])throw Error('wall timer not available')
        return {median:ms[9],p95:ms[18],ticks:lab.tick,elapsed:walk.p.elapsed}
      },count))
    }
    const cleanup=await page.evaluate(async()=>{
      const l=walk.bodyLab,h=l.handle('0'),s=l.service
      walk.things.stop();walk.things.stop()
      if(walk.bodyLab||s.read(h)||walk.scene.getObjectByName('Temporary body laboratory'))throw Error('retained owner')
      await walk.things.restart()
      await walk.bodyLab.reset('F')
      return walk.bodyLab.ready&&walk.bodyLab.tick===0&&!walk.bodyLab.service.states().length
    })
    assert.ok(cleanup)
    save('restart',cleanup)
    const origin=await page.evaluate(()=>{
      walk.bodyLab.clear()
      walk.controls.clear()
      if(!walk.phys.bodies||walk.phys.bodies.states().length)throw Error('real adapter not restored')
      return [walk.p.x,walk.p.z,walk.phys.bodies.tick]
    })
    await page.keyboard.down('w')
    try{
      const moved=await page.evaluate(([x,z,tick])=>{
        for(let i=0;i<30;i++)walk.update(1/60)
        return {distance:Math.hypot(walk.p.x-x,walk.p.z-z),solves:walk.phys.bodies.tick-tick}
      },origin)
      save('freeRoam',moved)
      assert(moved.distance>.2&&moved.solves===60)
    }finally{await page.keyboard.up('w')}
    assert.deepEqual(errors,[])
  }finally{
    try{await browser?.close()}finally{if(server.exitCode===null){server.kill();await once(server,'exit')}}
  }
})
