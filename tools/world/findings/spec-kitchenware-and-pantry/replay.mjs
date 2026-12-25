// Run with Node 24 from source and an external evidence directory. Setup follows tools/things/furniture-interactions/check.mjs.
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'
import {resolve,join} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const out=resolve(process.argv[2])
mkdirSync(out,{recursive:true})
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
    browser=await chromium.launch({executablePath:chromium.executablePath(),timeout:90000,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:"America/Toronto",locale:"en-CA"})
    page.setDefaultTimeout(90000)
    const errors=[]
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
    page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
    page.on('console',m=>{if(m.type()==='error')console.error(m.text())})
    const epoch=Date.parse('2026-10-06T16:00:00Z')
    await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
    await page.addInitScript(epoch=>{
      Date.now=()=>epoch
      let s=421
      Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({minute:720,sky:'Clear'}))
    },epoch)
    await page.goto(url+"?qa")
    await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    await page.evaluate(async()=>{
      const w=walk
      w.freeze()
      await document.fonts.ready
      w.waterloo.set({sky:'Clear',minute:720})
      await w.go(-392,73,0,.3)
      const r=w.rooms.load(w.plan.layouts.find(l=>l.b.ref==='RSH'),1)
      await r.ready
      w.rooms.enter(r)
      w.p.teleport(-392.5,r.y,73,.73463)
      w.update(0,true)
    })
    await page.waitForFunction(()=>walk.scene.getObjectByName('WashPlate'))
    const log=[]
    const save=()=>writeFileSync(join(out,'results.json'),JSON.stringify({log,errors},null,2))
    async function record(name,ms,contents=false){
      const {images,...row}=await page.evaluate(({name,ms,contents})=>{
        const w=walk,f=w.furnitureQA,c=w.chase.camera
        if(name==='home'){
          w.p.teleport(-392.560872,w.rooms.active.y,73.116903,.734633)
          w.chase.place(.734633,.52)
          w.update(0,true)
        }else{f.advanceTo(ms);f.record(contents)}
        const old=c.clone(),images=[],counts=[]
        for(const wide of [false,true]){
          if(wide){
            c.fov=55;c.updateProjectionMatrix()
            if(name==='home'){
              c.position.set(-390.67148,5.459,72.137909);c.lookAt(-393.152005,4.099,72.46501)
            }else{
              c.position.set(-382.157532,5.499,81.264962);c.lookAt(-378.769394,4.559,80.883438)
            }
            c.updateMatrixWorld()
          }
          w.render()
          const {calls,triangles}=w.renderer.info.render
          counts.push([calls,triangles,c.fov,...c.position.toArray()])
          images.push(w.renderer.domElement.toDataURL('image/jpeg',.93).split(',')[1])
        }
        c.copy(old);c.updateMatrixWorld()
        const r=w.rooms.active
        return {name,ms,images,counts,building:r.l.b.id,y:r.y,level:r.level,
          state:name==='home'?['WashPlate','Stack_0','Stack_1','Stack_2','Mug','Sponge'].map(n=>w.scene.getObjectByName(n)?.name):f.snapshot()}
      },{name,ms,contents})
      log.push(row);save()
      for(const [i,data] of images.entries())writeFileSync(join(out,name+'-'+ms+'-'+i+'.jpg'),Buffer.from(data,'base64'))
      const s=row.state
      console.log(name,ms,row.counts.map(a=>a.slice(0,3)),s.winner,s.state?.fraction,s.held,s.food)
      return s
    }
    const stage=kind=>page.evaluate(async kind=>{
      const w=walk,f=w.furnitureQA
      f.reset()
      w.p.teleport(-379.51147,w.rooms.active.y,81.553753,-.836163)
      w.chase.place(-.836163,.23);w.update(0,true)
      await f.stage(kind)
    },kind)
    assert.deepEqual(await record('home',0),['WashPlate','Stack_0','Stack_1','Stack_2','Mug','Sponge'])
    await stage('fridge')
    const first=await record('cold',100)
    await page.keyboard.press('e')
    const open=await record('cold',1400,true)
    assert.equal(open.accessible,true)
    assert.equal(open.held,undefined)
    assert.equal(open.id,first.id)
    await page.keyboard.press('e')
    assert.equal((await record('cold',2100)).held,first.id)
    await page.evaluate(()=>walk.furnitureQA.nextRange())
    await record('range',2200,true)
    await page.mouse.click(480,270)
    assert.equal((await record('range',3250)).id,first.id)
    await page.keyboard.press('e')
    const result=await record('range',8400)
    assert.equal(result.food,'meal')
    assert.equal(result.steam,true)
    assert.deepEqual(result.trace.filter(e=>e.event==='mealReady').map(e=>e.time),[8020])
    await stage('drawer')
    const d=await record('pull',100)
    const H=250+Math.max(300,Math.ceil(Math.hypot(d.x-d.stance.x,d.z-d.stance.z)*1000/1.28-1e-9))
    await page.keyboard.press('e')
    const half=await record('pull',H+200)
    assert.equal(half.accessible,false)
    await page.evaluate(()=>walk.furnitureQA.obstacle('stop'))
    assert.equal((await record('pull',H+700)).state.fraction,.5)
    await page.evaluate(()=>walk.furnitureQA.obstacle('open'))
    await record('pull',H+950)
    await page.keyboard.press('e')
    assert.equal((await record('pull',H+2100)).accessible,true)
    // Verify the proposed approach against the opened kit, without adding any stock.
    await stage('fridge')
    await record('approach',100)
    await page.keyboard.press('e')
    await page.evaluate(()=>{
      const w=walk,a=-.836163
      w.furnitureQA.advanceTo(1400)
      w.p.teleport(-379.26324938601647+.43*Math.sin(a),w.rooms.active.y,80.91852742841644+.43*Math.cos(a),a)
      w.chase.place(a,.52)
    })
    const approach=await record('approach',1400,true)
    assert.equal(approach.accessible,true)
    assert.equal(approach.grounded,true)
    assert.equal(approach.winner,"Take bowl")
    // Isolate the current bowl in the existing renderer for the proposed overhead poses.
    const heights=await page.evaluate(()=>{
      const w=walk,c=w.chase.camera,old=c.clone(),hidden=[],sizes=[]
      // The live station batches the entire GLB into one mesh. Slice above the measured lid.
      const origin=c.position.clone().set(-379.26324938601647,w.rooms.active.y,80.91852742841644)
      const fridge=w.rooms.active.group.children.find(o=>o.isMesh&&o.getWorldPosition(c.position.clone()).distanceTo(origin)<.001)
      if(!fridge)throw Error('Missing staged batch')
      const a=-.836163
      const at=(y,z)=>origin.clone().add(c.position.clone().set(z*Math.sin(a),y,z*Math.cos(a)))
      const centre=at(1.058,-.214),lid=at(1.183,-.137)
      try{
        w.scene.traverse(o=>{
          if(o.isMesh&&o.visible&&o!==fridge){hidden.push(o);o.visible=false}
        })
        c.up.set(0,0,-1);c.fov=68;c.updateProjectionMatrix()
        for(const h of [3,13,23,33]){
          c.position.copy(centre);c.position.y+=h;c.near=h-.2;c.updateProjectionMatrix()
          c.lookAt(centre);c.updateMatrixWorld();w.render()
          const pos=lid.clone().project(c)
          sizes.push({h,ndc:pos.toArray(),image:w.renderer.domElement.toDataURL('image/png').split(',')[1]})
        }
      }finally{
        for(const o of hidden)o.visible=true
        c.copy(old);c.updateMatrixWorld()
      }
      return sizes
    })
    for(const {h,ndc,image} of heights){
      assert(ndc.every(n=>Math.abs(n)<=1))
      log.push({height:h,ndc})
      writeFileSync(join(out,'top-'+h+'.png'),Buffer.from(image,'base64'))
    }
    save()
    assert.deepEqual(errors,[])
  }finally{server.kill();await browser?.close()}
})
