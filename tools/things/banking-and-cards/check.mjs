// From source: node tools/things/banking-and-cards/check.mjs 2 ../proof (1 runs milestone 1 alone)
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {resolve,join,sep,dirname,extname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {catalogSource,catalogPlugin} from '../feature-modules/catalog.mjs'
import {pack} from '../world-streaming/pack.mjs'

const milestone=Number(process.argv[2])
assert([1,2].includes(milestone),'Milestones 1 and 2 are built')
const out=resolve(process.argv[3])
assert(!out.startsWith(process.cwd()+sep)&&out!==process.cwd())
fs.mkdirSync(out,{recursive:true})
process.env.TMPDIR=out
pack(out)
const only=process.env.ONLY&&new RegExp(process.env.ONLY)
const alias={name:'overlay',setup(b){
  b.onLoad({filter:/things\/feature-modules\/catalog\.ts$/},()=>({
    contents:catalogSource().replace('export function catalogue','function base')+
      "\nimport {overlay} from '../../../tools/things/banking-and-cards/probe.mjs'; export function catalogue(){return overlay(base())}",
    loader:'ts',resolveDir:resolve('src/things/feature-modules')}))
  b.onResolve({filter:/.*/},({path,importer})=>{
    if(path.startsWith('/assets/'))return {path,external:true}
    const file=path.startsWith('.')?resolve(importer?dirname(importer):process.cwd(),path):fileURLToPath(import.meta.resolve(path))
    return {path:file,namespace:'game'}
  })
  b.onLoad({filter:/.*/,namespace:'game'},({path})=>({contents:fs.readFileSync(path),loader:extname(path)==='.mjs'?'js':extname(path).slice(1)}))
}}
async function bundle(plugin){
  const {outputFiles}=await build({absWorkingDir:plugin===alias?'/':process.cwd(),preserveSymlinks:plugin!==alias,
    entryPoints:[plugin===alias?'./src/main.ts':'src/main.ts'],bundle:true,minify:true,write:false,outdir:out,
    format:'esm',target:['es2022','safari16'],external:['/assets/*'],plugins:[plugin]})
  return Object.fromEntries(outputFiles.map(f=>[f.path.split('/').pop(),f.text]))
}
const files=await bundle(alias),shipped=await bundle(catalogPlugin())
const origin='http://127.0.0.1/?qa',noon=Date.parse('2026-12-19T17:00:00Z'),results={}
const browser=await chromium.launch({channel:process.env.CHANNEL??'chrome',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']})

async function visit(name,options,run){
  if(only&&!only.test(name)||milestone===1&&/^[5-9]/.test(name))return
  const context=await browser.newContext({viewport:{width:960,height:540},deviceScaleFactor:1}),started=Date.now()
  try{
    const page=await context.newPage(),errors=[],code=options.shipped?shipped:files
    page.setDefaultTimeout(300000)
    page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
    page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
    await page.clock.setFixedTime(noon)
    await page.addInitScript(options=>{
      window.options=options
      if(options.raw&&!sessionStorage.seeded)localStorage.setItem('waterloo.thing.1.banking-and-cards',options.raw)
      sessionStorage.seeded='yes'
      localStorage.setItem('waterloo.atmosphere.v1','{"sky":"Clear","minute":720}')
      let s=12345
      Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
      new MutationObserver((_,o)=>{
        if(document.body?.matches('.ready')&&window.walk){walk.freeze();walk.bankProbe=window.controller;o.disconnect()}
      }).observe(document,{subtree:true,attributes:true,attributeFilter:['class'],childList:true})
    },options)
    await page.route('**/*',route=>{
      const u=new URL(route.request().url()),file=u.pathname.slice(1)
      assert.equal(u.hostname,'127.0.0.1')
      if(!file)return route.fulfill({path:'index.html',contentType:'text/html'})
      if(file.startsWith('assets/things/world-streaming/'))return route.fulfill({path:join(out,file)})
      if(file==='core.js')return route.fulfill({path:'node_modules/three/build/three.core.js',contentType:'text/javascript'})
      if(file==='conditions')return route.fulfill({json:{clock:noon,report:null}})
      if(code[file])return route.fulfill({body:code[file],contentType:file.endsWith('css')?'text/css':'text/javascript'})
      const font=file.match(/^assets\/(inter|barlow-condensed)-(600|700)\.woff2$/)
      return route.fulfill({path:font?'node_modules/@fontsource/'+font[1]+'/files/'+font[1]+'-latin-'+font[2]+'-normal.woff2':'public/'+file})
    })
    async function arrive(reload=true){
      if(reload)await page.reload();else await page.goto(origin)
      await page.waitForFunction(()=>window.walk&&walk.things.ready&&walk.body?.ready!==false&&document.body.matches('.ready')&&
        getComputedStyle(document.querySelector('#loading')).opacity==='0')
      const pose=await page.evaluate(async()=>{
        await walk.go(-258.4074,-228.9661,1.4466,.12)
        const r=walk.rooms.load(walk.plan.layouts.find(l=>l.b.ref==='SLC'),0)
        walk.rooms.enter(r)
        const [x,z]=r.world(-7.81,-9.73)
        walk.p.teleport(x,r.y,z,1.4466)
        walk.chase.place(1.4466,.12)
        await r.ready
        walk.update(0,true);walk.render()
        const i=walk.info()
        return {x:i.x,y:i.y,z:i.z,blocked:!!i.blocked,wet:!!i.wet,level:walk.rooms.active.level}
      })
      for(const [k,v] of Object.entries({x:-269.970,y:-.409,z:-224.278}))assert(Math.abs(pose[k]-v)<=.002,k+' '+pose[k])
      assert.deepEqual([pose.blocked,pose.wet,pose.level],[false,false,0])
      return pose
    }
    const pose=await arrive(false),loaded=Date.now()-started
    const before=await capture(page,name+'-before')
    const result=await run(page,arrive)
    const after=await capture(page,name+'-after')
    const end=await page.evaluate(()=>{const {x,y,z}=walk.info();return {x,y,z}})
    assert.deepEqual(end,{x:pose.x,y:pose.y,z:pose.z})
    assert.deepEqual(errors,[])
    // Restarting every feature drops the frozen scene's materials, so that trial compares its bank records only.
    if(!options.restarts)assert.deepEqual(after,before)
    results[name]=result
    console.log('ok',name,Date.now()-started+' ms',loaded,before,after)
  }finally{await context.close()}
}
async function capture(page,name){
  const rows=[]
  for(const wide of [false,true]){
    rows.push(await page.evaluate(wide=>{
      const c=walk.chase.camera
      window.savedCamera=c.clone()
      if(wide){
        c.position.set(-265.877397,2.211,-224.941284);c.lookAt(-271.815296,.991,-222.545171)
        c.fov=76;c.updateProjectionMatrix();c.updateMatrixWorld(true)
      }
      walk.render()
      const {calls,triangles}=walk.info()
      return [calls,triangles]
    },wide))
    const path=join(out,name+(wide?'-wide':'-close')+'.jpg')
    await page.screenshot({path,quality:92})
    assert(fs.statSync(path).size>10000)
    await page.evaluate(()=>{walk.chase.camera.copy(savedCamera);walk.chase.camera.updateMatrixWorld(true);walk.render()})
  }
  return rows
}
const pick=(row,...names)=>Object.fromEntries(names.map(n=>[n,row[n]]))
const money=(row,want)=>assert.deepEqual(pick(row,...Object.keys(want)),want)

try{
  await visit('1-machine',{},async(page,reload)=>{
    const a=await page.evaluate(()=>{
      const p=walk.bankProbe,before=p.inspect()
      const one=p.input('deposit',4000),two=p.input('withdraw',2000)
      walk.things.flush()
      return {before,one,two,after:p.inspect()}
    })
    for(const r of [a.one,a.two])assert.deepEqual(r.steps,['down:open','preview:ready','hold','contact:committed','repeat:duplicate','release:complete'])
    const end={cash:2500,chequing:2000,cassette:402000,settlement:798000,fees:0,receipts:2,hud:25}
    money(a.after,end)
    assert.deepEqual(a.after.custody,a.before.custody)
    assert.equal(a.two.quote.remaining,100000)
    await reload()
    const b=await page.evaluate(({one,two})=>{
      const p=walk.bankProbe,start=p.inspect()
      const again=[p.input('deposit',4000,{serial:1}),p.input('withdraw',2000,{serial:2})]
      const direct=[one,two].map(r=>p.service.outcome(r.terms)),conflict=p.input('deposit',2000,{serial:1})
      const {session}=p.open(),remaining=p.service.profile('player',session.grant).withdrawals.remaining
      session.end()
      return {start,again,direct,conflict,remaining,after:p.inspect()}
    },a)
    for(const rows of [b.again,b.direct])rows.forEach((r,i)=>{
      assert.equal(r.status,'duplicate');assert.deepEqual(r.receipt,[a.one,a.two][i].receipt)
    })
    assert.equal(b.conflict.reason,'conflict');assert.equal(b.remaining,98000)
    money(b.start,end);money(b.after,end)
    return {end:pick(b.after,...Object.keys(end)),remaining:b.remaining}
  })
  await visit('1-teller',{},async page=>{
    const r=await page.evaluate(()=>{
      const p=walk.bankProbe,q={terminal:p.teller},rows=[p.input('deposit',1,q),p.input('withdraw',1,q)]
      const {session}=p.open(),remaining=p.service.profile('player',session.grant).withdrawals.remaining
      session.end()
      return {rows,remaining,after:p.inspect()}
    })
    assert.deepEqual(r.rows.map(x=>x.status),['committed','committed'])
    money(r.after,{cash:4500,chequing:0,drawer:100000,cassette:400000,receipts:2});assert.equal(r.remaining,100000)
    return r.remaining
  })
  await visit('2-daily',{operator:'foreign',chequing:200000,savings:50000},async page=>{
    const r=await page.evaluate(()=>{
      const p=walk.bankProbe,at=t=>{p.state.clock=Date.parse(t)}
      const refused=[p.input('withdraw',1999),p.input('withdraw',40001)]
      const paid=[40000,40000,20000].map(n=>p.input('withdraw',n)),after=p.inspect()
      const more=[p.input('withdraw',2000),p.input('withdraw',2000,{terminal:p.left}),p.input('withdraw',2000,{terminal:p.left,account:'savings'})]
      at('2026-12-20T04:59:00Z')
      const late=p.input('withdraw',2000)
      at('2026-12-20T05:00:00Z')
      const next=p.input('withdraw',2000,{terminal:p.left}),fresh=p.inspect()
      at('2026-12-19T17:00:00Z')
      const rewind=p.input('withdraw',2000)
      at('2026-12-20T17:00:00Z')
      const {session}=p.open(),remaining=p.service.profile('player',session.grant).withdrawals.remaining
      session.end()
      return {refused,paid,after,more,late,next,fresh,rewind,remaining}
    })
    assert.deepEqual(r.refused.map(x=>x.status),['refused','refused'])
    assert(r.paid.every(x=>x.status==='committed'&&x.fee===200))
    money(r.after,{chequing:99400,cash:104500,cassette:300000,fees:600,settlement:900000})
    assert.deepEqual([...r.more,r.late,r.rewind].map(x=>x.reason),Array(5).fill('daily'))
    assert.equal(r.next.status,'committed');assert.equal(r.next.fee,0);assert.equal(r.fresh.chequing,97400)
    assert.equal(r.remaining,98000)
    return pick(r.after,'chequing','cash','cassette','fees','settlement')
  })
  for(const chequing of [2349,2350])await visit('2-private-'+chequing,{operator:'private',chequing},async page=>{
    const r=await page.evaluate(()=>({move:walk.bankProbe.input('withdraw',2000),after:walk.bankProbe.inspect()}))
    assert.equal(r.move.status,chequing===2350?'committed':'refused')
    money(r.after,chequing===2350?{chequing:0,cash:6500,fees:350}:{chequing:2349,cash:4500,fees:0,receipts:0})
    return r.move.reason??r.move.status
  })
  await visit('2-one-note',{float:2000,chequing:10000},async page=>{
    const r=await page.evaluate(()=>{const p=walk.bankProbe
      return {two:p.input('withdraw',4000),one:p.input('withdraw',2000),next:p.input('withdraw',2000),after:p.inspect()}})
    assert.equal(r.two.reason,'cassette');assert.equal(r.two.quote.ceiling,2000)
    assert.equal(r.one.status,'committed');assert.equal(r.next.reason,'cassette')
    money(r.after,{cash:6500,chequing:8000,cassette:0});return r.next.reason
  })
  await visit('2-full',{float:800000},async page=>{
    const r=await page.evaluate(()=>({move:walk.bankProbe.input('deposit',2000),after:walk.bankProbe.inspect()}))
    assert.equal(r.move.reason,'capacity');money(r.after,{cash:4500,receipts:0,cassette:800000});return r.move.reason
  })
  for(const [fault,reason] of Object.entries({release:'released',reader:'reader',glass:'glass',level:'level',revoked:'pin',pin:'pin',
    wallet:'card',closed:'closed',unload:'unloaded'}))await visit('3-'+fault,{},async page=>{
    const r=await page.evaluate(fault=>{
      const p=walk.bankProbe,before=p.inspect()
      const stop=s=>fault==='release'?s.release():p.fault(fault)
      const move=fault==='pin'?p.input('deposit',2000,{proof:'pin:wrong'}):p.input('deposit',2000,{before:stop})
      const after=p.inspect()
      if(!['release','pin'].includes(fault))p.release(fault)
      return {move,before,after,retry:p.input('deposit',2000),end:p.inspect()}
    },fault)
    assert.equal(r.move.status,'refused');assert.equal(r.move.reason,reason)
    money(r.after,{cash:4500,chequing:0,receipts:0});assert.equal(r.after.events.length,0)
    assert.equal(r.retry.status,'committed');money(r.end,{cash:2500,chequing:2000,receipts:1})
    return r.move.reason
  })
  await visit('3-bank-write',{},async(page,reload)=>{
    const a=await page.evaluate(()=>{
      const p=walk.bankProbe
      walk.things.flush();p.fault('deny:banking-and-cards')
      return {move:p.input('deposit',2000),after:p.inspect()}
    })
    assert.equal(a.move.status,'committed');assert.deepEqual(a.after.status,{bank:'pending',economy:'durable'})
    // The denied write stays denied until the page is gone, so nothing reaches disk on exit.
    const rows=[]
    for(let i=0;i<2;i++){
      await reload()
      rows.push(await page.evaluate(()=>{const p=walk.bankProbe;walk.things.flush();return p.inspect()}))
    }
    for(const r of rows)money(r,{cash:2500,chequing:2000,receipts:1,cassette:402000})
    assert.equal(rows[0].data.outcomes.length,1)
    assert.deepEqual([rows[0].events.map(e=>e.id),rows[1].events.length],[['["probe",1]'],0])
    const again=await page.evaluate(()=>walk.bankProbe.input('deposit',2000,{serial:1}).status)
    assert.equal(again,'duplicate')
    return rows.map(r=>r.events.length)
  })
  await visit('3-ledger-write',{},async(page,reload)=>{
    const a=await page.evaluate(()=>{
      const p=walk.bankProbe
      walk.things.flush();p.fault('deny:economy')
      return {move:p.input('deposit',2000),after:p.inspect()}
    })
    assert.equal(a.move.durability,'pending');money(a.after,{cash:2500,chequing:2000})
    await reload()
    const b=await page.evaluate(()=>walk.bankProbe.inspect())
    money(b,{cash:4500,chequing:0,receipts:0,cassette:400000});assert.equal(b.data.outcomes.length,0);assert.equal(b.events.length,0)
    return a.move.durability
  })
  await visit('3-restart',{restarts:true},async page=>{
    const r=await page.evaluate(async()=>{
      const p=walk.bankProbe,t=walk.things
      p.input('deposit',2000);t.flush();t.stop()
      const started=p.fault('hold'),interrupted=t.restart().catch(e=>e.name),stale=await started
      t.stop();await t.restart()
      const before=p.inspect()
      p.release('hold');await Promise.resolve();await Promise.resolve()
      let error
      try{stale.locations()}catch(e){error=e.name}
      return {error,interrupted:await interrupted,before,after:p.inspect()}
    })
    assert.equal(r.error,'AbortError');assert.equal(r.interrupted,'AbortError')
    assert.equal(r.after.bindings,1);assert.deepEqual(r.after,r.before);assert.equal(r.after.events.length,1)
    money(r.after,{cash:2500,chequing:2000,receipts:1})
    return r.error
  })
  for(const [name,raw,status] of [['malformed','{"version":1,"data":{}}','corrupt'],['newer','{"version":2,"data":{}}','newer']])
    await visit('3-'+name,{raw},async page=>{
      const r=await page.evaluate(()=>{
        const p=walk.bankProbe,move=p.input('deposit',2000)
        walk.things.flush();walk.render()
        return {move,after:p.inspect(),bytes:localStorage.getItem('waterloo.thing.1.banking-and-cards'),calls:walk.info().calls}
      })
      assert.equal(r.move.reason,'protected');assert.equal(r.bytes,raw);assert.equal(r.after.status.bank,status)
      money(r.after,{cash:4500,chequing:0,receipts:0});assert(r.calls>100)
      return r.after.status.bank
    })
  await visit('4-reads',{chequing:4500},async page=>{
    const r=await page.evaluate(()=>{
      const p=walk.bankProbe,c=walk.chase.camera,old=c.clone()
      const draw=()=>{walk.render();const {calls,triangles}=walk.info();return [calls,triangles]}
      try{
        c.position.set(-265.877397,2.211,-224.941284);c.lookAt(-271.815296,.991,-222.545171)
        c.fov=76;c.updateProjectionMatrix();c.updateMatrixWorld(true)
        const {session}=p.open(),{service,bank}=p,before=p.inspect(),first=draw(),batches=[],legacy=[]
        for(let b=0;b<6;b++){
          let sum=0
          const t=performance.now()
          for(let i=0;i<100000;i++)sum+=service.available(bank,session.grant)
          batches.push([performance.now()-t,sum])
        }
        for(let b=0;b<6;b++){
          let sum=0
          const t=performance.now()
          for(let i=0;i<100000;i++)sum+=Math.round(walk.city.state.data.cash*100)
          legacy.push([performance.now()-t,sum])
        }
        const last=draw(),after=p.inspect()
        session.end()
        const steps=[]
        for(let i=0;i<5;i++){const t=performance.now();let n;while((n=performance.now())===t);steps.push(n-t)}
        return {first,last,batches,legacy,before,after,steps}
      }finally{c.copy(old);c.updateMatrixWorld(true);walk.render()}
    })
    assert.deepEqual(r.first,r.last);assert.deepEqual(r.before,r.after)
    for(const [,sum] of r.batches)assert.equal(sum,450000000)
    const middle=rows=>rows.slice(1).map(b=>b[0]).sort((a,b)=>a-b)[2]
    assert(middle(r.batches)<=8,String(middle(r.batches)))
    return {draw:r.first,batches:r.batches.map(b=>b[0]),median:middle(r.batches),cashProjection:middle(r.legacy),timerStep:Math.min(...r.steps)}
  })
  for(const kind of ['debit','credit'])await visit('5-taps-'+kind,{chequing:100000},async page=>{
    const r=await page.evaluate(kind=>{
      const p=walk.bankProbe,n=(cents,q)=>p.pay(cents,{kind,...q}),left=()=>kind==='debit'?p.inspect().chequing:p.line('credit').room
      const rows=[n(25000),n(25000),n(1)],mid=left(),wrong=n(25001,{entry:'insert',proof:'pin:wrong'}),pin=n(25001,{entry:'insert'}),after=left()
      const over=n(25001),last=n(24999),dry=n(1),end=left()
      // One cent and then two, at 49,999 tapped.
      const edge=kind==='credit'?[n(25000),n(2),n(1)]:[]
      return {rows,mid,wrong,pin,after,over,last,dry,end,edge,shop:p.economy.balance(p.till)}
    },kind)
    const start=kind==='debit'?100000:200000
    assert.deepEqual(r.rows.map(x=>x.reason??x.status),['committed','committed','pin-required'])
    assert.equal(r.mid,start-50000);assert.equal(r.wrong.reason,'pin');assert.equal(r.pin.status,'committed')
    assert.equal(r.after,start-75001);assert.equal(r.over.reason,'pin-required');assert.equal(r.last.status,'committed')
    if(kind==='debit'){
      assert.equal(r.end,0);assert.equal(r.dry.reason,'insufficient');assert.equal(r.dry.quote.tap,25000);assert.equal(r.shop,100000)
    }else assert.deepEqual([r.dry.status,...r.edge.map(x=>x.reason??x.status)],['committed','committed','pin-required','pin-required'])
    return {after:r.after,end:r.end}
  })
  await visit('5-stock',{chequing:5000},async page=>{
    const a=await page.evaluate(()=>{
      const p=walk.bankProbe,missing=p.pay(300,{before:(_,n)=>p.spoil(n)}),before=p.inspect()
      const sale=p.pay(300,{unit:2})
      return {missing,before,sale,after:p.inspect().chequing}
    })
    assert.equal(a.missing.quote.status,'ready');assert.equal(a.missing.reason,'stock')
    money(a.before,{chequing:5000,receipts:0});assert.equal(a.before.data.outcomes.length,0)
    assert.equal(a.sale.status,'committed');assert.equal(a.after,4700);return a.missing.reason
  })
  await visit('5-replay',{chequing:5000},async(page,reload)=>{
    const a=await page.evaluate(()=>{const p=walk.bankProbe,sale=p.pay(300);walk.things.flush();return {sale,owner:p.owner(p.item(1))}})
    assert.deepEqual([a.sale.status,a.sale.repeat,a.owner],['committed','duplicate','player'])
    await reload()
    const b=await page.evaluate(({sale})=>{
      const p=walk.bankProbe,direct=p.service.outcome(sale.terms),again=p.pay(300,{serial:1})
      return {direct,again,owner:p.owner(p.item(1)),after:p.inspect(),shop:p.economy.balance(p.till)}
    },a)
    assert.equal(b.direct.status,'duplicate');assert.deepEqual(b.direct.receipt,a.sale.receipt);assert.equal(b.again.status,'duplicate')
    assert.equal(b.owner,'player');money(b.after,{chequing:4700,receipts:1});assert.equal(b.shop,300)
    return b.after.chequing
  })
  await visit('6-stolen',{},async(page,reload)=>{
    const a=await page.evaluate(()=>{
      const p=walk.bankProbe,id=p.card('p0001'),tap=(cents,q)=>p.pay(cents,{who:'p0001',...q})
      p.fund('p0001',10000)
      const theft=p.steal(id),access=p.access('player',id),paid=tap(2500),victim=p.economy.balance(p.chequing('p0001')),shop=p.economy.balance(p.till)
      const uses=p.inspect().data.outcomes,lock=p.control({type:'lock',card:id},'p0001'),shut=tap(1)
      const unlock=p.control({type:'unlock',card:id},'p0001')
      const cancelled=tap(100,{before:()=>p.control({type:'cancel',card:id},'p0001')})
      walk.things.flush()
      return {theft,access,paid,victim,shop,uses,lock,shut,unlock,cancelled}
    })
    assert.equal(a.theft,'committed');assert.deepEqual([a.access.physical,a.access.permission],[true,false])
    assert.equal(a.paid.status,'committed');assert.equal(a.victim,7500);assert.equal(a.shop,2500)
    assert.equal(a.uses.length,1)
    assert.deepEqual([a.uses[0].unlawful,a.uses[0].case,a.uses[0].terms.actor,a.uses[0].terms.owner,a.uses[0].terms.cents,a.uses[0].terms.terminal],
      [true,'theft-1','player','p0001',2500,'market'])
    // Nothing the bearer gets back can show what the owner has.
    assert(!('available' in a.paid.quote)&&!('receipt' in a.paid)&&!JSON.stringify(a.paid).includes('7500'))
    assert.deepEqual([a.lock.status,a.shut.reason,a.unlock.status],['locked','card','active'])
    assert.equal(a.cancelled.quote.status,'ready');assert.equal(a.cancelled.reason,'card')
    await reload()
    const b=await page.evaluate(()=>{
      const p=walk.bankProbe,id=p.card('p0001'),pay=q=>p.pay(1,{who:'p0001',...q})
      const dead=[pay(),pay({entry:'insert'})],next=p.control({type:'replace',card:id},'p0001'),old=pay({entry:'insert'})
      return {dead,next,old,fresh:p.pay(1,{who:'p0001',actor:'p0001',issue:2,serial:2}),card:p.card('p0001','debit',2),
        thief:p.access('player',p.card('p0001','debit',2)).physical,victim:p.economy.balance(p.chequing('p0001'))}
    })
    assert.deepEqual(b.dead.map(x=>x.reason),['card','card']);assert.deepEqual([b.next.status,b.next.card],['active',b.card])
    assert.equal(b.old.reason,'card');assert.equal(b.fresh.status,'committed');assert.equal(b.thief,false);assert.equal(b.victim,7499)
    return {victim:b.victim,uses:a.uses.length}
  })
  await visit('6-sealed',{},async page=>{
    const r=await page.evaluate(()=>{
      const p=walk.bankProbe,id=p.card('p0001')
      p.fund('p0001',10000)
      const custody=p.seal('p0001')
      return {custody,access:p.access('player',id).physical,tap:p.pay(2500,{who:'p0001'}),victim:p.economy.balance(p.chequing('p0001'))}
    })
    assert.deepEqual(r.custody,['committed','committed']);assert.equal(r.access,false);assert.equal(r.tap.reason,'card');assert.equal(r.victim,10000)
    return r.tap.reason
  })
  await visit('6-credit',{},async page=>{
    const r=await page.evaluate(()=>{
      const p=walk.bankProbe,id=p.card('p0001','credit'),theft=p.steal(id),paid=p.pay(2500,{who:'p0001',kind:'credit'}),owed=p.line('credit','p0001')
      const n=p.inspect().data.outcomes[0].sequence
      const back=(serial,cents)=>p.service.refund({producer:'market-refund',serial,merchant:'market',actor:'market',proof:'pin:market',sale:n,cents,
        delivery:p.basket(1,cents,'market','player')})
      const first=back(1,2500),after=p.line('credit','p0001')
      return {theft,paid,owed,first,after,again:back(1,2500),more:back(2,1),shop:p.economy.balance(p.till),item:p.owner(p.item(1))}
    })
    assert.equal(r.theft,'committed');assert.equal(r.paid.status,'committed');assert.deepEqual([r.owed.principal,r.owed.room],[2500,197500])
    assert.equal(r.first.status,'committed');assert.deepEqual([r.after.principal,r.after.room],[0,200000])
    assert.equal(r.again.status,'duplicate');assert.equal(r.more.status,'refused');assert.equal(r.shop,0);assert.equal(r.item,'market')
    return {owed:r.owed.principal,room:r.owed.room,after:r.after.principal}
  })
  await visit('7-transfers',{chequing:300001},async(page,reload)=>{
    const a=await page.evaluate(()=>{
      const p=walk.bankProbe,send=cents=>p.remote({kind:'send',cents,alias:'p5@campus'}),over=send(300001),one=send(299999),two=send(2),three=send(1)
      walk.things.flush()
      return {over,one,two,three,after:p.inspect(),friend:p.economy.balance(p.chequing('p0005'))}
    })
    assert.deepEqual([a.over.reason,a.one.status,a.two.reason,a.three.status],['limit','committed','daily','committed'])
    assert.deepEqual(a.one.quote.recipient.name,'Resident five');assert.equal(a.one.quote.recipient.institution,'grand')
    money(a.after,{chequing:1,receipts:2});assert.equal(a.friend,300000);assert.equal(a.after.events.length,2)
    await reload()
    const b=await page.evaluate(()=>{
      const p=walk.bankProbe,late=[]
      p.service.watch('p0005',e=>late.push([e.kind,e.cents,e.from]))
      const again=p.remote({kind:'send',cents:1,alias:'p5@campus'},{serial:2}),friend=p.economy.balance(p.chequing('p0005')),mine=p.inspect().events.length
      const own=p.remote({kind:'move',cents:1},{serial:3})
      return {late,again,friend,mine,own,after:p.inspect()}
    })
    assert.deepEqual(b.late,[['receive',299999,'player'],['receive',1,'player']]);assert.equal(b.mine,0)
    assert.equal(b.again.status,'duplicate');assert.equal(b.friend,300000)
    assert.equal(b.own.status,'committed');money(b.after,{chequing:0,savings:1})
    return {friend:b.friend,notices:[a.after.events.length,b.late.length]}
  })
  for(const [name,want] of [['self','self'],['missing','recipient'],['reassigned','recipient']])await visit('7-alias-'+name,{chequing:500},async page=>{
    const r=await page.evaluate(name=>{
      const p=walk.bankProbe,s=p.phone(),alias={self:'player',missing:'nobody',reassigned:'p5@campus'}[name]
      const quote=s.preview({producer:'probe',serial:1,kind:'send',cents:100,alias})
      if(name==='reassigned')p.names([{alias,person:'p0001'}])
      const result=s.contact()
      return {quote,result,after:p.inspect(),others:['p0001','p0005'].map(w=>p.economy.balance(p.chequing(w)))}
    },name)
    assert.equal(r.quote.status,name==='reassigned'?'ready':'refused');assert.equal(r.result.reason,want)
    money(r.after,{chequing:500,receipts:0});assert.deepEqual(r.others,[0,0]);return r.result.reason
  })
  await visit('7-bill-and-order',{chequing:500},async page=>{
    const r=await page.evaluate(()=>{
      const p=walk.bankProbe,bill=p.bill(500),paid=p.remote({kind:'bill',cents:300,bill:bill.id}),after=p.inspect().chequing
      const rest=p.economy.obligations('landlord').find(b=>b.id===bill.id).remaining
      const s=p.phone(),grant=s.authorize({card:p.card('player'),merchant:'market',order:'web-1',cents:100})
      const order=q=>p.service.order({producer:'web',serial:1,merchant:'market',order:'web-1',cents:100,delivery:p.basket(1,100),...q},grant)
      const wrong=order({merchant:'other'}),held=p.inspect().chequing,right=order(),again=order(),second=order({serial:2})
      s.end()
      return {bill,paid,after,rest,wrong,held,right,again,second,end:p.inspect().chequing,item:p.owner(p.item(1)),shop:p.economy.balance(p.till)}
    })
    assert.equal(r.paid.status,'committed');assert.deepEqual([r.after,r.rest],[200,200])
    assert.equal(r.wrong.reason,'grant');assert.equal(r.held,200);assert.equal(r.right.status,'committed')
    assert.deepEqual([r.again.status,r.second.reason,r.end,r.item,r.shop],['duplicate','grant',100,'player',100])
    return [r.after,r.rest,r.end]
  })
  await visit('8-overdraft',{chequing:100},async page=>{
    const r=await page.evaluate(()=>{
      const p=walk.bankProbe,off=p.pay(101,{entry:'insert'}),on=p.control({type:'overdraft',on:true})
      const over=p.pay(50101,{entry:'insert'})
      p.fault('issuer');const failed=p.pay(50100,{entry:'insert'}),kept=[p.inspect().chequing,p.line('overdraft').principal,p.owner(p.item(1))];p.release('issuer')
      const paid=p.pay(50100,{entry:'insert'}),after=[p.inspect().chequing,p.line('overdraft')]
      p.day('2026-12-20');const night=p.line('overdraft')
      p.fund('player',50030,'/repay');const none=[0,50031].map(cents=>p.remote({kind:'repay',cents,line:'overdraft'}).quote.reason)
      const repaid=p.remote({kind:'repay',cents:50030,line:'overdraft'}),end=[p.inspect().chequing,p.line('overdraft')]
      return {off,on,over,failed,kept,none,paid,after,night,repaid,end}
    })
    assert.equal(r.off.reason,'insufficient');assert.equal(r.over.reason,'insufficient');assert.equal(r.paid.status,'committed')
    assert.deepEqual([r.after[0],r.after[1].principal,r.after[1].room],[0,50000,0]);assert.deepEqual([r.night.principal,r.night.interest],[50000,30])
    assert.equal(r.failed.status,'refused');assert.deepEqual(r.kept,[100,0,'market']);assert.deepEqual(r.none,['invalid','excess'])
    assert.equal(r.repaid.status,'committed');assert.deepEqual([r.end[0],r.end[1].principal,r.end[1].interest,r.end[1].room],[0,0,0,50000])
    return {interest:r.night.interest,room:r.end[1].room}
  })
  await visit('8-savings',{savings:18250},async(page,reload)=>{
    const a=await page.evaluate(()=>{
      const p=walk.bankProbe,held=()=>{const v=p.profile().accounts[1].cents;return v}
      p.day('2026-12-20');const one=held()
      p.day('2026-12-21');p.fault('issuer');const failed=held(),blocked=p.remote({kind:'move',cents:1,account:p.savings})
      const other=p.phone('p0001');other.end()
      p.release('issuer');const two=held()
      p.day('2026-12-19','12:00');held();p.day('2026-12-21');const rewound=held()
      walk.things.flush()
      return {one,failed,blocked:blocked.quote.reason,two,rewound,row:p.inspect().data.accruals.find(a=>a.person==='player'&&a.kind==='savings')}
    })
    assert.deepEqual([a.one,a.failed,a.blocked,a.two,a.rewound,a.row.rest],[18251,18251,'closing',18252,18252,200])
    await reload()
    const b=await page.evaluate(()=>{const p=walk.bankProbe;p.day('2026-12-21');return p.profile().accounts[1].cents})
    assert.equal(b,18252);return [a.one,a.failed,a.two,b]
  })
  await visit('8-carry',{savings:18249},async page=>{
    const r=await page.evaluate(()=>{
      const p=walk.bankProbe,row=()=>p.inspect().data.accruals.find(a=>a.person==='player'&&a.kind==='savings'),look=()=>[p.profile().accounts[1].cents,row().rest]
      p.day('2026-12-20');const first=look();p.day('2026-12-21');const second=look()
      p.remote({kind:'move',cents:second[0],account:p.savings});p.day('2026-12-25')
      return {first,second,zero:look()}
    })
    // The fraction joins the next night and then waits unchanged while the account is empty.
    assert.deepEqual([r.first,r.second,r.zero],[[18249,3649800],[18250,3649600],[0,3649600]]);return r.second
  })
  await visit('8-full',{limit:true},async page=>{
    const r=await page.evaluate(()=>{
      const p=walk.bankProbe,L=1e12,row=()=>p.inspect().data.accruals.find(a=>a.person==='player'&&a.kind==='savings')
      p.mint(L);const moved=p.remote({kind:'move',cents:L})
      p.day('2026-12-20');const full=p.profile().accounts[1].cents,waiting=row().unposted
      const out=p.remote({kind:'move',cents:2e8,account:p.savings})
      p.day('2026-12-21')
      return {moved:moved.status,full,waiting,out:out.status,end:p.profile().accounts[1].cents,left:row().unposted??null}
    })
    assert.deepEqual(r,{moved:'committed',full:1e12,waiting:'54794520',out:'committed',end:1e12-2e8+54794520+54783562,left:null});return r.waiting
  })
  await visit('9-credit',{},async(page,reload)=>{
    const a=await page.evaluate(()=>{
      const p=walk.bankProbe,paid=p.pay(36500,{kind:'credit',entry:'insert'}),at=(d,t)=>{p.day(d,t);return p.line('credit')}
      const rows=[p.line('credit'),at('2027-01-01'),at('2027-01-21','23:59'),at('2027-01-22')],refused=p.pay(1,{kind:'credit'})
      rows.push(at('2027-01-23'));const carried=p.inspect().data.accruals.find(a=>a.person==='player'&&a.kind==='credit').rest
      rows.push(at('2027-01-24'));walk.things.flush()
      return {paid,rows,refused,carried,notices:p.inspect().events.filter(e=>['statement','overdue'].includes(e.kind)).map(e=>[e.kind,e.cents,e.date])}
    })
    assert.equal(a.paid.status,'committed');assert.equal(a.rows[0].room,163500);assert.equal(a.rows[1].statement,36500)
    assert.deepEqual(a.rows.map(r=>r.interest),[0,0,0,0,19,39]);assert.deepEqual(a.rows.map(r=>r.overdue),[false,false,false,true,true,true])
    assert.equal(a.refused.reason,'overdue');assert.equal(a.carried,3613500)
    assert.deepEqual(a.notices,[['statement',36500,'2027-01-01'],['overdue',36500,'2027-01-22']])
    await reload()
    const b=await page.evaluate(()=>{const p=walk.bankProbe;p.day('2027-01-24');return [p.line('credit').interest,p.line('credit').principal]})
    assert.deepEqual(b,[39,36500]);return a.rows.map(r=>r.interest)
  })
  await visit('9-paid',{chequing:36500},async page=>{
    const r=await page.evaluate(()=>{
      const p=walk.bankProbe
      p.pay(36500,{kind:'credit',entry:'insert'});p.day('2027-01-21','23:59')
      const paid=p.remote({kind:'repay',cents:36500,line:'credit'})
      p.day('2027-01-24');return {paid:paid.status,line:p.line('credit'),after:p.inspect()}
    })
    assert.equal(r.paid,'committed');assert.deepEqual([r.line.interest,r.line.principal,r.line.room],[0,0,200000]);money(r.after,{chequing:0});return r.line.room
  })
  await visit('9-skip',{},async page=>{
    const r=await page.evaluate(()=>{
      const p=walk.bankProbe
      p.pay(36500,{kind:'credit',entry:'insert'});p.day('2027-01-24')
      return {line:p.line('credit'),rest:p.inspect().data.accruals.find(a=>a.person==='player'&&a.kind==='credit').rest}
    })
    assert.deepEqual([r.line.interest,r.rest],[39,3577000]);return r.line.interest
  })
  await visit('9-line',{},async page=>{
    const r=await page.evaluate(()=>{
      const p=walk.bankProbe,n=cents=>p.pay(cents,{kind:'credit',entry:'insert'})
      return {over:n(200001),full:n(200000),line:p.line('credit')}
    })
    assert.equal(r.over.reason,'insufficient');assert.equal(r.full.status,'committed');assert.deepEqual([r.line.principal,r.line.room],[200000,0]);return r.line.room
  })
  // The normal catalogue: no probe, so the machines exist and refuse until a reader is attached.
  await visit('0-shipped',{shipped:true},async(page,reload)=>{
    const look=()=>page.evaluate(()=>{
      walk.things.flush()
      const read=id=>JSON.parse(localStorage.getItem('waterloo.thing.1.'+id)).data,bank=read('banking-and-cards')
      return {cash:walk.city.state.data.cash,sources:bank.sources.map(s=>s.slice(0,2)),people:bank.holders.map(h=>h.person),cards:bank.cards.map(c=>c.status),
        opened:read('economy').journal.filter(r=>r.request.input.producer.startsWith('banking-and-cards/open/')).length,probe:!!walk.bankProbe}
    })
    const first=await look()
    assert.deepEqual(first,{cash:45,sources:[['campus',1],['player',1]],people:['player'],cards:['awaiting','awaiting'],opened:13,probe:false})
    assert.equal(await page.evaluate(()=>!!walk.city.state.purchase('coffee')),true)
    await reload()
    const second=await look()
    assert.deepEqual(second,{...first,cash:42})
    return second
  })
}finally{
  await browser.close()
  // A partial run with ONLY keeps the earlier trials.
  const path=join(out,'results.json'),old=only&&fs.existsSync(path)?JSON.parse(fs.readFileSync(path)):{}
  fs.writeFileSync(path,JSON.stringify({...old,...results},null,2)+'\n')
}
