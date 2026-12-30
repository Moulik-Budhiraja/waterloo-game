// From the source root, pass a fresh output directory and a staged view build.
// The December setup used diagnostic bytes only. This script never builds or patches them.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import {chromium} from 'playwright-core'

const focus=process.argv[4]??'views'
const out=resolve(process.argv[2]),root=resolve(process.argv[3])
mkdirSync(out)

const july={1:.99,2:.65},wet={1:.2,2:.2,8:.6},storm={...wet,4:.9,7:0}
const fixtures=[
  ['broken',7,900,july],['few',7,900,{...july,2:.5}],['clear',7,900,{...july,2:.2}],
  ['haze',7,900,{...july,2:.07}],['fog',7,360,{...july,2:0}],
  ['winter',1,780,{1:.99,2:.99}],['flurries',1,780,wet],['snow',1,780,{...wet,3:.9}],
  ['blowing',1,780,{...wet,3:.9,5:0}],['ice',1,780,{...wet,1:.55,6:0}],
  ['drizzle',7,780,{...wet,4:0}],['rain',7,780,wet],
  ...[660,690,720,780,960,990,1020].map(m=>['front'+m,7,m,storm]),
  ['night',7,60,july],['west',10,1130,july]
]
const views={near:'near',wide:[57.8,74,58.1,-2.15,-.35],inside:[57.8,600,58.1,-2.15,0],
  above:[57.8,1800,58.1,1.438,Math.PI/2],west:'west',top:'top'}
const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
let browser
try{
  const [line]=await once(server.stdout,'data')
  const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--ignore-gpu-blocklist']})
  const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1,timezoneId:'America/Toronto'})
  const warnings=new Set()
  page.on('console',m=>{
    const text=m.text(),kind=text.split('\n')[0]
    if(['warning','error'].includes(m.type())&&!warnings.has(kind)){
      console.log(text.slice(0,1800))
      warnings.add(kind)
    }
  })
  page.on('pageerror',e=>console.error('error',e.message))
  const date=new Date('2026-07-06T15:00:00-04:00')
  await page.clock.setFixedTime(date)
  await page.route('**/conditions',r=>r.fulfill({json:{clock:+date,report:null}}))
  await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
  await page.addInitScript(()=>{
    window.__take={seed:17}
    let s=17
    Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
    localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:900}))
    const watcher=new MutationObserver(()=>{
      if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watcher.disconnect()}
    })
    watcher.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
  })
  await page.goto(url,{timeout:120000})
  console.log('Loaded game',Date.now())
  await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:120000})
  console.log('Ready to position',Date.now())
  console.log('ready',await page.evaluate(async()=>{
    await document.fonts.ready
    walk.controls.clear()
    if(!await walk.go(57.8,58.1,1.438,-.18))throw Error('Quad unavailable')
    await walk.streaming.drain()
    walk.update(0,true)
    walk.cloudsQA.reset(17)
    const info=walk.renderer.info,reset=info.reset.bind(info)
    let calls=0,triangles=0
    info.reset=()=>{calls+=info.render.calls;triangles+=info.render.triangles;reset()}
    window.draw=()=>{reset();calls=triangles=0;walk.render();return {calls:calls+info.render.calls,triangles:triangles+info.render.triangles}}
    const gl=walk.renderer.getContext(),c=walk.chase.camera
    return [[walk.p.x,walk.p.y,walk.p.z],c.position.toArray(),c.rotation.toArray(),c.fov,c.far,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS)]
  }))
  const select=async(month,minute,row)=>page.evaluate(async({month,minute,row})=>{
    const c=walk.cloudsQA
    c.fixture(month,minute,row)
    await c.settled()
    const {C,B,R,F,E,weights,readiness}=c.current()
    return {C,B,R,F,E,weights,readiness,state:walk.weatherQA.service.current().natural.state}
  },{month,minute,row})
  async function capture(name,label,mode){
    const {data,...stats}=await page.evaluate(async({pose,mode})=>{
      const c=walk.cloudsQA
      c.mode(mode)
      const position=c.pose(pose)
      await c.settled()
      const count=draw(),gl=walk.renderer.getContext()
      return {position,...count,sky:walk.skyQA.resources().mode,error:gl.getError(),data:gl.canvas.toDataURL()}
    },{pose:views[label],mode})
    writeFileSync(resolve(out,[name,label,mode].join('-')+'.png'),Buffer.from(data.split(',')[1],'base64'))
    console.log(label,mode,JSON.stringify(stats))
  }
  async function winterPair(){
    await select(1,780,{1:.99,2:.99})
    for(const label of ['inside','above'])for(const mode of ['full','automatic','constrained'])
      await capture('winter',label,mode)
  }
  if(focus==='grade')await winterPair()
  async function frames(){
    for(const [name,month,minute,row] of fixtures.slice(Number(process.env.FIRST??0),Number(process.env.END??fixtures.length))){
      if(!['views','all','grade'].includes(focus)&&!['broken','winter'].includes(name))continue
      console.log(name,JSON.stringify(await select(month,minute,row)))
      const labels=name==='winter'?['near','wide','inside','above']:name==='broken'?['near','wide','top']:name==='west'?['west']:['near','wide']
      for(const label of labels){
        if(focus==='grade'&&name==='winter'&&['inside','above'].includes(label))continue
        if(focus==='detail'&&name==='winter'&&['near','wide'].includes(label))continue
        const paired=focus==='detail'||['all','grade'].includes(focus)&&(name==='broken'||name==='winter'&&['inside','above'].includes(label))
        for(const mode of paired?['full','automatic','constrained']:['automatic'])await capture(name,label,mode)
      }
    }
  }
  if(['views','detail','quick','all'].includes(focus))await frames()
  if(['all','probes','quick','grade'].includes(focus)){
    console.log('front override',await page.evaluate(row=>{
      const c=walk.cloudsQA,w=walk.waterloo
      c.fixture(7,780,row)
      const before=c.current()
      const old={...w.choice}
      w.set({...old,sky:'Clear'},false,false);walk.update(0,true)
      const manual=c.current()
      w.set(old,false,false);walk.update(0,true)
      return [before.C,manual.C,c.current().C,before.phaseId===c.current().phaseId]
    },storm))
    console.log('sensors',await page.evaluate(async row=>{
      const c=walk.cloudsQA,p={x:57.8,y:600,z:58.1},d=[0,1,0]
      c.fixture(7,900,row)
      const start=c.current().instant
      await window.capture.prepare({'wind-field':{base:[5,0],pulse:{origin:[57.8,58.1],startMs:start+1500,amplitude:1}}},17)
      await window.capture.ready(['wind-field/published'])
      c.fixture(7,900,row);walk.windQA.stepTo(start+2000);c.advance(2)
      const crest={offset:c.current().offset,receipt:walk.windQA.trace().receipts.find(r=>r.owner==='clouds')}
      walk.windQA.reset()
      const wind=[[5,0],[0,0],[0,25]].map(wind=>{
        c.fixture(7,900,row,{},{wind});c.advance(2);return c.current().offset
      })
      c.fixture(7,900,row,{},{slab:true})
      const slab=[0,100,300,-200].map(n=>c.ray(p,[0,Math.sign(n)||1,0],Math.abs(n)).T[0])
      let strength=1
      const off=c.registerEmission('thunderstorms-and-lightning',()=>[strength,0,0])
      const red=c.ray(p,d,100).I,gpu=c.gpu(p,d,100),reference=c.reference(p,d,100)
      const pane=[0,.5,1].map(coverage=>gpu.I.map((light,i)=>light*(1-coverage)+coverage*gpu.T[i]))
      strength=.5
      const invalidated=[c.invalidate('thunderstorms-and-lightning',1),c.invalidate('thunderstorms-and-lightning',1)]
      const changed=c.gpu(p,d,100)
      let duplicate=false,zero=false
      try{c.registerEmission('thunderstorms-and-lightning',()=>[1,1,1])}catch(e){duplicate=e instanceof RangeError}
      try{c.ray(p,[0,0,0],1)}catch(e){zero=e instanceof RangeError}
      off()
      const back=c.ray(p,d,100).I
      const bad=c.registerEmission('light-pollution-skyglow',()=>[-1,0,0])
      const invalid=c.ray(p,d,100).I
      bad()
      const sub=c.subscribe('weather-transitions',()=>{})
      const shadow=c.sunAt(p),optics=c.ray(p,d,300),aircraft=c.ray(p,d,50)
      sub()
      c.fixture(7,900,row)
      c.pose([57.8,74,58.1,-2.15,-.35])
      c.fault('invalid');c.advance(1);draw()
      const fallback=c.stats().active
      c.fault('hold');c.retry();await c.settled()
      const generation=c.stats().generation
      c.fault('late');await c.settled()
      const staleIgnored=generation===c.stats().generation
      c.fault('hold');c.advance(5)
      const failure=[c.stats().readiness]
      for(const dt of [2,5,1]){c.advance(dt);failure.push(c.stats().readiness)}
      c.fault('analytic');draw()
      const photo=c.stats().active
      c.retry();await c.settled();c.fault('late');await c.settled()
      return {crest,wind,slab,red,gpu,changed,reference,pane,back,invalid,invalidated,duplicate,zero,shadow:shadow.T,optics:optics.T,aircraft:aircraft.T,
        fallback,staleIgnored,failure,photo,ready:c.stats().readiness,active:c.stats().active}
    },july))
  }
  if(focus==='grade')await frames()
  if(['optics','all','record','grade'].includes(focus)){
    for(const [name,month,minute,row] of fixtures.slice(Number(process.env.FIRST??0),Number(process.env.END??fixtures.length))){
      await select(month,minute,row)
      const results=await page.evaluate(({views,record})=>{
        const c=walk.cloudsQA,results=[]
        for(const pose of [views.near,views.wide]){
          c.pose(pose)
          const cam=walk.skyQA.camera,p=cam.position
          const vectors=[[0,0],[-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5]].map(([x,y])=>
            p.clone().set(x,y,.5).unproject(cam).sub(p).normalize().toArray())
          vectors.push(walk.weatherQA.service.current().effective.sun)
          for(const d of vectors){
            const end=d[1]>0?Math.min(64000,10600/d[1]):Math.min(64000,Math.max(0,p.y/-d[1]))
            const from={x:p.x,y:p.y,z:p.z}
            const gpu=c.gpu(from,d,end)
            if(record){
              const {sun,visibilityM}=walk.environmentQA.at(from)
              results.push({from,d,end,gpu,sun,visibilityM,field:c.current()})
              continue
            }
            const cpu=c.ray(from,d,end)
            const delta=(a,b)=>Math.max(...['I','T'].flatMap(k=>a[k].map((x,i)=>Math.abs(x-b[k][i]))))
            let error=null
            try{
              const ref=c.reference(from,d,end)
              error=[delta(cpu,ref),delta(gpu,ref)]
            }catch(e){error=String(e)}
            results.push({d,end,error,steps:cpu.steps,first:cpu.first,last:cpu.last})
          }
        }
        return results
      },{views,record:focus==='record'||focus==='grade'})
      writeFileSync(resolve(out,name+'-optics.json'),JSON.stringify(results))
      console.log(name,'rays',results.length,results[0].field?'saved':results.map(r=>r.error))
    }
  }
  if(focus==='timing'||focus==='grade'){
    await select(7,900,july)
    for(const label of ['near','wide','top'])for(const moving of [false,true])for(const mode of ['legacy','automatic']){
      const stats=await page.evaluate(async({pose,mode,moving})=>{
        const c=walk.cloudsQA
        c.reset(17);c.mode(mode);c.pose(pose)
        await c.settled()
        const gl=walk.renderer.getContext(),pixel=new Uint8Array(4),times=[]
        let count
        for(let i=0;i<25;i++){
          if(moving){c.advance(1/60);walk.skyQA.fault('refresh')}
          const t=performance.now()
          count=draw()
          gl.readPixels(640,360,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
          if(i>=5)times.push(performance.now()-t)
        }
        times.sort((a,b)=>a-b)
        return {...count,median:times[9],p95:times[18],error:gl.getError(),pixel:[...pixel]}
      },{pose:views[label],mode,moving})
      console.log(label,moving,mode,stats)
    }
  }
  if(focus==='recovery'||focus==='grade'){
    console.log('context',await page.evaluate(async()=>{
      const c=walk.cloudsQA,r=walk.renderer,canvas=r.domElement
      c.fault('hold')
      const event=name=>new Promise(resolve=>canvas.addEventListener(name,()=>resolve(),{once:true}))
      const lost=event('webglcontextlost')
      r.forceContextLoss();await lost
      const restored=event('webglcontextrestored')
      r.forceContextRestore();await restored;await c.settled()
      const state=c.stats()
      const count=draw(),gl=r.getContext()
      return {...count,error:gl.getError(),active:state.active,generation:state.generation,ready:state.readiness}
    }))
  }
  await page.evaluate(()=>walk.cloudsQA.dispose())
}finally{
  await browser?.close()
  server.kill()
}
