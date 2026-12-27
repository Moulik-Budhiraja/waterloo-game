// Run from the game root with an absolute evidence directory outside the checkout.
// Reuse the same view build and room controls as tools/things/makerspace-equipment/check.mjs.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {copyFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {stop} from 'esbuild'
import {chromium} from 'playwright-core'
import {withGame} from '../eit-exit-frame-height/view.mjs'
import {engWorld,engYaw} from '../../../../src/eng-plan.ts'

const out=resolve(process.argv[2])
mkdirSync(out,{recursive:true})
await withGame(out,async root=>{
  await stop()
  copyFileSync('REFERENCES.md',resolve(root,'assets/sources.txt'))
  for(const owner of ['sound-asset-pipeline','world-streaming','navigation']){
    const {pack}=await import('../../../things/'+owner+'/pack.mjs')
    pack(root,...(owner==='sound-asset-pipeline'?[true]:[]))
  }
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu']})
    const page=await browser.newPage({viewport:{width:800,height:450},deviceScaleFactor:1,timezoneId:'America/Toronto',locale:'en-CA'})
    page.on('pageerror',e=>console.error(e.message))
    page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,300))})
    const date=new Date('2026-10-06T16:00:00Z')
    await page.clock.setFixedTime(date)
    await page.route('**/conditions',r=>r.fulfill({json:{clock:+date,report:null,stale:false}}))
    await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
    await page.addInitScript(()=>{
      let s=37
      Math.random=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)
      const watch=new MutationObserver(()=>{
        if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watch.disconnect()}
      })
      watch.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
    })
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa',{timeout:90000})
    await page.waitForFunction(()=>window.walk?.things.ready&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:90000})
    console.log('Game ready')
    const start=await page.evaluate(async({player,yaw})=>{
      const {freeze,controls,waterloo,rooms,plan,p,chase,update,renderer}=walk
      freeze();controls.clear();waterloo.set({sky:'Clear',minute:720})
      await walk.materialQA.settled()
      await walk.materialQA.mode({legacy:true})
      renderer.shadowMap.enabled=false
      const room=rooms.load(plan.layouts.find(l=>l.b.ref==='E5'),1)
      rooms.enter(room)
      await room.ready
      await document.fonts.ready
      p.teleport(player[0],room.y,player[1],yaw)
      chase.distance=2.7;chase.place(yaw,.27);update(0,true);update(0,true)
      const state=window.sedraQA,id=await state.settle()
      if(!id)throw Error('Missing Sedra bench')
      const {bench,c,qa,service}=state,events=[]
      c.subscribe({station:id},e=>events.push(e))
      const route=JSON.stringify(['wooden-spoon','blank'])
      c.select('player',id,route);qa.test.seed('player','wood',0);qa.test.force(99)
      const stock=c.supply('player','trial','hardwood-blank','player',{parent:bench.unit,slot:'input'},'fixture')
      const present=()=>{bench.draw();controls.arbitration.present(yaw,true);return controls.arbitration.service.current().interact?.key}
      Object.assign(state,{events,present,id,room})
      service.access(false)
      return {id,stock:stock.status,ev:bench.evidence('player'),reason:c.preview('player',id,route).reason,offer:present()}
    },{player:engWorld(-20.759,60.6),yaw:engYaw+Math.PI})
    console.log(start)
    assert.equal(start.reason,'permission')
    const step=seconds=>page.evaluate(t=>{
      const s=sedraQA
      s.qa.advance(t);s.present()
      return s.events.map(e=>e.type)
    },seconds)
    const press=async()=>{
      await page.keyboard.down('e');await step(.08);await page.keyboard.up('e')
    }
    await page.keyboard.press('Shift')
    await step(0)
    await press()
    assert.deepEqual(await step(.92),[])
    console.log('Denied')
    const offer=await page.evaluate(()=>{sedraQA.service.access(true);return sedraQA.present()})
    console.log('Permitted offer',offer)
    await press()
    console.log(await step(.42))
    for(const wide of [false,true]){
      const {stats,png}=await page.evaluate(wide=>{
        const {chase,render,info,renderer,rooms,waterloo}=walk,room=rooms.active
        sedraQA.bench.draw()
        const c=chase.camera,normal=c.clone()
        const target=room.world(-20.759,61.8),eye=room.world(-18.2,58.8)
        if(wide){
          c.position.set(eye[0],room.y+2.55,eye[1]);c.lookAt(target[0],room.y+1,target[1]);c.fov=74;c.updateProjectionMatrix()
        }
        c.updateMatrixWorld(true);render()
        const {x,y,z,inside,blocked,wet,calls,triangles}=info()
        const stats={zone:room.at(x,z),x,y,z,inside,level:room.level,blocked,wet,calls,triangles,target,
          eye:c.position.toArray(),fov:c.fov,minute:waterloo.value.minute,sky:waterloo.value.sky,point:sedraQA.bench.point}
        const png=renderer.domElement.toDataURL('image/png')
        c.copy(normal);c.updateMatrixWorld(true)
        return {stats,png}
      },wide)
      console.log(stats)
      const path=resolve(out,wide?'wide':'normal')
      writeFileSync(path+'.png',Buffer.from(png.split(',')[1],'base64'))
      writeFileSync(path+'.json',JSON.stringify(stats,null,2)+'\n')
      assert.ok(stats.level===1&&!stats.blocked&&stats.minute===720&&stats.sky==='Clear')
    }
    await step(1.90)
    const events=await page.evaluate(()=>sedraQA.events)
    writeFileSync(resolve(out,'events.json'),JSON.stringify(events,null,2)+'\n')
    assert.equal(events.find(e=>e.type==='result')?.result.waste,140)
    assert.deepEqual(events.filter(e=>e.type==='stroke').map(e=>Math.round(1000*e.elapsed)),[500,1100,1700,2300])
    assert.equal(events.at(-1).type,'finish')
    await step(.50)
    await press()
    const collected=await page.evaluate(()=>{
      const s=sedraQA
      const item=s.inv.held('player').find(v=>v.def.kind==='wooden-spoon')
      return item&&{mass:item.def.mass,second:s.c.collect('player',s.id,item.id).status}
    })
    console.log('Pickup',collected)
    assert.deepEqual(collected,{mass:60,second:'refused'})
  }finally{try{await browser?.close()}finally{server.kill()}}
})
