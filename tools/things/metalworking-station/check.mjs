// Run from the game root. --dist can reuse a fresh build for several trials.
import assert from 'node:assert/strict'
import {withViewBuild} from '../../build.mjs'
import {chromium} from 'playwright-core'
import {engWorld,engYaw} from '../../../src/eng-plan.ts'
import {once} from 'node:events'
import {spawn} from 'node:child_process'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
const arg=name=>process.argv.includes(name)?process.argv[process.argv.indexOf(name)+1]:undefined
const out=resolve(arg('--out')),number=Number(arg('--case')),player=engWorld(33.544,-4.45)
assert.ok([1,2].includes(number))
assert.ok(!out.startsWith(process.cwd()+'/'))
mkdirSync(out,{recursive:true})
const trials=number===1?['a','b','touch-a','touch-b','hold']:['denied','panel','glass','level','full','loss','equal','gap','miss','early','late','power','shelf']
async function run(root){
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal']})
  for(const trial of arg('--only')?.split(',')??trials){
   assert.ok(trials.includes(trial))
   const route=trial.endsWith('b')?'b':'a',touch=trial.startsWith('touch')
  const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1,timezoneId:'America/Toronto',locale:'en-CA'})
  page.on('pageerror',e=>console.error(e.message))
  page.on('console',m=>{if(['error','warning'].includes(m.type()))console.error(m.text().slice(0,1300))})
  const date=new Date('2026-10-06T16:00:00Z')
  await page.clock.setFixedTime(date)
  await page.route('**/conditions',r=>r.fulfill({json:{clock:+date,report:null,stale:false}}))
  await page.addInitScript(()=>{let s=37;Math.random=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)})
  await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
  await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa',{timeout:90000})
   async function boot(reload=false){
    await page.waitForFunction(()=>window.walk?.things.ready&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:90000})
    if(!reload&&await page.locator('#audio').count()&&!await page.evaluate(()=>document.body.classList.contains('audio')))await page.evaluate(()=>document.querySelector('#audio')?.click())
    const result=await page.evaluate(async({player,yaw,trial,route,reload})=>{
      const {freeze,controls,waterloo,rooms,plan,go,p,chase,update,render,renderer}=walk
      freeze();controls.clear();waterloo.set({sky:'Clear',minute:720})
      await walk.materialQA.settled();await walk.materialQA.mode({legacy:true})
      renderer.shadowMap.enabled=false
      if(!await go(...player,yaw,.27))throw Error('travel')
      const room=rooms.load(plan.layouts.find(l=>l.b.ref==='PSE'),1)
      rooms.enter(room);await room.ready;await document.fonts.ready;await walk.streaming.drain()
      p.teleport(...[player[0],room.y,player[1],yaw])
      chase.distance=2.7;chase.place(yaw,.27);update(0,true);update(0,true);render()
      const s=window.metalQA
      if(!s||!await s.ready())throw Error('PSE binding')
      const {c,qa,id,inv,station}=s
      if(!reload){
        // A student who has read the public plan for the bracket.
        const d=discoveryQA.service,product='hanger-plate',page={id:product,kind:'plan',product,
          revision:c.requirement('player',JSON.stringify([product,'a'])).revision,access:()=>true,foreground:()=>true}
        const remove=d.bindSources('web-browser-and-sites',1,[page])
        d.openPlan({owner:'web-browser-and-sites',id:product,revision:1})?.advance(0);remove()
        if(d.read('player',product)!=='known')throw Error('Unread plan')
      }
      station.listen()
      // The speaker is off after a reload, so nothing has been fetched to wait for.
      if(!reload&&await station.voice?.ready.then(()=>true,()=>false)!==true)throw Error('Press recording')
      s.cues=[];s.effects=[]
      c.subscribe({actor:'player',type:'use'},e=>s.effects.push(e.work))
      s.audio.observe(e=>{if(e.owner==='metalworking-station')s.cues.push(e.phase)})
      s.present=()=>{controls.arbitration.present(yaw,true);return controls.arbitration.service.current()}
      s.report=()=>({effects:s.effects,cues:s.cues,events:s.trace(),held:inv.held('player').filter(v=>v.def.kind==='hanger-plate').map(v=>c.product(v.id)),
        selected:inv.selection('player'),output:station.output()?.id,points:c.practice('player','metal').points,
        stock:inv.contents(station.unit).map(v=>v.def.kind),pose:s.pose(),winner:s.present().interact?.key})
      if(reload)return s.report()
      qa.test.seed('player','metal',0)
      qa.test.force(trial==='loss'?9:trial==='equal'?10:99)
      s.credentials(trial!=='denied')
      s.choose(route)
      const supply=s.loadBill(route)
      if(supply.status!=='committed')throw Error('Bill '+JSON.stringify(supply))
      if(['panel','glass'].includes(trial)){
        const {point}=station,x=(point.x+p.x)/2,z=(point.z+p.z)/2
        const walls=trial==='panel'?s.ctx.physics.walls:s.ctx.physics.sight
        walls.box(x,z,1,.01,yaw,room.y,2,true)
      }
      if(trial==='level')p.y+=3
      if(trial==='gap'||trial==='miss')s.fault('gap',trial==='gap'?.020:.021)
      const a=c.preview('player',id,JSON.stringify(['hanger-plate',route]))
      const {blocked,wet,inside}=walk.info(),level=rooms.active.level
      return {blocked,wet,inside,level,evidence:station.evidence('player'),reason:a.reason,risk:a.failure,quality:a.quality,waste:a.waste,
        clock:s.ctx.clock.current().minute,zone:room.at(p.x,p.z),winner:s.present().interact?.key,xyz:[p.x,p.y,p.z]}
    },{player,yaw:engYaw,trial,route,reload})
    console.log(trial,JSON.stringify(result))
    return result
   }
   const before=await boot()
   writeFileSync(resolve(out,trial+'-start.json'),JSON.stringify(before,null,2))
   assert.equal(before.zone,'E7 Project Shop')
   assert.equal(before.inside,'Pearl Sullivan Engineering')
   assert.equal(before.level,1)
   assert.equal(before.wet,false)
   assert.equal(before.blocked,false)
   assert.equal(before.clock,720)
   const capture=async label=>{
    const images=await page.evaluate(label=>{
      const {chase,render,renderer,rooms}=walk,room=rooms.active
      metalQA.pose()
      const c=chase.camera,normal=c.clone(),images={}
      try{
        for(const view of ['normal','wide',...(['contact','gauge','chips','held'].includes(label)?['detail']:[])]){
          c.copy(normal)
          if(view!=='normal'){
            const gauge=label==='gauge',wide=view==='wide'
            const at=wide?room.world(33.544,-5.25):room.world(gauge?34.094:33.544,gauge?-5.445:-5.715)
            const eye=wide?room.world(30.344,-2.3):room.world(gauge?34.26:32.95,gauge?-5.12:-4.85)
            c.position.set(eye[0],room.y+(wide?2.6:gauge?1.11:1.54),eye[1])
            c.lookAt(at[0],room.y+(wide?1:gauge?.82:1.09),at[1]);c.fov=wide?74:gauge?34:43
            if(label==='held'&&!wide){
              // Facing the raised hand from beside the press.
              const from=room.world(33.05,-5.3)
              c.position.set(from[0],room.y+1.45,from[1])
              c.lookAt(metalQA.ctx.avatar.bones.HandR.getWorldPosition(c.position.clone()));c.fov=46
            }
            c.updateProjectionMatrix()
          }
          c.updateMatrixWorld(true);render()
          images[view]=renderer.domElement.toDataURL('image/jpeg',.96)
        }
      }finally{c.copy(normal);c.updateMatrixWorld(true)}
      return images
    },label)
    for(const [view,url] of Object.entries(images))writeFileSync(resolve(out,trial+'-'+label+'-'+view+'.jpg'),Buffer.from(url.split(',')[1],'base64'))
   }
   const step=n=>page.evaluate(n=>{metalQA.step(n);walk.controls.reconcile?.();metalQA.present()},n)
   const edge=(down,primary=false)=>touch?page.evaluate(([p,d])=>metalQA.edge(p,d),[primary,down]):
    primary?down?page.mouse.down():page.mouse.up():down?page.keyboard.down('e'):page.keyboard.up('e')
   const report=async label=>{
    const record=await page.evaluate(()=>metalQA.report())
    writeFileSync(resolve(out,trial+'-'+label+'.json'),JSON.stringify(record,null,2)+'\n')
    console.log(trial,label,record.events.map(e=>e.type+':'+e.elapsed),record.stock,record.held.map(v=>v.uses),record.pose)
    return record
   }
   await page.keyboard.press('Shift');await step(0)
   // Extra replay in the same room. The denied, missed and interrupted
   // attempts must all leave the first bar in place for the following start.
   const attempts={}
   if(process.argv.includes('--sweep')){
     await capture('before')
     const checks=await page.evaluate(()=>{
       const s=metalQA,{c,id,ctx,qa,station}=s,p=ctx.player
       const check=()=>{
         const reason=c.preview('player',id,JSON.stringify(['hanger-plate','a'])).reason
         if(reason){
           s.present();s.edge(false,true);s.step(8);s.edge(false,false)
           if(s.trace().some(e=>e.type==='started'))throw Error('Unexpected start '+reason)
         }
         return reason??'ready'
       }
       const checks={initial:check()}
       s.credentials(false);checks.denied=check();s.credentials(true)
       const y=p.y;p.y+=3;checks.floor=check();p.y=y
       for(const [name,bounds] of [['panel',ctx.physics.walls],['glass',ctx.physics.sight]]){
         if(!bounds)continue
         const q=station.point,a=(q.x+p.x)/2,b=(q.z+p.z)/2
         const walls=bounds.box(a,b,1,.01,ctx.rooms.active.yaw,y,2,true)
         checks[name]=check()
         for(const cell of bounds.grid.cells.values())for(const wall of walls){
           const index=cell.indexOf(wall);if(index>=0)cell.splice(index,1)
         }
       }
       checks.clear=check()
       s.present()
       return checks
     })
     console.log('Paths',checks)
     writeFileSync(resolve(out,'paths.json'),JSON.stringify(checks))
     assert.deepEqual(checks,{initial:'ready',denied:'permission',floor:'reach',panel:'blocked',glass:'blocked',clear:'ready'})
     if(checks.clear==='ready'){
       for(const mode of ['miss','early','power','loss']){
         await page.evaluate(mode=>{
           metalQA.trace().length=0
           metalQA.fault('gap',mode==='miss'?.021:mode==='power'?.020:0)
           metalQA.qa.test.force(mode==='loss'?9:99)
           metalQA.present()
         },mode)
         await edge(true);await step(8);await edge(false)
         await step(42)
         await step(mode==='miss'?10:179)
         if(mode==='early'){
           await page.keyboard.down('w');await step(10);await page.keyboard.up('w')
         }
         if(mode==='power')await page.evaluate(()=>metalQA.fault('power',0))
         if(mode!=='miss')await step(11)
         attempts[mode]=await report(mode)
         await page.evaluate(mode=>{
           const s=metalQA
           if(mode==='loss'){s.qa.test.seed('player','metal',0);s.loadBill('a')}
           s.fault('power',1);s.fault('gap',0);s.credentials(true)
           s.qa.test.force(10);s.present()
         },mode)
       }
       await page.evaluate(()=>{metalQA.trace().length=0;metalQA.fault('gap',0);metalQA.present()})
     }
   }
   if(!process.argv.includes('--sweep'))await capture('before')
   await edge(true);await step(8)
   const hold=trial==='hold'||process.argv.includes('--sweep')
   if(!hold)await edge(false)
   if(['denied','panel','glass','level'].includes(trial)){
     const refused=await report('refusal')
     assert.ok(before.reason&&!refused.events.some(e=>e.type==='started'))
     await capture('refusal');await page.close();continue
   }
   assert.equal(before.risk,10);assert.equal(before.quality,45)
   assert.equal(before.waste,route==='a'?810:610)
   await step(32)
   if(hold)await edge(true)
   await step(10);await capture('contact');await report('contact')
   await step(25);if(trial==='a'&&!process.argv.includes('--sweep'))await capture('chips');await step(45)
   if(hold)await edge(false)
   await step(trial==='late'?111:109)
   if(trial==='early'||trial==='late'){
    await page.keyboard.down('w')
    await step(10)
    await page.keyboard.up('w')
   }
   if(trial==='power')await page.evaluate(()=>metalQA.fault('power',0))
   await step(trial==='late'?9:11)
   let end=await report('finish')
   await capture('finish')
   if(['early','power'].includes(trial)){
    assert.ok(end.events.some(e=>e.type==='cancel')&&!end.output&&end.stock.includes('flat-bar'))
    if(trial==='power'){
      await page.evaluate(()=>metalQA.fault('power',1));await step(0)
      await edge(true);await step(8);await edge(false);await step(232)
      end=await report('retry');assert.ok(end.output)
    }
   }else if(trial==='miss'){
    assert.ok(end.events.some(e=>e.type==='miss')&&!end.output&&end.stock.includes('flat-bar'))
    assert.equal(end.events.at(-1).elapsed,.6)
   }else if(trial==='loss'){
    assert.equal(end.events.find(e=>e.type==='result').result.waste,900)
    assert.equal(end.points,1);assert.equal(end.stock.length,0)
   }else{
    assert.ok(end.output);assert.equal(end.points,2)
    assert.equal(end.events.filter(e=>e.type==='started').length,1)
    assert.deepEqual(end.events.filter(e=>e.type==='peak').map(e=>Math.round(e.elapsed*100)),[35,95,155,215])
    assert.deepEqual(end.events.filter(e=>e.type==='stroke').map(e=>Math.round(e.elapsed*100)),[50,110,170,230])
    assert.equal(end.events.filter(e=>e.type==='result').length,1)
    assert.equal(end.events.find(e=>e.type==='result').result.waste,route==='a'?810:610)
    assert.equal(end.pose.holes,2)
    if(trial!=='late')assert.equal(end.events.at(-1).elapsed,2.4)
    if(trial==='full'||process.argv.includes('--sweep')){
      const reason=await page.evaluate(()=>{metalQA.loadBill('b');return metalQA.c.preview('player',metalQA.id,JSON.stringify(['hanger-plate','b'])).reason})
      assert.ok(reason);console.log('Output refusal',reason)
    }
    if(number===1||trial==='shelf'){
      await step(50);await edge(true);await step(8);await edge(false);await step(12)
      // A second collect finds nothing. The same press now opens the workbench
      // menu, so leave that before using the bracket.
      const again=()=>page.evaluate(key=>{
        const s=metalQA,{selected,held}=s.report()
        return {selected,held:held.length,repeat:s.c.collect('player',s.id,key).status,open:!!document.querySelector('.workbench')}
      },end.output)
      const once=await again()
      if(number===1&&!touch&&!process.argv.includes('--sweep')){
        // The carried bracket follows the running world rather than the stepped job.
        const grip=await page.evaluate(async key=>{
          const grips=metalQA.ctx.get('held-props-and-grips')
          for(let i=0;i<160;i++){
            walk.update(1/60)
            const g=grips.read(key)
            if(g?.available)return {phase:g.phase,sides:g.sides,position:g.position,angle:g.angle,residuals:g.residuals}
            await new Promise(r=>setTimeout(r,25))
          }
          return {phase:grips.read(key)?.phase,inspect:grips.inspect('player')}
        },end.output)
        console.log(trial,'held',JSON.stringify(grip))
        writeFileSync(resolve(out,trial+'-grip.json'),JSON.stringify(grip,null,2)+'\n')
        assert.equal(grip.phase,'attached')
        assert.ok(grip.position<=.005&&grip.angle<=.05236,JSON.stringify(grip))
        await capture('held')
      }
      await edge(true);await step(8);await edge(false)
      const twice=await again()
      assert.deepEqual([once.selected,once.held,twice.selected,twice.held],[end.output,1,end.output,1])
      for(const r of [once,twice])assert.notEqual(r.repeat,'committed')
      assert.deepEqual([once.open,twice.open],[false,true])
      await page.keyboard.press('Escape');await step(22)
      if(trial==='shelf')await page.evaluate(()=>metalQA.fault('shelf',1))
      if(!touch){
        await page.mouse.move(640,360)
        assert.equal(await page.evaluate(()=>document.elementFromPoint(640,360)?.id),'scene')
      }
      await page.evaluate(()=>{walk.controls.reconcile?.();metalQA.present()})
      await edge(true,true);await step(8);await edge(false,true);await step(52)
      const done=await report('gauge')
      await capture('gauge')
      assert.equal(done.held.length,1);assert.equal(done.held[0].id,end.output)
      assert.equal(done.held[0].uses,trial==='shelf'?45:44)
      if(trial!=='shelf'){
        assert.equal(done.pose.mounted,end.output)
        assert.deepEqual(done.effects.map(e=>e.effect),[{on:'rack',field:'hooks',by:2}])
        assert.ok(Math.abs(done.pose.travel-.6)<1e-9)
        if(process.argv.includes('--sweep')){
          // Use the real Inventory and Crafting checkpoint bytes. A second
          // student action on this visit exercises the other bill after stow.
          const partial=await page.evaluate(async first=>{
            const s=metalQA,{inv,c,id,qa}=s,actor='player'
            walk.things.flush()
            const store=sedraQA.store
            const snapshots=['inventory-and-ownership','crafting-system'].map(k=>store.snapshot(k))
            const proof={durability:snapshots.map(r=>r.status),first:c.product(first)}
            const producer='press-check',q={producer,serial:inv.serial(producer),actor,minute:720,expected:{},
              changes:[{kind:'stow',id:first,place:{actor,slot:'pocket2'}}]}
            const preview=inv.preview(q)
            proof.stow=preview.status==='valid'?inv.commit({...q,expected:preview.expected}).status:preview.reason
            s.step(1);s.fault('gap',0);s.credentials(true);s.choose('b');qa.test.force(99)
            s.present()
            const edge=(primary,down)=>s.edge(primary,down)
            const step=n=>{s.step(n);walk.controls.reconcile?.();s.present()}
            const begin=s.trace().length
            edge(false,true);step(40);edge(false,true);step(80);edge(false,false)
            step(111)
            proof.beforeLeave=s.station.output()?.id
            return {proof,begin}
          },end.output)
          writeFileSync(resolve(out,'before-leave.json'),JSON.stringify(partial,null,2))
          await page.keyboard.down('w');await step(10);await page.keyboard.up('w')
          const replay=await page.evaluate(async({proof,begin})=>{
            const s=metalQA,{c}=s
            const edge=(primary,down)=>s.edge(primary,down)
            const step=n=>{s.step(n);walk.controls.reconcile?.();s.present()}
            step(49)
            edge(false,true);step(8);edge(false,false);step(12)
            edge(false,true);step(8);edge(false,false)
            await null;document.querySelector('.workbench>button')?.click();step(22)
            s.fault('shelf',1);edge(true,true);step(8);edge(true,false)
            proof.blocked=c.product(proof.beforeLeave)?.uses
            s.fault('shelf',0);step(20);edge(true,true);step(8);edge(true,false);step(52)
            proof.second=c.product(proof.beforeLeave)
            proof.events=s.trace().slice(begin)
            proof.mount=s.pose();proof.effects=s.effects
            walk.things.flush()
            return proof
          },partial)
          writeFileSync(resolve(out,'reuse.json'),JSON.stringify(replay,null,2))
          console.log('Reuse',JSON.stringify(replay))
          const saved=await page.evaluate(async ids=>{
            walk.things.flush();walk.things.stop();await walk.things.restart()
            const s=metalQA
            return ids.map(key=>s.c.product(key))
          },[end.output,replay.beforeLeave])
          writeFileSync(resolve(out,'restart.json'),JSON.stringify(saved,null,2))
          assert.equal(saved[0].id,end.output);assert.equal(saved[0].uses,44)
          assert.equal(replay.stow,'committed');assert.equal(replay.blocked,45)
          assert.equal(replay.events.filter(e=>e.type==='started').length,1)
          assert.equal(saved[1].id,replay.beforeLeave);assert.equal(saved[1].uses,44)
          assert.equal(saved[1].history.waste,610)
          assert.equal(replay.mount.mounted,replay.beforeLeave)
          const {miss,early,power,loss}=attempts
          assert.equal(miss.events.find(e=>e.type==='miss')?.elapsed,.5)
          assert.equal(miss.events.at(-1).elapsed,.6)
          for(const r of [miss,early,power]){
            assert.deepEqual(r.stock,['flat-bar'])
            assert.equal(r.output,undefined)
            assert.deepEqual(r.events[0].ids,loss.events[0].ids)
          }
          for(const r of [early,power]){
            assert.equal(r.events.at(-1).type,'cancel')
            assert.equal(r.events.filter(e=>e.type==='stroke').length,3)
          }
          assert.equal(loss.events.find(e=>e.type==='result')?.result.waste,900)
          assert.equal(loss.points,1)
          assert.equal(end.events.find(e=>e.type==='result')?.result.waste,810)
        }else{
          await page.evaluate(()=>metalQA.save());await page.reload({timeout:90000})
          const saved=await boot(true)
          writeFileSync(resolve(out,trial+'-reload.json'),JSON.stringify(saved,null,2))
          assert.equal(saved.held.length,1);assert.equal(saved.points,2)
          assert.equal(saved.held[0].id,end.output);assert.equal(saved.held[0].uses,44)
        }
      }
    }
   }
   await page.close()
  }
 }finally{await browser?.close();server.kill()}
}
if(arg('--dist'))await run(resolve(arg('--dist')))
else await withViewBuild(out,run)
