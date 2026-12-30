// From source: node tools/things/crafting-system/check.mjs MILESTONE ../proof [filter]
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {resolve,join,sep,dirname,extname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {draw} from '../../../src/things/capture-harness/browser.mjs'
import {catalogSource} from '../feature-modules/catalog.mjs'
import {load} from '../../world/wishlist.mjs'
import {pack} from '../world-streaming/pack.mjs'

const milestone=process.argv[2]
assert(['1','2','3'].includes(milestone))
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
const browser=await chromium.launch({channel:process.env.CHANNEL??'chrome',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']})
const call=(page,name,...args)=>page.evaluate(([name,args])=>{
  const v=controller[name](...args)
  return typeof v==='function'?undefined:v
},[name,args])
const trace=page=>call(page,'trace')

async function visit(name,options,run){
  if(only&&!only.split('|').some(o=>name.includes(o)))return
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
  await call(page,'select',options.route===null?undefined:options.route??'blank')
  await refresh(page)
  return ids
}
const products=async page=>(await trace(page)).products.length
const refresh=page=>page.evaluate(()=>walk.update(0,true))
async function capture(page,name,view={}){
  for(const wide of [false,true]){
    await page.evaluate(({wide,at,look})=>{
      const c=walk.chase.camera
      window.savedCamera=c.clone()
      window.savedAim=JSON.stringify(controller.winner()??null)
      if(wide){
        c.fov=76;c.position.set(-19.7,9.2,37.9);c.lookAt(-24.45,8.15,38.69)
      }
      if(at){c.fov=wide?76:50;c.position.set(...at);c.lookAt(...look)}
      c.updateProjectionMatrix();c.updateMatrixWorld()
    },{wide,...(wide?view.wide:view.close)})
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
const clip=JSON.stringify(['cable-clip','print']),kart=route=>JSON.stringify(['go-kart',route])
const powered=(capability,level,extra={})=>({id:capability,capability,level,powered:true,...extra})
async function third(){
  const quota={results:300,routes:600,tiers:{common:180,mixed:60,rare:60},firstRoutes:{common:420,scarcer:180},purposes:300,wrong:[]}
  const audit=(page,...args)=>call(page,'audit',...args)
  const save=(name,data)=>fs.writeFileSync(join(out,name+'.json'),JSON.stringify(data,null,2)+'\n')
  await visit('7 catalogue',{},async page=>{
    await refresh(page);await capture(page,'7-start')
    const cover=await audit(page,'coverage')
    for(const [name,value] of Object.entries(quota))assert.deepEqual(cover[name],value,name)
    assert.equal(Object.keys(cover.groups).length,10)
    for(const row of Object.values(cover.groups))assert.deepEqual(row,[12,7,5,4,2])
    const total={routes:0,used:0,driven:0,tools:0,stock:0,failed:[]}
    for(const letter of 'abcdefghijklmnopqrstuvwxyz'){
      const part=await audit(page,'everyRoute',letter)
      for(const [k,v] of Object.entries(part))total[k]=Array.isArray(v)?[...total[k],...v]:total[k]+v
    }
    console.log('every route',total)
    assert.deepEqual(total,{routes:600,used:598,driven:2,tools:600,stock:600,failed:[]})
    const refused=await audit(page,'refusals')
    assert.deepEqual(refused,{fair:'accepted','blue spoon':'same purpose','unknown use':'result','gun name':'prohibited','gun alias':'prohibited',
      conversion:'prohibited',attachment:'prohibited',loop:'source',chain:'accepted','no source':'source','gun stock':'prohibited',experiment:'missing'})
    const learned=await audit(page,'learning'),spoon=['blank','rail'].map(r=>JSON.stringify(['wooden-spoon',r]))
    assert.deepEqual([learned.hidden,learned.refused,learned.offered,learned.seen,learned.leak,learned.known,learned.nowOffered],
      [[],'unknown',false,['silhouette,status'],false,spoon,spoon[0]])
    assert.deepEqual([learned.wrongToken,learned.experiment,learned.again,learned.made,learned.spent],['unknown','started','unknown',1,['lesson']])
    const consumers=await audit(page,'contracts')
    assert.deepEqual(Object.keys(consumers).sort(),load().filter(i=>i.deps.includes('crafting-system')).map(i=>i.id).sort())
    assert(Object.values(consumers).every(v=>v===true),JSON.stringify(consumers))
    assert.deepEqual(await audit(page,'sharedTool'),['busy','ready'])
    save('7-catalogue',{cover,total,refused,learned,consumers})
    await refresh(page);await capture(page,'7-end')
  })
  // Three finished things through the ordinary key, prompt and hands.
  await visit('7 played',{},async page=>{
    const play=async(name,o,label)=>{
      await seed(page,{draw:99,...o})
      const offer=await call(page,'winner')
      assert.match(offer?.label??'none',label)
      await capture(page,'7-'+name+'-offer')
      await press(page);await call(page,'to',20000);await refresh(page)
      assert.match((await call(page,'winner')).label,/^Pick up the /)
      await page.keyboard.down('e');await page.keyboard.up('e');await refresh(page)
      const [id]=await page.evaluate(()=>controller.services.inventory.held('player').filter(v=>v.grip).map(v=>v.id))
      await page.mouse.move(480,270);await page.mouse.down();await page.mouse.up();await refresh(page)
      const {notice}=await trace(page),now=await call(page,'read',id)
      await capture(page,'7-'+name+'-used')
      return {notice,now,id}
    }
    const tool=(...list)=>list.map(c=>({id:c,capability:c,level:3,maxLength:2000}))
    const route=(...r)=>JSON.stringify(r)
    let r=await play('toast',{family:'kitchen',tools:tool('toasting'),route:route('plate-of-croutons','toast'),stock:['bread-loaf']},/^Toast a plate of croutons \(2\.4 s, standard, 0% risk\)$/)
    assert.deepEqual([r.now,r.notice],[undefined,'You finished the plate of croutons'])
    r=await play('apron',{family:'sewing-table',tools:tool('sewing'),route:route('apron','sew'),stock:['cotton-cloth']},/^Sew an apron \(4\.8 s, /)
    assert.deepEqual(r.now.place,{actor:'player',slot:'waist'})
    r=await play('door-wedge',{tools:tool('carving'),route:route('door-wedge','carve'),stock:['hardwood-blank']},/^Carve a door wedge /)
    assert.equal(r.notice,'Nothing within reach to use the door wedge on')
    assert.equal(r.now.place.slot,'right')
  })
  await visit('8 cities',{},async page=>{
    // Nothing has built any equipment yet, so the real service must know of none.
    const live=()=>page.evaluate(()=>({stations:controller.crafting.stations(),library:controller.crafting.near(controller.feet).length,room:walk.rooms.active.l.b.ref,inside:walk.info().inside}))
    const equipment=[]
    let now=await live()
    assert.deepEqual([now.stations,now.library],[equipment,0])
    await refresh(page);await capture(page,'8-start')
    const c=await audit(page,'cities')
    assert.deepEqual([c.slots,c.expected,c.perPlace,c.perCity,c.library],[28,true,[7,7,7,7],[14,14],[0,0]])
    assert.equal(c.visits.length,28);assert(c.visits.every(v=>v[2]==='made'),JSON.stringify(c.visits))
    assert.deepEqual([c.unplugged,c.resumed,c.results,c.jobs],[['paused',true],0,28,0])
    assert.deepEqual(c.refused,{credential:['refused','permission',true,false,false,false],closing:['refused','closed',false,true,false,false],pickup:['refused','closed',false,false,true,true]})
    now=await live()
    assert.deepEqual([now.stations,now.library,now.room],[equipment,0,'LIB'])
    save('8-cities',c)
    await refresh(page);await capture(page,'8-end')
  })
  await visit('9 cost',{},async page=>{
    await refresh(page);await capture(page,'9-start')
    const wide=()=>page.evaluate(()=>{const c=walk.chase.camera;window.savedCamera=c.clone();c.fov=76;c.position.set(-19.7,9.2,37.9);c.lookAt(-24.45,8.15,38.69);c.updateProjectionMatrix();c.updateMatrixWorld(true)})
    const back=()=>page.evaluate(()=>{const c=walk.chase.camera;c.copy(savedCamera);c.updateProjectionMatrix();c.updateMatrixWorld(true)})
    await wide()
    const reads=await call(page,'lookups')
    assert.equal(reads.keys,300);assert(reads.rows.every(([,hits])=>hits===100000))
    const middle=reads.rows.map(r=>r[0]).sort((a,b)=>a-b)[2]
    assert(middle<=50&&reads.rows.some(r=>r[0]>0),'median '+middle)
    const before=await call(page,'visits')
    await call(page,'to',5000)
    assert.equal(await call(page,'visits')-before,0)
    const cost=()=>page.evaluate(()=>{walk.render();walk.render();const {calls,triangles,textures}=walk.info();return [calls,triangles,textures]})
    const views={}
    for(const pose of ['wide','ordinary']){
      if(pose==='ordinary')await back()
      const off=await cost(),on=await page.evaluate(()=>{window.off=controller.listen();walk.render();walk.render();const {calls,triangles,textures}=walk.info();return [calls,triangles,textures]})
      await page.evaluate(()=>window.off())
      assert.deepEqual(on,off);assert.deepEqual(await cost(),off)
      const detail=await call(page,'detail')
      assert(detail.lit>100000&&detail.max<=1,JSON.stringify(detail))
      views[pose]={off,on,detail}
    }
    console.log('cost',{median:middle,reads:reads.rows},JSON.stringify(views))
    save('9-cost',{median:middle,reads,views})
    await refresh(page);await capture(page,'9-end')
  })
}
async function second(){
  const printer={family:'3d-printer',tools:[powered('printing',1)],route:clip,discipline:'printing',points:0,draw:20,stock:['print-filament'],single:true}
  const load=async page=>{
    const [stock]=await seed(page,printer)
    const offer=await call(page,'winner')
    assert.match(offer.label,/^Print a cable clip \(30\.6 s, rough, 20% risk\)$/)
    return stock
  }
  // One change at a time, then the same job seen again after a real page load.
  const again=async(page,arrive,power)=>{
    await page.evaluate(()=>walk.things.flush())
    await arrive()
    await call(page,'install',printer);await call(page,'contact',{power})
    await page.evaluate(()=>controller.force(20))
  }
  await visit('4 print',{},async(page,arrive)=>{
    const stock=await load(page)
    await capture(page,'4-start')
    await press(page);await call(page,'to',490)
    assert.deepEqual(await call(page,'machines'),[])
    await call(page,'to',500)
    let [m]=await call(page,'machines')
    assert.equal(m.status,'setup');assert.equal((await call(page,'read',stock)).owner,'player')
    await call(page,'to',600);[m]=await call(page,'machines')
    assert.equal(m.status,'running')
    await call(page,'to',610)
    let t=await trace(page)
    assert.deepEqual([t.action,count(t,'finish'),count(t,'cancel')],[null,1,0])
    await call(page,'stage','walking')
    await page.evaluate(()=>controller.walkOff(3))
    await call(page,'to',10600);await call(page,'contact',{power:false})
    await call(page,'to',10700)
    ;[m]=await call(page,'machines')
    assert.deepEqual([m.status,m.reason,Math.round(m.elapsed*1000)],['paused','power',10600])
    assert.match((await trace(page)).notice,/stopped for now/)
    await again(page,arrive,false)
    await call(page,'to',50000)
    ;[m]=await call(page,'machines')
    assert.deepEqual([m.status,Math.round(m.elapsed*1000)],['paused',10600])
    // Somebody fills the only place on the shelf, then the power returns.
    const filler=await page.evaluate(()=>controller.supply('filler','hardwood-blank',{parent:controller.ids.single,slot:'main',position:'c1'}))
    assert.equal(filler.status,'committed')
    await call(page,'contact',{power:true});await call(page,'to',70000)
    ;[m]=await call(page,'machines')
    assert.deepEqual([m.status,Math.round(m.elapsed*1000),await call(page,'points','printing')],['clearance',30600,0])
    assert(await call(page,'read',stock))
    await capture(page,'4-clearance')
    assert.equal(await call(page,'shift',filler.id,{anchor:'crafting-away',offsite:true}),'committed')
    await call(page,'to',70010)
    t=await trace(page)
    assert.deepEqual([count(t,'result'),(await call(page,'machines')).length,await call(page,'points','printing'),await call(page,'read',stock)],[1,0,2,undefined])
    const [id]=await call(page,'contents',(await page.evaluate(()=>controller.ids.single)))
    const item=await page.evaluate(id=>controller.crafting.product(id),id)
    assert.deepEqual([item.mass,item.quality,item.history.waste,item.definition],[20,40,10,'cable-clip'])
    // Closed to new work, open for collection.
    await call(page,'contact',{open:false,permitted:false,collect:true})
    await page.evaluate(()=>controller.supply('more','print-filament',{parent:controller.ids.input,slot:'main',position:'c9'}))
    assert.equal((await call(page,'preview',clip)).reason,'closed')
    await refresh(page)
    assert.match((await call(page,'winner')).label,/^Pick up the cable clip$/)
    await page.keyboard.down('e');await page.keyboard.up('e')
    assert.equal((await call(page,'read',id)).holder,'player')
    await refresh(page)
    await capture(page,'4-end')
  })
  await visit('4 cancel and stale',{},async(page,arrive)=>{
    let stock=await load(page)
    const whole=await call(page,'read',stock)
    await press(page);await call(page,'to',10600)
    await page.evaluate(()=>controller.crafting.cancel(controller.machines()[0].id))
    for(let i=0;i<2;i++){
      await call(page,'to',50000)
      const now=await call(page,'read',stock)
      assert.deepEqual([now.gross,now.owner,now.def,(await call(page,'machines')).length,await call(page,'points','printing')],[whole.gross,whole.owner,whole.def,0,0])
      assert.equal((await trace(page)).stock.length+(await call(page,'contents',await page.evaluate(()=>controller.ids.single))).length,0)
      if(!i)await again(page,arrive,true)
    }
    await capture(page,'4-cancelled')
    // The same press works again, and then the machine is taken away for good.
    stock=await load(page)
    await press(page);await call(page,'to',5000)
    await page.evaluate(()=>{controller.old=controller.crafting.attach('crafting-fixture/bench');controller.job=controller.machines()[0].id
      controller.crafting.destroyed('crafting-fixture/bench');controller.replace({slots:2})})
    assert.equal(await page.evaluate(()=>controller.old.ready(controller.job)),false)
    await call(page,'to',60000)
    assert.deepEqual([(await call(page,'contents',await page.evaluate(()=>controller.ids.single))).length,await call(page,'points','printing')],[0,0])
    assert(await call(page,'read',stock))
  })
  const parts=[...Array(4).fill('kart-wheel'),'kart-steering','kart-brake','kart-seat','drive-motor','drive-battery','motor-controller','fitting-pack']
  const bay={position:{x:-26.71,y:6.788,z:39.35},yaw:0,exit:{x:-26.71,y:6.788,z:40.35}}
  const workshop=(route,level,extra={})=>({family:'vehicle-bay',bay,route:kart(route),discipline:'metal',points:0,draw:50,
    tools:[powered('assembly',2),powered('electrical-testing',2),powered('metal-joining',level,{materials:level>2?['steel','aluminium']:['steel']})],
    stock:[route+'-kart-frame',...parts],...extra})
  const floor={close:{at:[-25.5,9.4,41],look:[-26.7,6.9,38.9]},wide:{at:[-23.6,9.4,42.3],look:[-26.4,6.9,38.9]}}
  for(const [route,level,mass] of [['steel',2,63000],['aluminium',3,59000]])await visit('5 '+route+' kart',{},async(page,arrive)=>{
    await call(page,'flat')
    const o=workshop(route,level),stock=await seed(page,o),offer=await call(page,'winner')
    assert.match(offer?.label??JSON.stringify((await call(page,'preview',kart(route))).reason),/^Assemble a go-kart \(38\.4 s, rough, 50% risk\)$/)
    await capture(page,'5-'+route+'-start',floor)
    await press(page);await call(page,'to',38290)
    assert.equal(await call(page,'kart'),undefined)
    await call(page,'to',38300)
    let k=await call(page,'kart')
    assert.deepEqual([k.mass,k.owner,k.holder,k.product.quality,k.product.grade],[mass,'player',null,25,'rough'])
    assert.deepEqual(k.parts,stock.slice(0,-1).sort())
    assert.equal(await call(page,'read',stock.at(-1)),undefined)
    await call(page,'to',38400)
    assert.equal(types(await trace(page)).at(-1),'finish')
    await call(page,'drive',.5)
    await capture(page,'5-'+route+'-made',floor)
    await page.evaluate(()=>walk.things.flush())
    await arrive();await call(page,'flat');await call(page,'install',o);await call(page,'drive',.5)
    const saved=await call(page,'kart')
    assert.deepEqual([saved.id,saved.mass,saved.parts],[k.id,k.mass,k.parts])
    assert(Math.hypot(saved.pose.x-bay.position.x,saved.pose.y-bay.position.y,saved.pose.z-bay.position.z)<.04,JSON.stringify(saved.pose))
    assert.equal(await call(page,'enter'),true)
    await call(page,'drive',.5,{forward:1});const fast=await call(page,'drive',.5,{forward:1,right:1})
    k=await call(page,'kart')
    const ahead=saved.pose.z-k.pose.z,turn=k.pose.a-saved.pose.a,load=k.wheels
    const slow=await call(page,'drive',3,{jump:true})
    const end=await call(page,'kart')
    console.log('kart',route,{ahead,turn,fast,slow,load,mass:end.mass})
    assert(ahead>.4&&turn<-.02&&fast>1&&Math.abs(slow)<fast/2&&load.length===4&&load.every(n=>n>0)&&end.id===saved.id)
    await capture(page,'5-'+route+'-driven',floor)
    await call(page,'leave')
    // One lost pack, and nothing else. The first kart stays where it was parked.
    await page.evaluate(()=>walk.things.flush());await arrive();await call(page,'flat')
    const again=await seed(page,{...workshop(route,level,{draw:49}),bay:{...bay,position:{...bay.position,z:42.35},exit:{...bay.exit,z:43.35}}})
    await press(page);await call(page,'to',38400)
    const t=await trace(page),lost=t.events.find(e=>e.type==='result').result
    assert.deepEqual([lost.outcome,lost.waste,lost.used],['failed',1000,[again.at(-1)]])
    for(const id of again.slice(0,-1))assert(await call(page,'read',id))
  })
  await visit('5 refusals',{},async page=>{
    await call(page,'flat')
    await page.evaluate(()=>{
      const c=controller.crafting,weak=(id,edit)=>{const m=c.material(id);return {...m,id:id+'-weak',def:{...m.def,kind:id+'-weak'},properties:{...m.properties,...edit}}}
      c.registerMaterials('crafting-fixture',1,[weak('drive-battery',{voltage_v:47}),weak('drive-motor',{power_w:999})])
    })
    for(const id of ['drive-battery','drive-motor']){
      const o=workshop('steel',2)
      await seed(page,{...o,stock:o.stock.map(m=>m===id?m+'-weak':m)})
      const p=await call(page,'preview',kart('steel'))
      assert.deepEqual([p.reason,p.shortages.map(s=>s.slot)],['stock',[id.slice(6)]])
      await press(page);assert.equal(count(await trace(page),'begin'),0)
    }
    await seed(page,workshop('aluminium',2))
    assert.equal((await call(page,'preview',kart('aluminium'))).reason,'tools')
    await press(page);assert.equal(count(await trace(page),'begin'),0)
    // One kart is built, so the next has nowhere to stand.
    await seed(page,workshop('steel',2));await press(page);await call(page,'to',38400);await call(page,'drive',.5)
    const before=await call(page,'kart')
    await seed(page,workshop('steel',2))
    assert.equal((await call(page,'preview',kart('steel'))).reason,'output')
    await press(page);await call(page,'to',1000);await call(page,'drive',.5)
    assert.equal(count(await trace(page),'begin'),0)
    const after=await call(page,'kart')
    assert(Math.hypot(after.pose.x-before.pose.x,after.pose.y-before.pose.y,after.pose.z-before.pose.z)<.002)
    await capture(page,'5-refused',floor)
  })
  await visit('extra live kart',{},async page=>{
    // The running game outdoors: its own ground, physics, frame loop and keys.
    const outside=async()=>{
      await page.evaluate(async()=>{await walk.go(588.2,172.3,1.57,.18);walk.update(0,true);await Promise.all(walk.terrain.pending.values());walk.update(.016);walk.render()})
    }
    await outside()
    const bay=await call(page,'patch');assert(bay)
    const o={...workshop('steel',2),here:true,bay}
    await seed(page,o)
    assert.equal(await page.evaluate(()=>{const c=controller.crafting,s=c.near(c.station('crafting-fixture/bench').base)[0];return c.offer('player',s.id)?.product}),'go-kart')
    await page.evaluate(()=>{const c=controller.crafting,p=c.offer('player','crafting-fixture/bench');c.start(p.plan,c.nextStart('player'))})
    await call(page,'to',38400)
    const made=await call(page,'kart');assert(made,JSON.stringify((await trace(page)).events.at(-1)))
    await call(page,'beside')
    await page.evaluate(()=>{
      let last=performance.now()
      window.liveLoop=true
      requestAnimationFrame(function frame(now){
        const dt=Math.min(.084,Math.max(.001,(now-last)/1000));last=now
        walk.update(dt);controller.draw();walk.render()
        if(window.liveLoop)requestAnimationFrame(frame)
      })
    })
    await page.waitForTimeout(500)
    const before=await call(page,'kart')
    await page.screenshot({path:join(out,'live-kart-beside.jpg'),quality:92})
    await page.keyboard.press('e')
    await page.waitForFunction(()=>controller.seated(),null,{timeout:8000}).catch(async e=>{console.log(await page.evaluate(()=>({winner:controller.winner(),notice:controller.trace().notice})));throw e})
    await page.keyboard.down('w');await page.waitForTimeout(900);await page.keyboard.down('d');await page.waitForTimeout(500)
    await page.screenshot({path:join(out,'live-kart-driving.jpg'),quality:92})
    await page.keyboard.up('d');await page.keyboard.up('w')
    const moving=await call(page,'kart')
    await page.keyboard.down(' ');await page.waitForTimeout(2500);await page.keyboard.up(' ')
    const end=await call(page,'kart')
    const far=Math.hypot(end.pose.x-before.pose.x,end.pose.z-before.pose.z)
    console.log('live kart',{far,turn:moving.pose.a-before.pose.a,up:end.pose.matrix[5]})
    assert(far>.5&&moving.pose.a<before.pose.a&&end.pose.matrix[5]>.98)
    await page.keyboard.press('e')
    await page.waitForFunction(()=>!controller.seated(),null,{timeout:8000})
    await page.waitForTimeout(1500)
    const parked=await call(page,'kart')
    assert(Math.hypot(parked.place.xyz[0]-parked.pose.x,parked.place.xyz[2]-parked.pose.z)<.06,JSON.stringify([parked.place,parked.pose.x,parked.pose.z]))
    await page.evaluate(()=>{window.liveLoop=false;walk.things.flush()})
    await page.reload()
    await page.waitForFunction(()=>window.walk?.things.ready&&document.body.matches('.ready'),null,{timeout:150000})
    await outside()
    await page.evaluate(()=>{for(let i=0;i<30;i++)walk.update(1/60);controller.draw();walk.render()})
    const again=await call(page,'kart')
    assert.equal(again.id,made.id);assert.equal(again.mass,63000)
    assert(Math.hypot(again.pose.x-parked.pose.x,again.pose.z-parked.pose.z)<.06,JSON.stringify([again.pose,parked.pose]))
    await page.screenshot({path:join(out,'live-kart-reloaded.jpg'),quality:92})
  })
  await visit('6 deposit',{},async(page,arrive)=>{
    const o={rental:300,draw:99,points:0},[stock]=await seed(page,o)
    assert.equal((await call(page,'money')).cash,4500)
    const rent=(cents,serial)=>page.evaluate(([c,s])=>controller.crafting.rent('player','crafting-fixture/bench',c,s).status,[cents,serial])
    assert.equal(await rent(299,1),'stale')
    assert.equal((await call(page,'preview','blank')).reason,'rental')
    const offer=await call(page,'winner')
    assert.match(offer.label,/^Leave a \$3\.00 deposit$/)
    await capture(page,'6-deposit-start')
    await page.keyboard.down('e');await page.keyboard.up('e');await refresh(page)
    let m=await call(page,'money');assert.deepEqual([m.cash,m.held],[4200,300])
    assert.deepEqual([await rent(300,1),await rent(301,1)],['duplicate','conflict'])
    m=await call(page,'money');assert.deepEqual([m.cash,m.held],[4200,300])
    assert.match((await call(page,'winner')).label,/^Carve a wooden spoon/)
    await press(page);await call(page,'to',1000);await call(page,'stage','walking');await call(page,'to',1100);await call(page,'stage','idle')
    assert.equal(count(await trace(page),'cancel'),1);assert(await call(page,'read',stock))
    // With the wood gone the bench offers the money back.
    await call(page,'shift',stock,{anchor:'crafting-away',offsite:true});await refresh(page)
    assert.match((await call(page,'winner')).label,/^Take back your \$3\.00 deposit$/)
    await page.keyboard.down('e');await page.keyboard.up('e');await refresh(page)
    m=await call(page,'money');assert.deepEqual([m.cash,m.held],[4500,0])
    assert.equal(await page.evaluate(()=>controller.crafting.returnDeposit('player','crafting-fixture/bench',1).status),'duplicate')
    await page.evaluate(()=>walk.things.flush());await arrive();await call(page,'install',o);await refresh(page)
    m=await call(page,'money');assert.deepEqual([m.cash,m.held],[4500,0])
    assert.equal((await call(page,'preview','blank')).reason,'rental')
    await capture(page,'6-deposit-end')
  })
  await visit('6 disputed stock',{},async(page,arrive)=>{
    const [wood]=await seed(page,{draw:99,points:0,stock:[{material:'hardwood-blank',owner:'p0001'}]})
    const reports=()=>page.evaluate(()=>controller.reports())
    const quiet=await reports()
    assert.equal((await call(page,'preview','blank')).reason,'authority')
    await press(page);assert.equal(count(await trace(page),'begin'),0)
    await capture(page,'6-disputed-start')
    assert.equal(await page.evaluate(id=>controller.crafting.take('player',id,{case:'fixture-case',location:'LIB'}).status,wood),'committed')
    await refresh(page)
    assert.match((await call(page,'winner')).label,/with stolen material$/)
    await press(page);await call(page,'to',2400)
    const [id]=await call(page,'contents',await page.evaluate(()=>controller.ids.output)),v=await call(page,'read',id)
    assert.deepEqual([v.owner,v.thefts],['p0001',['fixture-case']])
    assert.deepEqual(await reports(),quiet)
    const sale=await page.evaluate(id=>controller.crafting.delivery('player',id,'p0001',300,{actor:'p0001',slot:'right'}),id)
    assert(sale.reason&&!sale.changes);console.log('disputed sale',sale.reason)
    await page.evaluate(()=>walk.things.flush());await arrive()
    assert.deepEqual((await call(page,'read',id)).thefts,['fixture-case'])
    await capture(page,'6-disputed-end')
  })
  await visit('6 paid delivery',{},async(page,arrive)=>{
    await seed(page,{draw:99,points:0})
    await press(page);await call(page,'to',2400);await refresh(page)
    await page.keyboard.down('e');await page.keyboard.up('e')
    const [spoon]=(await trace(page)).products
    assert.equal(spoon.holder,'player')
    await call(page,'fund','crafting-fixture',0);await call(page,'fund','p0001',4500)
    assert.equal(await call(page,'pay','player','crafting-fixture',4500,1),'committed')
    await capture(page,'6-sale-start')
    await page.evaluate(()=>walk.things.flush());await call(page,'fault','inventory-and-ownership')
    const paid=await page.evaluate(id=>{
      const d=controller.crafting.delivery('player',id,'p0001',300,{actor:'p0001',slot:'right'})
      return d.changes?controller.pay('p0001','player',300,2,d):d.reason
    },spoon.id)
    assert.equal(paid,'committed')
    for(let i=0;i<2;i++){
      await arrive()
      const v=await call(page,'read',spoon.id),m=await call(page,'money')
      assert.deepEqual([v.owner,v.holder,m.cash,m.rival,(await trace(page)).products.length],['p0001','p0001',300,4200,1])
      await page.evaluate(()=>walk.things.flush())
    }
    await capture(page,'6-sale-end')
  })
}
async function first(){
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
      const remove=c.registerRecipes('crafting-fixture',1,[{id:'pair',name:'pair',use:'stir',effect:{on:'pot',field:'mixed',by:3},def:{kind:'pair',mass:60,size:[300,45,16]},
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
      assert.doesNotMatch(t.notice,/not finished|stopped/,name)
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
    // A fresh page, because a restart in an earlier case changes what the first frame draws.
    await arrive()
    await refresh(page)
    const cost=await page.evaluate(()=>{
      const at=()=>{walk.render();const {calls,triangles,textures}=walk.info();return [calls,triangles,textures]}
      return at()
    })
    const [stock]=await seed(page,{draw:99})
    const active=await page.evaluate(()=>{walk.render();const {calls,triangles,textures}=walk.info();return [calls,triangles,textures]})
    assert.deepEqual(active,cost)
    // Capture mode leaves out the game's frame loop, so run the same one here.
    await page.evaluate(()=>{
      let last=performance.now()
      window.liveLoop=true
      requestAnimationFrame(function frame(now){
        const dt=Math.min(.084,Math.max(.001,(now-last)/1000));last=now
        walk.update(dt);walk.render()
        if(window.liveLoop)requestAnimationFrame(frame)
      })
    })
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
    await page.evaluate(()=>{window.liveLoop=false})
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
}
try{
  await ({1:first,2:second,3:third})[milestone]()
  fs.writeFileSync(join(out,'results.json'),JSON.stringify({passed:log,failed},null,2)+'\n')
  assert.deepEqual(failed,[])
}finally{await browser.close()}
