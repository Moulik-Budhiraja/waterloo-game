import assert from 'node:assert/strict'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {resolve,join,extname,dirname,basename,sep} from 'node:path'
import {stripTypeScriptTypes} from 'node:module'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {catalogPlugin,catalogSource,isCatalog} from './catalog.mjs'

const out=resolve(process.argv[3])
assert(!out.startsWith(process.cwd()+sep)&&out!==process.cwd())
fs.mkdirSync(out,{recursive:true})
process.env.TMPDIR=out
if(process.argv[2]==='2'){
  const {checkRooms}=await import('./rooms.mjs')
  const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']})
  try{
    const files=await bundle(process.cwd(),false,true)
    await checkRooms(out,run=>visit(browser,process.cwd(),files,null,run))
  }finally{await browser.close()}
}
else{
  assert.equal(process.argv[2],'1')
  execFileSync(process.execPath,['--test','tests/feature-modules.test.mjs'],{stdio:'inherit'})
  const root=fs.mkdtempSync(join(out,'fixtures-'))
  const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']})
  try{await checks(browser,root)}finally{await browser.close();fs.rmSync(root,{recursive:true,force:true})}
}

function snapshot(){
  const hash=createHash('sha256')
  for(const name of fs.readdirSync('src',{recursive:true}).sort()){
    const file=join('src',name)
    if(fs.statSync(file).isFile())hash.update(name).update(fs.readFileSync(file))
  }
  return hash.digest('hex')
}
function entry(root,id,body){
  const dir=join(root,'src/things',id)
  fs.mkdirSync(dir,{recursive:true})
  fs.writeFileSync(join(dir,'thing.ts'),`export default {id:'${id}',${body}}`)
}
function probe(root,id){
  entry(root,id,`
    requires:${id==='probe-b'?"['probe-a']":"[]"},
    version:1,accepts:d=>Number.isInteger(d.count),
    setup(c){
      const state=c.saved??{count:${id==='probe-a'?0:10}}
      const owner=c.id==='probe-b'?c.get('probe-a'):c
      ;(window.probes??={})[c.id]={c,owner,state,minute:c.clock.current().minute}
      return {service:c,update(frame){
        if(frame.local!==c.clock.current())throw Error('stale clock')
        state.count++
      },save:()=>state}
    }`)
}

// Resolve the real game and temporary modules in the same isolated view bundle.
async function bundle(root,scale=false,inspectRooms=false){
  const result=await build({absWorkingDir:'/',bundle:true,write:false,outdir:'/view',minify:true,
    format:'esm',target:['es2022','safari16'],entryPoints:scale?undefined:['./src/main.ts'],
    stdin:scale?{contents:`import {createHost} from './src/things/feature-modules/index.ts'
      import {catalogue} from './src/things/feature-modules/catalog.ts'
      window.scaleHost=createHost(catalogue(),{clock:{current:()=>720}})`}:undefined,
    plugins:[catalogPlugin(root),{name:'view',setup(b){
      b.onResolve({filter:/.*/},({path,importer})=>{
        if(path.startsWith('/assets/'))return {path,external:true}
        const file=path.startsWith('.')?resolve(importer&&importer!=='<stdin>'?dirname(importer):process.cwd(),path)
          :fileURLToPath(import.meta.resolve(path))
        return {path:/\/probe-[^/]+\/thing.ts$/.test(file)?join(root,'src/things',basename(dirname(file)),'thing.ts'):file,namespace:'game'}
      })
      // Failed startup never exposes walk. Retain only the room root in the test bundle.
      if(inspectRooms)b.onLoad({filter:/\/src\/main\.ts$/,namespace:'game'},({path})=>({
        contents:fs.readFileSync(path,'utf8').replace('const host=createHost(', 'window.roomRoot=rooms.group;const host=createHost('),
        loader:'ts'
      }))
      b.onLoad({filter:/.*/,namespace:'game'},({path})=>({contents:fs.readFileSync(path),loader:extname(path).slice(1)}))
    }}]})
  return Object.fromEntries(result.outputFiles.map(f=>[basename(f.path),f.text]))
}

async function visit(browser,root,files,ids,run){
  const context=await browser.newContext({viewport:{width:960,height:540},deviceScaleFactor:1})
  try{
    const page=await context.newPage(),errors=[],loaded=new Set()
    page.setDefaultTimeout(90000)
    page.on('pageerror',e=>{errors.push(e);console.error(e)})
    page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
    page.on('response',r=>{if(r.ok())loaded.add(new URL(r.url()).pathname)})
    const clock=Date.parse('2026-12-19T17:00:00Z')
    await page.clock.setFixedTime(clock)
    await page.addInitScript(()=>{
      localStorage.setItem('waterloo.atmosphere.v1','{"sky":"Clear","minute":720}')
      let seed=12345
      Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
      Object.defineProperty(window,'walk',{configurable:true,set(w){
        w.freeze()
        Object.defineProperty(window,'walk',{value:w})
      }})
    })
    await page.route('**/*',route=>{
      const u=new URL(route.request().url()),name=u.pathname.slice(1)
      assert.equal(u.hostname,'127.0.0.1')
      const send=(body,contentType='text/javascript')=>route.fulfill({body,contentType})
      if(!name){
        const map={imports:{three:'/three/build/three.module.js','three/':'/three/','three/addons/':'/three/examples/jsm/'}}
        return send(fs.readFileSync('index.html','utf8').replace('<head>','<head><script type="importmap">'+JSON.stringify(map)+'</script>'),'text/html')
      }
      if(name==='conditions')return route.fulfill({json:{clock,report:null}})
      if(name==='main.css')return send(files?.[name]??['main','conditions','handset'].map(n=>fs.readFileSync('src/'+n+'.css','utf8')).join('\n'),'text/css')
      if(name==='main.js'&&files)return send(files[name])
      if(name.startsWith('three/'))return route.fulfill({path:'node_modules/'+name})
      if(name==='main.js'||name.endsWith('.ts')){
        const file=name==='main.js'?'main.ts':name
        const raw=isCatalog(file)?catalogSource(root):fs.readFileSync(join(file.startsWith('things/probe-')?root:'.','src',file),'utf8')
        return send(stripTypeScriptTypes(raw.replace(/import '.+\.css'/g,''),{mode:'transform'}))
      }
      const font=name.match(/^assets\/(inter|barlow-condensed)-(600|700)\.woff2$/)
      return route.fulfill({path:font?'node_modules/@fontsource/'+font[1]+'/files/'+font[1]+'-latin-'+font[2]+'-normal.woff2':'public/'+name})
    })
    if(!ids){
      await run(page,errors)
      assert.deepEqual(errors,[])
      return
    }
    async function arrive(){
      loaded.clear()
      await page.goto('http://127.0.0.1/?qa')
      await page.waitForFunction(()=>window.walk?.things.ready&&document.body.matches('.ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
      for(const asset of ['self-check','campus-notices','door-control'])assert(loaded.has('/assets/'+asset+'.glb'),asset)
      const data=await page.evaluate(async()=>{
        const w=walk,t=w.things
        const p=t.restart()
        if(t.restart()!==p)throw Error('second start')
        await p
        await w.go(-22.71,39.35,1.54,.14)
        await Promise.resolve()
        w.update(0,true)
        await Promise.all(w.terrain.pending.values())
        w.render()
        const room=w.rooms.active
        for(const {c,minute,owner} of Object.values(probes)){
          if(c.scene!==w.scene||c.ground!==w.plan.terrain||c.physics!==w.phys||c.people!==w.crowd||
            minute!==720||owner!==probes['probe-a'].c)throw Error('service mismatch '+c.id)
        }
        return [room.l.b.ref,room.level,!!room.group.getObjectByName('Porter self-check'),w.info(),t.trace()]
      })
      const [ref,level,screen,info,trace]=data
      assert.deepEqual([ref,level,screen,!!info.blocked,!!info.wet],['LIB',2,true,false,false])
      assert(Math.abs(info.y-6.788)<.001)
      assert.deepEqual(trace.filter(e=>e.phase==='setup'&&e.id.startsWith('probe-')).map(e=>e.id),ids)
      assert(!trace.some(e=>e.error||e.phase==='update'))
    }
    await arrive()
    if(run)await run(page,arrive)
    assert.deepEqual(errors,[])
  }finally{await context.close()}
}

async function render(page,name,wide=true){
  const counts=await page.evaluate(wide=>{
    const c=walk.chase.camera
    window.savedCamera=c.clone()
    if(wide===true){
      c.fov=76
      c.position.set(-19.7,9.2,37.9)
      c.lookAt(-24.45,8.15,38.69)
      c.updateProjectionMatrix()
      c.updateMatrixWorld()
    }else if(wide===false){c.fov=56;c.updateProjectionMatrix()}
    walk.render()
    const {calls,triangles}=walk.info()
    return [calls,triangles]
  },wide)
  const path=join(out,name+'.jpg')
  await page.screenshot({path,quality:95})
  assert(fs.statSync(path).size>10000)
  await page.evaluate(()=>{walk.chase.camera.copy(savedCamera);walk.render()})
  return counts
}

async function checks(browser,root){
  const before=snapshot(),ids=['probe-a','probe-b']
  // Include the shipping entries in the overlay without copying game code.
  for(const id of fs.readdirSync('src/things')){
    const file=join('src/things',id,'thing.ts')
    if(fs.existsSync(file)){
      assert(!ids.includes(id))
      fs.mkdirSync(dirname(join(root,file)),{recursive:true})
      fs.copyFileSync(file,join(root,file))
    }
  }
  for(const id of [...ids].reverse())probe(root,id)
  const reverse=catalogSource(root)
  const files=await bundle(root)
  console.log('reverse')
  await visit(browser,root,files,ids,async page=>{
    await render(page,'follow',null)
    console.log('Porter',await render(page,'close',false),await render(page,'wide'))
    assert(!await page.evaluate(()=>walk.things.trace().some(e=>e.phase==='update')))
  })
  fs.rmSync(join(root,'src/things/probe-b'),{recursive:true})
  console.log('A only')
  await visit(browser,root,await bundle(root),ids.slice(0,1))
  fs.rmSync(join(root,'src/things/probe-a'),{recursive:true})
  for(const id of ids)probe(root,id)
  assert.equal(catalogSource(root),reverse)
  console.log('forward')
  await visit(browser,root,await bundle(root),ids)
  console.log('raw')
  await visit(browser,root,null,ids)
  assert.equal(snapshot(),before)
  for(const scenario of [pause,persistence,scale]){
    console.log(scenario.name)
    await visit(browser,root,files,ids,(page,arrive)=>scenario(page,arrive,root))
  }
}
async function pause(page){
  await page.keyboard.down('m')
  assert(await page.locator('body.paused').count())
  await page.keyboard.down('m')
  await page.keyboard.up('m')
  await page.waitForSelector('body.paused')
  await page.evaluate(()=>walk.freeze(false))
  await page.evaluate(()=>new Promise(resolve=>{
    const start=performance.now()
    function frame(now){if(now-start>=1000)resolve();else requestAnimationFrame(frame)}
    requestAnimationFrame(frame)
  }))
  await page.evaluate(()=>walk.freeze())
  await page.keyboard.press('m')
  await page.waitForSelector('body.paused',{state:'detached'})
  const duty=await page.evaluate(()=>{
    const times=[.001,.080,.084]
    for(const dt of times)walk.update(dt)
    return times.map(walk.things.dutyDelta)
  })
  assert.deepEqual(duty,[.005,.4,.4])
  await render(page,'paused-resumed')
  const trace=await page.evaluate(()=>walk.things.trace())
  assert(!trace.some(e=>e.error||e.phase==='teardown'))
  const ticks=trace.filter(e=>e.phase==='update'&&e.id.startsWith('probe-'))
  assert.deepEqual(ticks.map(e=>e.id),Array(3).fill(['probe-a','probe-b']).flat())
  for(const id of ['probe-a','probe-b']){
    const rows=ticks.filter(e=>e.id===id)
    assert.deepEqual(rows.map(e=>e.tick),[1,2,3])
    assert(Math.abs(rows.reduce((sum,e)=>sum+e.dt,0)-.165)<1e-9)
  }
}
async function persistence(page,arrive){
  const saved=await page.evaluate(()=>{
    for(const dt of [.001,.08,.084])walk.update(dt)
    probes['probe-a'].c.checkpoint()
    if(localStorage.getItem('waterloo.thing.1.probe-b'))throw Error('foreign checkpoint')
    walk.things.flush()
    return ['a','b'].map(k=>JSON.parse(localStorage.getItem('waterloo.thing.1.probe-'+k)).data.count)
  })
  assert.deepEqual(saved,[3,13])
  await arrive()
  const results=await page.evaluate(()=>{
    const t=walk.things
    const counts=Object.values(probes).map(p=>p.state.count)
    probes['probe-a'].c.saved.count++
    const disk=JSON.parse(localStorage.getItem('waterloo.thing.1.probe-a')).data.count
    dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}))
    walk.update(.001)
    dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}))
    if(!t.ready||t.trace().some(e=>e.phase==='update'||e.generation!==1))throw Error('persisted hide')
    const pos=t.trace().length
    dispatchEvent(new PageTransitionEvent('pagehide'))
    return [counts,disk,t.trace().slice(pos).filter(e=>e.id.startsWith('probe-')).map(e=>[e.phase,e.id])]
  })
  assert.deepEqual(results,[[3,13],3,[['save','probe-a'],['save','probe-b'],['teardown','probe-b'],['teardown','probe-a']]])
}
async function scale(page,arrive,root){
  const ids=Array.from({length:500},(_,i)=>'probe-'+String(i).padStart(3,'0'))
  function populate(order){
    fs.rmSync(join(root,'src'),{recursive:true})
    for(const id of order)entry(root,id,'setup(){return {update(){window.increments++}}}')
    return catalogSource(root)
  }
  const source=populate(ids)
  assert.equal(source,populate([...ids].reverse()))
  assert.deepEqual([...source.matchAll(/(probe-\d+)\/thing/g)].map(m=>m[1]),ids)
  const files=await bundle(root,true)
  await page.waitForLoadState('networkidle')
  const before=await render(page,'scale-before')
  await page.addScriptTag({content:files['stdin.js']})
  const timings=await page.evaluate(async()=>{
    const times=[],nodes=()=>{let n=0;walk.scene.traverse(()=>n++);return n}
    const count=nodes()
    await scaleHost.start()
    let io=0
    const methods=['getItem','setItem','removeItem','clear']
    const originals=methods.map(m=>Storage.prototype[m])
    const fetch=window.fetch
    try{
      for(const key of methods)Storage.prototype[key]=()=>{io++}
      window.fetch=()=>{io++}
      for(let i=0;i<6;i++){
        window.increments=0
        const start=performance.now()
        for(let j=1;j<=1000;j++)scaleHost.update({dt:.001,elapsed:j/1000,local:walk.waterloo.value})
        times.push(performance.now()-start)
        if(increments!==500000||io||nodes()!==count)throw Error('scale isolation')
      }
    }finally{
      window.fetch=fetch
      methods.forEach((m,i)=>Storage.prototype[m]=originals[i])
      scaleHost.stop()
    }
    return times.slice(1)
  })
  console.log('500k callbacks, ms',timings)
  assert(timings.sort((a,b)=>a-b)[2]<100)
  assert.deepEqual(await render(page,'scale-after'),before)
}
