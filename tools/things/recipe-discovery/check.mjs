// Run from the game root with the evidence directory outside the source tree.
import assert from 'node:assert/strict'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {engWorld,engYaw} from '../../../src/eng-plan.ts'

async function install({player,yaw,milestone}){
  const {freeze,controls,waterloo,rooms,plan,p,chase,update,render,renderer}=walk
  freeze();controls.clear();waterloo.set({sky:'Clear',minute:720})
  await walk.materialQA.settled();await walk.materialQA.mode({legacy:true})
  renderer.shadowMap.enabled=false
  rooms.reset()
  const room=rooms.load(plan.layouts.find(l=>l.b.ref==='E5'),1)
  rooms.enter(room);await room.ready;await document.fonts.ready;await walk.streaming.drain()
  p.teleport(player[0],room.y,player[1],yaw)
  chase.distance=2.7;chase.place(yaw,.27);update(0,true);update(0,true);render()
  const d=discoveryQA,s=sedraQA,e=electronicsQA,{c,inv,qa}=s,actor='player'
  let id=await s.mount(true,'solder'),bench=s.bench,printer=false
  s.service.access(true);s.service.setPower(id,true)
  await e.loading
  await Promise.all([bench.voice?.ready,e.stations.get(id).ready,s.ctx.sound.engine?.ready])
  const cam=chase.camera,normal=cam.clone(),events=[],edges=[]
  c.subscribe({station:id},event=>events.push(event))
  controls.arbitration.service.subscribe(event=>{if(!['selection','reject'].includes(event.event))edges.push(event)})
  qa.test.seed(actor,'electronics',0);qa.test.force(10)
  c.select(actor,id,undefined)
  function supply(){
    return ['led-strip','battery-pack'].map(kind=>{
      const r=c.supply(actor,'discovery-'+inv.serial('crafting-system'),kind,actor,{parent:bench.unit,slot:'input'},'fixture')
      if(r.status!=='committed')throw Error(r.reason)
      return r.id
    })
  }
  let speaker
  if(milestone!==2)supply()
  function aim(){
    const v=speaker??bench.point
    cam.copy(normal);cam.lookAt(v.x,v.y,v.z);cam.updateMatrixWorld(true)
    d.present(yaw)
    const winner=controls.arbitration.service.current().interact?.key
    cam.copy(normal);cam.updateMatrixWorld(true)
    return winner
  }
  function camera(view){
    cam.copy(normal)
    if(view==='W'){
      cam.position.set(147.248451,10.045,-327.347583);cam.lookAt(154.140987,7.045,-325.120244);cam.fov=74
    }else if(view==='joint'||view==='maker'){
      const point=discoveryQA.measure()?.joint
      if(point){
        cam.position.set(...point).add(cam.position.clone().set(...(view==='maker'?[-.22,.18,-.19]:[.12,.25,-.26])))
        cam.lookAt(...point);cam.fov=view==='joint'?36:47
      }
    }else if(view==='side'){
      cam.position.copy(bench.scene.localToWorld(bench.scene.position.clone().set(.8,1.43,.44)))
      cam.lookAt(bench.scene.localToWorld(bench.scene.position.clone().set(-.07,1,.12)));cam.fov=36
    }
    cam.updateProjectionMatrix();cam.updateMatrixWorld(true);render()
    const {wet,blocked,x,y,z,calls,triangles}=walk.info()
    return {x,y,z,wet,blocked,calls,triangles,eye:cam.position.toArray(),fov:cam.fov}
  }
  const record=()=>({steps:discoveryQA.steps,social:discoveryQA.social(),audit:d.audit(),machines:c.machines(id),events,edges,changes:d.trace,rows:c.list(actor,id),journal:d.service.journal(actor),
    points:c.practice(actor,printer?'printing':'electronics').points,stock:inv.contents(bench.unit).map(v=>[v.def.kind,v.gross]),
    menu:document.querySelector('.ui-menu')?.innerText,save:s.store.snapshot('recipe-discovery').status})
  Object.assign(window,{fixture:{id,aim,speaker(pos){speaker=pos},camera,record,supply,async print(){
    id=await s.mount(true,'printer');bench=s.bench;printer=true
    s.service.access(true);bench.setPower(true);await bench.voice?.ready
    qa.test.seed(actor,'printing',0);qa.test.force(20)
    c.select(actor,id,undefined)
    events.length=edges.length=0
    c.subscribe({station:id},event=>events.push(event))
    const stock=c.supply(actor,'test-filament','print-filament',actor,{parent:bench.unit,slot:'input'},'fixture')
    if(stock.status!=='committed')throw Error(stock.reason)
    return id
  },advance(ms){
    for(let n=ms;n>0;n-=10){const dt=Math.min(n,10)/1000;qa.advance(dt);if(milestone===2)d.advance(dt);if(printer)printingQA.advance(dt);else e.advance(dt)}
    bench.draw();if(!printer)e.draw();if(milestone!==2)d.advance(ms/1000);window.workbenchQA?.update()
  },sight(){
    const loc={city:'waterloo',room:'E5',level:1},eye={x:p.x,y:p.y+1.6,z:p.z}
    return d.sight({kind:'world',revision:1,front:true,loaded:true,present:true,awake:true,eye,point:{...eye,z:p.z+1},
      observer:loc,object:loc,x:0,y:0,depth:1,barrier:'clear'})
  },stow(){
    const item=inv.held(actor).find(v=>v.def.kind==='bike-tail-light')
    const producer='fixture',q={actor,producer,serial:inv.serial(producer),minute:29855040,expected:{},
      changes:[{id:item.id,kind:'move',place:{actor,slot:'pocket1'}}]}
    return inv.commit({...q,expected:inv.preview(q).expected}).status
  }}})
  return {id,point:bench.point,pose:camera('C'),winner:aim(),audit:d.audit(),sky:waterloo.value.sky,minute:waterloo.value.minute}
}

export async function replay(page,out,milestone=1,mode='bench',touch=false){
  page.setDefaultTimeout(5000)
  const write=(name,data)=>writeFileSync(resolve(out,name+'.json'),JSON.stringify(data,null,2)+'\n')
  const setup=await page.evaluate(install,{player:engWorld(-20.759,52.5),yaw:engYaw,milestone})
  console.log('E5',setup);write('setup',setup)
  const {x,y,z}=setup.pose
  for(const [index,n] of [x,y,z,setup.point.x,setup.point.y,setup.point.z].entries())
    assert(Math.abs(n-[152.822009,6.045,-324.405893,153.525464,7.095,-324.786880][index])<.001)
  const call=(name,...args)=>page.evaluate(([name,args])=>fixture[name](...args),[name,args])
  const advance=ms=>call('advance',ms)
  async function capture(name,views=['C','W']){
    if(['seen','known','front','turned'].includes(name))await page.waitForFunction(()=>document.querySelector('.workbench aside canvas'))
    const row=await call('record')
    console.log(name,row.rows.length,row.points,row.audit,row.stock,row.menu)
    const poses={}
    try{
      for(const view of views){
        poses[view]=await call('camera',view)
        await page.screenshot({path:resolve(out,name+'-'+view+'.jpg'),quality:95,timeout:10000})
      }
    }finally{await call('camera','C')}
    write(name,{...row,poses})
    return row
  }
  const control=id=>page.locator('.ui-menu [data-control="'+id+'"]')
  async function edge(touch=false){
    const key=await call('aim')
    console.log('E',key)
    if(touch){
      await page.evaluate(()=>discoveryQA.edge(true,true));await advance(80);await page.evaluate(()=>discoveryQA.edge(false,true))
    }else{
      await page.keyboard.down('e');await advance(40);await page.keyboard.down('e');await advance(40);await page.keyboard.up('e')
    }
    await advance(40)
    return key
  }
  const fingers=await page.context().newCDPSession(page)
  async function select(id,touch=false){
    const button=control(id)
    await button.scrollIntoViewIfNeeded()
    if(touch){
      const b=await button.boundingBox()
      await fingers.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2}]})
      await advance(40);await fingers.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    }else{
      await button.focus();await page.keyboard.down('Enter')
      if(id!=='attempt'&&id!=='retry'&&id!=='study')await advance(40)
      await page.keyboard.up('Enter')
    }
    if(id!=='attempt'&&id!=='retry'&&id!=='study')await advance(40)
  }
  if(milestone===2){
    const qa=(name,...args)=>page.evaluate(([name,args])=>discoveryQA[name](...args),[name,args])
    await qa('load')
    const chat=async(label,touch=false)=>{
      const button=page.locator('[data-control="'+label+'"]:visible')
      if(touch){
        const box=await button.boundingBox()
        await fingers.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]})
        await advance(40);await fingers.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
      }else{await button.focus();await page.keyboard.down('Enter');await page.keyboard.up('Enter')}
    }
    if(mode==='bench'||mode==='interrupt'){
      const unit=await qa('sample',setup.id)
      await capture('entry')
      if(mode==='interrupt'){
        const failures=[]
        for(const cause of ['door','hidden','permission','movement']){
          assert.match(await edge(touch),/\/inspect$/)
          for(const control of ['samples','sample-0','study'])await select(control,touch)
          await advance(2290)
          assert(await qa('measure'))
          await page.evaluate(cause=>{
            if(cause==='permission')sedraQA.service.access(false)
            else if(cause==='movement')walk.p.x+=.25
            else discoveryQA.stage({[cause]:true})
          },cause)
          await advance(110)
          const state=await call('record')
          assert.equal(await qa('measure'),undefined)
          assert.equal(state.journal.length,0)
          assert.equal(state.points,0)
          assert.equal(await page.evaluate(id=>sedraQA.inv.get(id)?.gross,unit),80)
          failures.push({cause,unit,state})
          await page.evaluate(cause=>{
            if(cause==='permission')sedraQA.service.access(true)
            else if(cause==='movement')walk.p.x-=.25
            else discoveryQA.stage({[cause]:false})
          },cause)
        }
        write('interruptions',failures)
      }
      assert.match(await edge(touch),/\/inspect$/)
      await select('samples',touch)
      await select('sample-0',touch)
      const decision=await capture('warning')
      console.log('Presented',await qa('measure'))
      assert.match(decision.menu,/80 g/)
      await select('study',touch)
      const contacts=[]
      for(let i=0;i<4;i++){
        if(i===3){
          await advance(590)
          assert(await page.evaluate(id=>!!sedraQA.inv.get(id),unit))
          await advance(10)
        }else await advance(i?600:500)
        const measured=await qa('measure')
        console.log('Study',i,measured)
        assert(measured?.gripError<=.02)
        assert.deepEqual(measured.tip,measured.joint)
        contacts.push(measured)
        await capture('contact-'+i,i===3?['C','W','side','joint']:['side','joint'])
        assert(measured)
      }
      write('sockets',contacts)
      await advance(100)
      const row=await call('record')
      assert.equal(row.points,0)
      assert.equal(row.stock.length,0)
      assert.equal(row.journal[0].product,'bike-tail-light')
      assert.equal(row.changes.filter(e=>e.type==='learned').length,1)
    }else{
      assert.equal(await qa('pair'),'committed')
      const pos=await qa('encounter')
      await qa('roster',mode==='rover')
      await call('speaker',pos)
      await capture('greeting')
      assert.match(await edge(touch),/\/greet$/)
      await chat('What are you making?',touch)
      await capture('request')
      await chat('Could you show me?',touch)
      console.log('After question',await qa('measure'),await qa('social'))
      for(let i=0;i<4;i++){
        await advance(i===0?500:i===3?590:600)
        if(i===3){
          assert.equal((await qa('social')).visits,0);await advance(10)
        }
        const measured=await qa('measure')
        assert(measured?.gripError<=.02)
        assert.deepEqual(measured.tip,measured.joint)
        console.log('Demonstration',i,measured)
        await capture('lesson-'+i,i===3?['C','W','maker']:['maker'])
      }
      const result=await qa('social')
      write('visit',result)
      assert.deepEqual(result,{toward:[2,3,1,0,0],reverse:[2,2,1,0,0],visits:1,openings:1})
      await advance(100)
      await qa('roster',false)
      assert.equal((await call('record')).journal[0].product,mode==='rover'?'inspection-rover':'bike-tail-light')
    }
    await page.evaluate(()=>walk.things.flush())
    write('final',await call('record'))
    return
  }
  assert.match(await edge(),/\/inspect$/)
  const first=await capture('hidden')
  assert.equal(first.rows.length,0);assert.equal(await page.locator('.workbench canvas').count(),0)
  await page.keyboard.press('Escape')
  assert.equal(await call('sight'),true)
  await edge()
  const seen=await capture('seen')
  assert.equal(seen.rows.length,1);assert.equal(await control('previous').count(),0)
  assert.doesNotMatch(seen.menu,/bike|light|solder/i)
  await control('search').fill('light')
  assert.doesNotMatch(await page.locator('.ui-menu').innerText(),/Unidentified/)
  await control('search').fill('')
  await select('parts')
  const pack=await page.getByRole('button',{name:/battery pack/i}).getAttribute('data-control')
  const strip=await page.getByRole('button',{name:/LED strip/i}).getAttribute('data-control')
  await select(pack);assert(await control('attempt').isDisabled());await select(pack)
  await select(strip);await select(pack)
  const terms=await capture('quote')
  assert.doesNotMatch(terms.menu,/bike|reading light|tail light/i)
  assert.match(terms.menu,/10%/);assert.match(terms.menu,/160 g/)
  await select('attempt')
  await advance(2290)
  const prior=await call('record')
  assert.equal(prior.stock.length,2);assert.equal(prior.points,0)
  await advance(10)
  const made=await capture('joint',['C','W','side'])
  assert.deepEqual(made.stock,[['bike-tail-light',80]])
  assert.equal(made.points,2);assert.equal(made.rows.length,2)
  assert.equal(made.changes.filter(e=>e.type==='learned').length,1)
  await advance(100)
  assert.match(await edge(),/\/collect$/)
  assert.equal(await call('stow'),'committed')
  await call('supply')
  await edge()
  await capture('known')
  await page.keyboard.press('Escape')
  await page.evaluate(()=>discoveryQA.injectFault('hold'))
  await edge()
  await page.waitForFunction(()=>discoveryQA.audit().held===1&&document.querySelector('.workbench aside'))
  await page.evaluate(()=>discoveryQA.injectFault('remove'))
  await select('retry')
  await page.locator('.workbench canvas').waitFor({state:'visible',timeout:12000})
  await page.evaluate(()=>discoveryQA.restore())
  await page.waitForFunction(()=>discoveryQA.audit().held===0)
  const front=await capture('front')
  assert.equal(front.audit.angle,0)
  await control('previous').click();await page.evaluate(()=>workbenchQA.seekPreview(.6))
  const side=await capture('turned')
  assert.equal(side.audit.angle,270);assert.equal(side.audit.triangles,224)
  await page.keyboard.press('Escape')
  await page.emulateMedia({reducedMotion:'reduce'})
  await edge()
  await page.locator('.workbench canvas').waitFor({state:'visible',timeout:12000})
  await control('previous').click()
  assert.equal((await call('record')).audit.angle,270)
  await page.keyboard.press('Escape')
  await edge(true)
  for(const id of ['parts',strip,pack,'attempt'])await select(id,true)
  await advance(2400)
  const second=await capture('reading')
  assert.equal(second.points,4)
  assert.deepEqual(second.journal.map(r=>r.product),['bike-tail-light','reading-light'])
  await call('print')
  assert.match(await edge(),/\/inspect$/)
  await capture('printer')
  await select('parts')
  await select(await page.getByRole('button',{name:/PETG filament/i}).getAttribute('data-control'))
  const print=await capture('print-terms')
  assert.doesNotMatch(print.menu,/cable clip/i)
  await select('attempt');await advance(610)
  await page.evaluate(()=>{walk.p.x+=4})
  await advance(9990)
  await page.evaluate(()=>sedraQA.bench.setPower(false))
  await advance(10)
  const paused=await call('record')
  assert.equal(paused.machines[0].status,'paused')
  assert.equal(paused.points,0)
  await page.evaluate(()=>{walk.things.flush();sedraQA.bench.setPower(true)})
  await advance(20010)
  const printed=await capture('printed')
  assert.equal(printed.points,2)
  assert.equal(printed.journal.at(-1).product,'cable-clip')
  assert.deepEqual(printed.stock,[['cable-clip',20]])
  await page.evaluate(()=>walk.things.flush())
}

if(import.meta.url===pathToFileURL(process.argv[1]).href){
  const out=resolve(process.argv[3]??'.')
  if(!['1','2'].includes(process.argv[2])||out===process.cwd()||out.startsWith(process.cwd()+sep))throw Error('Pass 1 or 2 and a fresh output directory outside source')
  mkdirSync(out)
  writeFileSync(resolve(out,'isolated.log'),execFileSync(process.execPath,['--test','src/things/recipe-discovery/discovery.test.mjs','src/things/recipe-discovery/lessons.test.mjs']))
  await withViewBuild(out,async root=>{
    const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
    let browser
    try{
      const [line]=await once(server.stdout,'data')
      browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']})
      const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:'America/Toronto',locale:'en-CA'})
      const date=new Date('2026-10-06T16:00:00Z')
      await page.clock.setFixedTime(date)
      await page.route('**/conditions',r=>r.fulfill({json:{clock:+date,report:null,stale:false}}))
      await page.addInitScript(()=>{let s=37;Math.random=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)})
      await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
      await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa#platform5')
      await page.waitForFunction(()=>window.walk?.things.ready&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:90000})
      await replay(page,out)
      if(process.argv[2]==='2')for(const mode of ['bench','maker','rover','interrupt'])for(const touch of [false,true]){
        const dir=resolve(out,mode+(touch?'-touch':''))
        mkdirSync(dir)
        await page.evaluate(()=>localStorage.clear())
        await page.reload()
        await page.waitForFunction(()=>window.walk?.things.ready&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:90000})
        await replay(page,dir,2,mode,touch)
      }
    }finally{await browser?.close();server.kill()}
  })
}
