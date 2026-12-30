import assert from 'node:assert/strict'
import fs from 'node:fs'
import {resolve,join,sep,dirname,extname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {Ledger,account,capital,cash,bank} from '../../../src/things/economy/ledger.ts'
import {draw} from '../../../src/things/capture-harness/browser.mjs'
import {catalogSource} from '../feature-modules/catalog.mjs'

import {cases} from './scenarios.mjs'
assert(['1','2','3'].includes(process.argv[2]))
const out=resolve(process.argv[3])
assert(!out.startsWith(process.cwd()+sep)&&out!==process.cwd())
fs.mkdirSync(out,{recursive:true})
process.env.TMPDIR=out
import {pack} from '../world-streaming/pack.mjs'
fs.cpSync('public',join(out,'public'),{recursive:true})
pack(out)
const result=await build({absWorkingDir:'/',entryPoints:['./src/main.ts'],bundle:true,minify:true,write:false,outdir:out,
  format:'esm',target:['es2022','safari16'],external:['/assets/*'],plugins:[{name:'overlay',setup(b){
    b.onLoad({filter:/things\/feature-modules\/catalog\.ts$/},()=>({
      contents:catalogSource().replace('export function catalogue','function base')+
        "\nimport {overlay} from '../../../tools/things/economy/probe.mjs'; export function catalogue(){return overlay(base())}",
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
// ONLY=regex selects trials by name, so a long run can be split.
const only=process.env.ONLY&&new RegExp(process.env.ONLY)
async function visit(options,run){
  if(only&&!only.test(options.name))return
  const context=await browser.newContext({viewport:{width:960,height:540},deviceScaleFactor:1})
  try{
    const page=await context.newPage(),errors=[]
    page.setDefaultTimeout(90000)
    page.on('pageerror',e=>{errors.push(e);console.error(e)})
    page.on('console',m=>{
      if(m.type()==='error'){
        errors.push(m.text());console.error(m.text())
      }
    })
    await page.clock.setFixedTime(clock)
    await page.addInitScript(config=>{
      window.seed=config
      if(!sessionStorage.seeded){
        sessionStorage.seeded='yes'
        if(config.city&&config.open!==undefined)localStorage.setItem('waterloo.city.1',JSON.stringify({
          cash:config.open,owed:config.owed??0,history:[],people:{},keys:[],taken:[],jobs:0,reports:0}))
        if(config.raw)localStorage.setItem('waterloo.thing.1.economy',config.raw)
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
            observers:new Map(),get seed(){return seed},set seed(n){seed=n},
            animations(){for(const a of document.getAnimations())a.pause()}
          }
          walk.economyProbe=window.controller
          o.disconnect()
        }
      }).observe(document,{subtree:true,attributes:true,attributeFilter:['class'],childList:true})
    },{version:1,...options})
    await page.route('**/*',route=>{
      const u=new URL(route.request().url()),name=u.pathname.slice(1)
      assert.equal(u.hostname,'127.0.0.1')
      if(!name)return route.fulfill({path:'index.html',contentType:'text/html'})
      if(name.startsWith('assets/things/world-streaming/'))return route.fulfill({path:join(out,name)})
      if(name==='core.js')return route.fulfill({path:'node_modules/three/build/three.core.js',contentType:'text/javascript'})
      if(name==='conditions')return route.fulfill({json:{clock,report:null}})
      if(name==='main.css'||name==='main.js')return route.fulfill({body:files[name],contentType:name.endsWith('css')?'text/css':'text/javascript'})
      const font=name.match(/^assets\/(inter|barlow-condensed)-(600|700)\.woff2$/)
      return route.fulfill({path:font?'node_modules/@fontsource/'+font[1]+'/files/'+font[1]+'-latin-'+font[2]+'-normal.woff2':join(out,'public',name)})
    })
    async function arrive(reload=true){
      if(reload)await page.reload()
      else await page.goto(origin)
      await page.waitForFunction(()=>window.walk?.economyProbe&&walk.things.ready&&document.body.matches('.ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
      await page.evaluate(t=>{walk.clockQA.pin(t,"Clear");return walk.go(-22.71,39.35,1.54,.14)},clock)
      await page.waitForFunction(()=>!!walk.rooms.active?.group.getObjectByName('Porter self-check'))
      const state=await page.evaluate(async()=>{
        await walk.rooms.active.ready
        walk.update(0,true)
        await Promise.all(walk.terrain.pending.values())
        walk.render()
        const {y,blocked,wet}=walk.info()
        return [walk.rooms.active.l.b.ref,walk.rooms.active.level,y,!!blocked,!!wet,walk.things.trace().some(e=>e.phase==='update')]
      })
      assert.deepEqual(state,['LIB',2,6.788,false,false,false])
    }
    await arrive(false)
    console.log(options.name)
    await capture(page,options.name+'-before-')
    await run(page,arrive)
    await capture(page,options.name+'-after-')
    assert.deepEqual(errors,[])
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
    await page.evaluate(draw,{view:{id:'player'},tick:0,control:true})
    const path=join(out,name+(wide?'wide':'close')+'.jpg')
    await page.screenshot({path,quality:95})
    assert(fs.statSync(path).size>10000)
    await page.evaluate(()=>{walk.chase.camera.copy(savedCamera);walk.chase.camera.updateMatrixWorld(true);walk.render()})
  }
}
const L=1e12
async function checks(){
  for(const first of [false,true])await visit({name:first?'theft':'deposit'},async(page,reload)=>{
    const saved=await page.evaluate(()=>{
      const {request,command,inspect}=walk.economyProbe
      const a=request(1,1200),one=command(a),b=request(2,200,'bank','cash'),two=command(b)
      return {a,b,one,two,...inspect()}
    })
    assert.deepEqual(saved.balances.slice(0,2),[3500,1000])
    assert.equal(saved.events.length,2)
    await reload()
    const result=await page.evaluate(({a,b,first})=>{
      const {request,command,inspect,fault,release}=walk.economyProbe
      const one=command(a),two=command(b),conflict=command({...a,reason:'other',legs:request(1,700).legs})
      const retry=inspect()
      let serial=3
      const steal=()=>command(request(serial++,500,'cash','loot',{actor:'thief',reason:'theft'}))
      if(first)steal()
      const prior=inspect()
      fault('locked')
      const locked=command(request(serial,1000,'bank','till'))
      release('locked')
      const declined=command(request(serial,1001,'bank','till')),failed=inspect()
      const paid=command(request(serial++,1000,'bank','till')),after=inspect()
      if(!first)steal()
      return {one,two,conflict,retry,prior,locked,declined,failed,paid,after,final:inspect()}
    },{a:saved.a,b:saved.b,first})
    for(const name of ['one','two']){
      assert.equal(result[name].status,'duplicate')
      assert.deepEqual(result[name].receipt,saved[name].receipt)
    }
    assert.equal(result.conflict.status,'conflict')
    assert.equal(result.retry.events.length,0)
    assert.deepEqual(result.retry.balances,saved.balances)
    assert.equal(result.locked.status,'unauthorized')
    assert.deepEqual(result.prior.balances.slice(0,2),[first?3000:3500,1000])
    assert.equal(result.declined.shortfall,1)
    assert.deepEqual(result.failed,result.prior)
    assert.equal(result.paid.status,'committed')
    assert.deepEqual(result.after.balances.slice(0,3),[first?3000:3500,0,1000])
    assert.deepEqual(result.final.balances.slice(0,4),[3000,0,1000,500])
  })
  for(const n of [0,1,L])await visit({name:'limit'+n,values:{cash:n}},async page=>{
    const r=await page.evaluate(n=>{
      const {request,command,inspect}=walk.economyProbe
      const before=inspect()
      const bad=[request(1,1,'cash','cash'),request(1,1),request(1,-1),request(1,.5),request(1,2**53),
        request(1,1),request(1,1,'cash','bank',{actor:'other'}),request(2,1),request(0,1),request(1,1,'capital','cash')]
      bad[1].legs[1].cents=2
      bad[5].legs[0].revision++
      const rejected=bad.map(command),after=inspect()
      const move=command(request(1,n||1))
      return {before,rejected,after,move,end:inspect()}
    },n)
    assert.equal(r.rejected.some(v=>v.status==='committed'),false)
    assert.deepEqual(r.before,r.after)
    assert.equal(r.move.status,n?'committed':'insufficient')
    assert.deepEqual(r.end.balances.slice(0,2),[0,n])
  })
  await visit({name:'clearing',values:{cash:L}},async page=>{
    const result=await page.evaluate(L=>{
      const {request,command,inspect}=walk.economyProbe
      const issue=(s,n,to)=>command(request(s,n,'reserve',to,{actor:'atm'}))
      const full=issue(1,1,'cash'),fund=issue(1,L,'till'),floor=issue(2,1,'bank')
      return {full,fund,floor,end:inspect()}
    },L)
    assert.equal(result.full.status,'invalid')
    assert.equal(result.fund.status,'committed')
    assert.equal(result.floor.status,'invalid')
    assert.deepEqual(result.end.balances,[L,0,L,0,-L,-L])
  })
  // A compacted background stream leaves exactly one global receipt available.
  const prior=new Ledger(),max=Number.MAX_SAFE_INTEGER
  const a=account('merchant','till','shop'),b=account('thief','cash','bundle')
  for(const [id,cents] of [[capital,0],[cash,4500],[bank,0],[a,1],[b,0]])
    prior.post({kind:'open',input:{actor:'world',instant:clock,producer:'opening',serial:prior.sequence+1,id,cents,place:'offsite',reason:'opening'}},()=>true)
  const data=prior.save(),through=max-data.journal.length-1
  data.through=through
  data.base=[{id:a,cents:0,revision:through+1},{id:b,cents:1,revision:through}]
  data.marks=[['serial',through]]
  await visit({name:'serial',raw:JSON.stringify({version:1,data})},async page=>{
    const r=await page.evaluate(n=>{
      const {request,command}=walk.economyProbe
      const retired=command(request(n,1)),last=command(request(n+1,1)),exhausted=command(request(n+2,1))
      return {retired,last,exhausted}
    },through)
    assert.equal(r.retired.status,'retired')
    assert.equal(r.last.receipt.sequence,max)
    assert.equal(r.last.durability,'durable')
    assert.equal(r.exhausted.status,'exhausted')
  })
  await visit({name:'recovery'},async(page,reload)=>{
    const r=await page.evaluate(()=>{
      const {service,request,command,inspect,fault,release}=walk.economyProbe
      walk.things.flush()
      const before=inspect(),order=[]
      service.watch('player',()=>{order.push('throw');throw Error('observer')})
      service.watch('player',()=>order.push(command(request(2,10)).status))
      service.watch('player',()=>order.push('last'))
      fault('deny')
      const move=command(request(1,100)),pending=inspect()
      release('deny')
      walk.things.flush()
      return {before,move,pending,order,end:inspect()}
    })
    assert.equal(r.move.durability,'pending')
    assert.deepEqual(r.pending.balances.slice(0,2),[4400,100])
    assert.ok(r.before.bytes)
    assert.equal(r.pending.bytes,r.before.bytes)
    assert.deepEqual(r.order,['throw','busy','last','throw','busy','last'])
    assert.equal(r.end.events.filter(e=>e.receipt).length,1)
    assert.equal(r.end.snapshot.status,'durable')
    await reload()
    assert.deepEqual(await page.evaluate(()=>walk.economyProbe.inspect().balances.slice(0,2)),[4400,100])
  })
  for(const [name,raw] of [['conflict'],['corrupt','{"version":1,"data":{}}'],['newer','{"version":2,"data":{}}'],['read']]){
    await visit({name,raw,faults:name==='read'?['read']:[]},async page=>{
      const r=await page.evaluate(name=>{
        const {command,inspect,request,ids}=walk.economyProbe
        walk.things.flush()
        if(name==='conflict')localStorage.setItem('waterloo.thing.1.economy',inspect().bytes+' ')
        const before=inspect()
        if(name==='conflict')command(request(1,100))
        const result=command({})
        walk.things.flush()
        return {before,result,after:inspect()}
      },name)
      assert.equal(r.after.snapshot.status,name==='read'?'unavailable':name)
      assert.equal(r.result.status,'protected')
      assert.equal(r.after.bytes,r.before.bytes)
      if(raw)assert.equal(r.after.bytes,raw)
    })
  }
  await visit({name:'restart'},async page=>{
    const r=await page.evaluate(async()=>{
      const p=walk.economyProbe,t=walk.things
      t.stop()
      const started=p.fault('hold')
      const interrupted=t.restart().catch(e=>e.name)
      const stale=await started
      t.stop()
      await t.restart()
      const before=p.inspect()
      p.release('hold')
      await Promise.resolve()
      let error
      try{stale.transfer({})}catch(e){error=e.name}
      return {error,interrupted:await interrupted,before,after:p.inspect()}
    })
    assert.equal(r.error,'AbortError')
    assert.equal(r.interrupted,'AbortError')
    assert.equal(r.after.bindings,1)
    assert.deepEqual(r.after,r.before)
  })
  await visit({name:'speed'},async page=>{
    const r=await page.evaluate(()=>{
      const {inspect,service,ids}=walk.economyProbe,c=walk.chase.camera,old=c.clone()
      const measure=()=>{walk.render();const {calls,triangles}=walk.info();return [calls,triangles]}
      try{
        c.fov=76;c.position.set(-19.7,9.2,37.9);c.lookAt(-24.45,8.15,38.69)
        c.updateProjectionMatrix();c.updateMatrixWorld(true)
        const before=inspect(),start=measure(),batches=[]
        for(let i=0;i<6;i++){
          let sum=0
          const t=performance.now()
          for(let j=0;j<100000;j++)sum+=service.balance(ids.cash)
          batches.push([performance.now()-t,sum])
        }
        return {start,batches,end:measure(),before,after:inspect()}
      }finally{c.copy(old);c.updateMatrixWorld(true);walk.render()}
    })
    console.log(r.start,r.end,r.batches)
    assert.deepEqual(r.start,r.end)
    assert.deepEqual(r.before,r.after)
    for(const [,sum] of r.batches)assert.equal(sum,450000000)
    assert.ok(r.batches.slice(1).map(b=>b[0]).sort((a,b)=>a-b)[2]<=8)
    fs.writeFileSync(join(out,'measure.json'),JSON.stringify(r))
  })
}
try{
  if(process.argv[2]==='3'){
    const trials=[
      ['coffee'],['lunch-coffee',undefined,undefined,'coffee'],['repay',0],['wallets'],['device'],['fare'],['fleet',25000],
      ['rental',1.05],['fuel',45],['qa',45],['negative',-5],['invalid',1e11],['zero',0],['theft-debt'],['free'],['share'],['share-short',11.99],
      ['device-short',17.99],['bike',6000],['bike-short',5499.99,-550000],['starter-short',.15,-16],
      ['driver',45,786],['roster',45,300],['strap',45,-500],['strap-short',4.99,-500],['grocer',45,-650],['grocer-short',6.49,-650],
      ...'drink tea meal snack pizza burger bowl cone rocks sticks half'.split(' ').map(k=>['lunch-'+k,undefined,undefined,k])
    ]
    for(const [name,open,amount,product] of trials){
      await visit({name,city:true,open,amount,product,owed:name==='repay'?48:0},async(page,reload)=>{
        if(name==='wallets'){
          await page.evaluate(()=>walk.streaming.auditTown())
          const {consumers}=JSON.parse(fs.readFileSync('tools/world/findings/spec-economy/baseline.json'))
          const results=await page.evaluate(names=>walk.economyProbe.clients(names),consumers)
          assert.equal(results.length,72)
          fs.writeFileSync(join(out,'clients.json'),JSON.stringify(results))
        }
        await page.evaluate(()=>walk.economyProbe.legacy(walk,false))
        if(name==='invalid')return
        await reload()
        await page.evaluate(()=>walk.economyProbe.legacy(walk,true))
      })
    }
  }
  if(process.argv[2]!=='1')for(const [name,values] of Object.entries(cases)){
    await visit({name,values},async(page,reload)=>{
      await page.evaluate(()=>walk.economyProbe.scenario(false))
      if(['rent','rollback','inventoryDenied','economyDenied'].includes(name)){
        await reload()
        await page.evaluate(()=>walk.economyProbe.scenario(true))
      }
    })
  }
  await checks()
}finally{await browser.close()}
