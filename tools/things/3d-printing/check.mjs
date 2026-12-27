// Run in the project root with an empty external output directory.
import {withGame} from '../../world/findings/eit-exit-frame-height/view.mjs'
import {copyFileSync,mkdirSync,writeFileSync,readdirSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve} from 'node:path'
import {chromium} from 'playwright-core'
import {engWorld,engYaw} from '../../../src/eng-plan.ts'
import {build,stop} from 'esbuild'
import assert from 'node:assert/strict'
import {basic,billFor} from './bills.mjs'
import {coverage,pair,projected} from './room.mjs'
import {install,capture} from './fixture.mjs'

const arg=name=>process.argv[process.argv.indexOf('--'+name)+1]
const out=resolve(arg('out')),trial=Number(arg('case'))
const cases=[[],['clip','touch'],['fail','limit','miss','move','glass','level'],['power','lost','cancel','replace'],
  ['bracket','bracket-touch','bracket-fail','bracket-move'],
  ['case','gear','hinge','hinge-block','case-touch','gear-touch','hinge-touch',...basic.map((_,i)=>'route-'+i)],
  ['queue'],['paid'],['groups'],['printer','grey','twin','specialty'].flatMap(v=>['clip','fail','support','damage','blocked'].map(state=>'audit-'+v+'-'+state))]
assert.ok(cases[trial]?.length)
mkdirSync(out,{recursive:true})
assert.equal(readdirSync(out).length,0)
const player=engWorld(-20.759,52.5)
const write=(path,value)=>writeFileSync(resolve(out,path+'.json'),JSON.stringify(value,null,2)+'\n')
await withGame(out,async root=>{
 copyFileSync('REFERENCES.md',resolve(root,'assets/sources.txt'))
 for(const owner of ['sound-asset-pipeline','world-streaming','navigation']){
  const {pack}=await import('../'+owner+'/pack.mjs')
  pack(root,...(owner==='sound-asset-pipeline'?[true]:[]))
 }
 await build({entryPoints:['src/things/ambient-light-and-occlusion/worker.ts'],outfile:resolve(root,'assets/things/ambient-light-and-occlusion/worker.js'),bundle:true,target:'es2022',format:'esm',minify:true})
 await stop()
 globalThis.gc?.()
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  const launch=()=>chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--disable-dev-shm-usage','--js-flags=--expose-gc']})
  const reuse=process.argv.includes('--reuse')
  const modes=process.argv.includes('--room')?process.env.ONLY.split(','):process.argv.includes('--parts')?['bracket','case','gear','hinge','hinge-block','bracket-fail','bracket-touch','case-touch','gear-touch','hinge-touch','bracket-move']:
    process.argv.includes('--all')?['fail','miss','glass','level','cancel','lost','replace','limit','move','touch','power','clip']:cases[trial]
  if(process.argv.includes('--parts')&&process.argv.includes('--matrix'))modes.push(...basic.map((_,i)=>'route-'+i))
  let shared
  const errors=[]
  browser=await launch()
  for(const mode of modes){
   const bill=billFor(mode.endsWith('-support')?'bracket':mode)
   const trial=cases.findIndex(list=>list.includes(mode))
   if(process.env.ONLY&&!process.env.ONLY.split(',').includes(mode))continue
   async function openPage(storageState){
   const page=await browser.newPage({storageState,viewport:{width:1280,height:720},deviceScaleFactor:1,timezoneId:'America/Toronto',locale:'en-CA'})
   page.on('pageerror',e=>console.error(e.message))
   page.on('console',m=>{if(['error','warning'].includes(m.type()))console.error(m.text().slice(0,700))})
   const date=new Date('2026-10-06T16:00:00Z')
   await page.addInitScript(t=>{const Original=Date;window.Date=class extends Original{constructor(...a){super(...(a.length?a:[t]))}static now(){return t}}},+date)
   await page.route('**/conditions',r=>r.fulfill({json:{clock:+date,report:null,stale:false}}))
   await page.addInitScript(()=>{let s=37;Math.random=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)})
   await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
   return page
   }
   let page=shared??await openPage()
   const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa#platform5'
   const boot=async(loaded=false)=>{
    console.log('Starting',mode,loaded)
    const reset=!!shared&&!loaded
    if(!reset)await page.goto(url,{timeout:90000})
    await page.waitForFunction(()=>window.walk?.things.ready&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:90000})
    const first=await page.evaluate(install,{player,reset,mode,bill,yaw:engYaw,loaded,draw:mode.startsWith('route-')?99:mode.endsWith('fail')?19:20,gap:mode==='limit'?.020:mode==='miss'?.021:0,power:!loaded||mode!=='power'})
    console.log('mounted',mode,first.id,first.offer,first.frame.grams)
    assert.ok(first.id)
    write(mode+(loaded?'-reload':'-setup'),first)
    if(!await page.evaluate(()=>document.body.classList.contains('audio')))await page.click('#audio',{timeout:5000,force:true})
    await page.evaluate(async compact=>{
      const s=sedraQA
      await Promise.all([s.ctx.sound.engine.ready,printCase.bench.voice.ready])
      s.audio.setBus('effects',1);s.audio.setMaster(1)
      walk.update(0,true)
      if(!compact)window.gc?.()
    },reset&&mode.startsWith('route-'))
    await page.keyboard.press('Shift')
    await page.evaluate(()=>walk.things.flush())
    await page.waitForFunction(()=>['crafting-system','inventory-and-ownership'].every(id=>sedraQA.store.snapshot(id).status==='durable'))
   }
   const save=async()=>{
    await page.evaluate(()=>walk.things.flush())
    await page.waitForFunction(()=>['crafting-system','inventory-and-ownership'].every(id=>sedraQA.store.snapshot(id).status==='durable'))
    // Reopen only this disposable loopback context. Closing Chromium first
    // avoids keeping two complete copies of the city resident during reload.
    const state=await page.context().storageState()
    write(mode+'-storage',state)
    await browser.close()
    browser=await launch()
    page=await openPage(state)
    await boot(true)
   }
   let origin=0
   const photo=async(name,view)=>{
    const {image,...meta}=await page.evaluate(capture,view)
    const key=[mode,name,view].join('-')
    writeFileSync(resolve(out,key+'.jpg'),Buffer.from(image.split(',')[1],'base64'))
    write(key,meta)
    console.log(key,meta.calls)
   }
   const at=async(t,name)=>{
    const snapshot=await page.evaluate(t=>printCase.at(t),t-origin)
    if(!name)return snapshot
    console.log(mode,name,snapshot.job?.status,snapshot.offer,snapshot.events.map(e=>e.type).join(','))
    write(mode+'-'+name,snapshot)
    if(!process.env.MARKS||process.env.MARKS.split(',').some(m=>m===name||m===mode+'-'+name)){
      const preset=process.env.VIEWS==='parts'?(name==='used'?'target':name==='half'?'detail,C,W':'shelf,W,C'):process.env.VIEWS
      for(const view of (preset||(['half','result','paused'].includes(name)?'C,W,detail':'C,W')).split(',')){
        await photo(name,view)
      }
    }
    return snapshot
   }
   const key=down=>mode.endsWith('touch')?page.evaluate(d=>walk.controls.arbitration.edge('interact',d,'touch','touch'),down):down?page.keyboard.down('e'):page.keyboard.up('e')
   const press=async t=>{await key(true);await at(t+.08);await key(false)}
   try{
   await boot()
   if(trial===8){
     await at(0,'before')
     const report=await page.evaluate(coverage)
     write('manifest',report)
     assert.equal(report.rows.length,44)
     await page.keyboard.press('e')
     assert.equal(await page.evaluate(()=>sedraQA.c.machines().length),0)
     continue
   }
   if(trial===6){
     const initial=await at(0,'before')
     assert.equal(initial.offer,initial.id)
     await press(0)
     assert.equal((await at(.1,'joined')).line.ticket.number,1)
     for(const [i,a] of ['A','B'].entries()){
       await at(.1+i*.1)
       assert.equal(await page.evaluate(a=>printingQA.service.request(a,printCase.bench.id,JSON.stringify(['cable-clip','print']),1),a),i+2)
     }
     await at(.99)
     await page.evaluate(()=>printCase.remove(printCase.filler))
     assert.equal((await at(1,'called')).line.ticket.seconds,60)
     assert.equal((await at(11,'waiting')).line.ticket.seconds,50)
     if(!process.env.SKIP_RELOAD){await save();origin=11}
     await at(60.99)
     await press(60.99)
     assert.equal((await at(61.59,'started')).job.status,'running')
     await at(76.59,'half')
     await at(91.59,'result')
     continue
   }
   if(trial===7){
     const initial=await at(0,'before')
     assert.equal(await page.evaluate(()=>printingQA.service.quote('player',printCase.bench.id,JSON.stringify(['cable-clip','print'])).cents),210)
     await press(0)
     const item=(await at(30.6,'result')).print.item
     await at(31.1);await press(31.1)
     assert.equal((await at(31.2,'denied')).print.item,item)
     await page.evaluate(()=>printCase.balance=210)
     await at(32);await press(32)
     assert.equal((await at(32.1,'paid')).held[0].id,item)
     assert.equal(await page.evaluate(()=>printCase.balance),0)
     continue
   }
   if(trial===9){
     const audit=async(t,state)=>{
       await at(t,state)
       const views=(process.env.PAIR_VIEWS||'C,W,H').split(',')
       const rows=await page.evaluate(pair,{state,views})
       write(mode+'-'+state+'-pairs',rows)
       console.log(mode,state,JSON.stringify(rows))
       for(const r of rows){
         assert.ok(r.calls<=8&&r.triangles<=8000)
         assert.equal(r.mask.count>0,r.view!=='H')
         assert.equal(r.pair.count,0)
       }
       const reduction=await page.evaluate(projected)
       write(mode+'-'+state+'-projection',reduction)
       assert.ok(reduction.every(r=>r.coverage>0&&r.selected===0))
     }
     await press(0)
     if(mode.endsWith('-clip'))await audit(.5,'deposit')
     if(mode.endsWith('-damage')){
       await at(15.6)
       await page.evaluate(()=>{
         const {damage}=sedraQA,bench=printCase.bench,target=bench.keys.head,producer='furniture-asset-contract',serial=damage.next(producer)
         damage.applyBatch([{producer,actor:'player',target,serial,event:'strike'+serial,incident:'impact',revision:damage.readPart(target).revision,
           point:[bench.point.x,bench.point.y,bench.point.z],normal:[1,0,0],zone:'torso',time:0,cause:'explicit',dose:200}])
       })
       await audit(15.61,'damage');continue
     }
     if(mode.endsWith('-blocked')){
       await at(29)
       await page.evaluate(()=>sedraQA.c.supply('player','blocked-'+printCase.bench.id,'hardwood-blank','player',
         {parent:printCase.bench.unit,slot:'output',position:'c1'},'fixture'))
     }
     if(mode.endsWith('-clip')||mode.endsWith('-support'))await audit(15.6,'half')
     await audit(30.6,'result')
     continue
   }
   if(bill.product==='bird-feeder'){
     const reason=await page.evaluate(bill=>sedraQA.c.preview('player',sedraQA.bench.id,JSON.stringify([bill.product,bill.method])).reason,bill)
     assert.ok(reason)
     write(mode+'-excluded',{reason})
     continue
   }
   if(!await page.evaluate(()=>printCase.at(0).offer)){
     const debug=await page.evaluate(()=>{
       const s=sedraQA,b=printCase.bench
       const preview=s.c.offer('player',b.id)
       return {preview,reach:b.evidence('player'),camera:walk.chase.camera.position.toArray(),status:s.store.snapshot('crafting-system').status}
     })
     write(mode+'-refusal',debug)
     console.log('No offer',debug)
   }
   const initial=await at(0,'before')
   assert.equal(initial.offer,initial.id)
   if(trial>=4){
    const end=bill.seconds
    await press(0)
    assert.equal((await at(.6,'run')).job?.status,'running')
    const half=await at((end+.6)/2,'half')
    assert.equal(half.frame.product,bill.product)
    assert.ok(Math.abs(half.frame.complete+half.frame.fraction-bill.height*2.5)<1e-8)
    assert.equal(half.frame.supports,Number(bill.supported))
    const final=await at(end,'result'),result=final.events.find(e=>e.type==='result')?.result
    if(mode==='bracket-fail'){
      assert.equal(result.waste,20)
      assert.deepEqual(final.stock.map(a=>a[1]),['pla-bundle'])
      assert.equal(final.practice,1)
      continue
    }
    assert.equal(final.frame.product,bill.product)
    assert.equal(result.product,bill.product)
    assert.equal(result.route,JSON.stringify([bill.product,bill.method]))
    assert.equal(result.waste,bill.waste)
    assert.equal(final.practice,2)
    assert.equal(final.stock[0][0],result.item)
    await at(end+.5)
    await press(end+.5)
    if(bill.supported){
      const bent=await at(end+.85,'bent')
      assert.equal(bent.frame.flex,12)
      assert.equal(bent.held.length,0)
      if(mode==='bracket-move'){
        await at(31.59)
        await page.keyboard.down('w')
        await page.evaluate(()=>walk.controls.tick(.01,walk.chase))
        await at(31.6)
        await page.keyboard.up('w')
        await page.evaluate(()=>{walk.controls.tick(0,walk.chase);printCase.home()})
        assert.equal((await at(32,'interrupted')).print.item,result.item)
        await at(32.1);await press(32.1)
        assert.equal((await at(32.6,'retry')).held[0].id,result.item)
        await save()
        const restored=await at(0,'restored')
        assert.equal(restored.held[0].id,result.item)
        assert.equal(restored.frame.supports,0)
        continue
      }
      const snap=await at(end+1,'snap')
      assert.equal(snap.held[0]?.id,result.item)
      assert.equal(snap.frame.supports,0)
      assert.equal(snap.cues.filter(e=>e==='start').length,bent.cues.filter(e=>e==='start').length+1)
    }
    const picked=await at(end+(bill.supported?1.1:.7),'picked')
    assert.equal(picked.held[0].id,result.item)
    assert.equal(picked.practice,2)
    assert.equal(await page.evaluate(item=>sedraQA.c.collect('player',sedraQA.bench.id,item).status,result.item),'refused')
    if(mode.startsWith('route-'))continue
    if(mode.startsWith('case'))await page.evaluate(mode=>{
      sedraQA.inv.register('test-'+mode,1,{units:[{key:'bud',owner:'player',place:{actor:'player',slot:'left'},
        def:{kind:'test-earbud',mass:10,size:[15,15,10]}}]})
      printCase.earbud=sedraQA.inv.held('player').find(v=>v.def.kind==='test-earbud').id
    },mode)
    if(mode==='hinge-block')await page.evaluate(()=>{
      const p=printingQA.strip(sedraQA.bench.id,55*Math.PI/180,.035,0)
      const w=sedraQA.ctx.physics.walls.line([p.x,p.z],[p.x,p.z],.005,p.y-.005,p.y+.005)
      printCase.open=()=>{for(const list of sedraQA.ctx.physics.walls.grid.cells.values())if(list.includes(w))list.splice(list.indexOf(w),1)}
    })
    const use=end+(bill.supported?1.4:1)
    await at(use,'ready')
    await page.mouse.move(640,360)
    if(mode.endsWith('-touch'))await page.evaluate(()=>walk.controls.arbitration.edge('primary',true,'touch','touch'))
    else await page.mouse.down()
    await at(use+.08)
    if(mode.endsWith('-touch'))await page.evaluate(()=>walk.controls.arbitration.edge('primary',false,'touch','touch'))
    else await page.mouse.up()
    const used=await at(use+.1,'used')
    assert.equal(used.held[0].id,result.item)
    if(mode.startsWith('case')){
      assert.ok(await page.evaluate(id=>sedraQA.inv.contents(id).some(i=>i.id===printCase.earbud),result.item))
      assert.equal(used.held[0].uses,45)
    }else{
      assert.equal(used.frame.demo.value,mode.startsWith('gear')?3:mode==='hinge-block'?0:mode.startsWith('hinge')?110:1)
      assert.equal(used.held[0].uses,mode==='hinge-block'?40:39)
    }
    continue
   }
   if(mode==='glass'||mode==='level'){
    await page.evaluate(mode=>{
      const {ctx,bench}=sedraQA
      if(mode==='level'){walk.rooms.active.level++;return}
      const {x,z}=walk.p,a=bench.point
      const w=ctx.physics.walls.line([(x+a.x)/2,(z+a.z)/2-.3],[(x+a.x)/2,(z+a.z)/2+.3],.005,6,8)
      printCase.open=()=>{for(const list of ctx.physics.walls.grid.cells.values())if(list.includes(w))list.splice(list.indexOf(w),1)}
    },mode)
    assert.notEqual((await at(0)).offer,initial.id)
    await press(0)
    assert.equal((await at(.1,'refused')).events.length,0)
    if(mode==='level'){continue}
    await page.evaluate(()=>printCase.open())
    assert.equal((await at(.1)).offer,initial.id)
    await press(.1)
    assert.equal((await at(.7,'opened')).job.status,'running')
    continue
   }
   if(mode==='fail')await key(true)
   else await press(0)
   await at(.35,'peak')
   if(mode==='fail'){await at(.4);await key(true)}
   assert.equal((await at(.49,'free')).job,undefined)
   if(mode==='move'){
    await page.keyboard.down('w')
    // A snap skips controls.tick. Deliver the held direction before contact.
    await page.evaluate(()=>{for(let i=0;i<8;i++)walk.update(.01)})
    await at(.57)
    await page.keyboard.up('w')
    await page.evaluate(()=>{printCase.home();walk.update(0,true)})
    assert.ok((await at(1,'cancelled')).events.some(e=>e.type==='cancel'))
    await press(1)
   }
   const shift=mode==='move'?1:0
   const deposit=await at(.5+shift,'deposit')
   if(mode==='miss'){
    assert.ok(deposit.events.some(e=>e.type==='miss'))
    assert.equal((await at(.6,'missed')).stock[0][1],'print-filament')
    continue
   }
   assert.equal(deposit.events.filter(e=>e.type==='commit').length,1)
   const start=await at(.6+shift,'run')
   assert.equal(start.worker,undefined)
   assert.equal(start.job.status,'running')
   assert.ok(Math.abs(start.frame.x+.03)<1e-9)
   if(trial===1){
    assert.ok(Math.abs((await at(.6+28/60)).frame.x-.03)<1e-9)
    assert.ok(Math.abs((await at(.6+64/60)).frame.x+.03)<1e-9)
   }
   if(mode==='fail'){await at(1.2);await key(false)}
   if(trial===3){
    await at(1)
    if(mode==='lost'||mode==='cancel'){
      await page.evaluate(mode=>{
        const {c,bench,inv}=sedraQA
        if(mode==='lost')printCase.remove(inv.contents(bench.unit)[0].id)
        else c.cancel(c.machines(bench.id)[0].id)
      },mode)
      const stopped=await at(1.1,'cancelled')
      assert.equal(stopped.job,undefined)
      assert.equal(stopped.stock.length,Number(mode==='cancel'))
      assert.equal(stopped.practice,0)
      continue
    }
    if(mode==='replace'){
      await page.evaluate(async()=>{
        const s=sedraQA,pending=s.mount(true,'printer')
        s.reset();s.reset()
        await s.mount(true,'printer');await pending
        s.service.access(true)
      })
      assert.equal(await page.evaluate(()=>sedraQA.c.machines(sedraQA.bench.id).length),1)
      continue
    }
    await page.evaluate(()=>{walk.p.x+=4})
    await at(5.6)
    await page.evaluate(()=>sedraQA.bench.setPower(false))
    await at(5.6,'cut')
    await page.evaluate(()=>walk.things.flush())
    await page.waitForFunction(()=>Math.abs(sedraQA.store.snapshot('crafting-system').record.data.machines[0].elapsed-5.6)<1e-8)
    await save()
    origin=5.6
    await page.evaluate(()=>{walk.p.x+=4})
    const paused=await at(8.6,'paused')
    assert.equal(paused.job.id,start.job.id)
    assert.equal(paused.job.remaining,25)
    assert.equal(paused.frame.grams,25)
    await page.evaluate(()=>sedraQA.bench.setPower(true))
   }
   const half=await at(15.6+shift+(trial===3?3:0),'half')
   assert.deepEqual([half.frame.complete,half.frame.grams,half.frame.segments,half.frame.remaining],[37,15,5,15])
   assert.ok(Math.abs(half.frame.fraction-.5)<1e-8)
   if(trial===3){
    await at(33)
    await page.evaluate(()=>{const {c,bench}=sedraQA;printCase.filler=c.supply('player','parcel','hardwood-blank','player',{parent:bench.unit,slot:'output',position:'c1'},'fixture').id})
    assert.equal((await at(33.6,'clearance')).job.status,'clearance')
    await at(34)
    assert.deepEqual(await page.evaluate(()=>{
      const {qa,c,bench}=sedraQA
      qa.test.force(0);printCase.remove(printCase.filler)
      const binding=c.attach(bench.id),job=c.machines(bench.id)[0].id
      return [binding.ready(job),binding.ready(job)]
    }),[true,false])
   }
   const end=trial===3?34:30.6+shift
   const final=await at(end,'result'),results=final.events.filter(e=>e.type==='result')
   assert.equal(results.length,1)
   const result=results[0].result
   assert.equal(final.practice,mode==='fail'?1:2)
   if(mode==='fail'){
    assert.equal(result.waste,30);assert.equal(final.stock.length,0)
    assert.equal(final.events.filter(e=>e.type==='started').length,1)
    continue
   }
   assert.deepEqual([result.quality,result.waste,final.stock[0][0]],[40,10,result.item])
   if(trial===3){await at(34.1);await page.evaluate(()=>printCase.home())}
   await at(end+.5);await press(end+.5)
   const pickup=await at(end+.7,'picked')
   assert.equal(pickup.held[0].id,result.item)
   assert.equal(await page.evaluate(item=>sedraQA.c.collect('player',sedraQA.bench.id,item).status,result.item),'refused')
   if(trial===1){
    await at(end+1)
    await page.mouse.move(640,360);await page.mouse.down();await at(end+1.08);await page.mouse.up()
    const used=await at(end+1.1,'used')
    assert.equal(used.loose,0);assert.equal(used.held[0].uses,39)
    await save()
    const restored=await at(0,'restored')
    assert.equal(restored.loose,0)
    assert.equal(restored.held[0].id,result.item);assert.equal(restored.held[0].uses,39)
   }
   }catch(error){
    console.error('Trial failed',mode,error)
    if(await page.evaluate(()=>!!window.printCase?.bench).catch(()=>false)){
      for(const view of ['detail','W','C'])await photo('diagnostic',view).catch(()=>{})
    }
    if(!reuse||page.isClosed())throw error
    errors.push(error)
   }finally{
    if(reuse)shared=page
    else await page.close().catch(()=>{})
   }
  }
  if(errors.length)throw new AggregateError(errors,'Printer trials')
 }finally{
  try{await browser?.close()}finally{if(server.exitCode===null&&server.signalCode===null){const end=once(server,'exit');server.kill();await end}}
 }
})
