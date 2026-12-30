import {load} from '../../world/wishlist.mjs'
import {second,projectile} from './property.mjs'
import {pack} from '../world-streaming/pack.mjs'
import assert from 'node:assert/strict'
import {resolve,join,sep} from 'node:path'
import {mkdirSync,statSync} from 'node:fs'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {catalogPlugin} from '../feature-modules/catalog.mjs'
import {draw} from '../../../src/things/capture-harness/browser.mjs'
import {capacity} from './cases.mjs'

assert(['1','2','3','throw'].includes(process.argv[2]))
const out=resolve(process.argv[3])
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out,{recursive:true})
process.env.TMPDIR=out
pack(out)
const bundle=await build({entryPoints:['src/main.ts'],preserveSymlinks:true,bundle:true,write:false,outdir:out,
  minify:true,external:['/assets/*'],target:'es2022',format:'esm',plugins:[catalogPlugin()]})
const files=Object.fromEntries(bundle.outputFiles.map(f=>[f.path.split('/').pop(),f.text]))
const clock=Date.parse('2026-12-19T17:00:00Z'),key='waterloo.thing.1.inventory-and-ownership'
const browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']})
async function visit(name,run,raw){
  if(process.argv[2]==='1'&&process.argv[4]){
    assert.equal(process.argv[4],'3-stop')
    if(name!=='3-stop')return
  }
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
  const errors=[]
  page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
  page.on('console',m=>{if(m.type()==='error'){console.error(m.text());errors.push(m.text())}})
  page.setDefaultTimeout(180000)
  try{
    await page.clock.setFixedTime(clock)
    await page.addInitScript(({key,raw})=>{
      if(raw&&!sessionStorage.started){sessionStorage.started='1';localStorage.setItem(key,raw)}
      let seed=12345
      Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1','{"sky":"Clear","minute":720}')
      new MutationObserver((_,o)=>{
        if(document.body?.matches('.ready')&&window.walk){
          walk.freeze()
          window.__take={get seed(){return seed},set seed(n){seed=n},animations(){for(const a of document.getAnimations())a.pause()}}
          o.disconnect()
        }
      }).observe(document,{subtree:true,attributes:true,childList:true,attributeFilter:['class']})
    },{key,raw})
    await page.route('**/*',r=>{
      const u=new URL(r.request().url()),path=u.pathname.slice(1)
      assert.equal(u.hostname,'127.0.0.1')
      if(!path)return r.fulfill({path:'index.html',contentType:'text/html'})
      if(path==='conditions')return r.fulfill({json:{clock,report:null}})
      if(path.startsWith('assets/things/world-streaming/'))return r.fulfill({path:join(out,path)})
      if(path==='core.js')return r.fulfill({path:'node_modules/three/build/three.core.js',contentType:'text/javascript'})
      if(files[path])return r.fulfill({body:files[path],contentType:path.endsWith('css')?'text/css':'text/javascript'})
      const f=path.match(/^assets\/(inter|barlow-condensed)-(600|700)\.woff2$/)
      return r.fulfill({path:f?'node_modules/@fontsource/'+f[1]+'/files/'+f[1]+'-latin-'+f[2]+'-normal.woff2':'public/'+path})
    })
    async function arrive(reload=true){
      if(reload)await page.reload()
      else await page.goto('http://127.0.0.1/?qa')
      await page.waitForFunction(()=>window.walk?.inventoryQA&&walk.things.ready&&document.body.matches('.ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
      await page.evaluate(t=>{walk.clockQA.pin(t,'Clear');return walk.go(-22.71,39.35,1.54,.14)},clock)
      await page.waitForFunction(()=>walk.rooms.active?.group.getObjectByName('Porter self-check')!==undefined)
      assert.deepEqual(await page.evaluate(async()=>{
        await walk.rooms.active.ready
        walk.update(0,true);await Promise.all(walk.terrain.pending.values());walk.render()
        const {y,blocked,wet}=walk.info()
        return [walk.rooms.active.l.b.ref,walk.rooms.active.level,y,!!blocked,!!wet,Math.floor(walk.waterloo.value.minute)]
      }),['LIB',2,6.788,false,false,720])
    }
    async function capture(stage){
      for(const wide of [false,true]){
        await page.evaluate(({wide,source})=>{
          const frame=Function('return ('+source+')')()
          walk.inventoryQA.renderPair(wide,()=>frame({view:{},tick:0,control:true}))
        },{wide,source:String(draw)})
        const path=join(out,name+'-'+stage+(wide?'-wide':'-close')+'.jpg')
        await page.screenshot({path,quality:95});assert(statSync(path).size>10000)
      }
      await page.evaluate(()=>walk.render())
    }
    await arrive(false);await capture('start')
    await run(page,arrive,capture)
    await capture('end');assert.deepEqual(errors,[])
    console.log(name,'passed')
  }finally{await page.close()}
}
function bag({steps,seed=false}){
  const q=walk.inventoryQA,s=q.service,id=k=>JSON.stringify(['fixture',k,0])
  const place={anchor:'P',city:'Waterloo',room:'LIB',level:2,xyz:[-22.71,6.788,39.35],q:[0,0,0,1]}
  const shoulder={actor:'player',slot:'shoulder'}
  if(seed)q.seed('fixture',1,{units:['satchel','wallet','key'].map(key=>({key,def:q.profiles[key],owner:'player',
    place:key==='satchel'?place:{parent:id('satchel'),slot:'main'}}))})
  const before=s.audit().sequence
  for(const kind of steps){
    const result=q.contact({changes:[{id:id('satchel'),kind,...(kind==='hold'?{}:{place:kind==='drop'?place:shoulder})}]},true)
    if(result.status!=='committed')throw Error(JSON.stringify(result))
    if(s.selection('player')!==(kind==='hold'?id('satchel'):'fists'))throw Error('selection')
  }
  const v=s.get(id('satchel')),l=v.loads.main
  if(v.gross!==540||l.volume!==194500||l.free!==6405500||s.audit().sequence!==before+steps.length)throw Error('load')
  return ['satchel','wallet','key'].map(k=>s.get(id(k)))
}
async function checks(){
  await visit('1-wallet',async(page,reload)=>{
    const verify=async first=>page.evaluate(async first=>{
      await walk.streaming.auditTown()
      const q=walk.inventoryQA,s=q.service,r=walk.residents.service,people=walk.homes.town.people.map(p=>p.id)
      const wallets=people.map(p=>JSON.stringify(['resident-model',r.get(p).wallet,0]))
      if(s.adopt({people,marks:[],items:[]})||new Set(wallets).size!==2493||wallets.some(id=>!s.get(id)))throw Error('wallet batch')
      const id='p0001',item=r.get(id).wallet
      if(first){
        const result=r.commit('loan',1,{[id]:r.get(id).revision},[{kind:'possession',id,item,from:id,holder:'p0002',revision:0}])
        if(result.status!=='committed')throw Error('loan')
      }
      const row=r.possessions('p0002').filter(i=>i.id===item)
      if(row.length!==1||s.audit().marks!==1||s.adopt({people,marks:[JSON.stringify([id,1])],items:row}))throw Error('adoption')
      walk.things.flush()
      return [row,s.audit().sequence]
    },first)
    const first=await verify(true);await reload();assert.deepEqual(await verify(false),first)
  })
  await visit('1-bag',async(page,reload,capture)=>{
    await page.evaluate(bag,{seed:true,steps:['hold']});await capture('held')
    const original=await page.evaluate(bag,{steps:['stow','drop','hold','stow']})
    assert.equal(original[0].place.slot,'shoulder')
    await page.evaluate(()=>{
      window.hits=0
      walk.city.punch=()=>{window.hits++}
      walk.controls.arbitration.present(walk.chase.yaw,true)
    })
    await page.mouse.click(480,270)
    assert.equal(await page.evaluate(()=>window.hits),1)
    assert.equal(await page.evaluate(()=>{
      const s=walk.inventoryQA.service
      walk.things.flush()
      return s.history(JSON.stringify(['fixture','satchel',0])).length
    }),5)
    await reload();assert.deepEqual(await page.evaluate(bag,{steps:[]}),original)
    assert.equal(await page.evaluate(()=>walk.inventoryQA.trace().events.length),0)
  })
  await visit('2',async page=>console.log(await page.evaluate(source=>{
    const q=walk.inventoryQA
    return Function('return ('+source+')')()(()=>q.reset(),q.profiles)
  },String(capacity))))
  await visit('3-write',async(page,reload)=>{
    await page.evaluate(bag,{seed:true,steps:['hold','stow']})
    const disk=await page.evaluate(k=>{walk.things.flush();walk.inventoryQA.fault();return localStorage.getItem(k)},key)
    assert(disk&&disk.includes('shoulder'))
    const ground=await page.evaluate(bag,{steps:['drop']})
    await page.evaluate(async()=>{walk.things.stop();await walk.things.restart()})
    assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),disk)
    assert.equal(await page.evaluate(()=>walk.inventoryQA.trace().status),'pending')
    assert.deepEqual(await page.evaluate(bag,{steps:[]}),ground)
    await page.evaluate(()=>walk.inventoryQA.release());await reload()
    assert.deepEqual(await page.evaluate(bag,{steps:[]}),ground)
  })
  for(const raw of ['{',JSON.stringify({version:2,data:{future:true}})])await visit(raw==='{'?'3-corrupt':'3-newer',
    async page=>assert.equal(await page.evaluate(k=>{walk.things.flush();return localStorage.getItem(k)},key),raw),raw)
  await visit('3-stop',async page=>{
    await page.evaluate(async()=>{
      const old=walk.inventoryQA,{release,started}=old.fault('adoption')
      // Live owners (grips, loose items, satchels and pack) also subscribe.
      // Require exactly one probe, all current owners and no extra listener.
      const total=old.audit().subscriptions
      old.observe(false)
      const owners=old.audit().subscriptions
      if(total-owners!==1)throw Error('initial probe')
      old.observe(true)
      walk.things.stop()
      const late=walk.things.restart().catch(e=>e.name)
      await Promise.race([started,late.then(reason=>{throw Error('early setup '+reason)})])
      walk.things.stop();walk.things.stop();await walk.things.restart()
      const q=walk.inventoryQA,count=q.trace().writes.length
      release();await late;await Promise.resolve()
      if(count!==q.trace().writes.length||q.audit().subscriptions!==total)throw Error('late callback')
      q.observe(false)
      if(q.audit().subscriptions!==owners)throw Error('stale listener')
      q.observe(true)
      if(q.audit().subscriptions-owners!==1)throw Error('current probe')
      console.log('active inventory subscriptions',owners,1)
      try{old.service.audit();throw Error('live')}catch(e){if(e.name!=='AbortError')throw e}
    })
    await page.evaluate(bag,{seed:true,steps:[]})
    assert.deepEqual(await page.evaluate(()=>{
      const q=walk.inventoryQA,s=q.service,seen=[]
      let remove
      s.subscribe({},()=>{remove();seen.push(s.commit({}).reason);throw Error('isolate')})
      remove=s.subscribe({},()=>seen.push('removed'))
      s.subscribe({},e=>seen.push(e.ids.length))
      q.command({changes:[{kind:'hold',id:JSON.stringify(['fixture','satchel',0])}]})
      return seen
    }),['busy',3])
  })
}
async function third(){
  const bundle=await build({entryPoints:['tools/things/inventory-and-ownership/coverage.mjs'],preserveSymlinks:true,bundle:true,write:false,
    target:'es2022',format:'iife',globalName:'inventoryCoverage'})
  const consumers=load().filter(i=>i.deps.includes('inventory-and-ownership')).map(i=>i.id)
  for(const n of (process.argv[4]?[Number(process.argv[4])]:[7,8,9,10]))await visit('check'+n,async (page,reload,capture)=>{
    await page.waitForFunction(()=>!!walk.city.satchels.model)
    await page.addScriptTag({content:bundle.outputFiles[0].text})
    if(n===7){
      await page.evaluate(()=>{window.pickBag=inventoryCoverage.pose()})
      await capture('floor')
      await page.evaluate(()=>window.pickBag())
      await capture('carried')
    }
    console.log(n,JSON.stringify(await page.evaluate(({n,consumers})=>inventoryCoverage.run(n,consumers),{n,consumers})))
  })
}
try{if(process.argv[2]==='3')await third();else if(process.argv[2]==='throw')await projectile(visit);else if(process.argv[2]==='2')await second(visit,assert);else await checks()}finally{await browser.close()}
