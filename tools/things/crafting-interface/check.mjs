import {coverage} from './coverage.mjs'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {spawn,execFileSync} from 'node:child_process'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {engWorld,engYaw} from '../../../src/eng-plan.ts'
import {install} from './fixture.mjs'
import {print} from './print.mjs'
import {inspect,spoon} from './inspect.mjs'

export async function replay(page,out,only='123'){
  const write=(name,value)=>writeFileSync(resolve(out,name+'.json'),JSON.stringify(value,null,2)+'\n')
  const call=(name,...args)=>page.evaluate(([name,args])=>workbenchQA[name](...args),[name,args])
  page.setDefaultTimeout(4000)
  if(!/[1234s7890]/.test(only))return print(page,out,only)
  const first=await page.evaluate(install,{player:engWorld(-20.759,52.5),yaw:engYaw})
  write('setup',first);console.log('Setup',first)
  let variant=0
  const record=async name=>{
    const result=await call('record')
    write(['open','selection','admit'].includes(name)?name+'-'+variant:name,result)
    console.log(name,result.view.status,result.focus,result.events.map(e=>e.type).join(' '),result.stock)
    return result
  }
  const images=async(name,views=['C','W'])=>{
    const poses={}
    try{
      for(const view of views){
        poses[view]=await call('camera',view)
        await page.screenshot({path:resolve(out,name+'-'+view+'.jpg'),quality:95,timeout:10000})
      }
    }finally{await call('camera','C')}
    write(name+'-poses',poses)
  }
  const advance=ms=>call('advance',ms)
  const key=async(touch=false,meter=false)=>{
    const winner=await call('offer',meter)
    console.log('E',winner)
    if(touch){
      await call('edge',true,true);await advance(40);await call('edge',true,true,true)
      await advance(40);await call('edge',false,true)
    }else{
      await page.keyboard.down('e');await advance(40);await page.keyboard.down('e')
      await advance(40);await page.keyboard.up('e')
    }
    return winner
  }
  const button=id=>page.locator('.workbench [data-control="'+id+'"]')
  const centre=async id=>{
    const control=button(id)
    await control.scrollIntoViewIfNeeded({timeout:2500})
    const b=await control.boundingBox()
    return [b.x+b.width/2,b.y+b.height/2]
  }
  const fingers=await page.context().newCDPSession(page)
  const tap=async id=>{
    const [x,y]=await centre(id)
    await fingers.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]})
    await advance(40)
    await fingers.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  }
  const enter=async()=>{await page.keyboard.down('Enter');await advance(40);await page.keyboard.up('Enter')}
  const choose=async(touch=false,save=false)=>{
    assert.match(await key(touch),/\/inspect$/)
    const r=await record('open')
    assert.equal(r.view.status,'inspecting')
    assert.equal(await page.locator('.workbench').count(),1)
    assert.equal(r.focus,'result-bike-tail-light')
    if(save)await images('entry')
    await advance(40)
    if(touch)await tap(r.focus);else await enter()
    await advance(40)
    if(touch)await tap(await page.locator('.workbench [data-control^="method-"]').first().getAttribute('data-control'))
    else await enter()
    await advance(40)
    const ready=await record('selection')
    assert.equal(ready.focus,'start')
    assert.match(ready.bill,/1 \/ 2 ready/)
    assert.match(ready.bill,/45\/100/);assert.match(ready.bill,/10%/);assert.match(ready.bill,/160 g/)
    assert.equal(ready.bill.match(/Station ·/g)?.length,2)
    if(save)await images('selection')
    assert.equal(ready.events.length,0)
  }
  const down=async()=>{
    const p=await centre('start')
    await page.mouse.move(...p);await page.mouse.down()
  }
  const start=async(touch=false)=>{
    if(touch)await tap('start')
    else{await down();await advance(80);await page.mouse.up()}
    const now=await record('admit')
    assert.equal(now.events.filter(e=>e.type==='started').length,1)
    assert.equal(now.view.status,'attended')
    assert(!now.edges.some(e=>e.event==='begin'&&e.slot==='primary'))
  }
  const reset=async mode=>{
    variant++
    await call('reset',mode)
    await page.evaluate(()=>walk.things.flush())
    await page.waitForFunction(()=>sedraQA.store.snapshot('inventory-and-ownership').status==='durable',null,{timeout:10000})
  }
  const failures=[]
  async function trial(name,run){
    try{await run()}
    catch(error){
      failures.push(error)
      console.error('Failed',name,error)
      await record('failed-'+name)
      await images('failed-'+name,['C'])
      await page.mouse.up()
      await page.evaluate(()=>{workbenchQA.openDoor?.();window.dispatchEvent(new Event('focus'))})
    }
  }
  if(only.includes('1'))await trial('light',async()=>{
    for(const mode of ['menu','direct','touch']){
      if(mode==='touch')await fingers.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1})
      await reset(mode)
      if(mode==='direct')assert.match(await key(),/\/work$/)
      else{await choose(mode==='touch',mode==='menu');await start(mode==='touch')}
      let elapsed=mode==='direct'?80:0
      for(const t of [350,500,2300,2400]){
        await advance(t-elapsed);elapsed=t
        const tag=mode+t
        const r=await record(tag)
        if(mode==='menu')await images(tag,t===500?['C','W','side']:['C','W'])
        if(t===2400){
          for(const type of ['peak','stroke'])assert.equal(r.events.filter(e=>e.type===type).length,4)
          assert.equal(r.events.find(e=>e.type==='contact').elapsed.toFixed(2),'2.30')
          assert.equal(r.events.at(-1).type,'finish')
          assert.deepEqual(r.stock,['bike-tail-light']);assert.equal(r.points,2)
        }
      }
    }
    await fingers.send('Emulation.setTouchEmulationEnabled',{enabled:false})
    await reset('meter');assert.match(await key(false,true),/\/test$/)
    await advance(70)
    const meter=await record('meter')
    assert.equal(meter.value,'6.0 V');assert.equal(meter.events.length,0)
    await images('meter');await advance(150)
  })
  if(only.includes('2'))await trial('bills',async()=>{
    await reset('empty');await key()
    const empty=await record('missing')
    assert.match(empty.bill,/broken monitor/i);assert.match(empty.bill,/unused emergency kit/i)
    await page.locator('.workbench [data-control^="method-"]').nth(1).click()
    const other=await record('other')
    assert.match(other.bill,/speaker driver/i);assert.match(other.bill,/switch kit/i)
    assert(await button('start').isDisabled());await down();await page.mouse.up()
    assert.equal((await call('record')).events.length,0)
    await images('missing')
    await call('knowledge','seen')
    const seen=await record('seen')
    assert.doesNotMatch(seen.bill,/battery|strip|light|Solder/i)
    await button('search').fill('light')
    assert.equal(await page.locator('.workbench [data-control^="result-"]').count(),0)
    await button('search').fill('')
    await call('knowledge','hidden')
    assert.equal(await page.locator('.workbench [data-control^="result-"]').count(),0)
    await call('knowledge','known')
    assert.equal(await page.locator('.workbench [data-control^="method-"]').count(),2)
    await reset();await call('door')
    assert(!String(await call('offer')).endsWith('/inspect'))
    await call('openDoor');await choose()
    await button('slot-0').click()
    await page.locator('.workbench [data-control^="pin-0-"]').first().click()
    const id=await page.evaluate(()=>sedraQA.inv.contents(sedraQA.bench.unit).find(v=>v.def.kind==='led-strip').id)
    await call('stock','led-strip')
    await advance(0);await down();await advance(40);await call('remove',[id]);await advance(40);await page.mouse.up()
    const lost=await record('lost')
    assert.equal(lost.events.length,0);assert.match(lost.bill,/Pinned part unavailable/)
    await button('auto-0').click();await start();await advance(2400)
    assert.equal((await record('repinned')).points,2);await images('repinned')
  })
  if(only.includes('3'))await trial('interruption',async()=>{
    for(const kind of ['outside','pointercancel','blur','escape','permission','power','room']){
      await reset();await choose();await down();await advance(40)
      if(kind==='outside')await page.mouse.move(1,1)
      if(kind==='pointercancel')await page.evaluate(()=>window.dispatchEvent(new PointerEvent('pointercancel',{pointerId:1})))
      if(kind==='blur')await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
      if(kind==='escape')await page.keyboard.press('Escape')
      if(kind==='permission')await call('permission',false)
      if(kind==='power')await call('fault',10,0,false)
      if(kind==='room')await page.evaluate(()=>{walk.rooms.active.level++;workbenchQA.update()})
      await advance(40);await page.mouse.up()
      const r=await record(kind)
      assert(!r.events.some(e=>e.type==='started'))
      if(kind==='room')await page.evaluate(()=>walk.rooms.active.level--)
      if(kind==='blur')await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
    }
    for(const [mode,draw,gap] of [['failed',9,0],['miss',10,.021],['limit',10,.02],['walk',10,0],['after',10,0]]){
      await reset();await call('fault',draw,gap);await choose();await start()
      if(mode==='walk'||mode==='after'){
        const t=mode==='walk'?2290:2300
        await advance(t)
        await page.keyboard.down('w')
        await page.evaluate(()=>{walk.update(.08)})
        await page.keyboard.up('w');await call('home')
        await advance(110)
      }else await advance(2400)
      const r=await record(mode)
      if(mode==='failed'){
        assert.equal(r.points,1);assert.deepEqual(r.stock,['battery-pack'])
        assert.equal(r.events.find(e=>e.type==='result').result.waste,60)
      }else if(mode==='miss'){
        assert.equal(r.events.at(-1).elapsed,.6);assert.equal(r.events.at(-2).type,'miss');assert.equal(r.points,0)
      }else if(mode==='walk'){
        assert.equal(r.events.at(-1).type,'cancel');assert.equal(r.stock.length,2)
        await key();await enter();await enter();await down();await page.mouse.up();await advance(2400)
        assert.equal((await record('retry')).points,2)
      }else assert.deepEqual(r.stock,['bike-tail-light'])
    }
    assert.match(await key(),/\/collect$/);await key()
    assert.equal((await record('collected')).held.filter(kind=>kind==='bike-tail-light').length,1)
    await images('collected')
  })
  if(/[7890]/.test(only))await coverage(page,out,only,{call,images,reset,key,button})
  if(only.includes('4'))await inspect(page,out,{call,images,reset,key,button})
  if(only.includes('4')||only.includes('s'))await spoon(page,{call,images})
  if(/[56cp]/.test(only)){
    await page.evaluate(()=>workbenchQA.releaseKnowledge())
    await print(page,out,only)
  }
  if(failures.length)throw new AggregateError(failures,'Workbench failures')
  console.log('Workbench checks passed',only)
}

async function main(){
  assert(['1','2','3'].includes(process.argv[2]))
  const out=resolve(process.argv[3])
  assert(!out.startsWith(process.cwd()+sep)&&out!==process.cwd())
  mkdirSync(out,{recursive:true})
  const checks=execFileSync(process.execPath,['--test','src/things/crafting-interface/workbench.test.mjs',...(process.argv[2]==='3'?['src/things/crafting-interface/coverage.test.mjs']:[])])
  writeFileSync(resolve(out,'detached.txt'),checks)
  await withViewBuild(out,async root=>{
    const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
    let browser
    try{
      const [line]=await once(server.stdout,'data')
      browser=await chromium.launch({channel:'chrome',args:['--mute-audio']})
      const groups=process.argv[4]?[process.argv[4]]:process.argv[2]==='3'?['123','4056','9087']:process.argv[2]==='2'?['123','456']:['123']
      for(const group of groups){
        const page=await browser.newPage({viewport:{width:960,height:540},hasTouch:false,deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto'})
        const date=new Date('2026-10-06T16:00:00Z')
        await page.clock.setFixedTime(date)
        await page.route('**/conditions',r=>r.fulfill({json:{clock:+date,report:null,stale:false}}))
        await page.addInitScript(()=>{let s=37;Math.random=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)})
        await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa#platform5')
        await page.waitForFunction(()=>window.walk?.things.ready&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0)
        await replay(page,out,group)
        await page.close()
      }
    }finally{await browser?.close();server.kill()}
  })
}
if(import.meta.url===pathToFileURL(process.argv[1]).href)await main()
