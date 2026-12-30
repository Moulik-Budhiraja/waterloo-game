import {pack} from '../world-streaming/pack.mjs'
import {chromium} from 'playwright-core'
import {withGame} from '../../world/findings/eit-exit-frame-height/view.mjs'
import {resolve} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const out=resolve(process.argv[3])
mkdirSync(out,{recursive:true})
await withGame(out,async root=>{
  pack(root)
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
    const errors=[]
    page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
    const epoch=Date.parse('2026-12-19T17:00:00Z')
    await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
    await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
    await page.addInitScript(t=>{
      let s=12345
      Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
      window.at=t
      Date.now=()=>window.at
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:720}))
      const raf=requestAnimationFrame.bind(window)
      window.requestAnimationFrame=f=>raf(t=>{if(window.walk)walk.freeze();f(t)})
    },epoch)
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa&legacyRoad')
    await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:90000})
    const snap=async name=>page.screenshot({path:resolve(out,name+'.jpg'),quality:90})
    await page.click('#audio')
    await page.evaluate(()=>walk.sound.engine.ready)
    await page.waitForFunction(()=>walk.sound.engine.ctx.state==='running')
    const second=process.argv[2]==='2'
    const O=[-13.771073584,49.693757157,.46342,.146],P=[-22.71,39.35,1.54,.14]
    const near=(a,b,tol=.00001)=>assert.ok(Math.abs(a-b)<=tol,`${a} vs ${b}`)
    const save=(key,v)=>writeFileSync(resolve(out,key+'.json'),JSON.stringify(v,null,2))
    const wait=ms=>new Promise(done=>setTimeout(done,ms))
    const pose=where=>page.evaluate(async at=>{
      walk.audioQA.fixture(true)
      const pose=await walk.audioQA.pose(...at)
      return {pose,info:walk.info()}
    },where)
    const wav=(name,[l,r])=>{
      const b=Buffer.alloc(44+l.length*4)
      b.write('RIFF');b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8)
      b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(2,22)
      b.writeUInt32LE(48000,24);b.writeUInt32LE(192000,28);b.writeUInt16LE(4,32);b.writeUInt16LE(16,34)
      b.write('data',36);b.writeUInt32LE(b.length-44,40)
      for(let i=0;i<l.length;i++)for(const k of [0,1])b.writeInt16LE(Math.round((k?r:l)[i]*32767),44+4*i+2*k)
      writeFileSync(resolve(out,name+'.wav'),b)
    }
    for(const name of ['O','P']){
      const {pose:p,info}=await pose(name==='O'?O:P)
      console.log(name,info)
      assert(!info.blocked&&!info.wet);near(p.ear.y,name==='O'?8.363:8.388,.001)
      await page.evaluate(name=>{
        const w=walk,a=w.sound.service,q=w.audioQA
        q.record()
        if(name==='O'){
          const {ear,right}=a.pose
          window.source={x:ear.x+2*right.x,y:ear.y+2*right.y,z:ear.z+2*right.z}
          window.h=a.register('probe','tone',{point:source,send:0,gain:.1,asset:{instrument:(ctx,input,t)=>{
            const s=ctx.createOscillator();s.frequency.value=500;s.connect(input);s.start(t)
            return {stop:()=>s.stop(),ended:new Promise(r=>s.onended=r)}
          }}})
          h.start({loop:true})
        }
        window.before=q.trace().length
        window.keep=w.chase.camera.clone()
      },name)
      await snap(name)
      const perf=await page.evaluate(name=>{
        const w=walk,c=w.chase.camera
        c.fov=76
        if(name==='O'){c.position.set(-10.193976,9.763,52.377853);c.lookAt(-13.771074,7.763,49.693757)}
        else{c.position.set(-19.7,9.2,37.9);c.lookAt(-24.45,8.15,38.69)}
        c.updateProjectionMatrix();c.updateMatrixWorld();w.render()
        return w.audioQA.bench()
      },name)
      await snap(name+'-wide')
      console.log(name,perf)
      save(name,perf);assert(perf.median<10)
      for(const sum of perf.sums)near(sum,name==='O'?1190:104.72)
      const diff=await page.evaluate(()=>{
        const w=walk,c=w.chase.camera
        function draw(){
          w.render()
          const {calls,triangles}=w.info(),gl=w.renderer.getContext()
          const pixels=new Uint8Array(960*540*4)
          gl.readPixels(0,0,960,540,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
          return {calls,triangles,pixels}
        }
        const count=w.audioQA.trace().length-before
        const a=draw();w.sound.service.setMaster(0);const b=draw();w.sound.service.setMaster(1)
        c.copy(keep);c.updateMatrixWorld();w.render()
        return [count,b.calls-a.calls,b.triangles-a.triangles,a.pixels.reduce((m,x,i)=>Math.max(m,Math.abs(x-b.pixels[i])),0)]
      })
      console.log('render deltas',diff);assert.deepEqual(diff.slice(0,3),[0,0,0]);assert(diff[3]<=1)
      if(second){
        await acoustics(page,name,snap,wav,save,near)
      }else if(name==='O'){
        const path=await page.evaluate(()=>{
          const w=walk,q=w.audioQA,a=w.sound.service
          const path=[{time:0,...q.inject(source)}]
          for(let j=1;j<=10;j++){
            w.chase.yaw+=Math.PI/10;w.update(1/30)
            path.push({time:.1+j/30,...q.inject(source)})
          }
          const {ear,right}=a.pose
          for(const d of [0,.125,2,4,24,28,32]){
            const at={x:ear.x+d*right.x,y:ear.y+d*right.y,z:ear.z+d*right.z}
            h.move(at);path.push({time:.6+(path.length-11)/10,...q.inject(at)})
          }
          h.move({...ear,y:ear.y+4});path.push({time:1.3,...q.inject({...ear,y:ear.y+4})})
          h.stop();h.stop();h.dispose()
          return path
        })
        save('turn',path);console.log('turn',path[0],path[5],path[10])
        const audio=await page.evaluate(p=>walk.audioQA.renderAudio(p),path)
        wav('point',audio)
        for(const [i,pan,gain] of [[0,1,1],[5,0,1],[10,-1,1],[11,0,1],[12,.5,1],[13,1,1],[14,1,.5],[15,1,1/12],[16,1,1/28],[17,1,0],[18,0,.5]]){
          near(path[i].pan,pan);near(path[i].gain,gain)
          if(i===5)continue
          const k=Math.round((path[i].time+.04)*48000)
          for(const ch of [0,1])near(Math.max(...audio[ch].slice(k,k+1920)),.1*gain*(ch?Math.sin:Math.cos)((pan+1)*Math.PI/4),.0001)
        }
      }else{
        const audio=await page.evaluate(()=>walk.audioQA.renderAudio())
        wav('buses',audio)
        assert(audio[0].every(v=>v===0))
        for(const [i,v] of [[0,.7],...[1,2,3,4,5,6,7].map(i=>[i*4800+2400,.01]),[43200,.952319],[48000,0]])near(audio[1][i],v,.0001)
        assert(await page.evaluate(()=>{const a=walk.sound.service;return !a.setMaster(NaN)&&a.levels().master===1}))
      }
    }
    await pose(O)
    await page.evaluate(()=>{walk.audioQA.record();window.frames=[];window.frame=0;walk.sound.service.observe(e=>{if(e.phase==='start'&&['tone-184','foot'].includes(e.kind)&&!frames.some(v=>v.sequence===e.sequence))frames.push({...e,frame})})})
    if(second)await page.evaluate(()=>{
      const e=walk.sound.engine,c=e.ctx,split=c.createChannelSplitter(2)
      e.output.connect(split)
      const meters=[0,1].map(i=>{
        const m=c.createAnalyser();m.fftSize=4096;split.connect(m,i);return m
      })
      const samples=[[],[]],changes=[]
      window.walkSample=async j=>{
        const a=walk.sound.service,r=a.response(),t=c.currentTime
        changes.push([j,r.wet,a.graph.weight(r,t)])
        await new Promise(done=>setTimeout(done,34))
        meters.forEach((m,i)=>{
          const data=new Float32Array(4096);m.getFloatTimeDomainData(data)
          samples[i].push(...data.slice(-1600))
        })
      }
      window.finishWalk=()=>{split.disconnect();e.output.disconnect(split);return {changes,samples}}
    })
    for(const [start,end,key] of [[1,48,'w'],[48,60],[60,108,'s'],[108,116]]){
      if(key)await page.keyboard.down(key)
      await page.evaluate(async ([start,end])=>{
        for(let j=start;j<end;j++){
          window.frame=j;walk.update(1/30);await window.walkSample?.(j);await walk.rooms.active?.ready
        }
      },[start,end])
      if(key)await page.keyboard.up(key)
    }
    const frames=await page.evaluate(()=>frames)
    if(second){
      const {samples,changes}=await page.evaluate(()=>finishWalk())
      save('changes',changes);wav('walk',samples)
      assert.deepEqual(changes.filter((v,i)=>i&&v[1]!==changes[i-1][1]).map(v=>v.slice(0,2)),[[17,.24],[94,.08]])
      assert.equal(changes[27][2],1);assert.equal(changes[103][2],1)
      for(const ch of samples)assert(ch.some(v=>Math.abs(v)>.001))
    }
    save('contacts',frames)
    console.log('contacts',frames.map(e=>[e.kind,e.frame]))
    assert.deepEqual(frames.filter(e=>e.kind==='foot').map(e=>e.frame),[15,28,41,66,79,91,104])
    assert.deepEqual(frames.filter(e=>e.kind==='tone-184').map(e=>e.frame),[17,94])
    await pose(O)
    await page.evaluate(()=>walk.audioQA.record())
    await page.keyboard.down('w');await page.evaluate(()=>walk.update(1/30));await page.keyboard.up('w')
    await page.evaluate(()=>{for(let i=0;i<15;i++)walk.update(1/30)})
    await pose(P);await pose(P)
    assert.equal(await page.evaluate(()=>walk.audioQA.trace().filter(e=>e.phase==='start'&&['tone-184','foot'].includes(e.kind)).length),0)
    if(second)await consumers(page,pose,O,P,save,wait)
    await checks(page,pose,O,P,save,wait,wav)
    assert.deepEqual(errors,[])
  }finally{try{await browser?.close()}finally{server.kill()}}
})

async function checks(page,pose,O,P,save,wait,wav){
  const state=target=>page.waitForFunction(t=>walk.sound.engine?.ctx.state===t,target,{timeout:2000})
  const click=()=>page.click('#audio')
  const ready=async()=>{
    await page.evaluate(()=>walk.sound.engine.ready)
    await state('running')
    assert.deepEqual(await page.evaluate(()=>{
      const e=walk.sound.engine
      return [[...e.layers.values()].filter(q=>q.started).length,Math.round(e.steps.duration*100)/100]
    }),[4,6])
  }
  const reset=()=>page.evaluate(()=>walk.audioQA.reset())
  await reset();await click();await ready();await pose(P)
  const audit=await page.evaluate(async()=>{
    const w=walk,e=w.sound.engine,a=w.sound.service,q=w.audioQA
    const {ear}=a.pose,at={...ear,x:ear.x+4}
    const driver={...at,id:1,rx:1,rz:0,velocity:1}
    const train={group:{visible:true},poses:[null,null,{...at}],state:{speed:1},rate:1,boarded:false}
    const wait=ms=>new Promise(done=>setTimeout(done,ms))
    e.road(w.p,0,{visible:[]},false,true);e.train(w.p,0,{trains:[]},true)
    q.record()
    const split=e.ctx.createChannelSplitter(2)
    e.output.connect(split)
    const meters=[0,1].map(i=>{
      const meter=e.ctx.createAnalyser()
      meter.fftSize=4096
      split.connect(meter,i)
      return meter
    })
    const samples=[[],[]]
    const sample=()=>meters.forEach((m,i)=>{
      const data=new Float32Array(4096)
      m.getFloatTimeDomainData(data);samples[i].push(...data)
    })
    const start=e.ctx.currentTime
    const until=async s=>{while(e.ctx.currentTime-start<s)await wait(5)}
    await until(1)
    e.road(w.p,0,{visible:[driver]},false,true)
    await until(1.2);sample();await until(1.25);driver.x+=.25;e.road(w.p,0,{visible:[driver]},false,false)
    e.road(w.p,0,{visible:[]},false,true)
    await until(2);e.train(w.p,0,{trains:[train]},true)
    await until(2.2);sample();await until(2.25);train.poses[2].x+=.25;e.train(w.p,0,{trains:[train]},false)
    e.train(w.p,0,{trains:[]},true)
    await until(3);const stop=e.ring(at)
    await until(3.1);stop();sample()
    await until(4);e.piano(440,.1,.25,0,at,'effects')
    await until(4.2);sample()
    await until(5);e.picnic(0,2,{x:ear.x+1,y:w.p.y+1,z:ear.z})
    await until(5.2);sample()
    await until(6);e.weather(1,false)
    await until(6.2);sample()
    await until(7);e.transit()
    await until(7.2);sample()
    await until(8);e.elevator(true)
    await until(8.3)
    sample();split.disconnect();e.output.disconnect(split)
    window.samples=samples
    return q.trace()
  })
  const samples=await page.evaluate(()=>window.samples)
  for(const ch of samples)assert(ch.every(Number.isFinite)&&ch.some(v=>Math.abs(v)>.00056))
  wav('routes',samples)
  save('migration',audit)
  const starts=audit.filter(e=>e.phase==='start')
  console.log('migration',starts.map(e=>[e.kind,e.bus]))
  assert.deepEqual(starts.map(e=>e.bus),['vehicles','vehicles','effects','effects','music','ambience','interface','interface','effects','effects'])
  const bell=audit.filter(e=>e.kind==='bell')
  assert(bell.at(-1).phase==='end'&&bell.at(-1).time-bell[0].time<=.121)
  await pose(O)
  await page.evaluate(()=>{document.exitPointerLock();window.original=walk.sound.engine.ctx})
  await page.locator('#audio').hover()
  await page.mouse.down();await wait(67)
  assert(await page.evaluate(()=>walk.sound.enabled))
  await page.mouse.up();await state('suspended')
  assert.equal(await page.locator('#audio').getAttribute('aria-pressed'),'false')
  assert.equal(await page.evaluate(()=>document.activeElement.id),'scene')
  await wait(265);await click();await ready();await wait(500)
  await page.keyboard.press('m');await state('suspended');await wait(335)
  await page.keyboard.press('Escape');await ready()
  assert(await page.evaluate(()=>walk.sound.engine.ctx===original))
  await click();await wait(50);await click();await wait(250);await state('running')
  const gate=await page.evaluate(async()=>{
    const e=walk.sound.engine,a=walk.audioQA
    a.record()
    const active=[]
    e.tone(123,.1,.2,.5)
    for(const event of ['blur','hide','focus','show']){
      if(event==='blur'||event==='focus')window.dispatchEvent(new Event(event))
      else{
        Object.defineProperty(document,'hidden',{configurable:true,value:event==='hide'})
        document.dispatchEvent(new Event('visibilitychange'))
      }
      active.push(e.active)
      await new Promise(done=>setTimeout(done,100))
    }
    delete document.hidden
    await new Promise(done=>setTimeout(done,200))
    return [active,a.trace().filter(e=>e.kind==='tone-123').length]
  })
  assert.deepEqual(gate,[[false,false,false,true],0])
  const session=await page.context().newCDPSession(page)
  const box=await page.locator('#audio').boundingBox()
  const touch=type=>session.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchStart'?[{x:box.x+box.width/2,y:box.y+box.height/2}]:[]})
  await session.send('Emulation.setTouchEmulationEnabled',{enabled:true})
  await touch('touchStart');await touch('touchCancel');await wait(200)
  assert(await page.evaluate(()=>walk.sound.enabled))
  await touch('touchStart');await touch('touchEnd');await state('suspended')
  await session.send('Emulation.setTouchEmulationEnabled',{enabled:false})
  await click();await ready()
  console.log('controls passed')
  await pose(P)
  for(const fault of ['hall','decode','stall','denied','constructor','late success','late failure']){
    await reset()
    await page.evaluate(fault=>{
      const Native=window.AudioContext,Offline=window.OfflineAudioContext,request=window.fetch,timeout=window.setTimeout
      const contexts=[]
      window.contexts=contexts
      window.AudioContext=class extends Native{
        constructor(){
          if(fault==='constructor')throw Error('unsupported')
          super();contexts.push(this)
        }
        resume(){return fault==='denied'?Promise.reject(Error('denied')):super.resume()}
      }
      window.OfflineAudioContext=class extends Offline{
        decodeAudioData(b){return fault==='decode'&&window.feetBytes===b.byteLength?Promise.reject(Error('invalid')):super.decodeAudioData(b)}
      }
      window.fetch=async(url,...args)=>{
        if(String(url).endsWith('feet.mp3')&&fault==='decode'){
          const response=await request(url,...args)
          window.feetBytes=(await response.clone().arrayBuffer()).byteLength
          return response
        }
        if(!String(url).endsWith('hall.mp3'))return request(url,...args)
        if(fault==='hall')return new Response('',{status:404})
        if(fault==='stall'||fault.startsWith('late'))return new Promise((yes,no)=>{
          window.finish=()=>fault==='late failure'?no(Error('stale')):yes(request(url))
        })
        return request(url,...args)
      }
      if(fault==='stall')window.setTimeout=(fn,ms,...args)=>timeout(fn,ms===15000?150:ms,...args)
      window.restore=()=>{window.fetch=request;window.AudioContext=Native;window.OfflineAudioContext=Offline;window.setTimeout=timeout}
    },fault)
    await click()
    if(fault.startsWith('late')){
      await wait(100);await page.evaluate(()=>{walk.things.stop();restore()})
      await wait(100);await page.evaluate(()=>walk.things.restart())
      await ready()
      await page.evaluate(()=>{window.fresh=walk.sound.engine;finish()})
      await wait(200)
      assert(await page.evaluate(()=>walk.sound.engine===fresh&&walk.sound.enabled))
    }else{
      await page.waitForFunction(()=>!walk.sound.enabled&&!walk.sound.engine,null,{timeout:3000})
      await page.evaluate(()=>{restore();walk.update(1/30);walk.render()})
      await click();await ready()
    }
    assert(await page.evaluate(()=>contexts.every(c=>c.state==='closed')))
    console.log(fault,'recovered')
  }
  const clips=await page.evaluate(async()=>{
    const a=walk.sound.service,c=walk.sound.engine.ctx
    let finish,starts=0,offset
    const b=c.createBuffer(1,2*c.sampleRate,c.sampleRate)
    const h=a.register('probe','pending',{asset:async()=>new Promise(done=>finish=done)})
    await Promise.resolve()
    const raw=AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start=function(...args){starts++;offset=args[1];return raw.apply(this,args)}
    try{
      h.start({loop:true});h.stop();finish(b);await h.ready
      const stopped=starts
      h.start({loop:true,programme:()=>5})
      let errors=0
      for(const [key,opts] of [['pending',{}],['nan',{point:{x:NaN,y:0,z:0}}],['r',{r:0}],['R',{R:3}]]){
        try{a.register('probe',key,{asset:b,...opts})}catch{errors++}
      }
      h.dispose()
      return [stopped,starts,offset,errors]
    }finally{AudioBufferSourceNode.prototype.start=raw}
  })
  assert.deepEqual(clips,[0,1,1,4])
  const retries=await page.evaluate(async()=>{
    const a=walk.sound.service,c=walk.sound.engine.ctx
    let attempts=0
    const asset=async()=>{
      if(!attempts++)throw Error('optional')
      return c.createBuffer(1,48,c.sampleRate)
    }
    const h=a.register('probe','retry',{asset})
    const other=a.register('probe','duplicate',{asset})
    const result=await Promise.allSettled([h.ready,other.ready])
    h.retry();other.retry();await Promise.all([h.ready,other.ready])
    h.dispose();other.dispose()
    return [attempts,...result.map(v=>v.status)]
  })
  assert.deepEqual(retries,[2,'rejected','rejected'])
  await pose(O)
  const pool=await page.evaluate(()=>walk.mixQA.standalone(async()=>{
    const a=walk.sound.service,c=walk.sound.engine.ctx
    const leases=['road','rail','footsteps','beds'].map(f=>a.replace(f))
    const wait=ms=>new Promise(done=>setTimeout(done,ms))
    await wait(50)
    const base=a.stats().handles
    const buf=c.createBuffer(1,c.sampleRate*2,c.sampleRate)
    a.batching=true
    const handles=Array.from({length:256},(_,i)=>{
      const h=a.register('point',String(i).padStart(3,'0'),{asset:buf,point:a.pose.ear,priority:i===255?1:0})
      h.start({loop:true});return h
    })
    a.commit(a.pose)
    const read=()=>a.stats().active.sort()
    const full=read()
    await wait(100)
    const remove=a.setPolicy(list=>list.slice(0,32).map(v=>v.id))
    await wait(100);const reduced=read()
    await wait(100);remove();const restored=read()
    await wait(100);for(const h of handles)h.dispose()
    await wait(100);const remaining=a.stats().handles-base
    for(const remove of leases)remove()
    return {full,reduced,restored,remaining}
  }))
  const wanted=n=>[...Array.from({length:n-1},(_,i)=>String(i).padStart(3,'0')),'255']
  save('pool',pool)
  assert.deepEqual(pool.full,wanted(48));assert.deepEqual(pool.reduced,wanted(32))
  assert.deepEqual(pool.restored,pool.full);assert.equal(pool.remaining,0)
  console.log('admission and recovery passed')
}

async function acoustics(page,name,snap,wav,save,near){
  const render=(mode,path,hz)=>page.evaluate(([mode,path,hz])=>walk.audioQA.acousticRender(mode,walk.audioQA.zone(),path,hz),[mode,path,hz])
  const outdoor=name==='O'
  if(outdoor){
    await page.evaluate(()=>{
      h.dispose()
      const a=walk.sound.service,c=walk.sound.engine.ctx
      window.atDoor={x:-14.561387271,y:8.363,z:48.11222996}
      const buf=c.createBuffer(1,c.sampleRate,c.sampleRate)
      buf.getChannelData(0).forEach((_,i,d)=>d[i]=.1*Math.sin(i*1000*Math.PI/c.sampleRate))
      walk.audioQA.record()
      window.probe=a.register('door','bell',{point:atDoor,asset:buf,send:0});probe.start({loop:true})
    })
    const path=[]
    for(const [i,target] of [1,.5,0,1].entries()){
      const step=await page.evaluate(target=>{
        const q=walk.audioQA,panels=q.door(target===1,target===.5?.5/3.9:1)
        return {panels,s:q.geometry(atDoor),events:q.trace().filter(e=>e.owner==='door')}
      },target)
      console.log('door',step.panels,step.s);save('door'+i,step)
      await snap('door'+i)
      near(step.panels[0],target);near(step.s,(1-target)/2)
      assert.equal(step.events.filter(e=>e.phase==='start').length,1)
      near(step.events.at(-1).gain,4**-step.s)
      path.push(step.s)
    }
    await page.evaluate(()=>probe.dispose())
    const losses=[]
    for(const hz of [500,8000]){
      const {samples,expected}=await render('filter',path,hz)
      wav('filter'+hz,samples)
      losses.push(Math.hypot(...expected[2]))
      for(let j=0;j<4;j++)for(const [k,fn] of [Math.sin,Math.cos].entries()){
        const start=j*9600+1920
        let sum=0
        for(let i=start;i<start+1920;i++)sum+=samples[1][i]*fn(2*Math.PI*hz*i/48000)
        near(sum/96,expected[j][k],.005)
      }
    }
    assert(losses[1]<losses[0])
  }else{
    const fixture=await page.evaluate(()=>{
      const q=walk.audioQA,g=q.isolated(),p=walk.sound.service.pose.ear
      const square=d=>[[-d,-d],[d,-d],[d,d],[-d,d]].map(([x,z])=>({x:p.x+x,y:11.162,z:p.z+z}))
      const up={...p,y:p.y+4},east={...p,x:p.x+4},results=[]
      const floor={polygon:square(1)},span={a:{...p,x:p.x+2,z:p.z-1},b:{...p,x:p.x+2,z:p.z+1},base:p.y-1,top:p.y+1,radius:.1}
      function sample(point,shape,kind,reverse=false,copies=1){
        g.rebuild(Array.from({length:copies},()=>({shape,material:{kind}})))
        results.push(q.inject(point).gain*4**-(reverse?g.trace(point,p):g.trace(p,point)))
      }
      sample(up,floor,'floor');sample(up,{...floor,holes:[square(.25)]},'floor');sample(up,floor,'floor',true)
      for(const kind of ['glass','solid door','wall'])sample(east,span,kind)
      sample(east,span,'wall',false,2);sample(east,span,'opening')
      sample(east,{...span,base:p.y+.01},'wall');sample(p,span,'wall')
      return results
    })
    save('geometry',fixture)
    ;[.125,.5,.125,.25,.1767766953,.125,.125,.5,.5,1].forEach((v,i)=>near(fixture[i],v))
    const stack=await page.evaluate(()=>walk.sound.service.geometry.plates(walk.rooms.active.l).map(p=>p.y))
    console.log('stack',stack);save('stack',stack)
    for(const y of [6.788,11.162])assert(stack.some(v=>Math.abs(y-v)<1e-5))
  }
  for(const mode of outdoor?['pulse','interface','zone','recover']:['pulse','interface','mute']){
    const {samples:[l,r],weights}=await render(mode)
    wav(name+mode,[l,r])
    assert(l.every(x=>Math.abs(x)<1e-6))
    const zone=mode==='zone',start=zone||mode==='recover'?33600:0
    if(weights.length)weights.forEach((v,i)=>near(v,[0,.5,.25,0][i]))
    const tap=zone?480:outdoor?1536:768,n=zone?19200:outdoor?11520:43200
    let seed=836005
    for(let i=0;i<r.length;i++){
      const j=i-start-tap
      let v=i===start?1:0
      if(j>=0&&j<=n&&mode!=='interface'){
        if(j)seed=(Math.imul(seed,1664525)+1013904223)>>>0
        v=(zone?.2:outdoor?.08:.24)*10**(-3*j/n)*(j?(seed<2147483648?.025:-.025):1)
      }
      if(mode==='mute'&&i>=4800)v*=Math.max(0,1-(i-4800)/960)
      near(r[i],v,1e-6)
    }
  }
  const bench=await page.evaluate(()=>walk.audioQA.spatialBench())
  console.log('spatial',name,bench.times);save(name+'-spatial',bench)
  assert(bench.median<1000);assert.equal(bench.remaining,0)
  assert.deepEqual(bench.active,Array.from({length:48},(_,i)=>String(i).padStart(3,'0')))
  const {samples}=await render('pool')
  wav(name+'-pool',samples)
  for(const ch of samples)assert(ch.length===96000&&ch.some(v=>v)&&ch.every(v=>Number.isFinite(v)&&Math.abs(v)<=1))
}

async function consumers(page,pose,O,P,save,wait){
  const {load}=await import('../../world/wishlist.mjs')
  const ids=load().filter(i=>i.deps.includes('audio-system')).map(i=>i.id)
  assert(ids.length>=19)
  await pose(O)
  const live=await page.evaluate(ids=>walk.mixQA.standalone(async()=>{
    const {plan,sound}=walk,a=sound.service,c=sound.engine.ctx,{data}=plan
    const counts=[plan.layouts.length,...['road','stream'].map(t=>data.streets.filter(s=>s.type===t).length),data.areas.filter(s=>s.type==='water').length]
    const check=v=>{if(!v)throw Error('consumer failed '+id)}
    let id='inventory'
    for(const l of plan.layouts)check(a.geometry.plates(l).length)
    for(const s of [...data.streets,...data.areas]){
      if(!['road','stream','water'].includes(s.type))continue
      const field=s.type==='road'?sound.field.streets:sound.field.streams
      check(field.grid.at(...s.p[0])?.some(e=>e.a===s.p[0]||e.b===s.p[0]))
    }
    const base=a.stats().handles,asset=c.createBuffer(1,c.sampleRate*2,c.sampleRate)
    const point={...a.pose.ear},b={...point,x:point.x+1},shape={a:point,b,radius:.1,base:point.y-1,top:point.y+1}
    for(id of ids){
      const cleanup=[],events=[]
      const on=a.observe(e=>{if(e.owner===id)events.push(e)})
      const has=s=>id.includes(s)
      const studio=has('studios')||has('rigs')
      if(studio||has('breakable')){
        const pane=a.surface(id,'pane',shape,{kind:'glass'})
        pane.update(shape,{kind:studio?'glass':'opening'})
        if(!studio)pane.remove()
        cleanup.push(pane.remove)
      }
      if(studio||has('profiles')){
        cleanup.push(a.profile(id,'booth',()=>true,{delay:.01,decay:.4,wet:.2,priority:2}))
        check(a.response().wet===.2)
      }
      if(has('mix')){
        cleanup.push(a.setPolicy(list=>list.slice(0,32).map(v=>v.id)))
        check(a.setBus('effects',.8,.5,.5));check(a.setBus('effects',1))
      }
      if(has('ambience'))cleanup.push(a.replace('beds'))
      if(has('vehicle'))cleanup.push(a.replace('road'),a.replace('rail'))
      const speech=has('voice')||has('captions')
      const bus=speech?'speech':studio?'music':has('radio')?'radio':has('vehicle')?'vehicles':has('ambience')?'ambience':'effects'
      const shot=has('impact')||has('footstep')||has('ground')||has('breakable')||has('gunfire')
      const count=studio||has('ambience')||has('impact')||has('gunfire')||has('asset')?2:1
      for(let j=0;j<count;j++){
        const bed=has('ambience')&&!j
        const h=a.register(id,'fixture'+j,{asset:has('asset')&&j?async()=>asset:asset,bus,bed,point:bed?undefined:point,speaker:speech?'fixture':undefined,kind:'variant'+j})
        await h.ready
        check(h.start({loop:!shot||has('impact')&&!!j,delay:has('gunfire')&&j?.01:0,programme:studio||has('radio')?()=>5:undefined}))
        if(has('gunfire')&&j)await new Promise(r=>setTimeout(r,40))
        if(!bed)check(h.move(b))
        check(h.setGain(.7))
        cleanup.push(()=>{h.stop();h.dispose()})
      }
      for(const f of cleanup.reverse())f()
      on()
      check(events.filter(e=>e.phase==='start').length===count&&events.filter(e=>e.phase==='end').length===count)
      if(speech)check(events.some(e=>e.phase==='update'&&e.speaker==='fixture'&&e.position.x===b.x))
      check(a.stats().handles===base&&!a.surfaces.size&&!a.zones.size&&!a.leases.size&&!a.selector)
    }
    return {counts,ids,loaded:plan.layouts.map(l=>l.b.id)}
  }),ids)
  // The streaming plan now contains the resident squares only. Keep testing
  // their live plates above, and apply the original city-wide threshold to
  // every layout of the complete campus using the same production query.
  const {plan}=await import('../../../tests/world.mjs')
  const {Geometry}=await import('../../../src/things/audio-system/geometry.ts')
  const geometry=new Geometry(),inventory=new Set(plan.layouts.map(l=>l.b.id))
  for(const layout of plan.layouts)assert(geometry.plates(layout).length)
  assert(live.loaded.length>0&&live.loaded.every(id=>inventory.has(id)))
  const result={ids,counts:[plan.layouts.length,...live.counts.slice(1)],resident:live.counts[0],loaded:live.loaded}
  save('inventory',result);console.log('coverage',result.counts,ids.length)
  for(const [i,n] of [2391,633,27,54].entries())assert(result.counts[i]>=n)
  for(const success of [true,false]){
    await pose(O)
    await page.evaluate(()=>{
      const a=walk.sound.service,c=walk.sound.engine.ctx
      window.placeEvents=[]
      window.bad=a.observe(()=>{throw Error('observer')})
      window.good=a.observe(e=>{if(e.owner==='location'||e.kind==='tone-184')placeEvents.push(e)})
      window.place=key=>a.register('location',key,{point:a.pose.ear,asset:c.createBuffer(1,c.sampleRate*2,c.sampleRate)})
      window.loop=place('loop');window.later=place('later')
      loop.start({loop:true});later.start({delay:1})
    })
    await wait(100);await page.evaluate(()=>walk.sound.service.travel(true))
    await wait(1100)
    if(success){
      await page.evaluate(()=>{loop.dispose();later.dispose()})
      await pose(P)
    }
    const arrival=await page.evaluate(()=>{
      const a=walk.sound.service
      a.travel(false)
      return [a.response().wet,a.stats().active.includes('loop'),a.graph.weight(a.response(),walk.sound.engine.ctx.currentTime)]
    })
    assert.deepEqual(arrival,[success?.24:.08,!success,1])
    if(success){await wait(300);await pose(O);await page.evaluate(()=>{window.loop=place('loop');loop.start({loop:true})})}
    const events=await page.evaluate(()=>{loop.dispose();later.dispose();bad();good();return placeEvents})
    save('transfer-'+success,events)
    assert.deepEqual(events.map(e=>[e.key,e.phase]),['start','end','start','end'].map(s=>['loop',s]))
  }
}
