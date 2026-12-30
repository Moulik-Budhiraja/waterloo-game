import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {resolve,join,sep} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const n=Number(process.argv[2]),out=resolve(process.argv[3])
assert([0,1,2,3,4,34,5,6,56,78].includes(n)&&out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out,{recursive:true})
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chromium',timeout:90000,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    for(const mode of ['off','player','resident','interrupt']){
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:"America/Toronto",locale:"en-CA"})
    page.setDefaultTimeout(190000)
    const errors=[]
    page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text().slice(0,400))})
    page.on('pageerror',error=>{errors.push(String(error));console.error(error)})
    const clock=Date.parse('2026-10-07T02:00:00Z')
    await page.clock.setFixedTime(new Date(clock))
    await page.route('**/conditions',r=>r.fulfill({json:{clock,report:null,stale:false}}))
    await page.addInitScript(()=>{
     let seed=12345
     Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
     localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({minute:1320,sky:'Clear'}))
     const observer=new MutationObserver(()=>{
      if(document.body?.classList.contains('ready')&&window.walk){walk.freeze();observer.disconnect()}
     })
     observer.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
    })
    await page.goto(url,{waitUntil:'domcontentloaded',timeout:190000})
    await page.waitForFunction(()=>document.querySelector('#retry')?.hidden===false||window.walk?.shellQA&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    assert(await page.evaluate(()=>document.querySelector('#retry').hidden),'game failed to start')
    await page.waitForFunction(()=>walk.things.ready&&walk.furnitureQA)
    const setup=await page.evaluate(async()=>{
      const w=walk
      w.waterloo.set({sky:'Clear',minute:1320})
      await w.go(-392,73,0,.3)
      const l=w.plan.layouts.find(l=>l.b.ref==='RSH'),r=w.rooms.load(l,1)
      await r.ready
      w.rooms.enter(r)
      w.p.teleport(-392.5,r.y,73,.73463)
      w.update(0,true)
      return [l.b.id,r.level,r.y,w.waterloo.value.sky,w.waterloo.value.minute]
    })
    console.log(setup)
    assert.deepEqual(setup.slice(0,2),[440380006,1])
    assert.deepEqual(setup.slice(3),['Clear',1320])
    assert(Math.abs(setup[2]-3.099)<.001)
    await page.waitForFunction(()=>!!walk.scene.getObjectByName('WashPlate'))
    await page.evaluate(async()=>{await document.fonts.ready;await walk.materialQA.settled()})
    const first=await page.evaluate(async mode=>{
      const w=walk,f=w.furnitureQA
      f.reset()
      w.p.teleport(-379.511470,w.rooms.active.y,81.553753,-.836163)
      w.chase.place(-.836163,.23)
      w.update(0,true)
      await f.stage('switch')
      if(mode==='resident')f.actor()
      f.record()
      return {view:w.info(),state:f.snapshot()}
    },mode)
    const {x,y,z}=first.state.control
    assert(Math.hypot(x+379.196830,y-4.369,z-81.269539)<.001)
    assert(first.state.grounded&&!first.view.blocked&&!first.view.wet)
    if(mode!=='resident')assert.equal(first.state.winner,'Turn on')
    const records=[]
    async function take(ms,label){
      const rec=await page.evaluate(({ms,label})=>{
        const w=walk,f=w.furnitureQA,c=w.chase.camera
        f.advanceTo(ms)
        if(!label)return {state:f.snapshot()}
        f.record()
        const saved=c.clone(),views={},gl=w.renderer.getContext()
        for(const name of ['follow','wide']){
          if(name==='wide'){
            c.position.set(-382.157532,5.499,81.264962)
            c.lookAt(-378.769394,4.559,80.883438)
            c.fov=55;c.updateProjectionMatrix();c.updateMatrixWorld()
          }
          w.render();gl.finish()
          const times=[]
          for(let i=0;i<5;i++){
            const t=performance.now();w.render();times.push(performance.now()-t)
            gl.finish()
          }
          const {calls,triangles,textures}=w.info()
          views[name]={calls,triangles,textures,eye:c.position.toArray(),fov:c.fov,
            median:times.sort((a,b)=>a-b)[2],png:w.renderer.domElement.toDataURL().split(',')[1]}
        }
        c.copy(saved);c.updateMatrixWorld()
        return {label,state:f.snapshot(),views}
      },{ms,label})
      for(const [name,v] of Object.entries(rec.views??{})){
        writeFileSync(join(out,mode+'-'+label+'-'+name+'.png'),Buffer.from(v.png,'base64'))
        delete v.png
      }
      records.push(rec)
      writeFileSync(join(out,mode+'.json'),JSON.stringify({first,records},null,2))
      return rec.state
    }
    await take(0,'initial')
    if(n===78&&mode==='off'){
      await take(0,'paired')
      for(const k of ['follow','wide']){
        const [a,b]=records.map(r=>r.views[k])
        console.log('paired',k,a,b)
        assert.deepEqual([a.calls,a.triangles],[b.calls,b.triangles])
      }
    }
    await take(100)
    if(mode==='resident')await page.evaluate(()=>walk.furnitureQA.request())
    else await page.keyboard.down('e')
    await take(150)
    if(mode!=='resident')await page.keyboard.up('e')
    await take(200)
    if(mode==='interrupt')await page.keyboard.down('w')
    await take(250)
    if(mode==='interrupt')await page.keyboard.up('w')
    await take(549)
    await take(550)
    const end=await take(700,'end')
    console.log(mode,end.lit,end.trace.map(e=>[e.event,e.time]))
    assert.equal(end.lit,mode!=='interrupt')
    if(end.lit){
      await page.evaluate(()=>walk.furnitureQA.supply(false))
      const dark=await take(700,'cut')
      assert(dark.state.on&&!dark.lit)
      await page.evaluate(()=>walk.furnitureQA.supply(true))
      assert((await take(700,'restored')).lit)
    }

    if(mode==='off'){
      const revisions=[]
      for(const v of [false,false])revisions.push(await page.evaluate(v=>{const f=walk.furnitureQA;f.supply(v);return f.snapshot().state.revision},v))
      await take(800);await page.evaluate(()=>walk.furnitureQA.request());await take(850)
      revisions.push((await take(1250)).state.revision)
      await take(1400)
      await page.evaluate(()=>walk.furnitureQA.supply(true))
      const returned=await take(1400,'return')
      revisions.push(returned.state.revision)
      assert(!returned.lit)
      assert.deepEqual(revisions,[5,5,6,7]);console.log('off revisions',revisions)
      await page.evaluate(()=>walk.furnitureQA.reset())
      if(n===78)await coverage(page)
      for(const trial of n===78?[78,1]:n===34?[3,4]:n===56?[5,6]:[n])await trials(page,trial)
    }
    assert.deepEqual(errors,[])
    await page.context().close()
    }
  }finally{await browser?.close();server.kill()}
})
async function trials(page,n){
  const call=(method,...args)=>page.evaluate(([method,args])=>walk.utilitiesQA.active[method](...args),[method,args])
  const stage=(...args)=>page.evaluate(args=>walk.utilitiesQA.stage(...args),args)
  const advance=ms=>call('advanceTo',ms)
  const records=[]
  async function take(name,ms){
    await advance(ms)
    const [s,follow,wide,close]=await page.evaluate(compare=>{
      const q=walk.utilitiesQA.active,r=walk.renderer
      q.record()
      const follow=q.camera(r),wide=q.camera(r,true)
      if(compare)for(const tier of [0,1,2,3]){
        if(q.camera(r,false,tier)!==follow||q.camera(r,true,tier)!==wide)throw Error('Panel detail changed')
      }
      return [q.stats(),follow,wide,q.camera(r,'close')]
    },name==='tap0'||name==='tap550'||n>=3)
    for(const [view,bytes] of Object.entries({follow,wide,close}))writeFileSync(join(out,name+'-'+view+'.png'),Buffer.from(bytes,'base64'))
    records.push({name,...s})
    writeFileSync(join(out,'trace'+(n>=3?n:'')+'.json'),JSON.stringify(records,null,2))
    console.log(name,s.now,s.winner,s.lamp.cd,s.watts,s.events.map(e=>[e.event,e.time,e.detail]))
    return s
  }
  if(n===78){
    await stage('power','basement')
    const start=await take('basement',0)
    assert(start.state.climate.running)
    await advance(100);await page.keyboard.down('e');await advance(150);await page.keyboard.up('e')
    assert((await advance(549)).state.climate.running)
    const stopped=await take('shutdown',550)
    assert(!stopped.state.climate.running&&stopped.state.water.tank.enabled)
    await take('withdraw',700)
    await page.evaluate(()=>walk.utilitiesQA.reset())
    return
  }
  if(n===5||n===6){
    const L=60000000
    async function press(){
      await advance(100);await page.keyboard.down('e');await advance(150);await page.keyboard.up('e')
    }
    if(n===5){
      for(const model of ['electric-tank','gas-tank']){
        for(const pressure of [true,false]){
          const name=model+(pressure?'':'-dry')
          await stage('feed',model);await call('observe')
          await take(name+'0',0)
          await advance(100);await call('source','block',false)
          if(!pressure)await call('source','water',false)
          await take(name+'100',100)
          await advance(200)
          assert.equal((await call('hot',2*L)).hot,pressure?2*L:0)
          await take(name+'200',200)
          await advance(300);await call('source','block',true)
          const t=(await take(name+'300',300)).state.water.tank
          assert.equal(t.volume,150*L);assert.equal(t.hot,(pressure?148:150)*L)
          assert.equal((await take(name+'30300',30300)).state.water.tank.hot,(pressure&&model==='electric-tank'?149:150)*L)
        }
        await stage('feed',model);await take(model+'-valve',0);await advance(50)
        assert(await call('failure','vessel'));assert(!await call('failure','vessel'))
        await take(model+'-jet',50);await press()
        const r=await take(model+'-closed',550)
        assert(!r.state.water.tank.open);assert.equal(r.state.water.spilled,String(150.15*L))
        await advance(700);await call('checkpoint');await call('reload')
        assert.equal((await take(model+'-reload',700)).state.water.spilled,r.state.water.spilled)
      }
      await stage('wheel','boiler',19);await call('observe');await take('charged',0);await advance(200)
      assert(await call('breaches',[{room:'second',part:'radiator'},{room:'dry',part:'radiator'}]))
      assert.equal((await take('empty',200)).state.water.spilled,String(24*L))
      await advance(300)
      assert(!await call('repairLoop','dry','radiator',{committed:false,authorized:true,clear:true,cp:100}))
      const cancelled=await take('unrepaired',300)
      assert.equal(cancelled.watts,0)
      assert(cancelled.state.climate.zones.every(z=>z.failed.includes('radiator')))
      await stage('feed','electric-tank')
      await advance(50);await call('failure','vessel');await call('record')
      await press();await advance(200);await page.keyboard.down('w');await advance(250);await page.keyboard.up('w')
      const interrupted=await take('valve-cancel',700)
      assert(interrupted.state.water.tank.open)
      assert.equal(interrupted.state.water.spilled,String(150*L+650*18000))
      assert(interrupted.events.some(e=>e.event==='cancel'&&e.time===200))
    }else{
      let baseline
      for(const name of ['sump','remote','off-pump','float','wet']){
        await stage('pump-enable',name)
        if(name!=='off-pump')await call('observe')
        await call('source','block',false);await take(name+'0',0)
        if(name==='off-pump'){
          await press();assert(!(await take(name+'550',550)).state.water.pit.enabled);await take(name+'700',700)
        }
        if(name==='float'){await advance(550);await call('failure','float');await take(name+'550',550)}
        if(name==='remote'){
          await advance(1000);await call('unloaded',210000);await call('checkpoint');await call('reload')
        }else{
          const full=(await take(name+'-full',200000)).state.water
          assert.equal(full.pit.volume,60*L);assert.equal(full.spilled,'0')
          if(name==='wet'){
            assert.equal((await advance(201249)).state.switches.outlets.position,'closed')
            assert.equal((await take('trip-wet',201250)).state.switches.outlets.position,'tripped')
          }
        }
        const spill=(name==='remote'?await call('stats'):await take(name+'-spill',210000)).state.water
        assert.equal(spill.floor.volume,L)
        await call('liquid',0);await call('source','block',true)
        if(name==='remote')await call('unloaded',230000,true)
        const result=(await take(name+'-return',230000)).state.water
        assert.equal(result.floor.volume,.98*L)
        if(name==='sump')baseline=result
        if(name==='remote')assert.deepEqual(result,baseline)
        if(['off-pump','float'].includes(name)){assert.equal(result.pit.volume,60*L);continue}
        assert.equal(result.pit.volume,17*L)
        const low=(await take(name+'-low',233256)).state.water.pit
        assert(!low.running&&low.volume<=10*L&&low.volume>10*L-129000)
        if(name==='wet'){
          const dry=(await take('dried',1210000)).state
          assert.equal(dry.water.floor.volume,0);assert.equal(dry.switches.outlets.position,'tripped')
        }
      }
    }
    await page.evaluate(()=>walk.utilitiesQA.reset())
    return
  }
  if(n===3||n===4){
    async function tap(model,key,temperature,tag){
      console.log('stage',tag,await stage(key,model,temperature))
      await take(tag+'-0',0)
      await advance(100);await page.keyboard.down('e');await advance(150);await page.keyboard.up('e')
      const before=await advance(549)
      assert(!before.events.some(e=>e.event==='commit'))
      const result=await take(tag+'-550',550)
      assert.deepEqual(result.events.filter(e=>e.event==='commit').map(e=>e.time),[550])
      const end=await take(tag+'-700',700)
      assert.equal(end.events.at(-1).event,'finish')
      return result
    }
    if(n===3){
      const z=s=>s.state.climate.zones[0]
      for(const t of [20,22.5,23,21.5]){
        const r=await tap('furnace','plus',t,'raise'+t)
        assert.equal(z(r).target,22);assert.equal(r.watts,t<=21.5?500:0)
        assert.equal(records.at(-3).watts,t===20?500:0)
        if(t===20){
          const m=await take('minute',60000)
          assert.equal(z(m).temperature,20.1);assert.equal(m.state.energy,'30000000')
        }
        if(t===21.5){
          await call('fault','dry','return',true)
          assert.equal((await take('broken',700)).watts,0)
        }
      }
      for(const at of [200,551]){
        await stage('plus','furnace')
        await advance(100);await page.keyboard.down('e');await advance(150);await page.keyboard.up('e')
        await advance(at);await page.keyboard.down('w');await advance(at+50);await page.keyboard.up('w')
        await call('checkpoint');await call('reload')
        const stopped=await take('cancel'+at,800)
        assert.equal(stopped.events.at(-1).event,'cancel')
        assert.equal(z(stopped).target,at===200?21:22)
      }
      for(const model of ['strip','boiler']){
        await stage('plus',model);await call('observe')
        const watts=model==='strip'?1000:150
        assert.equal((await take(model+'-0',0)).watts,watts)
        for(const [ms,kind,on,w] of [[700,'electric',false,0],[800,'electric',true,watts],[900,'gas',false,model==='strip'?watts:0]]){
          await advance(ms);await call('source',kind,on)
          assert.equal((await take(model+ms,ms)).watts,w)
        }
      }
      for(const [m,k] of [['boiler','wheel'],['furnace','power'],['boiler','power']])
        assert.equal((await tap(m,k,20,m+k)).watts,0)
    }else{
      const r=await tap('strip','selector',24,'cool')
      assert.equal(r.watts,455)
      await call('checkpoint');await call('reload')
      const m=await take('cooled',60550)
      assert.equal(m.state.energy,'27300000')
      assert(Math.abs(m.state.climate.zones[0].temperature-23.9009167)<.0001)
      const png=await page.evaluate(()=>walk.utilitiesQA.active.camera(walk.renderer,'back'))
      writeFileSync(join(out,'rear.png'),Buffer.from(png,'base64'))
      await stage('selector','strip',24);await call('observe');await advance(100)
      for(const width of [584,585,800,914,915]){
        const f=await call('fitBay',{width})
        assert.equal(f?.wing,width>=585&&width<=914?(width-407)/2:undefined)
      }
      for(const p of [{sliding:false},{escape:true},{clear:false},{lead:2001}])assert(!await call('fitBay',p))
      const impact=await call('impact')
      console.log(impact)
      assert.deepEqual(impact.position,[0,1.1525,-.097]);assert.equal(impact.pairs.length,1)
    }
    await page.evaluate(()=>walk.utilitiesQA.reset())
    return
  }
  if(n!==2)for(const mode of ['tap','hold','touch','resident','interrupt','loss','glass','miss','after']){
    await stage('lights',mode)
    if(mode==='resident')await call('actor')
    await take(mode+'0',0)
    await advance(100)
    if(mode==='touch')await page.evaluate(()=>walk.controls.arbitration.edge('interact',true,'1','touch'))
    else if(mode==='resident')await call('request')
    else await page.keyboard.down('e')
    await advance(150)
    if(mode==='touch')await page.evaluate(()=>walk.controls.arbitration.edge('interact',false,'1','touch'))
    else if(!['hold','resident'].includes(mode))await page.keyboard.up('e')
    await advance(200)
    if(mode==='hold')await page.keyboard.down('e')
    if(mode==='interrupt'){await page.keyboard.down('w');await advance(250);await page.keyboard.up('w')}
    const pre=await advance(549)
    assert(pre.lamp.cd&&pre.watts===100)
    const at=await take(mode+'550',550)
    if(mode==='after'){await advance(551);await page.keyboard.down('w');await advance(600);await page.keyboard.up('w')}
    const s=await take(mode+'700',700)
    const fails={interrupt:'cancel',loss:'cancel',glass:'refused',miss:'miss'}
    if(mode in fails){
      assert.equal(s.events.at(-1)?.event,fails[mode]);assert.equal(s.state.switches.lights.position,'closed')
    }else{
      assert.deepEqual(s.events.filter(e=>e.event==='sound').map(e=>e.time),[550])
      assert.deepEqual(s.events.filter(e=>e.event==='commit').map(e=>e.time),[550])
      assert(!at.lamp.cd&&at.outlets&&at.watts===100&&at.state.switches.lights.position==='open')
      if(mode==='after'){
        assert.equal(s.events.at(-1).event,'cancel')
        await call('checkpoint');await advance(800);await call('reload')
        assert.equal((await take('reload',800)).state.switches.lights.position,'open')
      }else{
        await call('source','block',false);assert.equal((await take(mode+'cut',700)).watts,0)
        await advance(800);await call('source','block',true)
        const r=await take(mode+'return',800);assert(!r.lights&&r.watts===100)
      }
    }
    if(mode==='hold'){await advance(900);await page.keyboard.up('e')}
  }
  if(n!==1){
    await stage('outlets');await take('outlet0',0)
    for(const [ms,length,w,expected] of [[100,2000,1800,true],[200,2001,1800,false],[300,2000,1801,false]]){
      await advance(ms);assert.equal(await call('draw',length,25,w),expected)
    }
    await advance(400);await call('force',{a:{port:'outlets',watts:900},b:{port:'outlets',watts:901}})
    const trip=await take('trip',400);assert(trip.lights&&!trip.outlets)
    await advance(500);await call('force',{b:{port:'outlets',watts:0}});await take('reset',500)
    await advance(600);await page.keyboard.down('e');await advance(650);await page.keyboard.up('e')
    assert.equal((await advance(1049)).watts,0)
    assert.equal((await take('restored',1050)).watts,900);await take('finish',1200)
    await stage('outlets','clients');const initial=await take('clients',0);assert(initial.tv&&initial.router&&initial.battery===1)
    for(const [ms,k,v,r] of [[100,'block',false,2],[200,'account',false,2],[800,'block',true,3],[800,'block',true,3],[900,'account',true,3],[1000,'water',false,2],[1100,'water',true,3],[1200]]){
      await advance(ms)
      if(ms>=1100)await call('drain',ms===1200)
      if(k)await call('source',k,v,r)
      const s=await take('clients'+ms,ms)
      assert.equal(s.water,ms<1000||ms===1200)
      assert(s.battery===1&&s.lamp.on&&!s.tv&&s.router===(ms>=900)&&!!s.lamp.cd===(ms>=900))
      if(ms===1200)assert.deepEqual(s.changes.filter(e=>e.port==='lights').map(e=>e.instant),[100,900])
    }
  }
  await page.evaluate(()=>walk.utilitiesQA.reset())
}

async function coverage(page){
  await page.evaluate(async()=>{
    const q=walk.utilitiesQA
    await q.stage('lights')
    q.advanceTo(100);q.active.record()
    window.gallery=await q.active.gallery()
    window.measure=render=>{
      const r=walk.renderer,gl=r.getContext(),times=[]
      function frame(){
        r.info.reset()
        const start=performance.now()
        render()
        times.push(performance.now()-start)
        gl.finish()
      }
      frame();times.pop()
      for(let i=0;i<5;i++)frame()
      const {calls,triangles}=r.info.render
      return {calls,triangles,median:times.sort((a,b)=>a-b)[2],textures:r.info.memory.textures}
    }
  })
  const panel=await page.evaluate(()=>[false,true].map(w=>measure(()=>walk.utilitiesQA.active.camera(walk.renderer,w,0,false))))
  console.log('panel room',panel)
  const unique=new Set()
  for(let i=0;i<108;i++){
    const pair=await page.evaluate(i=>gallery.pair(walk.renderer,Math.floor(i/9),Math.floor(i/3)%3,i%3),i)
    unique.add(pair[0])
    for(const [j,bytes] of pair.entries())writeFileSync(join(out,'style-'+String(i).padStart(3,'0')+'-'+j+'.png'),Buffer.from(bytes,'base64'))
  }
  assert.equal(unique.size,108)
  const stress=await page.evaluate(()=>{
    gallery.stress()
    const r=walk.renderer,gl=r.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info')
    const views=[false,true,false,true].map(w=>measure(()=>gallery.render(r,w)))
    gallery.release()
    return {views,remaining:gallery.count(),device:debug&&gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)}
  })
  console.log('stress',stress)
  writeFileSync(join(out,'costs.json'),JSON.stringify({panel,stress},null,2))
  assert.equal(stress.remaining,0)
  assert(stress.views.every(v=>v.calls>0&&v.triangles>0))
  assert(stress.views.reduce((s,v)=>s+v.calls,0)<=36)
  assert(stress.views.reduce((s,v)=>s+v.triangles,0)<=541440)
  await page.evaluate(()=>walk.utilitiesQA.reset())
}
