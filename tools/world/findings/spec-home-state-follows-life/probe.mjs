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
    browser=await chromium.launch({channel:'chrome',timeout:90000,args:['--mute-audio','--enable-gpu','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:"America/Toronto",locale:"en-CA"})
    page.setDefaultTimeout(90000)
    const errors=[],consoleErrors=[]
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
    page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
    page.on('console',m=>{if(m.type()==='error'){consoleErrors.push(m.text());console.error(m.text())}})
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
    for(const minute of [720,765,795]){
      const {images,...entry}=await page.evaluate(minute=>{
        const w=walk,c=w.chase.camera
        w.waterloo.set({sky:'Clear',minute})
        w.p.teleport(-392.560872,w.rooms.active.y,73.116903,.734633)
        w.chase.place(.734633,.52)
        w.update(0,true)
        const old=c.clone(),images=[],views=[]
        for(const wide of [false,true]){
          if(wide){
            c.fov=55;c.updateProjectionMatrix()
            c.position.set(-390.67148,5.459,72.137909)
            c.lookAt(-393.152005,4.099,72.46501)
            c.updateMatrixWorld()
          }
          w.render()
          const {calls,triangles}=w.renderer.info.render
          views.push({calls,triangles,fov:c.fov,eye:c.position.toArray()})
          images.push(w.renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1])
        }
        c.copy(old);c.updateMatrixWorld()
        const {x,y,z,inside,blocked,wet}=w.info()
        const props=['WashPlate','Stack_0','Stack_1','Stack_2','Mug','Sponge'].map(name=>{
          const o=w.scene.getObjectByName(name)
          return [name,...o.getWorldPosition(c.position.clone()).toArray()]
        })
        return {minute:w.waterloo.value.minute,building:w.rooms.active.l.b.id,level:w.rooms.active.level,
          x,y,z,inside,blocked,wet,props,views,images}
      },minute)
      console.log(entry)
      assert.equal(entry.minute,minute)
      assert.equal(entry.level,1)
      log.push(entry)
      images.forEach((img,i)=>writeFileSync(join(out,minute+'-'+i+'.jpg'),Buffer.from(img,'base64')))
    }
    assert.deepEqual(log[0].props,log[2].props)
    const bed=await page.evaluate(async()=>{
      const w=walk,f=w.furnitureQA
      f.reset()
      w.p.teleport(-379.51147,w.rooms.active.y,81.553753,-.836163)
      w.chase.place(-.836163,.23);w.update(0,true);await f.stage('bed');f.record()
      const qa=window.bedroomFurnitureQA
      try{
        const {dims,points}=await qa.fixture('single',1)
        qa.advanceTo(0)
        const views=[],folds=[]
        const sample=()=>{
          folds.push([...qa.inspect().folds])
          for(const view of ['normal','wide']){
            w.renderer.info.reset()
            views.push(qa.capture(view))
          }
        }
        sample()
        qa.advanceTo(100)
        if(!qa.request('P',points[0].id))throw Error('Bed refused')
        for(const t of [650,850,1330,1990]){qa.advanceTo(t);qa.capture('normal')}
        qa.advanceTo(2200)
        if(!qa.request('P','exit'))throw Error('Exit refused')
        qa.advanceTo(3690)
        sample()
        qa.advanceTo(5000)
        if(!qa.make(0,'fold'))throw Error('Make refused')
        sample()
        return {dims,views,folds,events:qa.inspect().events}
      }finally{qa.dispose()}
    })
    for(const [i,view] of bed.views.entries()){
      writeFileSync(join(out,'bed-'+i+'.jpg'),Buffer.from(view.image.split(',')[1],'base64'))
      delete view.image
    }
    console.log(bed)
    assert.deepEqual(bed.folds,[[0],[600],[0]])
    const save=()=>writeFileSync(join(out,'results.json'),JSON.stringify({log,bed,errors,consoleErrors},null,2)+'\n')
    save()
    const goods=await page.evaluate(async()=>{
      const w=walk,f=w.furnitureQA,c=w.chase.camera,q=window.bedroomFurnitureQA
      const images=[]
      try{
        await q.fixture('dresser',1,true,true)
        q.advanceTo(100)
        if(!q.request('P','drawer2'))throw Error('Drawer refused')
        q.advanceTo(1250)
        for(const view of ['drawer','wide'])images.push(q.capture(view).image)
      }finally{q.dispose()}
      f.reset()
      w.p.teleport(-379.51147,w.rooms.active.y,81.553753,-.836163)
      w.chase.place(-.836163,.23);w.update(0,true);await f.stage('fridge',true)
      const pantry=w.pantryQA
      for(const k of ['profile/side-1/tin-1','tins']){
        await pantry.stage(k,5000)
        pantry.advanceTo(100)
        f.record(true)
        const old=c.clone()
        try{
          for(const wide of [false,true]){
            if(wide){
              c.fov=55;c.position.set(-382.157532,5.499,81.264962)
              c.lookAt(-378.769394,4.559,80.883438)
            }else{
              const a=-.836163
              const pos=(x,y,z)=>c.position.clone().set(-379.263249+x*Math.cos(a)+z*Math.sin(a),4.157+y,80.918527+z*Math.cos(a)-x*Math.sin(a))
              c.position.copy(pos(.11,.32,.52));c.lookAt(pos(0,.05,-.18));c.fov=38;c.near=.01
            }
            c.updateProjectionMatrix();c.updateMatrixWorld();w.render()
            images.push(w.renderer.domElement.toDataURL('image/jpeg',.94))
          }
        }finally{c.copy(old);c.updateMatrixWorld();pantry.reset()}
      }
      f.reset()
      return images
    })
    goods.forEach((img,i)=>writeFileSync(join(out,'goods-'+i+'.jpg'),Buffer.from(img.split(',')[1],'base64')))
    save()
    assert.deepEqual(errors,[])
  }finally{server.kill();await browser?.close()}
})
