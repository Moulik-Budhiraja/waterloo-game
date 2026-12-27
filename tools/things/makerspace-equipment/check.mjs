// Run from the game root with a directory outside source for evidence.
import {withGame} from '../../world/findings/eit-exit-frame-height/view.mjs'
import {copyFileSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {engWorld,engYaw} from '../../../src/eng-plan.ts'
const out=resolve(process.argv[process.argv.indexOf('--out')+1])
mkdirSync(out,{recursive:true})
const trial=Number(process.argv[process.argv.indexOf('--case')+1]),south=trial===3
const player=engWorld(-20.759,south?60.6:52.5)
assert.ok([1,2,3,4,5].includes(trial))
const machines=[
  ['printer','cable-clip','print','print-filament','printing',10],
  ['laser','dough-scraper','laser','acrylic-sheet','digital',610],
  ['router','drill-template','route','plywood-sheet','digital',2380]
]
const runs=trial===4?machines.flatMap(m=>['success','fail','edge',...(m[0]==='printer'?['away']:[])].map(mode=>[m,mode])):
  trial===5?['power','reload','remove'].map(mode=>[machines[0],mode]):[[[],null]]

await withGame(out,async root=>{
 copyFileSync('REFERENCES.md',resolve(root,'assets/sources.txt'))
 for(const owner of ['sound-asset-pipeline','world-streaming','navigation']){
  const {pack}=await import('../'+owner+'/pack.mjs')
  pack(root,...(owner==='sound-asset-pipeline'?[true]:[]))
 }
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal']})
  const directory=out
  for(const touch of process.argv.includes('--both')?[false,true]:[process.argv.includes('--touch')]){
  for(const [bill,mode] of runs){
  const [kind,product,method,material,skill,waste]=bill
  if(process.env.ONLY&&!process.env.ONLY.split(',').includes(kind+'-'+mode))continue
  const target=resolve(directory,touch?'touch':'',mode?kind+'-'+mode:'')
  console.log('Trial',kind,mode,touch)
  mkdirSync(target,{recursive:true})
  const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1,timezoneId:'America/Toronto',locale:'en-CA'})
  page.on('pageerror',e=>console.error(e.message))
  page.on('console',m=>{if(!/^(WebGL:|ambient-light-and-occlusion)/.test(m.text()))console.error(m.text().slice(0,1300))})
  const date=new Date('2026-10-06T16:00:00Z')
  await page.clock.setFixedTime(date)
  await page.route('**/conditions',r=>r.fulfill({json:{clock:+date,report:null,stale:false}}))
  await page.addInitScript(()=>{let s=37;Math.random=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)})
  await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
  await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa',{timeout:90000})
  const boot=async()=>{
  await page.waitForFunction(()=>window.walk?.things.ready&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:90000})
  await page.evaluate(async({player,yaw,south,loaded,bill,mode})=>{
   const {freeze,controls,waterloo,rooms,plan,go,p,chase,update,render,info,renderer}=walk
   freeze();controls.clear();waterloo.set({sky:'Clear',minute:720})
   await walk.materialQA.settled()
   await walk.materialQA.mode({legacy:true})
   renderer.shadowMap.enabled=false
   if(!await go(...player,yaw,.27))throw Error('travel')
   const room=rooms.load(plan.layouts.find(l=>l.b.ref==='E5'),1)
   rooms.enter(room)
   await room.ready
   await document.fonts.ready
   await walk.streaming.drain()
   p.teleport(player[0],room.y,player[1],yaw)
   chase.distance=2.7;chase.place(yaw,.27);update(0,true)
   update(0,true);render()

   const state=window.sedraQA
   if(!state)throw Error('Missing bench service')
   const id=south?await state.settle():await state.mount(true,bill[0])
   if(!id)throw Error('No bench')
   const {bench,c,qa,service,inv}=state
   const events=[]
   c.subscribe({station:id},e=>events.push(e))
   const route=JSON.stringify(bill.length?bill.slice(1,3):['wooden-spoon','blank'])
   c.select('player',id,route)
   if(!loaded)qa.test.seed('player',bill[4]??'wood',0)
   qa.test.force(mode==='fail'?19:mode==='edge'?20:99)
   const supply=loaded?{}:c.supply('player','trial',bill[3]??'hardwood-blank','player',{parent:bench.unit,slot:'input'},'fixture')
   service.access(!south)
   const present=()=>{bench.draw();controls.arbitration.present(yaw,true);return controls.arbitration.service.current().interact?.id}
   const preview=()=>c.preview('player',id,route)
   Object.assign(state,{events,present,preview,id,room})
   console.log('SETUP',JSON.stringify({id,supply:supply.status,reason:supply.reason,ev:bench.evidence('player'),preview:preview().reason,offer:present()}))
  },{player,yaw:engYaw+(south?Math.PI:0),south,bill,mode,loaded:reload})
  }
  let reload=false
  await boot()
  const capture=async label=>{
   const {images,stats}=await page.evaluate(({south,label,kind})=>{
   const {chase,render,info,renderer,rooms,waterloo}=walk,room=rooms.active
   sedraQA.bench.draw()
   const c=chase.camera,normal=c.clone(),images={},stats={}
   const target=room.world(-20.759,51),eye=room.world(-26,56)
   for(const view of ['normal','wide',...(['contact','bowl','half','delivered','paused','clearance'].includes(label)?['detail']:[])]){
    c.copy(normal)
    if(view==='wide'){
     c.position.set(eye[0],room.y+4,eye[1]);c.lookAt(target[0],room.y+1,target[1]);c.fov=74;c.updateProjectionMatrix()
    }
    if(view==='detail'){
     const sign=south?-1:1,at=room.world(-20.759,south?61.8:51.3),from=room.world(-20.759+sign*1.24,(south?61.8:51.3)+sign*1.64)
     c.position.set(from[0],room.y+(kind?2.02:1.49),from[1]);c.lookAt(at[0],room.y+(kind?.93:.8),at[1]);c.fov=kind==='router'?66:kind==='printer'?49:47;c.updateProjectionMatrix()
    }
    c.updateMatrixWorld(true);render();render()
    const {x,y,z,inside,blocked,wet,calls,triangles}=info()
    stats[view]={legacy:true,shadows:false,zone:room.at(x,z),x,y,z,inside,level:rooms.active.level,blocked,wet,calls,triangles,target,eye:c.position.toArray(),fov:c.fov,minute:waterloo.value.minute,sky:waterloo.value.sky}
    images[view]=renderer.domElement.toDataURL('image/png')
   }
   c.copy(normal);c.updateMatrixWorld(true)
   return {stats,images}
  },{south,label,kind})
  for(const [name,url] of Object.entries(images))writeFileSync(resolve(target,label+'-'+name+'.png'),Buffer.from(url.split(',')[1],'base64'))
  writeFileSync(resolve(target,label+'.json'),JSON.stringify(stats,null,2))
  }
  const step=async ticks=>page.evaluate(n=>{
    const s=sedraQA
    for(let i=0;i<n;i++)s.qa.advance(.01)
    s.present()
    return s.events.map(e=>e.type)
  },ticks)
  const report=async label=>{
    const record=await page.evaluate(()=>{
      const {events,c,inv,bench,preview,id}=sedraQA
      return {events,cues:sedraQA.cues?.map(e=>e.phase),stock:inv.contents(bench.unit).map(v=>v.def.kind),reason:preview().reason,
        held:inv.held('player').filter(v=>v.def.kind==='wooden-spoon').map(v=>[v.id,v.def.mass,c.product(v.id)?.uses]),selection:inv.selection('player')}
    })
    console.log(label,JSON.stringify(record))
    writeFileSync(resolve(target,label+'-events.json'),JSON.stringify(record,null,2))
    return record
  }
  const input=down=>page.evaluate(down=>walk.controls.arbitration.edge('interact',down,'touch','touch'),down)

  const key=async down=>touch?input(down):down?page.keyboard.down('e'):page.keyboard.up('e')
  await page.evaluate(()=>{const s=sedraQA;s.cues=[];s.audio.observe(e=>{if(e.owner==='makerspace-equipment')s.cues.push(e)})})
  if(!await page.evaluate(()=>document.body.classList.contains('audio')))await page.click('#audio',{timeout:5000,force:true})
  await page.evaluate(async()=>{
    const {engine}=sedraQA.ctx.sound
    if(!engine||!sedraQA.bench.voice)throw Error('missing audio')
    await Promise.all([engine.ready,sedraQA.bench.voice.ready])
    if(!engine.active)throw Error('inactive audio')
    walk.update(0,true)
  })
  await page.keyboard.press("Shift")
  await step(0)
  await capture('before')
  if(mode){
    const state=()=>page.evaluate(()=>{
      const {bench,c,inv,qa,events,id,cues}=sedraQA
      const frame=bench.draw()
      return {m:c.machines(id)[0],worker:qa.running('player'),events,cues:cues?.map(e=>e.phase),frame,
        stock:inv.contents(bench.unit).map(v=>[v.id,v.def.kind,v.place.slot])}
    })
    const snap=async name=>{
      const value=await state()
      writeFileSync(resolve(target,name+'.json'),JSON.stringify(value,null,2))
      console.log(name,value.m?.status,value.m?.elapsed,value.events.map(e=>e.type),value.cues?.filter(p=>p==='start'))
      return value
    }
    assert.deepEqual(await page.evaluate(()=>{const p=sedraQA.preview();return [p.failure,p.quality,p.grade,p.waste]}),[20,40,'rough',waste])
    await key(true);await step(8);await key(false);await step(41)
    const free=await snap('free')
    assert.equal(free.m,undefined);assert.equal(free.events.filter(e=>e.type==='commit').length,0)
    await step(1)
    const deposit=await snap('deposit')
    assert.equal(deposit.events.filter(e=>e.type==='commit').length,1)
    assert.equal(deposit.m.status,'setup')
    await step(10)
    const start=await snap('run')
    assert.equal(start.cues.filter(p=>p==='start').length,1);assert.equal(start.worker,undefined);assert.equal(start.m.status,'running')
    await step(40)
    const shift=async id=>page.evaluate(id=>{
      const {inv}=sedraQA
      const q={producer:'maker-test',serial:1,minute:720,actor:'player',expected:{},changes:[{id,kind:'move',place:{anchor:'away',offsite:true}}]}
      return inv.commit({...q,expected:inv.preview(q).expected}).status
    },id)
    if(mode==='remove'){
      assert.equal(await shift(start.stock[0][0]),'committed')
      await step(2960)
      const gone=await snap('gone')
      assert.equal(gone.m,undefined);assert.ok(gone.events.some(e=>e.type==='cancel'&&e.reason==='stock'))
      assert.equal(gone.stock.length,0)
      await capture('cancelled');await page.close();continue
    }
    if(mode==='away')await page.evaluate(()=>{walk.p.x+=4})
    if(mode==='power'||mode==='reload'){
      await step(460)
      const before=await snap('cut')
      assert.equal(before.m.remaining,25)
      if(mode==='power'){
        await page.evaluate(()=>sedraQA.bench.setPower(false));await step(300)
        const paused=await snap('pause')
        assert.equal(paused.cues.at(-1),'end');assert.equal(paused.m.status,'paused');assert.deepEqual(paused.frame,before.frame)
        await capture('paused')
        await page.evaluate(()=>sedraQA.bench.setPower(true))
      }else{
        await page.evaluate(()=>walk.things.flush())
        await page.waitForFunction(()=>['inventory-and-ownership','crafting-system'].every(id=>sedraQA.store.snapshot(id).status==='durable')&&
          Math.abs(sedraQA.store.snapshot('crafting-system').record.data.machines[0].elapsed-5.6)<1e-6)
        reload=true;await page.reload({timeout:90000});await boot()
        const restored=await snap('restored')
        assert.equal(restored.m.remaining,25);assert.equal(restored.m.id,start.m.id)
      }
      await step(1000)
    }else await step(1460)
    const mid=await snap('middle')
    assert.equal(mid.frame.segments,5)
    assert.equal(mid.frame.layers,7);assert.equal(mid.frame.holes,2)
    assert.ok(Math.abs(mid.frame.s-15)<1e-7)
    await capture('half')
    if(mode==='reload'){
      await step(1400)
      const filler=await page.evaluate(()=>{const {c,bench}=sedraQA;return c.supply('player','filler','hardwood-blank','player',{parent:bench.unit,slot:'output',position:'c1'},'fixture')})
      assert.equal(filler.status,'committed')
      await step(100)
      const waiting=await snap('full')
      assert.equal(waiting.m.status,'clearance');assert.ok(!waiting.events.some(e=>e.type==='result'))
      await capture('clearance')
      await step(40)
      await page.evaluate(()=>sedraQA.qa.test.force(0))
      assert.equal(await shift(filler.id),'committed')
      assert.deepEqual(await page.evaluate(()=>{const {c,id}=sedraQA,a=c.attach(id),job=c.machines(id)[0].id;return [a.ready(job),a.ready(job)]}),[true,false])
      await step(0)
    }else await step(1500)
    const done=await snap('outcome')
    if(mode==='power')assert.deepEqual(done.cues.filter(p=>p!=='update'),['start','end','start','end'])
    const results=done.events.filter(e=>e.type==='result')
    assert.equal(results.length,1)
    const result=results[0].result
    assert.equal(result.outcome,mode==='fail'?'failed':'made')
    await capture('delivered')
    if(mode!=='fail'){
      assert.equal(result.waste,waste);assert.equal(result.quality,40)
      assert.deepEqual(done.stock,[[result.item,product,'output']])
      if(mode==='away'){await step(40);await page.evaluate(()=>{walk.p.x-=4})}
      await step(['away','reload'].includes(mode)?10:50);await key(true);await step(8);await key(false);await step(12)
      assert.deepEqual(await page.evaluate(item=>{const {inv,c,id}=sedraQA;return [inv.get(item)?.holder,c.collect('player',id,item).status]},result.item),['player','refused'])
      assert.deepEqual((await state()).stock,[])
      await capture('after')
    }else assert.deepEqual(done.stock,[])
    await page.close();continue
  }
  if(!south)assert.deepEqual(await page.evaluate(()=>{const p=sedraQA.preview();return [p.failure,p.quality,p.grade]}),[10,45,'rough'])
  if(south){
    await key(true);await step(8);await key(false);await step(92)
    if((await report('denied')).events.length)throw Error('Unapproved work')
    await page.evaluate(()=>sedraQA.service.access(true));await step(10)
  }
  if(trial===2){
    await page.evaluate(()=>{
      const {ctx,bench,preview}=sedraQA,p=ctx.player,q=bench.point
      const x=(p.x+q.x)/2,z=(p.z+q.z)/2
      for(const kind of ['glass','wall','door','slab']){
        const walls=ctx.physics.walls.box(x,z,.2,.01,0,p.y+(kind==='slab'?1.207:0),kind==='slab'?.01:2)
        if(preview().plan)throw Error('Unblocked '+kind)
        for(const cell of ctx.physics.walls.grid.cells.values())for(const w of walls){const i=cell.indexOf(w);if(i>=0)cell.splice(i,1)}
        if(!preview().plan)throw Error('Closed after removal '+kind)
      }
      sedraQA.old=sedraQA.f.read(bench.unit,'player').revision
    })
    await key(true);await step(40)
    await page.evaluate(()=>{
      const {f,bench,old}=sedraQA
      const reserve=expected=>f.reserve({id:bench.unit,actor:'rival',producer:'trial',operation:'same',target:'control',expected},bench.evidence('player')).reason
      if(reserve(old)!=='stale'||reserve(f.read(bench.unit,'player').revision)!=='occupied')throw Error('reservation')

    })
    await page.keyboard.down('w');await page.evaluate(()=>{for(let i=0;i<10;i++)walk.update(.01)})
    await page.keyboard.up('w');await key(false)
    const cancel=await report('cancel')
    assert.equal(cancel.events.at(-1)?.reason,'movement')
    assert.deepEqual(cancel.stock,['hardwood-blank'])
    assert.ok(!cancel.cues.includes('start'))
    await page.evaluate(({player,yaw})=>{walk.p.teleport(player[0],sedraQA.room.y,player[1],yaw);walk.update(0,true);sedraQA.gap=.021}, {player,yaw:engYaw})
    await step(0);await key(true);await step(8);await key(false);await step(52)
    const miss=await report('miss')
    assert.deepEqual(miss.events.slice(-2).map(e=>[e.type,e.elapsed]),[['miss',.5],['finish',.6]])
    assert.deepEqual(miss.stock,['hardwood-blank'])
    assert.ok(!miss.cues.includes('start'))
    await capture('miss')
    await page.evaluate(()=>{sedraQA.gap=.020;sedraQA.qa.test.force(9)})
    await step(0);await key(true);await step(8);await key(false);await step(232)
    const failure=await report('loss')
    assert.equal(failure.events.find(e=>e.result?.outcome==='failed')?.result.waste,200)
    assert.deepEqual(failure.stock,[])
    await capture('offcuts')
    await page.evaluate(()=>{const s=sedraQA;s.qa.test.force(10);s.qa.test.seed('player',bill[4]??'wood',0)
      s.c.supply('player','other','hardwood-blank','player',{parent:s.bench.unit,slot:'input'},'fixture')})
    await step(0)
  }
  await key(true)
  if(trial===1){await step(40);await key(true);await step(10)}
  else {await step(8);await key(false);await step(42)}
  await capture('contact')
  await step(70);await key(false);await step(110)
  await capture('bowl')
  await step(10)
  const result=await report('recovered')
  const item=result.events.find(e=>e.type==='result'&&e.result.item)?.result.item
  if(!item)throw Error('No result')
  const done=result.events.find(e=>e.result?.item===item)
  const job=result.events.filter(e=>e.job===done.job)
  assert.deepEqual(job.filter(e=>e.type==='stroke').map(e=>Math.round(e.elapsed*100)),[50,110,170,230])
  assert.equal(job.filter(e=>e.type==='peak').length,4)
  assert.equal(job.filter(e=>e.type==='started').length,1)
  assert.equal(job.at(-1).type,'finish')
  assert.equal(job.at(-1).elapsed,2.4)
  assert.equal(result.cues.filter(e=>e==='start').length,trial===2?8:4)
  assert.equal(done.result.waste,140)
  assert.equal(done.result.quality,45)
  assert.deepEqual(result.stock,['wooden-spoon'])
  await capture('recovery')
  await step(50);await key(true);await step(8);await key(false);await step(12)
  const collected=await report('collected')
  if(!collected.held.some(([id,m])=>id===item&&m===60))throw Error('not collected')
  if(await page.evaluate(item=>sedraQA.c.collect('player',sedraQA.id,item).status,item)!=='refused')throw Error('duplicate')
  await capture('after')
  if(trial===1){
    reload=true
    await page.reload({timeout:90000});await boot()
    const restored=await report('restored')
    if(!restored.held.some(([id,m])=>id===item&&m===60))throw Error('reload')
    await page.evaluate(()=>{const s=sedraQA;s.mixed=0;s.c.registerVessel({id:'pot',read:()=>({open:true,point:s.bench.point}),mix:()=>s.mixed++})})
    await step(30)
    console.log('primary',await page.evaluate(()=>[walk.controls.arbitration.service.current().primary?.key,document.elementFromPoint(640,360)?.id]))
    await page.mouse.move(640,360);await page.mouse.down();await step(8);await page.mouse.up()
    const stirred=await report('stir')
    assert.deepEqual(stirred.held,[[item,60,44]])
    if(await page.evaluate(()=>sedraQA.mixed)!==1)throw Error('stir')
  }
  if(south)await page.evaluate(async()=>{
    const s=sedraQA,{rooms,p}=walk,{l}=s.room
    rooms.enter();rooms.unload(s.room)
    if(s.bench)throw Error('stale binding')
    const next=rooms.load(l,1)
    rooms.enter(next);await next.ready;await s.settle()
    if(s.bench?.id!==s.id||s.c.near(p).filter(row=>row.id===s.id).length!==1)throw Error('duplicate binding')
  })
  await page.close()
  }
  }
 }finally{
  try{await browser?.close()}finally{if(server.exitCode===null&&server.signalCode===null){const end=once(server,'exit');server.kill();await end}}
 }
})
