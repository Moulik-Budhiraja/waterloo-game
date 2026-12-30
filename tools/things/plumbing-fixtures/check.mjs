import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {resolve,join} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {existsSync,mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {verify} from './measure.mjs'
const out=resolve(process.argv[3])
mkdirSync(out,{recursive:true})
writeFileSync(join(out,'bounds.json'),JSON.stringify(await verify(),null,2))
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
    browser=await chromium.launch({channel:'chrome',timeout:90000,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const milestone=process.argv[2]
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:"America/Toronto",locale:"en-CA"})
    page.setDefaultTimeout(90000)
    const errors=[]
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
    page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
    page.on('console',m=>{if(m.type()==='error')console.error(m.text())})
    const epoch=Date.parse('2026-10-06T16:00:00Z')
    // Keep static resources on the staged bytes even across a network change.
    await page.route(url+'assets/**',route=>{
      const path=resolve(root,'.'+decodeURIComponent(new URL(route.request().url()).pathname))
      if(path.startsWith(resolve(root,'assets')+'/')&&existsSync(path))return route.fulfill({path})
      return route.continue()
    })
    await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
    await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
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
    for(const name of ['sink','chair','tv']){
      const result=await page.evaluate(async name=>{
        const w=walk,r=w.rooms.active,cam=w.chase.camera
        const pitch={sink:.52,chair:.54,tv:.23}[name]
        const [x,z,angle,eyePos,look]={sink:[-392.560872,73.116903,.734633,[-390.671480,5.459,72.137909],[-393.152005,4.099,72.465010]],chair:[-382.503132,79.524793,-.836163,[-381.885329,5.549,81.760245],[-381.689371,3.899,79.157612]],tv:[-379.511470,81.553753,-.836163,[-382.157532,5.499,81.264962],[-378.769394,4.559,80.883438]]}[name]
        w.p.teleport(x,r.y,z,angle)
        w.chase.place(angle,pitch)
        w.update(0,true)
        w.render()
        const step=[0,.1,.2,.3,.38].map(d=>w.phys.blocked(x-d*Math.sin(angle),r.y+.11,z-d*Math.cos(angle)))
        const info={...w.info(),candidate:w.life.offer(w.p,w.chase,w.rooms,w.site,w.crowd)?.point?.x,offer:w.controls.arbitration.service.current().interact},old=cam.clone(),png=()=>w.renderer.domElement.toDataURL('image/png')
        const close=png(),label=w.furnitureQA.measure()
        cam.fov=55;cam.updateProjectionMatrix();cam.position.set(...eyePos);cam.lookAt(...look);cam.updateMatrixWorld()
        w.render()
        const wide=png()
        cam.copy(old)
        cam.updateMatrixWorld()
        return {name,x,z,angle,pitch,step,info,label,close,wide,weather:w.waterloo.value}
      },name)
      for(const key of ['close','wide']){
        writeFileSync(join(out,name+'-'+key+'.png'),Buffer.from(result[key].split(',')[1],'base64'))
        delete result[key]
      }
      console.log(JSON.stringify(result))
      if(name==='chair')assert.equal(result.label,'Sit down')
      assert.equal(result.info.blocked,false)
      assert.deepEqual(result.step.slice(0,name==='chair'?3:5).filter(Boolean),[])
      const {year,month,day,minute,sky}=result.weather
      assert.deepEqual([year,month,day,minute,sky],[2026,10,6,720,'Clear'])
      assert.ok(Math.abs(result.info.y-3.099)<.001)
      assert.equal(result.info.wet,false)
    }
    assert.equal(milestone,'1')
    const ids=await page.evaluate(()=>walk.plumbingQA.audit())
    const data=[]
    for(const id of [...ids,'kitchen-left','kitchen-right','glass-left','narrow-left']){
      const index=data.length
      const result=await page.evaluate(async({id,index})=>{
        const w=walk,q=w.plumbingQA,k=index>=30
        function start(){
          w.p.teleport(...(k?[-392.560872,3.099,73.116903,.734633]:[-379.511470,3.099,81.553753,-.836163]))
          w.chase.place(w.p.heading,k?.52:.23);w.update(0,true)
          const info=w.info()
          if(info.blocked||info.wet||Math.abs(info.y-3.099)>.001)throw Error('start')
        }
        start();q.reset();q.advanceTo(100)
        const audit=await q.stage(id),frames=[]
        function capture(time,fraction){
          q.advanceTo(time);q.preview(fraction)
          for(const view of ['close','wide','detail']){
            const wide=view==='wide',detail=view==='detail'
            q.force('near')
            const pixels=q.record(w.renderer,wide,detail)
            for(const level of ['middle','far','travel']){
              q.force(level)
              if(q.record(w.renderer,wide,detail)!==pixels)throw Error(id+' parity '+level)
            }
            frames.push({time,view,pixels})
          }
        }
        capture(100,0)
        if(k){q.advanceTo(200);if(!q.fault({}).ok)throw Error('refit');capture(300,.5);capture(500,1)}
        capture(1100,k?1:0)
        const stats=q.stats()
        q.reset();start()
        return {audit,frames,stats}
      },{id,index})
      for(const f of result.frames){
        writeFileSync(join(out,index+'-'+id+'-'+f.time+'-'+f.view+'.jpg'),Buffer.from(f.pixels,'base64'))
        delete f.pixels
      }
      data.push(result);console.log(index,id)
      writeFileSync(join(out,'fit.json'),JSON.stringify(data,null,2))
    }
    await page.evaluate(()=>walk.plumbingQA.dispose())
    assert.deepEqual(errors,[])
  }finally{try{await browser?.close()}finally{server.kill()}}
})
