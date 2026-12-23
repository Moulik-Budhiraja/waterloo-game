// From source: node tools/things/crafting-system/check.mjs 1 ../proof1 [filter]
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {resolve,join,sep,dirname,extname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {draw} from '../../../src/things/capture-harness/browser.mjs'
import {catalogSource} from '../feature-modules/catalog.mjs'
import {pack} from '../world-streaming/pack.mjs'

assert.equal(process.argv[2],'1')
// Optional: only the visits whose name contains the filter, and only the listed cases.
const out=resolve(process.argv[3]),only=process.argv[4],pick=process.argv.slice(5)
assert(!out.startsWith(process.cwd()+sep)&&out!==process.cwd())
fs.mkdirSync(out,{recursive:true})
process.env.TMPDIR=out
if(!process.env.REUSE_WALK_PACK)pack(out)
const result=await build({absWorkingDir:'/',entryPoints:['./src/main.ts'],bundle:true,minify:true,write:false,outdir:out,
  format:'esm',target:['es2022','safari16'],external:['/assets/*'],plugins:[{name:'overlay',setup(b){
    b.onLoad({filter:/things\/feature-modules\/catalog\.ts$/},()=>({
      contents:catalogSource().replace('export function catalogue','function base')+
        "\nimport {overlay} from '../../../tools/things/crafting-system/probe.mjs'; export function catalogue(){return overlay(base())}",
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
const origin='http://127.0.0.1/?qa',clock=1797699600000,store='waterloo.thing.1.crafting-system',log=[],failed=[]
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']})
const call=(page,name,...args)=>page.evaluate(([name,args])=>{
  const v=controller[name](...args)
  return typeof v==='function'?undefined:v
},[name,args])
const trace=page=>call(page,'trace')

async function visit(name,options,run){
  if(only&&!name.includes(only))return
  const context=await browser.newContext({viewport:{width:960,height:540},deviceScaleFactor:1,hasTouch:!!options.touch})
  try{
    const page=await context.newPage(),errors=[],warnings=[]
    page.setDefaultTimeout(90000)
    page.on('pageerror',e=>{errors.push(e);console.error(e)})
    page.on('console',m=>{if(m.type()==='warning')warnings.push(m.text());if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
    await page.clock.setFixedTime(clock)
    await page.addInitScript(({raw,store})=>{
      if(!sessionStorage.seeded){
        sessionStorage.seeded='yes'
        if(raw)localStorage.setItem(store,raw)
      }
      localStorage.setItem('waterloo.atmosphere.v1','{"sky":"Clear","minute":720}')
      let seed=12345
      Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
      window.__take={observers:new Map(),get seed(){return seed},set seed(n){seed=n},
        animations(){for(const a of document.getAnimations())a.pause()}}
      new MutationObserver((_,o)=>{
        if(document.body?.matches('.ready')&&window.walk){walk.freeze();o.disconnect()}
      }).observe(document,{subtree:true,attributes:true,attributeFilter:['class'],childList:true})
    },{raw:options.raw,store})
    await page.route('**/*',route=>{
      const u=new URL(route.request().url()),name=u.pathname.slice(1)
      assert.equal(u.hostname,'127.0.0.1')
      if(!name)return route.fulfill({path:'index.html',contentType:'text/html'})
      if(name.startsWith('assets/things/world-streaming/'))return route.fulfill({path:join(out,name)})
      if(name==='core.js')return route.fulfill({path:'node_modules/three/build/three.core.js',contentType:'text/javascript'})
      if(name==='conditions')return route.fulfill({json:{clock,report:null}})
      if(name==='main.css'||name==='main.js')return route.fulfill({body:files[name],contentType:name.endsWith('css')?'text/css':'text/javascript'})
      const font=name.match(/^assets\/(inter|barlow-condensed)-(600|700)\.woff2$/)
      return route.fulfill({path:font?'node_modules/@fontsource/'+font[1]+'/files/'+font[1]+'-latin-'+font[2]+'-normal.woff2':'public/'+name})
    })
    async function arrive(reload=true){
      if(reload)await page.reload();else await page.goto(origin)
      await page.waitForFunction(()=>window.walk?.things.ready&&document.body.matches('.ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:150000}).catch(async e=>{
        console.error(await page.evaluate(()=>({walk:!!window.walk,ready:window.walk?.things.ready,body:document.body.className,
          loading:document.querySelector('#loading')?.textContent.slice(0,200),opacity:getComputedStyle(document.querySelector('#loading')).opacity,
          trace:window.walk?.things.trace().filter(e=>e.error)})),warnings.slice(-10))
        throw e
      })
      const state=await page.evaluate(async t=>{
        walk.clockQA.pin(t,'Clear')
        await walk.go(-22.71,39.35,1.54,.14)
        await walk.rooms.active.ready
        walk.update(0,true)
        await Promise.all(walk.terrain.pending.values())
        walk.render()
        const {x,y,z,blocked,wet}=walk.info()
        return [walk.rooms.active.l.b.ref,walk.rooms.active.level,x,y,z,!!blocked,!!wet]
      },clock)
      assert.deepEqual(state,['LIB',2,-22.71,6.788,39.35,false,false])
    }
    await arrive(false)
    console.log('visit',name)
    await run(page,arrive)
    assert.deepEqual(errors,[])
    log.push(name);console.log('passed',name)
  }catch(error){
    failed.push(name);console.error('FAILED',name,error)
  }finally{await context.close()}
}
async function seed(page,options={}){
  const ids=await page.evaluate(async o=>{
    const {'crafting-system':r}=await capture.prepare({'crafting-system':o},12345)
    await capture.ready(['crafting-system/ready'])
    return r.stock
  },options)
  await call(page,'select',options.route??'blank')
  await refresh(page)
  return ids
}
const products=async page=>(await trace(page)).products.length
const refresh=page=>page.evaluate(()=>walk.update(0,true))
async function capture(page,name){
  for(const wide of [false,true]){
    await page.evaluate(wide=>{
      const c=walk.chase.camera
      window.savedCamera=c.clone()
      window.savedAim=JSON.stringify(controller.winner()??null)
      if(wide){
        c.fov=76;c.position.set(-19.7,9.2,37.9);c.lookAt(-24.45,8.15,38.69)
        c.updateProjectionMatrix();c.updateMatrixWorld()
      }
    },wide)
    await page.evaluate(draw,{view:{id:'crafting'},tick:0,control:true})
    const path=join(out,name+(wide?'-wide':'-close')+'.jpg')
    await page.screenshot({path,quality:92})
    assert(fs.statSync(path).size>10000)
    assert(await page.evaluate(()=>{
      walk.chase.camera.copy(savedCamera);walk.chase.camera.updateMatrixWorld(true);walk.render()
      return JSON.stringify(controller.winner()??null)===savedAim
    }))
  }
}
// E down at 0, a repeat at 50 ms and up at 100 ms, through the page's own handlers.
async function press(page,touch=false){
  if(touch)await page.tap('#act')
  else await page.keyboard.down('e')
  await refresh(page)
  await call(page,'to',50)
  if(!touch)await page.keyboard.down('e')
  await call(page,'to',100)
  if(!touch)await page.keyboard.up('e')
}
const types=t=>t.events.map(e=>e.type)
const count=(t,type)=>types(t).filter(x=>x===type).length
const whole=['begin','started',...Array(4).fill(['peak','stroke']).flat(),'contact','commit','result','practice','recover','finish']

async function complete(page,arrive,{route,material,waste,touch}){
  const label=touch?'touch-rail':'blank'
  const [stock]=await seed(page,{route,stock:[material],draw:10})
  const offer=await call(page,'winner')
  assert(offer?.key.includes('/work'),JSON.stringify(offer))
  assert(Math.abs(offer.error-25.923)<.05,'aim '+offer.error)
  assert.match(offer.label,/2\.4 s, rough, 10% risk/)
  await capture(page,'1-'+label+'-start')
  await press(page,touch)
  await call(page,'to',2290)
  assert.equal((await call(page,'read',stock)).place.position,'c1')
  let t=await trace(page)
  assert.equal(t.products.length,0);assert.equal(t.action,'crafting')
  await call(page,'to',2300)
  t=await trace(page)
  assert.deepEqual(t.events.filter(e=>e.type==='peak').map(e=>e.at),[350,950,1550,2150])
  assert.deepEqual(t.events.filter(e=>e.type==='stroke').map(e=>e.at),[500,1100,1700,2300])
  assert.equal(await call(page,'read',stock),undefined)
  assert.equal(t.products.length,1)
  const [item]=t.products
  assert.deepEqual([item.quality,item.grade,item.uses,item.mass,item.owner,item.history.waste],[45,'rough',45,60,'player',waste])
  assert.equal(t.practice.points,2);assert.equal(count(t,'finish'),0)
  await refresh(page)
  await capture(page,'1-'+label+'-last-stroke')
  await call(page,'to',2400)
  t=await trace(page)
  assert.deepEqual(types(t),whole)
  assert.equal(t.events.at(-1).at,2400);assert.equal(t.action,null);assert.equal(t.audit.jobs,0)
  await refresh(page)
  assert.match((await call(page,'winner')).label,/^Pick up the wooden spoon$/)
  if(touch)await page.tap('#act');else{await page.keyboard.down('e');await page.keyboard.up('e')}
  assert.deepEqual((await call(page,'read',item.id)).place,{actor:'player',slot:'right'})
  await refresh(page)
  if(touch)await page.tap('#primary')
  else{await page.mouse.move(480,270);await page.mouse.down();await page.mouse.up()}
  t=await trace(page)
  assert.deepEqual([t.mixes.length,t.products[0].uses,t.products[0].id],[1,44,item.id])
  assert.equal(await page.evaluate(id=>controller.crafting.give('player',id,'p0001',{actor:'p0001',slot:'right'}).status,item.id),'committed')
  await arrive()
  t=await trace(page)
  assert.equal(t.products.length,1)
  assert.deepEqual([t.products[0].id,t.products[0].owner,t.products[0].holder,t.products[0].uses,t.practice.points],[item.id,'p0001','p0001',44,2])
  assert.equal(await call(page,'retirements',stock),1)
  await capture(page,'1-'+label+'-end')
}
try{
  await visit('1 blank',{},(page,arrive)=>complete(page,arrive,{route:'blank',material:'hardwood-blank',waste:140}))
  await visit('1 touch rail',{touch:true},(page,arrive)=>complete(page,arrive,{route:'rail',material:'hardwood-rail',waste:200,touch:true}))
  const cases={}
  cases['2 failure and practice']=async(page,arrive)=>{
    const attempt=async(o,file)=>{
      const [stock]=await seed(page,o)
      const p=await call(page,'preview','blank')
      const before=(await trace(page)).products.map(x=>x.id)
      if(file)await capture(page,file+'-start')
      await press(page);await call(page,'to',2400)
      const t=await trace(page)
      assert.deepEqual(types(t),whole)
      const made=t.products.filter(x=>!before.includes(x.id))
      assert.equal(await call(page,'read',stock),undefined)
      if(made.length){
        // Clear the bench so the next press works rather than collects.
        assert.equal(await page.evaluate(id=>controller.crafting.give('player',id,'p0001',{anchor:'crafting-gifts',offsite:true}).status,made[0].id),'committed')
      }
      await refresh(page)
      if(file)await capture(page,file+'-end')
      return {p,t,made}
    }
    let r=await attempt({draw:9,points:0},'2-failure')
    assert.deepEqual([r.made.length,r.t.practice.points],[0,1])
    const lost=r.t.events.find(e=>e.type==='result').result
    assert.deepEqual([lost.outcome,lost.waste,lost.operation],['failed',200,'Carve'])
    assert.match(r.t.notice,/Carve failed\. Lost the hardwood blank, 200 g/)
    r=await attempt({draw:9,points:9})
    assert.deepEqual([r.made.length,r.t.practice.points,r.t.practice.level,r.t.practice.toNext],[0,10,1,10])
    r=await attempt({draw:6})
    assert.deepEqual([r.p.failure,r.p.quality,r.made.length,r.made[0].quality,r.made[0].grade,r.t.practice.points],[6,50,1,50,'standard',12])
    for(const n of [98,99]){
      r=await attempt({draw:99,points:n})
      assert.deepEqual([r.made.length,r.t.practice.points],[1,100])
    }
    r=await attempt({draw:0,points:100,carving:3},'2-master')
    assert.deepEqual([r.p.failure,r.p.quality,r.made[0].quality,r.made[0].grade,r.t.practice.points,r.t.practice.toNext],[0,100,100,'fine',100,0])
    // Two slots, with the rail first by ID.
    const [rail,blank]=await seed(page,{stock:[{material:'hardwood-rail',name:'a'},{material:'hardwood-blank',name:'b'}]})
    assert(rail<blank)
    const slots=await page.evaluate(()=>{
      const c=controller.crafting,wood={material:'hardwood',foodSafe:true}
      const row=(id,needs)=>({id,name:id,verb:id,discipline:'wood',difficulty:1,families:['wood-bench'],needs,loss:'any',
        slots:[{id:'any',name:'hardwood',source:'fixture',require:wood},{id:'old',name:'reclaimed hardwood',source:'fixture',require:{...wood,reclaimed:true}}]})
      const remove=c.registerRecipes('crafting-fixture',1,[{id:'pair',name:'pair',use:'stir',def:{kind:'pair',mass:60,size:[300,45,16]},
        routes:[row('one',[{capability:'carving',level:1}]),row('two',[{capability:'carving',level:1},{capability:'saw',level:2}])]}])
      const station=c.stations()[0],look=r=>c.preview('player',station,JSON.stringify(['pair',r]))
      controller.replace({tools:[...c.station(station).tools,{id:'saw-2',capability:'saw',level:1,maxLength:600}]})
      const both=look('one'),weak=look('two')
      const inv=controller.services.inventory,q={producer:'fixture',serial:inv.serial('fixture'),actor:'player',minute:0,expected:{},
        changes:[{id:both.units[0].id,kind:'move',place:{anchor:'crafting-away',offsite:true}}]}
      q.expected=inv.preview(q).expected
      const moved=inv.commit(q).status,short=look('one')
      remove()
      return {both:both.units.map(u=>u.id),weak:[weak.reason,weak.missing],moved,short:[short.reason,short.shortages.length]}
    })
    assert.deepEqual(slots,{both:[blank,rail],weak:['tools',[{capability:'saw',level:2}]],moved:'committed',short:['stock',1]})
  }
  cases['3 changes before contact']=async(page,arrive)=>{
    const cases={
      moving:()=>call(page,'stage','walking'),cancelling:()=>page.evaluate(()=>window.dispatchEvent(new Event('blur'))),
      taking:id=>page.evaluate(id=>{
        const inv=controller.services.inventory,q={producer:'fixture',serial:inv.serial('fixture'),actor:'player',minute:0,expected:{},
          changes:[{id,kind:'move',place:{anchor:'crafting-away',offsite:true}}]}
        q.expected=inv.preview(q).expected
        return inv.commit(q).status
      },id),
      power:()=>call(page,'contact',{power:false}),door:()=>call(page,'barrier','door'),replaced:()=>call(page,'replace',{slots:2})
    }
    let n=0
    for(const [name,act] of Object.entries(cases)){
      const [stock]=await seed(page,{draw:99,points:0,carving:2,powered:true})
      const had=await products(page)
      if(!n++)await capture(page,'3-start')
      await press(page);await call(page,'to',2290)
      await act(stock)
      await call(page,'to',2600)
      const t=await trace(page)
      assert.equal(count(t,'cancel'),1,name)
      assert.equal(types(t).at(-1),'cancel',name)
      assert.equal(count(t,'contact')+count(t,'result')+count(t,'finish'),0,name)
      assert.deepEqual([t.products.length-had,t.practice.points,t.action,t.audit.jobs],[0,0,null,0],name)
      assert(await call(page,'read',stock),name)
      console.log(name,t.events.at(-1).reason)
      if(name==='moving')await call(page,'stage','idle')
      if(name==='cancelling')await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
      if(name==='door'){await refresh(page);assert.equal(await call(page,'winner'),undefined);await capture(page,'3-refusal')}
    }
    await seed(page,{draw:99,points:0})
    const had=await products(page)
    await press(page);await call(page,'to',2300);await call(page,'stage','walking');await call(page,'to',3000)
    const t=await trace(page)
    assert.deepEqual([count(t,'finish'),count(t,'cancel'),t.products.length-had,t.practice.points],[1,0,1,2])
    await call(page,'stage','idle')
    for(const [tip,miss] of [[.02,false],[.021,true]]){
      const [stock]=await seed(page,{draw:99,points:0,tips:[0,0,0,tip]})
      await press(page);await call(page,'to',2400)
      const after=await trace(page)
      assert.equal(!!await call(page,'read',stock),miss)
      assert.deepEqual([count(after,'miss'),count(after,'finish'),count(after,'result'),count(after,'stroke'),after.practice.points],miss?[1,1,0,3,0]:[0,1,1,4,2])
    }
    await capture(page,'3-end')
  }
  cases['3 access and limits']=async(page,arrive)=>{
    const loose=(x,y)=>[{material:'hardwood-blank',loose:[x,y]}]
    const rows=[['clear',{},true],['open door',{barriers:['open door']},true],
      ...['wall','glass','door','slab'].map(b=>[b,{barriers:[b]},false]),['wrong floor',{floor:1},false],
      ['reach 1.200',{reach:1.2},true],['reach 1.201',{reach:1.201},false],
      ['rise 0.450',{rise:.45},true],['rise 0.451',{rise:.451},false],['drop 0.450',{rise:-.45},true],['drop 0.451',{rise:-.451},false],
      ['loose 1.500',{stock:loose(1.5,0)},true],['loose 1.501',{stock:loose(1.501,0)},false],
      ['loose up 0.750',{stock:loose(0,.75)},true],['loose up 0.751',{stock:loose(0,.751)},false],
      ['loose down 0.750',{stock:loose(0,-.75)},true],['loose down 0.751',{stock:loose(0,-.751)},false]]
    for(const [name,o,ok] of rows){
      const [stock]=await seed(page,{draw:99,points:0,...o})
      const held=(await trace(page)).products.length
      const offer=await call(page,'winner'),p=await call(page,'preview','blank')
      await press(page);await call(page,'to',2400)
      const t=await trace(page)
      console.log(name,p.status,p.reason??'')
      assert.equal(!!offer?.key.includes('crafting'),ok,name)
      assert.equal(p.status,ok?'ready':'blocked',name)
      assert.deepEqual([count(t,'begin'),t.products.length-held,!!await call(page,'read',stock)],ok?[1,1,false]:[0,0,true],name)
    }
  }
  cases['3 shut container']=async page=>{
    const [stock]=await seed(page,{shut:true})
    assert.equal((await call(page,'preview','blank')).reason,'stock')
    await press(page);await call(page,'to',2400)
    assert.equal(count(await trace(page),'begin'),0)
    assert(await call(page,'read',stock))
  }
  cases['3 rival']=async(page,arrive)=>{
    await seed(page,{draw:99,points:0,stock:['hardwood-blank',{material:'hardwood-blank',owner:'p0001'}]})
    const had=await products(page)
    const plan=(await call(page,'preview','blank','p0001')).plan
    assert(plan)
    await press(page)
    const r=await call(page,'start',plan,1)
    assert.deepEqual([r.status,r.reason],['refused','busy'])
    await call(page,'to',4000)
    const t=await trace(page)
    assert.deepEqual([t.events.filter(e=>e.actor==='p0001'&&e.type!=='refusal').length,t.rival.points,t.products.length-had,t.practice.points],[0,0,1,2])
  }
  cases['3 crafting write lost']=async(page,arrive)=>{
    const [stock]=await seed(page,{draw:99})
    await press(page);await call(page,'to',2290)
    await page.evaluate(()=>{const {inventory}=controller.services;inventory.subscribe({},()=>controller.fault('crafting-system'))})
    await call(page,'to',2400)
    let t=await trace(page)
    assert.deepEqual([t.practice.points,t.status['crafting-system'],t.status['inventory-and-ownership']],[2,'pending','durable'])
    assert.deepEqual([JSON.parse(t.bytes).data.practice.length,JSON.parse(t.bytes).data.intents.length],[0,1])
    for(let i=0;i<2;i++){
      await arrive()
      t=await trace(page)
      assert.deepEqual([t.practice.points,t.products.length,await call(page,'retirements',stock)],[2,1,1])
      await page.evaluate(()=>walk.things.flush())
    }
    t=await trace(page)
    assert.deepEqual([JSON.parse(t.bytes).data.practice[0].points,JSON.parse(t.bytes).data.intents.length],[2,0])
  }
  cases['3 inventory write lost']=async(page,arrive)=>{
    const [stock]=await seed(page,{draw:99}),before=await trace(page),had=before.products.length
    await press(page);await call(page,'to',2290);await call(page,'fault','inventory-and-ownership')
    await call(page,'to',2400)
    let t=await trace(page)
    assert.deepEqual([t.products.length-had,t.practice.points,t.status['inventory-and-ownership']],[1,before.practice.points+2,'pending'])
    await arrive()
    t=await trace(page)
    assert.deepEqual([t.products.length-had,t.practice.points,!!await call(page,'read',stock)],[0,before.practice.points,true])
  }
  cases['3 held setup and restart']=async(page,arrive)=>{
    const [stock]=await seed(page,{draw:99})
    await press(page);await call(page,'to',1000)
    const before=await trace(page)
    // Compare against an ordinary restart, which other features also go through.
    const plain=await page.evaluate(async()=>{
      walk.things.stop();await walk.things.restart()
      return controller.trace()
    })
    const after=await page.evaluate(async()=>{
      const started=controller.fault('hold')
      walk.things.stop()
      const old=walk.things.restart().catch(e=>e.name)
      await started
      walk.things.stop();walk.things.stop()
      await walk.things.restart()
      const mid=controller.trace()
      controller.release('hold')
      const result=await old
      await new Promise(r=>setTimeout(r,50))
      return {result,mid,end:controller.trace()}
    })
    assert.equal(after.result,'AbortError')
    console.log('providers',before.registered,plain.registered,after.end.registered)
    assert.equal(after.end.registered,plain.registered)
    assert.equal(before.audit.jobs,1);assert.equal(plain.audit.jobs,0)
    assert.deepEqual([after.end.audit.actors,after.end.audit.jobs,after.end.products],[1,0,before.products])
    assert.deepEqual(after.end.practice,after.mid.practice)
    assert.deepEqual(after.end.audit,after.mid.audit);assert.equal(after.end.bytes,after.mid.bytes);assert.deepEqual(after.end.writes,after.mid.writes)
    assert(await call(page,'read',stock))
    await seed(page,{draw:99})
    await press(page);await call(page,'to',2400)
    assert.equal(await products(page),before.products.length+1)
  }
  cases['3 protected bytes']=async(page,arrive)=>{
    for(const raw of ['{','{"version":2,"data":{"later":true}}']){
      await page.evaluate(([store,raw])=>localStorage.setItem(store,raw),[store,raw])
      await arrive()
      const [stock]=await seed(page,{draw:99})
      const before=(await trace(page)).products.length
      await press(page);await call(page,'to',2400)
      await page.evaluate(()=>{walk.things.flush();dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}));dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}))})
      const t=await trace(page)
      assert.equal(t.bytes,raw)
      assert.deepEqual([count(t,'begin'),t.products.length-before,t.writes.includes('crafting-system')],[0,0,false])
      assert.equal(t.events.at(-1)?.reason,'save')
      assert(await call(page,'read',stock))
      console.log('protected',raw)
    }
  }
  cases['extra live play']=async(page,arrive)=>{
    // Outside the frozen checks: the running game, real keys and real frame times.
    await refresh(page)
    const cost=await page.evaluate(()=>{
      const at=()=>{walk.render();const {calls,triangles,textures}=walk.info();return [calls,triangles,textures]}
      return at()
    })
    const [stock]=await seed(page,{draw:99})
    const active=await page.evaluate(()=>{walk.render();const {calls,triangles,textures}=walk.info();return [calls,triangles,textures]})
    assert.deepEqual(active,cost)
    await page.evaluate(()=>walk.freeze(false))
    const working=()=>page.waitForFunction(()=>controller.trace().action==='crafting')
    await page.keyboard.press('e');await working()
    await page.keyboard.down('w');await page.waitForTimeout(150);await page.keyboard.up('w')
    await page.waitForFunction(()=>controller.trace().events.some(e=>e.type==='cancel'))
    assert(await call(page,'read',stock))
    await page.waitForFunction(()=>controller.winner()?.key.includes('/work'))
    await page.keyboard.press('e')
    await page.waitForFunction(()=>controller.trace().events.at(-1).type==='finish')
    await page.waitForFunction(()=>controller.winner()?.key.includes('/collect'))
    await page.screenshot({path:join(out,'live-done.jpg'),quality:92})
    await page.keyboard.press('e')
    await page.waitForFunction(()=>controller.trace().products.some(p=>p.holder==='player'))
    await page.mouse.move(480,270);await page.mouse.down();await page.mouse.up()
    await page.waitForFunction(()=>controller.trace().mixes.length===1)
    await page.evaluate(()=>walk.freeze())
    console.log((await trace(page)).notice,active)
  }
  const group=(name,list)=>visit(name,{},async(page,arrive)=>{
    for(const key of list.filter(k=>!pick.length||pick.some(p=>k.includes(p)))){
      // A fresh actor pose and an unforced record start each case.
      await page.evaluate(()=>{for(const k of ['crafting-system','inventory-and-ownership'])controller.release(k)})
      await cases[key](page,arrive)
      console.log('case',key)
    }
  })
  await group('2 and 3 frozen',['2 failure and practice','3 changes before contact','3 access and limits','3 shut container','3 rival','3 held setup and restart','extra live play'])
  await group('3 saves',['3 crafting write lost','3 inventory write lost','3 protected bytes'])
  fs.writeFileSync(join(out,'results.json'),JSON.stringify({passed:log,failed},null,2)+'\n')
  assert.deepEqual(failed,[])
}finally{await browser.close()}
