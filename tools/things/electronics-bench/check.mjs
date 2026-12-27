// Adapted from the makerspace-equipment E5 survey. Run from the game root with a directory outside source for evidence.
import {trials} from './catalogue.mjs'
import {compare,stress} from './detail.mjs'
import {specialist} from './specialist.mjs'
import {stop} from 'esbuild'
import {createInventory} from '../../../src/things/inventory-and-ownership/index.ts'
import {createCrafting} from '../../../src/things/crafting-system/index.ts'
import {withGame} from '../../world/findings/eit-exit-frame-height/view.mjs'
import {copyFileSync} from 'node:fs'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {engWorld,engYaw} from '../../../src/eng-plan.ts'
const arg=k=>process.argv[process.argv.indexOf(k)+1],mode=Number(arg('--case'))
if(![1,2,3,4,5,6,7,8].includes(mode)||!arg('--out')?.startsWith('/'))throw Error('Pass a new evidence directory outside source')
const out=resolve(arg('--out'))
if(out===process.cwd()||out.startsWith(process.cwd()+'/'))throw Error('Use an output directory outside source')
mkdirSync(out)
if(mode===6||mode===7){
  const report=execFileSync(process.execPath,['--test','src/things/electronics-bench/city.test.mjs'],{encoding:'utf8'})
  writeFileSync(resolve(out,'seats.log'),report)
}
const player=engWorld(-20.759,52.5)
await withGame(out,async root=>{
 await stop()
 copyFileSync('REFERENCES.md',resolve(root,'assets/sources.txt'))
 for(const owner of ['sound-asset-pipeline','world-streaming','navigation']){
  const {pack}=await import('../'+owner+'/pack.mjs')
  pack(root,...(owner==='sound-asset-pipeline'?[true]:[]))
 }
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  globalThis.gc?.()
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--js-flags=--expose-gc']})
  const page=await browser.newPage({viewport:{width:800,height:450},deviceScaleFactor:1,timezoneId:'America/Toronto',locale:'en-CA'})
  page.on('pageerror',e=>console.error(e.message))
  page.on('console',m=>{if(['error','warning'].includes(m.type())&&!m.text().startsWith('ambient-light-and-occlusion binding'))console.error(m.text().slice(0,1300))})
  const date=new Date('2026-10-06T16:00:00Z')
  await page.clock.setFixedTime(date)
  await page.route('**/conditions',r=>r.fulfill({json:{clock:+date,report:null,stale:false}}))
  await page.addInitScript(()=>{let s=37;Math.random=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)})
  await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
  await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa',{timeout:90000})
  const boot=async()=>{
  await page.waitForFunction(()=>window.walk?.things.ready&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:90000})
  await page.evaluate(async({player,yaw})=>{
    const {freeze,controls,waterloo,rooms,plan,p,chase,update,render,renderer}=walk
    freeze();controls.clear();waterloo.set({sky:'Clear',minute:720})
    await walk.materialQA.settled();await walk.materialQA.mode({legacy:true})
    renderer.shadowMap.enabled=false
    globalThis.gc?.()
    const room=rooms.load(plan.layouts.find(l=>l.b.ref==='E5'),1)
    rooms.enter(room);await room.ready;await document.fonts.ready;await walk.streaming.drain();globalThis.gc?.()
    function pose(){
      p.teleport(player[0],room.y,player[1],yaw)
      chase.distance=2.7;chase.place(yaw,.27);update(0,true);update(0,true);render()
    }
    pose()
    const s=window.sedraQA,e=window.electronicsQA
    if(!s||!e)throw Error('Missing service')
    const id=await s.mount(true,'solder')
    s.service.access(true)
    const {c,inv,bench,qa}=s,cam=chase.camera,normal=cam.clone(),a=controls.arbitration
    await e.loading
    const b=e.stations.get(id)
    if(!b)throw Error('Missing electronics '+JSON.stringify([id,bench.scene.parent===room.group,bench.scene.children.map(o=>o.name),c.station(id)?.family]))
    const trace=[],events=[],cues=[],route=JSON.stringify(['bike-tail-light','solder'])
    let n=0,t=0
    c.subscribe({station:id},v=>events.push(v))
    a.service.subscribe(v=>{if(!['selection','reject'].includes(v.event))trace.push(v)})
    s.audio.observe(v=>{if(['makerspace-equipment','electronics-bench'].includes(v.owner)&&v.phase==='start')cues.push([v.owner,v.key,v.gain])})
    for(const type of ['activated','tested','received','disconnected'])e.service.on(type,v=>trace.push(v))
    function reset(){
      a.cancel('reset');s.gap=0;e.probeGap=0;e.switchGap=0
      const units=[...inv.contents(bench.unit),...inv.at(id).filter(v=>'xyz' in v.place&&!v.def.fixed&&v.id!==bench.unit),...inv.held('player').filter(v=>v.def.use==='crafting-system')]
      if(units.length){
        const producer='crafting-system',q={producer,actor:'player',minute:720,serial:inv.serial(producer),expected:{},
          changes:units.map(v=>({id:v.id,kind:'retire',cause:'qa-reset'}))}
        const plan=inv.preview(q)
        if(plan.status!=='valid')throw Error('reset '+plan.reason)
        q.expected=plan.expected
        const r=inv.commit(q)
        if(r.status!=='committed')throw Error('reset '+r.reason)
      }
      s.service.setPower(id,true);s.service.access(true)
      qa.test.seed('player','electronics',0);qa.test.force(10);c.select('player',id,route)
      events.length=trace.length=cues.length=0;t=0
      cam.copy(normal);cam.updateMatrixWorld(true)
    }
    function seed(kind,condition,place={parent:bench.unit,slot:'input'},owner='player',source='fixture'){
      const v=c.supply('player','electronics-'+(++n),kind,owner,place,source,undefined,undefined,condition)
      if(v.status!=='committed')throw Error('supply '+v.reason)
      return v.id
    }
    function aim(meter){
      const target=meter==='panel'?b.panel:meter?b.aim:bench.point
      cam.copy(normal);cam.lookAt(target.x,target.y,target.z);cam.updateMatrixWorld(true)
    }
    function present(meter=false){
      bench.draw();e.draw();aim(meter);a.present(yaw,true)
      return a.service.current()
    }
    function input(down,slot='interact',touch=false,repeat=false){
      const device=touch?'touch':slot==='primary'?'mouse':'keyboard',control=touch?'touch':slot==='primary'?'Mouse0':'KeyE'
      if(repeat)a.service.input({slot,device,control,down,repeat})
      else a.edge(slot,down,control,device)
    }
    function advanceTo(ms){
      while(t<ms){
        const dt=Math.min(ms-t,10)
        t+=dt;qa.advance(dt/1000);e.advance(dt/1000)
      }
      bench.draw();e.draw()
    }
    function press(meter=false,slot='interact',touch=false){
      const pick=present(meter)[slot]
      input(true,slot,touch);advanceTo(t+50);input(true,slot,touch,true);advanceTo(t+30);input(false,slot,touch)
      cam.copy(normal);cam.updateMatrixWorld(true)
      return pick?.key
    }
    function contact(){return b.rig.root.worldToLocal(b.rig.tip()).toArray()}
    function interrupt(kind){
      if(kind==='power'){s.service.setPower(id,false);return ()=>s.service.setPower(id,true)}
      if(kind==='permission'){s.service.access(false);return ()=>s.service.access(true)}
      if(kind==='walk'){
        const [x,z]=room.world(-20.759,52.46)
        p.teleport(x,room.y,z,yaw);controls.arbitration.cancel('movement')
        return ()=>p.teleport(player[0],room.y,player[1],yaw)
      }
      if(kind==='glass'){
        const wall=room.barriers.line(room.world(-21.3,52),room.world(-20.1,52),.005,room.y,room.y+2.1,true)
        return ()=>{for(const cell of room.barriers.grid.cells.values()){const i=cell.indexOf(wall);if(i>=0)cell.splice(i,1)}}
      }
      const {damage}=s,target=bench.keys.head,producer='furniture-asset-contract',serial=damage.next(producer)
      const r=damage.applyBatch([{producer,actor:'player',target,serial,event:'strike'+serial,incident:'impact',revision:damage.readPart(target).revision,
        point:[bench.point.x,bench.point.y,bench.point.z],normal:[1,0,0],zone:'torso',time:0,cause:'explicit',dose:200}])
      if(r.status!=='accepted'||damage.readPart(target).cp!==0)throw Error('head')
      return ()=>{
        for(const [method,other] of [['beginRepair',{}],['advanceRepair',{phase:'working'}],['finishRepair',{amount:100,replacement:true,clear:true}]]){
          const serial=damage.next(producer)
          const r=damage[method]({target,producer,serial,actor:'player',job:'iron',authorizedBy:bench.unit,incident:'fix',receipt:'repair'+serial,revision:damage.readPart(target).revision,...other})
          if(r.status!=='accepted')throw Error('repair '+r.reason)
        }
      }
    }
    function capture(label,close=false){
      bench.draw();e.draw()
      const images={},costs={},saved=cam.clone()
      for(const view of ['C','W',...label==='station-start'?['H']:[],...close?['close']:[],...label==='work500'?['side']:[]]){
        cam.copy(normal)
        if(view==='H'){
          cam.position.set(153.855208,102.045,-323.965468);cam.lookAt(153.855208,7.045,-324.965468);cam.fov=55
        }
        if(view==='W'){
          cam.position.set(147.248451,10.045,-327.347583);cam.lookAt(153.855208,7.045,-324.965468);cam.fov=74
        }
        if(view==='close'){
          const eye=label.endsWith('-finish')?[-.28,.61,.84]:/-(contact|clip|key)$/.test(label)?[.39,1.57,-.37]:label.endsWith('-start')?[-.42,1.82,.73]:/^(work|fail)/.test(label)?[.35,1.64,-.43]:[-.82,1.44,.76]
          cam.position.copy(bench.scene.localToWorld(bench.scene.position.clone().fromArray(eye)))
          const target=label.endsWith('-finish')?[0,.427,.235]:[-.035,.98,.09]
          cam.lookAt(bench.scene.localToWorld(bench.scene.position.clone().fromArray(target)));cam.fov=45
        }
        if(view==='side'){
          cam.position.copy(bench.scene.localToWorld(bench.scene.position.clone().set(.80,1.43,.44)))
          cam.lookAt(bench.scene.localToWorld(bench.scene.position.clone().set(-.07,1,.12)));cam.fov=36
        }
        if(view==='close'&&(label==='on'||label==='off')){
          const pos=e.held.group.position
          cam.position.copy(pos).add(bench.scene.localToWorld(bench.scene.position.clone().set(-.19,.06,-.38)).sub(bench.scene.localToWorld(bench.scene.position.clone().set(0,0,0))))
          cam.lookAt(pos);cam.fov=42
        }
        if(view==='close'&&label.startsWith('scan')){
          const g=e.held.group
          cam.position.copy(g.localToWorld(g.position.clone().set(.15,.22,.35)))
          cam.lookAt(g.localToWorld(g.position.clone().set(0,.075,.04)));cam.fov=34
        }
        cam.updateProjectionMatrix();cam.updateMatrixWorld(true);render();render()
        const {calls,triangles,blocked,wet}=walk.info()
        costs[view]={eye:cam.position.toArray(),calls,triangles,blocked,wet,textures:renderer.info.memory.textures}
        images[label+'-'+view]=renderer.domElement.toDataURL('image/jpeg',.96)
      }
      cam.copy(saved);cam.updateMatrixWorld(true)
      return {images,costs}
    }
    function record(){
      const stock=[...inv.contents(bench.unit),...inv.at(id).filter(v=>'xyz' in v.place&&!v.def.fixed&&v.id!==bench.unit)],held=inv.get(inv.selection('player'))
      return {t,events,trace,cues,stock:stock.map(v=>[v.id,v.def.kind]),value:b.value,points:c.practice('player','electronics').points,
        action:e.activity.read().action,selection:inv.selection('player'),held:held&&c.product(held.id),pulse:held&&e.service.sample(held.id),
        beam:!!e.held?.material.emissive.getHex()&&e.held.group.visible,patch:e.held?.patch.visible,handGap:b.fitError,contact:contact()}
    }
    Object.assign(window,{trial:{id,room,cam,normal,b,restart:()=>{t=0;events.length=trace.length=cues.length=0},reset,seed,pose,aim,present,input,advanceTo,press,contact,interrupt,capture,record,events,trace,cues,
      save:()=>s.store.snapshot('inventory-and-ownership').status,settle:()=>Promise.all([bench.voice?.ready,b.ready,s.ctx.sound.engine?.ready]),
      dispose:()=>s.reset()}})
  },{player,yaw:engYaw})
  if(!await page.evaluate(()=>document.body.classList.contains('audio')))await page.click('#audio',{force:true,timeout:5000})
  await page.evaluate(async()=>{await trial.settle();walk.update(0,true)})
  }
  await boot()
  const result={},costs={}
  const save=()=>writeFileSync(resolve(out,'trace.json'),JSON.stringify({result,costs},null,2)+'\n')
  const record=async label=>{
    const r=await page.evaluate(()=>trial.record())
    result[label]=r;save()
    console.log(label,r.t,r.events.map(v=>v.type).join('/'),r.value,r.points,r.trace.map(v=>v.event||v.type).join('/'),r.cues.length)
    return r
  }
  const capture=async(label,close=false)=>{
    const view=await page.evaluate(([l,d])=>{globalThis.gc?.();return trial.capture(l,d)},[label,close])
    costs[label]=view.costs
    for(const [name,url] of Object.entries(view.images))writeFileSync(resolve(out,name+'.jpg'),Buffer.from(url.split(',')[1],'base64'))
    save()
  }
  const advance=t=>page.evaluate(t=>trial.advanceTo(t),t)
  const work=async(draw=10,gap=0)=>page.evaluate(([draw,gap])=>{
    trial.reset();trial.seed('led-strip');trial.seed('battery-pack');sedraQA.qa.test.force(draw);sedraQA.gap=gap
    return trial.present().interact?.key
  },[draw,gap])
  const press=(meter=false,slot='interact',touch=false)=>page.evaluate(args=>trial.press(...args),[meter,slot,touch])
  const made=r=>r.events.find(e=>e.type==='result')?.result
  const errors=[]
  const check=(value,msg)=>{if(!value){console.error('FAIL',msg);errors.push(msg)}}
  if(mode>=3&&mode<=6)for(const current of process.argv.includes('--combined')?[4,5,3]:[mode]){
    console.log('CASE',current)
    try{await specialist({page,mode:current,check,advance,record,press,made,capture,result,save})}
    catch(error){console.error(error);errors.push(String(error))}
  }
  if(mode===7||mode===6&&process.argv.includes('--routes')){
    result.catalogue=trials();save()
    await page.evaluate(()=>{
      trial.reset();trial.b.equip(1)
      sedraQA.c.select('player',trial.id,JSON.stringify(['extension-cord','wire-2']))
      for(let i=0;i<3;i++)trial.seed('wire-bundle')
    })
    await press();await advance(2400)
    const wiring=await record('wire-sound')
    check(wiring.cues.length===4&&made(wiring)?.waste===20,'one cue per wire stroke')
    const route=JSON.stringify(['remote-toy-truck','program'])
    const missing=await page.evaluate(route=>{
      trial.reset()
      const {c,qa}=sedraQA,{b,id}=trial
      b.equip(3);qa.test.force(99);c.select('player',id,route)
      for(const kind of ['controller-board','small-motor','small-motor','battery-pack'])trial.seed(kind)
      return c.preview('player',id,route)
    },route)
    check(!missing.plan&&missing.shortages.length===1,'fifth part')
    await press();check(!(await record('short')).action,'no work')
    const pack=await page.evaluate(()=>{
      trial.restart()
      const {base,rig,aim}=trial.b
      return trial.seed('battery-pack',undefined,{...base.place,support:'mat',xyz:rig.root.localToWorld(aim.clone().set(.25,.912,-.025)).toArray(),
        q:rig.root.getWorldQuaternion(rig.root.quaternion.clone()).toArray()})
    })
    await capture('truck-start',true)
    await press();await advance(500);await capture('truck-contact',true)
    await advance(missing.seconds*1000);await capture('truck-finish',true)
    const truck=made(await record('truck'))
    check(truck?.used.length===5&&truck.used.includes(pack),'truck assembly')
    await advance(missing.seconds*1000+500);await press()
    await page.evaluate(()=>{
      trial.effects=[]
      trial.release=sedraQA.c.registerVessel({id:'road',use:'steer-remotely',on:sedraQA.c.result('remote-toy-truck').effect.on,
        read:()=>({open:true,point:sedraQA.bench.point}),mix:w=>trial.effects.push(w)})
    })
    await advance(missing.seconds*1000+1000);await press(false,'primary')
    const driven=await record('drive')
    check(await page.evaluate(()=>{trial.release();return trial.effects.length===1})&&driven.held?.uses===truck?.quality-1,'steering')
    await work(99);await page.evaluate(()=>trial.b.equip(1))
    await press(false,'interact',true);await advance(2900);await press();await advance(3400)
    await press(false,'primary');await advance(3550)
    const light=await record('pulse')
    check(light.held?.uses===44&&light.beam,'light use')
  }
  if(mode===8||mode===6&&process.argv.includes('--detail')){
    await work(99)
    await page.evaluate(()=>trial.b.equip(1))
    result.ordinary=await page.evaluate(()=>!!trial.present().interact?.key.startsWith('crafting-system/'))
    await page.evaluate(async()=>{
      const {bench,loadLevel}=sedraQA
      const bare=await loadLevel(bench.manifest,bench.variant,0,new AbortController().signal)
      bare.scene.position.copy(bench.scene.position);bare.scene.quaternion.copy(bench.scene.quaternion)
      bare.parts.get('product').visible=false
      bare.parts.get('control').position.x=-.37
      bare.parts.get('head').position.set(.39,-.04,0)
      bench.scene.parent.add(bare.scene);bench.scene.visible=false
      trial.bare=bare;trial.fitted=bench.scene;bench.scene=bare.scene
    })
    async function sample(label){
      const row=result[label]=await page.evaluate(compare,label)
      save()
      console.log(label,JSON.stringify(row.rows.slice(0,3)))
      check(row.bytes===4194300&&row.loader===0,label+' allocation')
      for(const r of row.rows){
        check(!r.pair.max&&!r.pair.mask&&r.auto===0,label+' '+r.view+' full fallback')
        check(r.calls<=8&&r.triangles<=8000,label+' cost')
        if(r.view==='H')check(!r.visible.count,label+' roof')
      }
    }
    await sample('base')
    await page.evaluate(()=>{
      trial.bare.release();sedraQA.bench.scene=trial.fitted;trial.fitted.visible=true
      trial.b.equip(3);trial.present()
    })
    await sample('ready');await capture('station-start',true)
    await press(false,'interact',true);await advance(500)
    await sample('contact');await capture('work500',true)
    const fitted=await record('grip')
    check(fitted.handGap<=.005&&Math.abs(fitted.contact[1]-.926)<1e-6,'working grip and actual tip')
    await advance(2400)
    await sample('delivery');await capture('station-finish',true)
    check(result.ordinary&&made(await record('done'))?.outcome==='made','ordinary input')
    result.stress=[]
    for(const shadows of [false,true]){
      const rows=await page.evaluate(stress,shadows)
      result.stress.push(...rows);save();console.log('stress',rows)
      for(const r of rows){
        const factor=shadows?2:1
        check(r.calls>0&&r.calls<=factor*(r.kind==='station'?208:104)&&r.triangles<=factor*(r.kind==='station'?208000:52000)&&r.bytes===4194300,r.kind+' stress')
      }
    }
  }
  if(mode===2||process.argv.includes('--both')){
    for(const [label,kind,condition,gap,expected] of [
      ['continuous','wire-bundle',undefined,0,'0.4 Ω'],['open','wire-bundle','unseated',0,'OL'],
      ['pack','battery-pack',undefined,0,'6.0 V'],['spent','battery-pack','spent',0,'0.0 V'],
      ['empty',undefined,undefined,0,''],['fit','wire-bundle',undefined,.002,'0.4 Ω'],
      ['miss','wire-bundle',undefined,.003,''],['broken','battery-pack','broken',0,'OL']]){
      const before=await page.evaluate(([kind,condition,gap])=>{
        trial.reset();electronicsQA.probeGap=gap
        const unit=kind&&trial.seed(kind,condition??undefined)
        return {unit,offer:trial.present(true).interact,inspection:electronicsQA.service.read(trial.id,'player')}
      },[kind,condition,gap])
      console.log(label,before.offer?.key,before.inspection)
      if(label==='continuous')await capture('meter-start',true)
      await press(true);await advance(149)
      check(!(await record(label+'-149')).value,label+' early')
      await advance(150)
      const r=await record(label+'-150')
      check(r.value===expected&&r.cues.length===Number(expected==='0.4 Ω'),label+' reading or sound')
      if(!kind)check(!r.trace.some(e=>e.event==='begin'),'empty action')
      if(gap===.003)check(r.trace.some(e=>e.event==='miss'),'gap miss')
      if(label==='continuous'||label==='open'||!kind)await capture(label+'-contact',true)
      await advance(300)
      const end=await record(label+'-300')
      check(!end.action&&end.stock.length===Number(!!kind)&&end.stock[0]?.[0]===before.unit&&!end.points,label+' release')
      if(label==='continuous')await capture('meter-finish',true)
    }
    for(const kind of ['power','walk','glass','permission','head']){
      await work();await press();await advance(2290)
      await page.evaluate(k=>{trial.restore=trial.interrupt(k);trial.advanceTo(2300)},kind)
      const r=await record(kind)
      check(r.stock.length===2&&r.events.some(e=>e.type==='cancel')&&!r.points,kind+' cancel')
      await page.evaluate(()=>trial.restore())
      await press();await advance(4700)
      check(made(await record(kind+'-restored'))?.quality===45,kind+' recovery')
    }
    for(const gap of [.020,.021]){
      await work(10,gap);await press();await advance(500)
      const r=await record('gap'+gap)
      check(r.events.some(e=>e.type===(gap===.020?'stroke':'miss')),'tip '+gap)
      await advance(gap===.020?2400:600)
      const end=await record('return'+gap)
      check(!end.action&&(gap===.020?made(end)?.quality===45:end.stock.length===2),'return '+gap)
    }
    await work();await press();await advance(2310)
    await page.evaluate(()=>{const restore=trial.interrupt('walk');trial.advanceTo(2400);restore()})
    check((await record('late')).stock[0]?.[1]==='bike-tail-light','lost committed light')
  }
  if(mode===1){
    for(const draw of [9,10]){
      const name=draw===9?'failure':'work'
      console.log('Offer',await work(draw))
      await capture(name+'-start',true)
      const winner=await press(false,'interact',draw===9)
      check(winner?.startsWith('crafting-system/'),'work input')
      for(const t of [350,500,1100,1700,2290,2300,2400]){
        await advance(t)
        const r=await record(name+t)
        if(t===2290)check(r.stock.length===2&&!r.points,'early consumption')
        if([500,1100,1700,2300].includes(t)){
          const i=(t-500)/600,[x,y,z]=r.contact
          check(Math.hypot(x+.018-.012*i,y-.926,z-.155)<.00001,'pad '+t)
        }
        if(t===2300){
          const v=made(r)
          check(v?.waste===(draw===9?60:160)&&r.points===(draw===9?1:2),'waste or practice')
          check(draw===9?r.stock.length===1&&r.stock[0][1]==='battery-pack':v?.quality===45&&v.grade==='rough','outcome')
        }
        if(t===2400)check(!r.action&&r.cues.length===4&&r.events.at(-1)?.type==='finish','return or sound')
        if(t===500||t===2400||draw===10&&t!==2290)await capture(name+t,true)
      }
    }
    const unit=made(result.work2400)?.item
    await advance(2900);await press()
    const collected=await record('collect')
    check(!!unit&&collected.selection===unit&&collected.held?.id===unit&&collected.held?.uses===45,'collection')
    check(await page.evaluate(u=>sedraQA.c.collect('player',trial.id,u).status==='refused',unit),'duplicate')
    await page.evaluate(()=>{
      trial.visibility=0
      trial.unbind=electronicsQA.service.bindBike({id:'fixture-bike',use:'signal',on:'bicycle',
        read:()=>({open:true,point:sedraQA.bench.point}),mix:work=>trial.visibility+=work.effect.by})
    })
    await advance(3400);console.log('Primary',await press(false,'primary'))
    await advance(3549);check(!(await record('before')).pulse,'early pulse')
    await advance(3550)
    const on=await record('on')
    check(on.beam&&on.pulse&&on.held?.uses===44,'light on')
    await capture('on',true)
    await advance(3900);await press(false,'primary')
    await advance(5549);check((await record('last')).beam,'short pulse')
    await advance(5550);const off=await record('off')
    check(!off.beam&&off.held?.uses===44,'light off')
    check(await page.evaluate(()=>{trial.unbind();return trial.visibility})===5,'bicycle signal')
    await capture('off',true)
    await page.waitForFunction(()=>trial.save()==='durable'&&sedraQA.store.snapshot('crafting-system').status==='durable',null,{timeout:5000})
    let after
    if(process.argv.includes('--journal')){
      // Restore both production services from the durable browser journals
      // when a second city boot exceeds the capture host's memory limit.
      const [journal,saved]=await page.evaluate(()=>['inventory-and-ownership','crafting-system'].map(key=>sedraQA.store.snapshot(key).record.data))
      const inventory=createInventory(journal),runtime=createCrafting({inventory,saved,minute:()=>720,clear:()=>true})
      after=result.reload={held:runtime.service.product(unit),selection:inventory.selection('player')}
      runtime.dispose();save()
    }else{
      await page.reload();await boot()
      after=await record('reload')
    }
    check(!!unit&&after.held?.id===unit&&after.held.uses===44&&!after.pulse,'reload')
  }
  await page.evaluate(()=>trial.dispose())
  assert.deepEqual(errors,[])
  console.log('PASS',mode)
 }finally{
  try{await browser?.close()}finally{if(server.exitCode===null&&server.signalCode===null){const end=once(server,'exit');server.kill();await end}}
 }
})
