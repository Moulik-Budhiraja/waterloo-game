import assert from 'node:assert/strict'
import fs from 'node:fs'
import {resolve,join,sep,dirname,extname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {draw} from '../../../src/things/capture-harness/browser.mjs'
import {catalogSource} from '../feature-modules/catalog.mjs'

assert(['1','2'].includes(process.argv[2]))
const out=resolve(process.argv[3])
assert(!out.startsWith(process.cwd()+sep)&&out!==process.cwd())
fs.mkdirSync(out,{recursive:true})
process.env.TMPDIR=out
const result=await build({absWorkingDir:'/',entryPoints:['./src/main.ts'],bundle:true,minify:true,write:false,outdir:out,
  format:'esm',target:['es2022','safari16'],external:['/assets/*'],plugins:[{name:'overlay',setup(b){
    b.onLoad({filter:/things\/feature-modules\/catalog\.ts$/},()=>({
      contents:catalogSource().replace('export function catalogue','function base')+
        "\nimport {overlay} from '../../../tools/things/save-state/probes.mjs'; export function catalogue(){return overlay(base())}",
      loader:'ts',resolveDir:resolve('src/things/feature-modules')
    }))
    b.onResolve({filter:/.*/},({path,importer})=>{
      if(path.startsWith('/assets/'))return {path,external:true}
      const file=path.startsWith('.')?resolve(importer?dirname(importer):process.cwd(),path)
        :fileURLToPath(import.meta.resolve(path))
      return {path:file,namespace:'game'}
    })
    b.onLoad({filter:/.*/,namespace:'game'},({path})=>({contents:fs.readFileSync(path),loader:extname(path)==='.mjs'?'js':extname(path).slice(1)}))
  }}]})
const files=Object.fromEntries(result.outputFiles.map(f=>[f.path.split('/').pop(),f.text]))
const origin='http://127.0.0.1/?qa',clock=Date.parse('2026-12-19T17:00:00Z')
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']})
const row=(count,version=1)=>JSON.stringify({version,data:{count}})
const inspect=page=>page.evaluate(()=>['probe-a','probe-b'].map(id=>walk.saveProbe.inspect(id)))
async function visit(options,run){
  const context=await browser.newContext({viewport:{width:960,height:540},deviceScaleFactor:1})
  try{
    const page=await context.newPage(),errors=[]
    page.setDefaultTimeout(90000)
    page.on('pageerror',e=>{errors.push(e);console.error(e)})
    page.on('console',m=>{
      if(m.type()==='error'&&!(options.throwing&&m.text().startsWith('probe-a save Error: probe save failure'))){
        errors.push(m.text());console.error(m.text())
      }
    })
    await page.clock.setFixedTime(clock)
    await page.addInitScript(config=>{
      window.seed=config
      if(!sessionStorage.seeded){
        sessionStorage.seeded='yes'
        for(const [id,value] of Object.entries(config.seedValues??{}))
          localStorage.setItem('waterloo.thing.1.'+id,JSON.stringify({version:1,data:{value}}))
        if(config.a!==undefined)localStorage.setItem('waterloo.thing.1.probe-a',config.a)
        if(config.b!==undefined)localStorage.setItem('waterloo.thing.1.probe-b',config.b)
      }
      localStorage.setItem('waterloo.atmosphere.v1','{"sky":"Clear","minute":720}')
      let seed=12345
      Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
      new MutationObserver((_,o)=>{
        if(document.body?.matches('.ready')&&window.walk){
          walk.freeze()
          // Keep the real performance clock for the storage benchmark. Freeze the HUD
          // after loading, and use the harness draw with our own 76 degree projection.
          window.__take={
            get seed(){return seed},set seed(n){seed=n},
            animations(){for(const a of document.getAnimations())a.pause()}
          }
          walk.saveProbe=window.controller
          o.disconnect()
        }
      }).observe(document,{subtree:true,attributes:true,attributeFilter:['class'],childList:true})
    },{version:1,...options})
    await page.route('**/*',route=>{
      const u=new URL(route.request().url()),name=u.pathname.slice(1)
      assert.equal(u.hostname,'127.0.0.1')
      if(!name)return route.fulfill({path:'index.html',contentType:'text/html'})
      if(name==='conditions')return route.fulfill({json:{clock,report:null}})
      if(name==='main.css'||name==='main.js')return route.fulfill({body:files[name],contentType:name.endsWith('css')?'text/css':'text/javascript'})
      const font=name.match(/^assets\/(inter|barlow-condensed)-(600|700)\.woff2$/)
      return route.fulfill({path:font?'node_modules/@fontsource/'+font[1]+'/files/'+font[1]+'-latin-'+font[2]+'-normal.woff2':'public/'+name})
    })
    async function arrive(reload=true){
      if(reload)await page.reload()
      else await page.goto(origin)
      await page.waitForFunction(()=>window.walk?.saveProbe&&walk.things.ready&&document.body.matches('.ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
      await page.evaluate(()=>walk.go(-22.71,39.35,1.54,.14))
      await page.waitForFunction(()=>!!walk.rooms.active?.group.getObjectByName('Porter self-check'))
      const state=await page.evaluate(async()=>{
        walk.update(0,true)
        await Promise.all(walk.terrain.pending.values())
        walk.render()
        const {y,blocked,wet}=walk.info()
        return [walk.rooms.active.l.b.ref,walk.rooms.active.level,y,!!blocked,!!wet,walk.things.trace().some(e=>e.phase==='update')]
      })
      assert.deepEqual(state,['LIB',2,6.788,false,false,false])
    }
    await arrive(false)
    await run(page,arrive)
    assert.deepEqual(errors,[])
    assert((await page.evaluate(()=>walk.saveProbe.counts())).every(([,k])=>k.startsWith('waterloo.thing.1.')))
  }finally{await context.close()}
}
async function capture(page,name){
  for(const wide of [false,true]){
    await page.evaluate(wide=>{
      const c=walk.chase.camera
      window.savedCamera=c.clone()
      if(wide){
        c.fov=76
        if(walk.rooms.active.l.b.ref==='SLC'){
          c.position.set(-284.18,5.3,-181.8)
          c.lookAt(-287.99,4.78,-181.73)
        }else{
          c.position.set(-19.7,9.2,37.9)
          c.lookAt(-24.45,8.15,38.69)
        }
        c.updateProjectionMatrix()
        c.updateMatrixWorld()
      }
    },wide)
    await page.evaluate(draw,{view:{},tick:0,control:true})
    const path=join(out,name+(wide?'wide':'close')+'.jpg')
    await page.screenshot({path,quality:95})
    assert(fs.statSync(path).size>10000)
    await page.evaluate(()=>{walk.chase.camera.copy(savedCamera);walk.render()})
  }
}
async function checks(){
  await visit({a:row(3)},async(page,reload)=>{
    await capture(page,'')
    const writes=()=>page.evaluate(()=>walk.saveProbe.counts().filter(([op])=>op==='write').length)
    assert.deepEqual((await inspect(page)).map(p=>p.initial),[3,0])
    assert.equal(await writes(),0)
    await page.evaluate(()=>{
      const p=walk.saveProbe
      p.set('probe-a',4);p.set('probe-b',9);p.checkpoint('probe-a')
    })
    assert.deepEqual((await inspect(page)).map(p=>p.saves),[1,0])
    await page.evaluate(()=>walk.things.flush())
    assert.deepEqual((await inspect(page)).map(p=>p.saves),[2,1])
    assert.equal(await writes(),2)
    assert(await page.evaluate(()=>walk.city.state.data.cash===45&&walk.city.state.purchase('coffee')))
    await reload()
    await capture(page,'reload-')
    assert.deepEqual((await inspect(page)).map(p=>p.initial),[4,9])
    const {cash,item}=await page.evaluate(()=>walk.city.state.data)
    assert.equal(cash,42)
    assert.deepEqual(item,{type:'coffee',left:3,stolen:false})
    console.log('1 passed')
  })
  for(const [a,steps] of [[row(3),[1,2]],[row(5,2),[2]]]){
    await visit({a,version:3},async(page,reload)=>{
      const [p]=await inspect(page)
      assert.deepEqual([p.initial,p.steps,p.raw,p.status],[10,steps,a,'upgraded'])
      await page.evaluate(()=>walk.saveProbe.checkpoint('probe-a'))
      assert.equal((await inspect(page))[0].raw,row(10,3))
      await reload()
      const [q]=await inspect(page)
      assert.deepEqual([q.initial,q.steps,q.status],[10,[],'durable'])
    })
  }
  for(const [a,mode,status] of [
    ...['{','{"version":1}',...[-1,0,.5,2**53].map(v=>row(3,v))].map(a=>[a,'','corrupt']),
    [row(3,4),'','newer'],[row(3),'missing','unsupported'],
    ...['throw','middle','final'].map(mode=>[row(3),mode,'migration-failed'])
  ]){
    await visit({a,b:row(9),version:3,mode},async page=>{
      const [p,b]=await inspect(page)
      assert.deepEqual([p.initial,p.status,b.initial],[0,status,9])
      await page.evaluate(()=>{walk.things.flush();dispatchEvent(new PageTransitionEvent('pagehide'))})
      assert.deepEqual((await inspect(page)).map(p=>p.raw),[a,row(9)])
      console.log('protected',mode||a)
    })
  }
  await visit({},async page=>console.log('2 rejected',await page.evaluate(()=>walk.saveProbe.matrix())))
  await failures()
  await visit({},async page=>{
    await capture(page,'events-')
    assert(await page.evaluate(()=>walk.saveProbe.lifecycle()))
    const trace=await page.evaluate(()=>{
      for(const [type,persisted] of [['pagehide',true],['pageshow',true],['pagehide',false]])
        dispatchEvent(new PageTransitionEvent(type,{persisted}))
      walk.things.stop()
      walk.saveProbe.checkpoint('probe-a')
      return walk.things.trace().filter(e=>e.id.startsWith('probe-'))
    })
    assert.deepEqual((await inspect(page)).map(p=>[p.saves,p.stops]),[[2,1],[2,1]])
    assert.deepEqual(trace.map(e=>e.phase),['setup','setup','save','save','save','save','teardown','teardown'])
    console.log('4',trace)
  })
  await visit({},async page=>{
    const measurement=await page.evaluate(()=>{
      const c=walk.chase.camera,saved=c.clone()
      c.fov=76;c.position.set(-19.7,9.2,37.9);c.lookAt(-24.45,8.15,38.69)
      c.updateProjectionMatrix();c.updateMatrixWorld()
      try{return walk.saveProbe.measure()}finally{c.copy(saved);walk.render()}
    })
    console.log('5',measurement)
    assert(measurement.median<=8)
  })
}
try{if(process.argv[2]==='1')await checks();else await sharedChecks()}finally{await browser.close()}

async function failures(){
  await visit({a:row(3)},async page=>{
    await page.evaluate(async()=>{
      const p=walk.saveProbe
      p.fault('quota');p.set('probe-a',4);p.checkpoint('probe-a')
      walk.things.stop()
      await walk.things.restart()
    })
    const [p]=await inspect(page)
    assert.deepEqual([p.initial,p.raw,p.status],[4,row(3),'pending'])
    await page.evaluate(()=>{walk.saveProbe.release('quota');walk.saveProbe.checkpoint('probe-a')})
    assert.equal((await inspect(page))[0].raw,row(4))
  })
  for(const a of [undefined,row(3)]){
    await visit({a,faults:['read']},async page=>{
      await page.evaluate(()=>{walk.saveProbe.set('probe-a',5);walk.saveProbe.checkpoint('probe-a')})
      assert.equal((await inspect(page))[0].status,'unavailable')
      await page.evaluate(async()=>{
        walk.saveProbe.release('read');walk.saveProbe.checkpoint('probe-a')
        walk.things.stop();await walk.things.restart()
      })
      const [p]=await inspect(page)
      assert.deepEqual([p.initial,p.raw,p.status],[5,a??row(5),a?'conflict':'durable'])
    })
  }
  for(const raw of [row(6),null]){
    await visit({a:row(3)},async(page,reload)=>{
      const other=await page.context().newPage()
      await other.route('**/*',r=>r.fulfill({body:'<html></html>',contentType:'text/html'}))
      await other.goto(origin)
      await other.evaluate(raw=>{
        const k='waterloo.thing.1.probe-a'
        if(raw===null)localStorage.removeItem(k)
        else localStorage.setItem(k,raw)
      },raw)
      await other.close()
      await page.evaluate(()=>{walk.saveProbe.set('probe-a',4);walk.saveProbe.checkpoint('probe-a')})
      const [p]=await inspect(page)
      assert.deepEqual([p.raw,p.status,p.count],[raw,'conflict',4])
      await reload()
      assert.equal((await inspect(page))[0].initial,raw?6:0)
    })
  }
  await visit({a:row(3),throwing:true},async page=>{
    await page.evaluate(()=>{walk.saveProbe.fault('throw');walk.saveProbe.set('probe-b',9);walk.things.flush()})
    assert.deepEqual((await inspect(page)).map(p=>p.raw),[row(3),row(9)])
    assert(await page.evaluate(()=>walk.things.trace().some(e=>e.id==='probe-a'&&e.error?.includes('probe save failure'))))
    console.log('3 passed')
  })
}

async function sharedChecks(){
  const ids=['cash','bag','injury','pane','trust','report','title'].map(n=>'probe-'+n)
  const map=values=>Object.fromEntries(ids.map((id,i)=>[id,values[i]]))
  const seedValues=map([45,[],0,false,0,[],'shop'])
  const changed=map([42,['cup-1'],2,true,-1,['incident-1'],'player'])
  async function verify(page,expected,setup=false){
    const actual=await page.evaluate(setup=>{
      const p=walk.saveProbe,copy=p.read()
      copy['probe-bag'].splice(0,1,'x')
      copy['probe-report'].splice(0,1,'x')
      return setup?p.initial:p.read()
    },setup)
    assert.deepEqual(actual,expected)
  }
  async function move(page,slc){
    await page.evaluate(s=>walk.go(...(s?[-285.43,-180.96,1.28,.09]:[-22.71,39.35,1.54,.14])),slc)
    await page.waitForFunction(s=>!!walk.rooms.active?.group.getObjectByName(s?'SLC notices':'Porter self-check'),slc)
    const state=await page.evaluate(async()=>{
      walk.update(0,true)
      await Promise.all(walk.terrain.pending.values())
      walk.render()
      const {y,blocked,wet}=walk.info(),room=walk.rooms.active
      return [room.l.b.ref,room.level,y,!!blocked,!!wet]
    })
    assert.deepEqual(state,slc?['SLC',1,3.165,false,false]:['LIB',2,6.788,false,false])
  }
  for(const late of [false,true])await visit({seedValues,late},async(page,reload)=>{
    const prefix=late?'late-':''
    await verify(page,seedValues,true)
    await page.evaluate(values=>{
      const p=walk.saveProbe
      for(const [id,value] of Object.entries(values)){
        p.set(id,value);p.checkpoint(id)
        if(p.inspect(id).saves!==1)throw Error(id)
      }
    },changed)
    await verify(page,changed)
    await capture(page,prefix)
    await reload()
    await verify(page,changed,true)
    await verify(page,changed)
    await capture(page,prefix+'reload-')
    await move(page,true)
    await verify(page,changed)
    await capture(page,prefix+'slc-')
    await move(page,false)
    await verify(page,changed)
    await capture(page,prefix+'return-')
    await move(page,true)
    await page.evaluate(()=>{walk.saveProbe.set('probe-pane',false);walk.saveProbe.checkpoint('probe-pane')})
    await move(page,false)
    const repaired={...changed,'probe-pane':false}
    await verify(page,repaired)
    await reload()
    await verify(page,repaired,true)
    await verify(page,repaired)
    console.log('6 passed',late)
  })
  await visit({seedValues:changed},async page=>{
    const result=await page.evaluate(()=>{
      const p=walk.saveProbe,id='probe-cash',log=[]
      const a=p.api.watch(id,()=>log.push(p.api.snapshot(id).record.data.value))
      const b=p.api.watch(id,()=>{log.push('throw');throw Error()})
      for(const v of [41,41,40]){
        if(v===40){a();b();a();b()}
        p.set(id,v);p.checkpoint(id)
      }
      return [log,JSON.parse(p.inspect(id).raw).data.value]
    })
    assert.deepEqual(result,[[41,'throw'],40])
  })
  await visit({seedValues:{...changed,'probe-cash':41}},async(page,reload)=>{
    const log=await page.evaluate(async()=>{
      const p=walk.saveProbe,api=p.api,id='probe-cash',log=[]
      api.watch(id,s=>{
        log.push(s.record.data.value)
        if(s.record.data.value===40){p.set(id,39);p.checkpoint(id)}
      })
      api.watch(id,s=>log.push('second '+s.record.data.value))
      p.set(id,40);p.checkpoint(id)
      walk.things.stop();await walk.things.restart()
      try{api.snapshot(id)}catch(e){log.push(e.name)}
      p.set(id,38);p.checkpoint(id)
      return log
    })
    assert.deepEqual(log,[40,'second 40',39,'second 39','AbortError'])
    const raw=await page.evaluate(()=>{sessionStorage.omit='yes';return walk.saveProbe.inspect('probe-bag').raw})
    await reload()
    assert.deepEqual(await page.evaluate(()=>[walk.saveProbe.api.snapshot('probe-bag').status,
      localStorage.getItem('waterloo.thing.1.probe-bag')]),['unregistered',raw])
    await page.evaluate(()=>delete sessionStorage.omit)
    await reload()
    assert.deepEqual(await page.evaluate(()=>walk.saveProbe.read()['probe-bag']),['cup-1'])
    console.log('7 passed')
  })
  await visit({seedValues:changed},async page=>{
    console.log('8 slots',await page.evaluate(()=>walk.saveProbe.slots()))
    const result=await page.evaluate(()=>{
      const c=walk.chase.camera,saved=c.clone()
      c.fov=76;c.position.set(-19.7,9.2,37.9);c.lookAt(-24.45,8.15,38.69)
      c.updateProjectionMatrix();c.updateMatrixWorld()
      try{return walk.saveProbe.measure()}finally{c.copy(saved);walk.render()}
    })
    console.log('8 performance',result)
    assert(result.median<=8)
    await capture(page,'batch-')
  })
}
