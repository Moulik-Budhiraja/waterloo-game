// From source with Node 24. Supply a new output directory outside source.
// Only view calibration: the probe gives no item an action or a holder.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,realpathSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'

const out=resolve(process.argv[2])
mkdirSync(out,{recursive:true})
assert(!(realpathSync(out)+sep).startsWith(realpathSync('.')+sep))
const utc='2026-10-06T16:00:00Z',errors=[],records=[]
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',headless:true,
      args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,
      locale:'en-CA',timezoneId:'America/Toronto'})
    page.on('pageerror',e=>errors.push(e.message))
    page.setDefaultTimeout(90000)
    await page.clock.setFixedTime(new Date(utc))
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(utc),report:null}}))
    await page.addInitScript(()=>{
      let s=17
      Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:720}))
      const watch=new MutationObserver(()=>{
        if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watch.disconnect()}
      })
      watch.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
    })
    await page.goto(url)
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk&&walk.things.ready&&walk.arbitrationQA&&walk.avatar.body&&walk.city.satchels.model&&
        document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0
    })
    // Make removable QA solids with the checkout's own renderer library.
    const lib=await build({stdin:{contents:"export {BoxGeometry,Mesh,MeshStandardMaterial} from 'three'",resolveDir:process.cwd()},
      bundle:true,globalName:'Probe',write:false,format:'iife',minify:true})
    await page.addScriptTag({content:lib.outputFiles[0].text})
    const setup=await page.evaluate(async()=>{
      await document.fonts.ready
      const a=walk.arbitrationQA
      await a.reset({live:true,aim:'a'})
      const {year,month,day,minute,sky}=walk.waterloo.value
      const {x,y,z,blocked,wet}=walk.info()
      const {p95,visits}=a.measure(true)
      const points=[...new Set([...walk.site.points.cells.values()].flat())]
      return {date:[year,month,day],minute,sky,x,y,z,blocked,wet,p95,visits,
        points:points.length,seats:points.filter(q=>q.seat!==undefined).length,winner:a.snapshot().selected.interact?.key}
    })
    records.push(setup)
    assert.deepEqual(setup.date,[2026,10,6])
    assert.equal(setup.minute,720)
    assert.equal(setup.sky,'Clear')
    assert(!setup.blocked&&!setup.wet&&!setup.visits)
    async function view(label){
      for(const wide of [false,true]){
        const row=await page.evaluate(wide=>{
          const w=walk,c=w.chase.camera,old=c.clone(),samples=[]
          try{
            if(wide){
              c.position.set(39,11,46);c.lookAt(36.57,6,40.78);c.fov=55
              c.updateProjectionMatrix();c.updateMatrixWorld()
            }
            for(let i=0;i<8;i++){
              w.render()
              const {calls,triangles,textures}=w.info()
              samples.push([calls,triangles,textures])
              if(i&&String(samples[i])===String(samples[i-1]))break
            }
            return {eye:c.position.toArray(),fov:c.fov,counts:samples.at(-1),stable:samples.length>1&&
              String(samples.at(-1))===String(samples.at(-2)),seat:w.life.seat?.point.x}
          }finally{c.copy(old);c.updateMatrixWorld()}
        },wide)
        records.push({label,wide,...row})
        await page.screenshot({path:resolve(out,label+(wide?'-wide':'')+'.png')})
      }
    }
    await view('bench')
    await page.keyboard.press('e')
    await page.evaluate(()=>{for(let i=0;i<45;i++)walk.update(1/60)})
    await view('sit')
    await page.keyboard.press('e')
    await page.evaluate(async()=>{
      await walk.arbitrationQA.reset({live:true})
      walk.arbitrationQA.dispose()
      walk.chase.distance=2.7
      if(!await walk.go(37.20973230972723,42.02292282666313,-Math.PI/2,.6))throw Error('Travel failed')
    })
    for(const [kind,base,width,height,depth] of [
      ['satchel',0],['coffee',.74],['phone',1.10,.075,.010,.15],['wallet',.74,.110,.020,.085],
      ['book',.74,.19,.035,.25],['box',.74,.34,.22,.24],['laptop',.74,.32,.024,.22]]){
      const pose=await page.evaluate(({kind,base,width,height,depth})=>{
        const w=walk,{p,chase:c,phys,scene}=w,eye=c.camera
        const solid=(x,y,z,color)=>new Probe.Mesh(new Probe.BoxGeometry(x,y,z),new Probe.MeshStandardMaterial({color}))
        const obj=kind==='satchel'?w.city.satchels.model.clone():kind==='coffee'?
          new w.life.hands.constructor().grab({group:scene,model:{visible:true}},kind):solid(width,height,depth,0x805226)
        c.place(0,.6);c.tick(0,p,phys,true)
        const x=p.x+c.shoulder,z=p.z-.50,y=base?p.y+base:phys.height(x,z)
        const target=eye.position.clone().set(x,y+(kind==='satchel'?.22:kind==='coffee'?.072:height/2),z)
        let lo=-.38,hi=1.22
        for(let i=0;i<32;i++){
          c.place(0,(lo+hi)/2);c.tick(0,p,phys,true)
          if(target.clone().project(eye).y<0)lo=c.pitch
          else hi=c.pitch
        }
        w.update(0,true)
        const table=solid(.90,.03,.42,0x71878c)
        table.position.set(x,y-.015,p.z-.56)
        if(base)scene.add(table)
        obj.position.copy(target)
        if(kind==='satchel'){obj.position.y=y+.009;obj.rotation.y=Math.PI/2}
        obj.visible=true
        if(!obj.parent)scene.add(obj)
        window.unstage=()=>{
          obj.removeFromParent();table.removeFromParent()
          table.geometry.dispose();table.material.dispose()
          if(kind!=='satchel'){obj.geometry.dispose();obj.material.dispose()}
          delete window.unstage
        }
        const q=target.clone().project(eye)
        return {point:[x,y,z],target:target.toArray(),heading:p.heading,pitch:c.pitch,arm:c.arm,offset:c.shoulder,
          errorPx:Math.hypot(480*q.x,270*q.y),blocked:phys.blocked(x,y+.1,z),near:w.crowd.selected.filter(r=>Math.hypot(r.x-p.x,r.z-p.z)<4).length}
      },{kind,base,width,height,depth})
      records.push({kind,...pose})
      await view(kind)
      await page.evaluate(()=>window.unstage())
    }
    // Clear the temporary surfaces and check the route away from the bench.
    await page.keyboard.down('s')
    for(const [stage,steps] of [['walk',12],['run',15],['rest',20]]){
      if(stage==='run')await page.keyboard.down('Shift')
      if(stage==='rest'){
        await page.keyboard.up('Shift')
        await page.keyboard.up('s')
      }
      const state=await page.evaluate(n=>{
        for(let i=0;i<n;i++)walk.update(1/60)
        const {x,y,z,wet,blocked}=walk.info()
        return {x,y,z,wet,blocked,speed:walk.p.speed,running:walk.p.running}
      },steps)
      records.push({stage,...state})
      await view(stage)
    }
    await page.close()
    assert.deepEqual(errors,[])
    assert(records.every(r=>r.stable!==false))
    assert(records.some(r=>r.label==='sit'&&r.seat===36.028670850537864))
    const poses=records.filter(r=>r.kind)
    assert.equal(poses.length,7)
    assert(poses.every(r=>r.errorPx<.001&&!r.blocked&&!r.near))
    const route=records.filter(r=>r.stage)
    assert(route.every(r=>!r.blocked&&!r.wet))
    assert(route[1].speed>route[0].speed&&route[0].speed>route[2].speed)
    assert(records.some(r=>r.stage==='run'&&r.running>0))
  }finally{
    try{await browser?.close()}finally{
      server.kill()
      writeFileSync(resolve(out,'poses.json'),JSON.stringify({records,errors},null,2)+'\n')
    }
  }
})
