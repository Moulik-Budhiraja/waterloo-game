// Run with Node 24 from source and an external evidence directory. Setup follows tools/things/furniture-interactions/check.mjs.
import {chromium} from 'playwright-core'
import {execFileSync} from 'node:child_process'
import {withViewBuild} from '../../build.mjs'
import {resolve,join} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const through=Number(process.argv[process.argv.indexOf("--through")+1])
assert([1,2,3].includes(through))
const out=resolve(process.argv[process.argv.indexOf("--out")+1])
assert(!out.startsWith(resolve(".")+"/"))
mkdirSync(out,{recursive:true})
execFileSync(process.execPath,['--test','src/things/kitchenware-and-pantry/pantry.test.mjs'],{stdio:'inherit'})
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
    browser=await chromium.launch({channel:"chrome",timeout:180000,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:"America/Toronto",locale:"en-CA"})
    page.setDefaultTimeout(180000)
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
      await f.stage(kind,true)
    },kind)
    assert.deepEqual(await record('home',0),['WashPlate','Stack_0','Stack_1','Stack_2','Mug','Sponge'])
    await stage('fridge')
    await page.waitForFunction(()=>walk.pantryQA)
    const audit=await page.evaluate(()=>walk.pantryQA.audit())
    log.push(audit);save()
    assert.deepEqual(audit.results.map(v=>v.ok),[true,false,false,false])
    assert.deepEqual(audit.original.map(v=>v.length),[4,3])
    assert.equal(audit.results[0].load.volume,2587648)
    assert.equal(audit.results[0].load.mass,1772)
    assert.deepEqual(audit.settings.map(v=>v.placed),[1,1,0,0])
    assert.deepEqual(audit.wok.map(v=>v.ok),[false,true])
    assert.deepEqual(audit.drain.map(v=>v.radial),[10,-9])
    assert.deepEqual(audit.jars,[false,true])
    const take=async(key,ms,settings,width,travel=0)=>{
     console.log('stage',key,ms,settings)
     const {images,...row}=await page.evaluate(async({key,ms,settings,width,travel})=>{
      const w=walk,q=w.pantryQA,c=w.chase.camera,f=w.furnitureQA
      await Promise.race([q.stage(key,settings,width),new Promise((_,reject)=>setTimeout(()=>reject(Error(key)),180000))])
      q.advanceTo(ms)
      if(travel)q.force(travel)
      const state=q.sample(),images=[],counts=[]
      if(key==="takeout-1"&&settings!==undefined)state.aged=q.age(settings)
      f.record(key!=='drawer'||travel>0)
      const old=c.clone(),a=-.836163
      const drawer=key==='drawer'
      const origin=c.position.clone().set(-379.263249,4.157,80.918527)
      if(drawer)origin.set(-379.51147-.63*Math.sin(a)-.12*Math.cos(a),4.1915,81.553753-.63*Math.cos(a)+.12*Math.sin(a))
      function local(x,y,z){
       return origin.clone().add(c.position.clone().set(x*Math.cos(a)+z*Math.sin(a),y,z*Math.cos(a)-x*Math.sin(a)))
      }
      if(!drawer){
       const q=local(0,.05,-.14)
       let yaw=a,pitch=.49,best=Infinity
       for(const step of [.48,.24,.08,.025,.008]){
        const y=yaw,p=pitch
        for(const i of [-1,0,1])for(const j of [-1,0,1]){
         w.chase.place(y+i*step,p+j*step)
         w.chase.tick(0,w.p,w.phys,true,false);c.updateMatrixWorld()
         const v=q.clone().project(c),score=Math.hypot(v.x*1.777,v.y)
         if(score<best){best=score;yaw=w.chase.yaw;pitch=w.chase.pitch}
        }
       }
       w.chase.place(yaw,pitch);w.chase.tick(0,w.p,w.phys,true,false)
      }
      try{
       for(const angle of ['chase','wide','close']){
        if(angle==='wide'){
         c.fov=55;c.position.set(-382.157532,5.499,81.264962);c.lookAt(-378.769394,4.559,80.883438)
        }
        if(angle==='close'){
         const z=drawer?-.1535+travel/1000:-.18
         c.position.copy(drawer?(travel?local(.01,.52,z+.07):local(-.27,.25,.48)):local(.16,.29,z+.47))
         const h=state.units[1]?.metrics?.bounds?.max?.y??state.units[1]?.metrics?.size?.[1]/1000
         const centre=drawer?.022:key.startsWith('profile/')?.11:['loaded','missing','damaged'].includes(key)?.06:key==='tins'?.055:h*.5
         c.lookAt(local(0,centre,z));c.fov=drawer?40:h>.18?44:38;c.near=.01
        }
        c.updateProjectionMatrix();c.updateMatrixWorld();w.render()
        const {calls,triangles}=w.renderer.info.render
        counts.push({angle,calls,triangles,eye:c.position.toArray()})
        images.push(w.renderer.domElement.toDataURL('image/jpeg',.92).split(',')[1])
       }
      }finally{c.copy(old);c.updateMatrixWorld()}
      return {images,counts,state}
     },{key,ms,settings,width,travel})
     const name=[key.replaceAll('/','-'),ms,settings,width].filter(x=>x!==undefined).join('-')
     for(const [i,data] of images.entries())writeFileSync(join(out,name+'-'+i+'.jpg'),Buffer.from(data,'base64'))
     log.push({name,...row});save()
     return row.state
    }
    await page.evaluate(()=>{
     const w=walk
     w.p.teleport(-379.582342,3.099,81.206763,-.836163);w.chase.place(-.836163,.52)
    })
    if(through===3){
     const {coverage}=await import('./coverage.mjs')
     await coverage({page,record,stage,take,out,log,save})
     save();assert.deepEqual(errors,[]);return
    }
    if(through===2){
     const {exercise}=await import('./exercise.mjs')
     await exercise({page,record,stage,take,out,log,save})
     save();assert.deepEqual(errors,[])
    }
    const variants=await page.evaluate(()=>walk.pantryQA.stats().variants)
    assert.equal(variants.length,127)
    for(const k of ['loaded',...variants]){
     await take(k,100)
     if(k==='wok-1'){
      const gaps=await page.evaluate(()=>[1,2].map(n=>walk.pantryQA.inject(n)))
      assert.deepEqual(gaps.map(v=>v.pose.ok),[true,false]);log.push(gaps)
     }
    }
    await take('tins',0,2215)
    for(const rating of [2215,2214])await take('tins',200,rating)
    await page.evaluate(()=>walk.pantryQA.reset())
    await page.evaluate(()=>walk.furnitureQA.reset());await record('home',0);await stage('drawer')
    await record('pull',100)
    assert.equal((await take('drawer',100,6,384)).exposed.length,0)
    const loaded=await take('drawer',200,6,384,300)
    assert.equal(loaded.exposed.length,4)
    assert.equal(loaded.units.length,25)
    assert.equal(loaded.units.slice(1).filter(u=>u.top).length,4)
    await take('drawer',200,7,384,300)
    await take('drawer',300,6,349,300)
    await page.evaluate(()=>{walk.pantryQA.reset();walk.furnitureQA.reset()})
    await record('home',0)
    save();assert.deepEqual(errors,[])
  }finally{server.kill();await browser?.close()}
})
