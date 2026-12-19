// Run against the pre-migration game from source. Keep the frame sequences outside source.
import {chromium} from 'playwright-core'
import {withGame} from '../eit-exit-frame-height/view.mjs'
import {resolve} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const out=resolve(process.argv[2])
mkdirSync(out,{recursive:true})
await withGame(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:1152,height:720},deviceScaleFactor:1})
    const errors=[]
    page.on('pageerror',e=>errors.push(String(e)))
    const epoch=Date.parse('2026-12-17T16:00:00Z')
    await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
    await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
    await page.addInitScript(t=>{
      let s=12345
      Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
      window.at=t
      Date.now=()=>window.at
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
      const raf=requestAnimationFrame.bind(window)
      window.requestAnimationFrame=f=>raf(t=>{if(window.walk)walk.freeze();f(t)})
    },epoch)
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
    await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:90000})
    const snap=async name=>page.screenshot({path:resolve(out,name+'.jpg'),quality:90})
    const pose=await page.evaluate(async()=>{
      const w=walk
      w.freeze()
      w.waterloo.set({minute:660,sky:'Clear'})
      await w.go(376.5,-244.87,-1.1088,.16)
      const room=w.rooms.load(w.plan.layouts.find(l=>l.b.id===39606010),1)
      await room.ready
      w.rooms.enter(room)
      w.p.teleport(382.68852,room.y,-245.32957,-1.29234)
      w.chase.place(-1.29234,.14)
      w.update(0,true)
      for(let i=0;i<12;i++)w.update(1/24)
      w.render()
      const c=w.chase.camera
      return {info:w.info(),eye:c.position.toArray(),fov:c.fov,till:w.city.atTill(),date:w.city.workDay(),sky:w.waterloo.value.sky,minute:w.city.clock()}
    })
    console.log(pose)
    assert(pose.till)
    await snap('normal')
    const wide=await page.evaluate(()=>{
      const w=walk,c=w.chase.camera,p=w.p
      c.fov=86
      c.position.y+=.4
      c.lookAt(p.x,p.y+1,p.z)
      c.updateProjectionMatrix();c.updateMatrixWorld()
      w.render()
      const ms=[]
      let sum=0
      for(let k=0;k<8;k++){
        const t=performance.now()
        for(let i=0;i<10000;i++)sum+=w.city.clock()+w.city.workDay()+(w.city.state.data.employment?.paid??0)
        ms.push(performance.now()-t)
      }
      return {eye:c.position.toArray(),info:w.info(),ms,sum}
    })
    console.log(wide)
    await snap('wide')
    const station=await page.evaluate(()=>{
      const w=walk,r=w.rooms.active,c=w.chase.camera
      const point=(u,v)=>{
        const [x,z]=r.world(u,v)
        return {x,z,blocked:w.phys.blocked(x,r.y+.2,z)}
      }
      const stance=point(-.68,4.3325)
      const queue=[point(-2.95,4.91),point(-2.95,5.71)]
      c.fov=69.90217255136214;c.updateProjectionMatrix()
      w.p.teleport(stance.x,r.y,stance.z,r.yaw)
      w.chase.place(r.yaw+.38,.72)
      w.update(0,true);w.render()
      return {stance,queue,yaw:r.yaw,eye:c.position.toArray(),info:w.info(),till:w.city.atTill()}
    })
    console.log(station)
    assert(!station.stance.blocked&&station.queue.every(q=>!q.blocked))
    await snap('station')
    await page.evaluate(()=>{
      const w=walk,c=w.chase.camera
      const [x,z]=w.rooms.active.world(-3.15,6.75)
      c.position.set(x,w.p.y+3,z)
      c.fov=86;c.lookAt(w.p.x,w.p.y+1,w.p.z)
      c.updateProjectionMatrix();c.updateMatrixWorld();w.render()
    })
    await snap('station-wide')
    await page.evaluate(()=>{
      const w=walk
      w.p.teleport(382.68852,w.rooms.active.y,-245.32957,-1.29234)
      w.chase.place(-1.29234,.14)
    })
    await page.evaluate(()=>{const w=walk,c=w.chase.camera;c.fov=56;c.updateProjectionMatrix();w.update(0,true);w.render()})
    const button=name=>page.getByRole('button',{name,exact:true})
    await page.keyboard.press('p')
    await page.keyboard.press('1')
    for(const label of ['Shifts','Call shift lead','Available until 22:00','Send résumé','Ask the cook']){
      await button(label).click({timeout:4000})
    }
    const frames=[]
    async function film(name,label){
      const b=await button(label).boundingBox({timeout:4000})
      await page.mouse.move(b.x+b.width/2,b.y+b.height/2)
      for(let i=0;i<5;i++){
        if(i===1)await page.mouse.down()
        if(i===3)await page.mouse.up()
        frames.push(await page.evaluate(()=>{const c=walk.city,d=c.state.data,s=d.employment
          return [s.phase,s.minute,s.modules,s.receipts.length,d.cash,s.ticket,s.served,c.atTill()]}))
        await snap(name+i)
        await page.evaluate(()=>{walk.update(1/30);walk.render()})
      }
      writeFileSync(resolve(out,name+'.mjpeg'),Buffer.concat(Array.from({length:5},(_,i)=>readFileSync(resolve(out,name+i+'.jpg')))))
    }
    for(const label of ['Attend lesson','Attend lesson','Attend lesson','Offer to cover','Accept shift','Sign in'])await button(label).click({timeout:4000})
    await film('order','Ask for order')
    await film('sale','Ring up order')
    console.log(frames)
    assert.equal(frames[3][5],9000000018)
    assert.equal(frames[8][6],true)
    const {start,signOn}=await import('../../../../src/duty.ts')
    const bus=start()
    signOn(bus,[])
    Object.assign(bus,{driving:true,rolling:true,progress:59/60,seconds:179,departures:[120]})
    for(const r of bus.residents.slice(0,3)){r.status='aboard';r.asked=r.accepted=r.validated=true}
    bus.residents[3].status='4221518'
    await page.addInitScript(bus=>localStorage.setItem('waterloo.city.1',JSON.stringify({cash:45,people:{},keys:bus.inventory,history:[],taken:[],jobs:0,reports:0,owed:0,busDuty:bus})),bus)
    await page.goto(new URL('/?qa&shift=1',page.url()).href)
    await page.waitForFunction(()=>window.walk?.run&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:90000})
    const stops=[]
    for(let i=0;i<10;i++){
      stops.push(await page.evaluate(i=>{
        const w=walk,c=w.chase.camera
        if(i===7||i===9){
          w.freeze(false)
          const key=i===7?'o':'v'
          dispatchEvent(new KeyboardEvent('keydown',{key,code:'Key'+key.toUpperCase()}))
          w.freeze()
        }
        w.update(i?1/30:0);w.render()
        const {s,coach}=w.run
        return [s.seconds,s.stop,s.driving,s.doors,coach.position.toArray(),c.position.toArray(),w.info()]
      },i))
      await snap('route'+i)
    }
    console.log(stops.map(x=>x.slice(0,6)),errors)
    writeFileSync(resolve(out,'route.mjpeg'),Buffer.concat(stops.map((_,i)=>readFileSync(resolve(out,'route'+i+'.jpg')))))
    writeFileSync(resolve(out,'readings.json'),JSON.stringify({pose,wide,station,frames,stops},null,2))
    assert.equal(stops[5][1],0);assert.equal(stops[6][1],1);assert(Math.abs(stops[6][0]-180)<1e-8)
    assert.equal(stops[7][3],true)
    assert.deepEqual(errors,[])
  }finally{try{await browser?.close()}finally{if(server.exitCode===null&&server.signalCode===null)server.kill()}}
})
