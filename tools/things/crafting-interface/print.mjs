import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {engWorld,engYaw} from '../../../src/eng-plan.ts'
import {install,capture} from '../3d-printing/fixture.mjs'
import {billFor} from '../3d-printing/bills.mjs'

async function attach({loaded,yaw}){
  const w=workbenchQA,s=sedraQA,{c,bench}=s,a=walk.controls.arbitration
  const trace=[],cam=walk.chase.camera,normal=cam.clone()
  c.select('player',bench.id)
  if(!w.unbind){
    w.unbind=c.registerKnowledge({read:(_,key)=>key==='cable-clip'?'known':'hidden'})
    w.service.subscribe((type,state)=>w.trace.push({type,state}))
  }
  Object.assign(w,{trace,
    power:on=>s.bench.setPower(on),restore:printCase.home,
    record:()=>w.advance(0),
    advance(ms){
      const state=printCase.at(printCase.time+ms/1000)
      w.update()
      return {...state,view:w.service.read(),trace,bill:document.querySelector('.workbench')?.innerText,
        hud:document.querySelector('.ui-value[data-slot=action]')?.innerText}
    },
    offer(){
      const {x,y,z}=s.bench.point
      cam.lookAt(x,y,z);cam.updateMatrixWorld(true);a.present(yaw,true)
      const key=a.service.current().interact?.key
      cam.copy(normal);cam.updateMatrixWorld(true)
      return key
    }})
  if(loaded)walk.p.x+=4
  return w.record()
}

export async function print(page,out,only){
  const write=(name,value)=>writeFileSync(resolve(out,name+'.json'),JSON.stringify(value,null,2)+'\n')
  const call=(name,...args)=>page.evaluate(([name,args])=>workbenchQA[name](...args),[name,args])
  const step=ms=>call('advance',ms)
  const save=async()=>{
    await page.evaluate(()=>walk.things.flush())
    await page.waitForFunction(()=>['crafting-system','inventory-and-ownership'].every(id=>sedraQA.store.snapshot(id).status==='durable'),null,{timeout:15000})
  }
  const key=async()=>{
    const winner=await call('offer')
    console.log('E',winner)
    await page.keyboard.down('e');await step(40);await page.keyboard.down('e');await step(40);await page.keyboard.up('e')
    return winner
  }
  const images=async(name,views=['C','W'])=>{
    const poses={}
    for(const view of views){
      const {image,...meta}=await page.evaluate(capture,view)
      poses[view]=meta
      await page.screenshot({path:resolve(out,name+'-'+view+'.jpg'),quality:95,timeout:12000})
    }
    await page.evaluate(()=>walk.render())
    write(name+'-poses',poses)
  }
  let reuse=await page.evaluate(()=>!!window.printCase),origin=0
  const boot=async(mode,loaded=false)=>{
    if(loaded){
      await save()
      const url=page.url()
      await page.goto('about:blank')
      await page.goto(url,{timeout:90000})
      await page.waitForFunction(()=>window.walk?.things.ready&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:100000})
    }
    const args={player:engWorld(-20.759,52.5),yaw:engYaw,mode,loaded,reset:reuse&&!loaded,
      draw:mode==='fail'?19:20,gap:0,power:!loaded,bill:billFor('clip')}
    if(!reuse||loaded)await page.evaluate(()=>window.discoveryQA?.detach())
    await page.evaluate(install,args)
    const initial=await page.evaluate(attach,args)
    await save()
    reuse=true
    console.log('Printer',mode,initial.id,initial.job?.id)
    write(mode+(loaded?'-reload':'-setup'),initial)
    if(loaded){origin=-5.6;return initial}
    if(mode==='clip'&&only.includes('0'))await images('clip-empty')
    assert.match(await key(),/\/inspect$/)
    await page.locator('.workbench canvas').waitFor({timeout:10000})
    const menu=await call('record')
    assert.match(menu.bill,/PETG filament · 30 g/)
    assert.match(menu.bill,/ · \$0( |$)/m)
    assert.equal(await page.locator('.workbench [data-control^=method-]').count(),1)
    if(mode==='clip'){
      await images('clip-entry')
      if(only.includes('0')){
        const pause=page.locator('.workbench [data-control=play]')
        await pause.click()
        const before=await call('seekPreview',0)
        await images('clip-paused')
        assert.equal((await call('seekPreview',1)).frames,before.frames)
        assert.equal(before.calls,1);assert.equal(before.triangles,316)
        await page.keyboard.press('Escape')
        await images('clip-closed')
        for(let i=0;i<10;i++){
          await key()
          await page.locator('.workbench canvas').waitFor({timeout:10000})
          if(i<9)await page.keyboard.press('Escape')
        }
      }
      const side=await call('seekPreview',2.4)
      assert.equal(side.angle,90);assert.equal(side.triangles,316)
      write('clip-side',side)
      await images('clip-selection')
    }
    for(let i=0;i<2;i++){
      await step(40);await page.keyboard.down('Enter');await step(40);await page.keyboard.up('Enter')
    }
    await step(40)
    const button=page.locator('.workbench [data-control=start]')
    assert.equal(await button.innerText(),'Print')
    await button.scrollIntoViewIfNeeded()
    const b=await button.boundingBox()
    await page.mouse.move(b.x+b.width/2,b.y+b.height/2)
    await page.mouse.down();await step(80);await page.mouse.up()
    const start=await call('record')
    assert.equal(start.events.filter(e=>e.type==='started').length,1)
    origin=start.time
    return start
  }
  const at=async(t,name)=>{
    const delta=t+origin-await page.evaluate(()=>printCase.time)
    assert(delta>=-1e-8)
    const state=await step(Math.max(0,delta)*1000)
    if(name){
      write(name,state)
      console.log(name,state.job?.status,state.job?.remaining,state.hud,state.stock,state.events.map(e=>e.type))
    }
    return state
  }
  const collect=async(t,mode)=>{
    const end=await at(t,mode+'-delivered')
    const results=end.events.filter(e=>e.type==='result')
    assert.equal(results.length,1)
    const {quality,waste,item}=results[0].result
    assert.deepEqual([quality,waste,end.practice,end.stock.length,end.stock[0][0]],[40,10,2,1,item])
    await at(t+.5)
    assert.match(await key(),/\/collect$/)
    const taken=await at(t+1.2,mode+'-collected')
    assert.deepEqual(taken.held.map(v=>v.id),[item])
    assert.equal(taken.events.filter(e=>e.type==='started').length,end.events.filter(e=>e.type==='started').length)
    await images(mode+'-collected')
    await save()
  }
  if(only.includes('5')){
    await boot('clip')
    assert.equal((await at(.49,'before')).events.filter(e=>e.type==='commit').length,0)
    assert.equal((await at(.5,'deposit')).events.filter(e=>e.type==='commit').length,1)
    const run=await at(.6,'running')
    assert.equal(run.job.status,'running');assert.equal(run.worker,undefined)
    const half=await at(15.6,'half'),p=half.print
    await images('half',['C','W','detail'])
    assert.deepEqual([p.complete,p.grams,p.total],[37,15,75])
    for(const [v,n] of [[p.fraction,.5],[p.turns,1],[p.drop,7.5],[half.job.progress,15.6/30.6]])assert(Math.abs(v-n)<1e-8)
    await collect(30.6,'clip')
  }
  if(only.includes('6')||only.includes('c')){
    await boot('cancel')
    const original=await at(5.52)
    await key()
    await page.locator('[data-control=cancel-job]').click()
    await page.evaluate(id=>sedraQA.c.cancel(id),original.job.id)
    const stop=await at(5.6,'cancelled')
    assert.equal(stop.job,undefined);assert.deepEqual(stop.stock,original.stock);assert.equal(stop.practice,0)
    await save()
    await boot('fail')
    const fail=await at(30.6,'failure')
    assert.equal(fail.print.state,'failed');assert.equal(fail.stock.length,0);assert.equal(fail.practice,1)
    await images('curls',['C','W','detail'])
    await save()
  }
  if(only.includes('6')||only.includes('p')){
    await boot('power')
    const start=await at(.61,'leaving')
    await page.evaluate(()=>{walk.p.x+=4})
    await at(5.6);await call('power',false)
    await at(5.6,'power-off')
    await save()
    await page.waitForFunction(()=>Math.abs(sedraQA.store.snapshot('crafting-system').record.data.machines[0].elapsed-5.6)<1e-8)
    await boot('power',true)
    const paused=await at(13.6,'paused')
    assert.equal(paused.job.id,start.job.id);assert.equal(paused.job.remaining,25)
    await call('power',true)
    await page.evaluate(()=>{
      const {c,bench}=sedraQA
      printCase.filler=c.supply('player','parcel','hardwood-blank','player',{parent:bench.unit,slot:'output',position:'c1'},'fixture').id
    })
    await save()
    assert.equal((await at(38.6,'clearance')).job.status,'clearance')
    const replies=await page.evaluate(async()=>{
      const s=sedraQA,{c,bench}=s,old=c.attach(bench.id),id=c.machines(bench.id)[0].id
      s.reset();await printCase.reset();s.bench.setPower(true);c.select('player',bench.id)
      printCase.remove(printCase.filler)
      const current=c.attach(bench.id)
      return [old.ready(id),current.ready(id),current.ready(id)]
    })
    assert.deepEqual(replies,[false,true,false])
    origin=-38.6
    await call('restore')
    await collect(38.6,'power')
  }
  console.log('Print checks passed',only)
}
