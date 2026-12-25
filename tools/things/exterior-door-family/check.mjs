// Run with Node 24 from source, passing an empty evidence directory outside source.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {close,twice} from './audit.mjs'

const visits=[
  ['house',220675428,-626.195355,705.733436,-.587558,.095,-625.50,704.96],
  ['garage',220675428,-624.206,711.227,-.587558,.04,-621.046,707.925],
  ['lobby',202840540,596.398,-389.683,2.032087,.04,592.281,-388.530],
  ['shop',2100280106,505.5,-601.5,-1.074,-.08,510.272,-600.963],
  ['tracks',43250619,4.58,107.22,-2.682063,.04,5.488,111.527]
]
const commercial=process.argv[2]==='2'
const breach=process.argv[2]==='3'
const coverage=process.argv[2]==='4'
assert(coverage||breach||commercial||process.argv[2]==='1')
const dir=resolve(process.argv[3])
assert(dir!==process.cwd()&&!dir.startsWith(process.cwd()+sep))
mkdirSync(dir)
const output=(name,row)=>writeFileSync(resolve(dir,name+'.json'),JSON.stringify(row,null,2)+'\n')
const smoke=process.env.HOME_DOOR_SMOKE==='1'
if(!coverage&&!smoke&&!commercial&&!breach)output('stock',twice())
const utc='2026-10-06T17:00:00Z'
await withViewBuild(dir,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
    {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({executablePath:chromium.executablePath(),headless:true,
      args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
    const errors=[]
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
    page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,500))})
    await page.clock.setFixedTime(new Date(utc))
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(utc),report:null}}))
    await page.addInitScript(()=>{
      window.__take=true
      let seed=12345
      Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
      const watch=new MutationObserver(()=>{
        if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watch.disconnect()}
      })
      watch.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
    })
    async function load(reload=false){
      if(reload)await page.reload({timeout:360000})
      else await page.goto(url,{timeout:360000})
      await page.waitForFunction(()=>{
        if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
        return window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&
          +getComputedStyle(document.querySelector('#loading')).opacity===0
      },null,{timeout:360000})
      await page.evaluate(utc=>walk.clockQA.pin(Date.parse(utc),'Clear'),utc)
      // Exercise the real AudioContext and effects bus while keeping the
      // browser process muted at the device boundary.
      if(!smoke){
        await page.evaluate(async()=>{
          if(!walk.sound.enabled)document.querySelector('#audio').click()
          await walk.sound.engine.ready
          if(!walk.sound.engine.active)throw Error('Game mixer unavailable')
        })
      }
    }
    await load()
    const selected=process.env.HOME_DOOR_CASES?.split(',')
    const include=name=>!selected||selected.includes(name)
    const pictures=process.env.HOME_DOOR_IMAGES?.split(',')
    const trace={}
    async function run(...args){
      let timer
      try{return await Promise.race([page.evaluate(...args),new Promise((_,reject)=>{
        timer=setTimeout(()=>reject(Error('Home replay stalled')),360000)
      })])}finally{clearTimeout(timer)}
    }
    const call=(method,...args)=>run(([name,...args])=>exteriorDoorsQA[name](...args),[method,...args])
    const visit=async(index,input)=>{
      const row=await run(async({v,input})=>{
        const [name,id,x,z,yaw,pitch]=v
        if(!window.exteriorDoorsQA)throw Error('Missing service '+JSON.stringify(walk.things.trace().filter(t=>t.error)))
        exteriorDoorsQA.restore()
        walk.waterloo.set({sky:'Clear',minute:780})
        if(!await walk.go(x,z,yaw,pitch))throw Error('Failed travel '+name)
        walk.chase.distance=2.7;walk.chase.place(yaw,pitch);walk.update(0,true)
        const {y,blocked,inside,wet}=walk.info()
        const l=walk.plan.layouts.find(l=>l.b.id===id)
        const model=walk.arch.live.get(l)
        const arrival={x:walk.p.x,y,z:walk.p.z,blocked,inside:!!inside,wet,near:model?.near,
          sky:walk.waterloo.value.sky,minute:walk.waterloo.value.minute,panels:model?.panels.map(p=>[p.width,p.parts?.length,p.open])}
        if(!input)return {arrival}
        const owner='exterior-door-family'
        await capture.prepare({[owner]:{...input,visit:name}},12345)
        await capture.ready([owner+'/stock'])
        if(capture.target(owner+'/grip').length!==3)throw Error('Unresolved grip')
        return {arrival,start:exteriorDoorsQA.inspect()}
      },{v:visits[index],input})
      console.log('arrival',visits[index][0],row.arrival.y,row.start?.control??'-')
      const a=row.arrival
      assert.equal(a.sky,'Clear');assert.equal(a.minute,780)
      assert.ok(a.near&&!a.inside&&!a.blocked&&!a.wet,JSON.stringify(a))
      assert(Math.abs(a.y-[6.015514,5.719270,10.811400,13.85,5.345][index])<.001)
      assert(Math.hypot(a.x-visits[index][2],a.z-visits[index][3])<.001)
      if(index===3)assert.deepEqual(a.panels,[[1.261,1,0]])
      if(index===4)assert(a.panels.some(([w,n])=>w===4.333&&n===4))
      return row
    }
    const save=async(label,index,extra=false)=>{
      if(smoke||pictures&&!pictures.includes(label))return
      const shots=await run(({v,extra,label})=>{
        const [,id,,,yaw,,x,z]=v,cam=walk.chase.camera,copy=cam.clone()
        const l=walk.plan.layouts.find(l=>l.b.id===id),rows={}
        try{
          for(const kind of ['chase','wide',...extra?['close']:[],...['tap-contact','wood-forced','steel-forced','wood-failing'].includes(label)?['grip','detail','context']:[],
            ...['sectional-half','sectional-clear','rolling-half','lobby-open','exit-zero'].includes(label)?['inside']:[]]){
            cam.copy(copy)
            if(kind==='wide'){
              cam.position.set(x+12*Math.sin(yaw),l.b.base+5,z+12*Math.cos(yaw))
              cam.lookAt(x,l.b.base+1.2,z)
            }else if(kind==='inside'){
              const y=exteriorDoorsQA.inspect().frame.y
              const u=-1.38,d=-3.75
              cam.position.set(x+d*Math.sin(yaw)+u*Math.cos(yaw),y+1.24,z+d*Math.cos(yaw)-u*Math.sin(yaw))
              cam.lookAt(x-.43*Math.sin(yaw),y+1.47,z-.43*Math.cos(yaw))
            }else if(kind==='grip'||kind==='detail'||kind==='context'){
              const y=exteriorDoorsQA.inspect().frame.y
              const [u,d,h]=kind==='grip'?[1.42,1.05,1.32]:kind==='detail'?[1.03,1.46,1.36]:[2.85,5.6,1.7]
              cam.position.set(x+d*Math.sin(yaw)+u*Math.cos(yaw),y+h,z+d*Math.cos(yaw)-u*Math.sin(yaw))
              cam.lookAt(x+.18*Math.cos(yaw),y+1.1,z-.18*Math.sin(yaw))
            }else if(kind==='close'){
              const y=exteriorDoorsQA.inspect().frame.y
              const u=1.05,d=2.2
              cam.position.set(x+d*Math.sin(yaw)+u*Math.cos(yaw),y+1.37,z+d*Math.cos(yaw)-u*Math.sin(yaw))
              cam.lookAt(x,y+1.10,z)
            }
            cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
            const start=performance.now()
            walk.render()
            const gl=walk.renderer.getContext()
            gl.readPixels(480,270,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
            if(gl.isContextLost())throw Error('Lost context')
            const {calls,triangles}=walk.info()
            rows[kind]={ms:performance.now()-start,calls,triangles,eye:cam.position.toArray(),
              image:walk.renderer.domElement.toDataURL('image/jpeg',.94)}
          }
        }finally{cam.copy(copy);cam.updateMatrixWorld(true)}
        return rows
      },{v:visits[index],extra,label})
      for(const [view,{image,...stats}] of Object.entries(shots)){
        const name=label+'-'+view
        writeFileSync(resolve(dir,name+'.jpg'),Buffer.from(image.split(',')[1],'base64'))
        trace[name]=stats
      }
    }
    const observed=async(label,time,index=0,extra=false)=>{
      const state=await call('advance',time)
      trace[label]=state;output('trace',trace)
      console.log(label,state.leaves.main.q,state.events.slice(-2).map(e=>e.event))
      await save(label,index,extra)
      return state
    }
    const press=async(down,touch=false)=>{
      if(!touch)return down?page.keyboard.down('e'):page.keyboard.up('e')
      await run(down=>{
        const b=document.querySelector('#act'),saved=b.setPointerCapture
        if(b.hidden&&down)throw Error('Unavailable touch prompt')
        try{
          b.setPointerCapture=()=>{}
          b.dispatchEvent(new PointerEvent(down?'pointerdown':'pointerup',{button:0,pointerId:17,pointerType:'touch',bubbles:true,cancelable:true}))
        }finally{b.setPointerCapture=saved}
      },down)
    }
    const count=(row,name)=>row.events.filter(e=>e.event===name||e.details.cue===name).length
    if(coverage){
      const {continuity}=await import('./continuity.mjs')
      await continuity({visit,visits,run,call,include,output,dir})
      assert.deepEqual(errors,[]);return
    }
    if(breach){
      const {breaches}=await import('./breaches.mjs')
      await breaches({visit,call,run,observed,save,trace,output,include,smoke,page,load})
      assert.deepEqual(errors,[]);return
    }
    if(commercial){
      const {powered}=await import('./powered.mjs')
      await powered({visit,call,run,observed,save,trace,output,include,press,smoke})
      assert.deepEqual(errors,[]);return
    }
    if(include('host')){
      // Ordinary host frames exercise the installed controller, physics and
      // resolver together. No diagnostic clock stepping or forced fraction.
      trace.host=await visit(0,{actor:true,host:true})
      await press(true)
      await run(()=>{for(let i=0;i<3;i++)walk.update(1/60)})
      await press(false)
      trace.hostResult=await run(()=>{
        for(let i=0;i<54;i++)walk.update(1/60)
        return exteriorDoorsQA.inspect()
      })
      output('trace',trace)
      console.log('host',trace.hostResult.events.filter(e=>['begin','hand','commit','stopped'].includes(e.event)))
      close(trace.hostResult.leaves.main.q,1)
      assert.equal(count(trace.hostResult,'commit'),1)
      await save('host-result',0)
      await page.keyboard.down('w')
      try{
        trace.passage=await run(()=>{
          for(let i=0;i<43;i++)walk.update(1/60)
          return exteriorDoorsQA.inspect()
        })
      }finally{await page.keyboard.up('w')}
      output('trace',trace)
      console.log('passage',trace.passage.u,trace.passage.v,trace.passage.grounded)
      await save('passage',0)
      assert(trace.passage.grounded&&trace.passage.v<-.3)
      await visit(0,{actor:true,host:true})
      await page.keyboard.down('w')
      try{
        trace.closedWalk=await run(()=>{
          for(let i=0;i<43;i++)walk.update(1/60)
          return exteriorDoorsQA.inspect()
        })
      }finally{await page.keyboard.up('w')}
      output('trace',trace)
      console.log('closed walk',trace.closedWalk.u,trace.closedWalk.v,trace.closedWalk.grounded)
      await save('closed-walk',0)
      assert(trace.closedWalk.grounded&&trace.closedWalk.v>=.29&&trace.closedWalk.v<.38)
    }
    for(const name of ['tap','hold','touch','locked','focus','partition']){
      if(!include(name))continue
      const locked=name==='locked',touch=name==='touch'
      const row=trace[name]=await visit(0,{actor:true,stock:locked?'steel':'wood',locked})
      output('trace',trace)
      assert.equal(row.start.control,'Push',JSON.stringify(row.start))
      if(name==='tap'&&!smoke)await run(()=>walk.audioQA.record())
      const closed=await call('probe')
      assert(!closed.clear&&closed.grid&&closed.solver.length,JSON.stringify(closed))
      await save(name+'-zero',0,name==='tap')
      const attempt=async(t,retry=false)=>{
        const label=name+(retry?'-retry':'')
        await press(true,touch)
        if(name!=='hold'){await call('advance',t+.05);await press(false,touch)}
        if(!retry&&name==='focus'){await call('advance',.20);await call('fault','blur')}
        if(!retry&&name==='partition'){await call('advance',.29);await call('fault','partition')}
        const contact=await observed(label+'-contact',t+.30,0,label==='tap')
        close(contact.leaves.main.q,0)
        if(!retry&&(locked||name==='focus'||name==='partition')){
          const stop=await observed(name+'-stopped',1.2)
          close(stop.leaves.main.q,0)
          assert.equal(count(stop,locked?'rattle':name==='focus'?'cancel':'miss'),1,JSON.stringify(stop.events))
          await call('fault',locked?'unlock':name==='focus'?'focus':'clear')
          await call('aim')
          return attempt(1.2,true)
        }
        const half=await observed(label+'-half',t+.54)
        close(half.leaves.main.angle,.7655)
        const stop=await observed(label+'-open',t+.78)
        close(stop.leaves.main.angle,1.531);close(stop.leaves.main.provider,1)
        if(name==='hold'){await call('advance',1);await press(false)}
        assert.equal(count(stop,'latch'),1)
        assert.equal(count(stop,'commit'),locked?2:1)
        assert.equal(count(stop,'motion'),1)
        const probe=await call('probe')
        assert(probe.clear&&!probe.grid&&!probe.solver.length,JSON.stringify(probe))
        await call('advance',t+1.1)
      }
      await attempt(0)
      if(name==='tap'&&!smoke){
        trace.audio=await run(()=>walk.audioQA.trace().filter(e=>e.owner==='exterior-door-family'))
        output('audio',trace.audio)
        const effects=phase=>trace.audio.filter(e=>e.phase===phase).map(e=>[e.bus,JSON.parse(e.key).at(-2)])
        console.log('effects',effects('start'))
        assert.deepEqual(effects('start'),[['effects','latch'],['effects','motion']])
        assert.deepEqual(effects('end').sort(),effects('start').sort())
      }
      if(name==='tap'&&include('cost')&&!smoke){
        trace.cost=await run(()=>{
          const gl=walk.renderer.getContext(),pixel=new Uint8Array(4)
          const result=[],models=exteriorDoorsQA.shell()
          function render(enabled){
            for(const model of models)model.visible=enabled
            const start=performance.now()
            walk.render()
            gl.readPixels(480,270,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
            const ms=performance.now()-start
            const {calls,triangles}=walk.info()
            return {calls,triangles,ms}
          }
          try{
            for(let i=-5;i<20;i++){
              const pair=i%2?[render(true),render(false)].reverse():[render(false),render(true)]
              if(i>=0)result.push(pair)
            }
            return result
          }finally{for(const model of models)model.visible=true}
        })
        output('cost',trace.cost)
      }
    }
    if(include('extras')){
      for(const insert of ['diamond','rectangle']){
        const screen=insert==='diamond'
        trace[insert]=await visit(0,{hand:-1,insert,screen,sides:1,head:true,paint:3})
        await save(insert+'-zero',0,true)
        const name=screen?'storm':'main'
        assert.equal((await call('contact',name)).status,'committed')
        close((await observed(insert+'-open',.48,0,true)).leaves[name].q,1)
      }
    }
    if(include('controls')){
      for(const [stock,socket] of [['wood','lock-out'],['patio','grip-out'],['french','grip-out'],['steel','grip-out']]){
        const storm=stock==='steel',index=stock==='wood'||storm?0:1
        await visit(index,{actor:true,stock,storm})
        const name=storm?'storm':'main'
        const row=trace['control-'+stock]=await call('aim',name,stock==='patio'?.19:stock==='wood'?-.25:-.19,.37,socket)
        console.log('control',stock,socket,row.control)
        await press(true)
        await call('advance',.05)
        await press(false)
        const result=trace['control-result-'+stock]=await call('advance',.30)
        assert.equal(row.control,{wood:'Turn lock',patio:'Slide',french:'Push',steel:'Pull'}[stock])
        const hand=result.events.find(e=>e.event==='hand')?.details
        assert(hand?.clear&&hand.status==='fit'&&hand.error<=.005&&hand.angle<=.05236,JSON.stringify(hand))
        assert.equal(count(result,'commit'),1)
        if(stock==='wood')assert(result.leaves.main.locked)
        else assert.equal(result.leaves[name].target,1)
        output('trace',trace)
      }
    }
    for(const blocked of [false,true]){
      const label=blocked?'occupied':'storm'
      if(!include(label))continue
      trace[label]=await visit(0,{storm:true,sides:2,head:true})
      await save(label+'-zero',0,true)
      assert.equal((await call('contact','main','lock')).status,'refused')
      await call('contact','storm')
      await call('advance',.48)
      await call('contact','storm','hold')
      await observed(label+'-held',2)
      if(blocked)await call('occupancy',true)
      await call('contact','storm','release')
      if(blocked){
        const hit=await observed(label+'-blocked',5)
        assert.equal(hit.leaves.storm.blocked,'walker')
        await call('occupancy',false)
        const clear=await observed(label+'-cleared',7)
        close(clear.leaves.storm.q,hit.leaves.storm.q)
      }
      const seated=await observed(label+'-seated',blocked?8.2:5.2)
      close(seated.leaves.storm.q,0);assert.equal(count(seated,'slap'),1)
    }
    for(const hand of [1,-1])for(const stock of ['patio','french']){
      const label=stock+(hand>0?'-left':'-right')
      if(!include(stock))continue
      trace[label]=await visit(1,{stock,hand,grid:true})
      await save(label+'-zero',1,true)
      assert.equal((await call('contact')).status,'committed')
      if(stock==='patio'){
        const half=await observed(label+'-half',.42,1)
        close(half.leaves.main.distance,hand*.42)
        const end=await observed(label+'-open',.84,1,true)
        close(end.leaves.main.distance,hand*.84);close(end.leaves.surround.q,0)
        const probe=await call('probe',-.43*hand)
        assert(probe.clear&&!probe.grid&&!probe.solver.length,JSON.stringify(probe))
      }else{
        await observed(label+'-active',1,1)
        assert.equal((await call('contact','passive')).reason,'locked')
        await call('advance',2);assert.equal((await call('contact','passive','bolts')).status,'committed')
        await call('advance',3);assert.equal((await call('contact','passive')).status,'committed')
        const end=await observed(label+'-open',3.48,1,true)
        close(end.leaves.main.q,1);close(end.leaves.passive.q,1)
        await call('advance',4)
        assert.equal((await call('contact')).reason,'meeting edge')
      }
    }
    await call('restore');await call('restore')
    const final=trace.disposed=await call('registrations')
    assert.equal(final.banks,0);assert.equal(final.bodies,0)
    if(include('routes'))for(const index of [2,3,4]){
      const name=visits[index][0]
      trace[name]=await visit(index)
      await save(name,index)
    }
    output('trace',trace);assert.deepEqual(errors,[])
    console.log('passed',final)
  }finally{
    try{await browser?.close()}finally{server.kill()}
  }
})
