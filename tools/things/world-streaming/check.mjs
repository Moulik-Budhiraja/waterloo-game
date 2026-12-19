import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {loadImage,createCanvas} from '@napi-rs/canvas'
import assert from 'node:assert/strict'
import {withViewBuild} from '../../build.mjs'
import {catalogPlugin} from '../feature-modules/catalog.mjs'
import {boundary} from '../../../src/things/capture-harness/browser.mjs'
import {pack} from './pack.mjs'
const args=process.argv.slice(2)
assert.equal(args[args.indexOf('--through')+1],'1')
const out=resolve(args[args.indexOf('--out')+1])
assert(!out.startsWith(process.cwd()+'/'))
mkdirSync(out)
const epoch=Date.parse('2026-12-19T17:00:00Z')
const inventory=JSON.parse(readFileSync('tools/world/findings/spec-world-streaming/inventory.json'))
const save=(name,data)=>writeFileSync(join(out,name+'.json'),JSON.stringify(data,null,2))
async function reference(root){
  const plugin={name:'whole',setup(b){
    b.onLoad({filter:/src\/main\.ts$/},({path})=>{
      const contents="import {Ground} from './height.ts'\n"+readFileSync(path,'utf8')
        .replace('bootstrap(origin)',`Promise.all(['ground.bin','cover.bin'].map(n=>asset(n).then(r=>r.arrayBuffer()))).then(([a,b])=>({ground:new Ground(a,b),bind(){},supported(){return true},async move(){}}))`)
        .replace('sessions.set(plan,session)','').replace('areaControls(session)','undefined')
      return {contents,loader:'ts'}
    })
  }}
  await build({entryPoints:['src/main.ts'],bundle:true,preserveSymlinks:true,absWorkingDir:process.cwd(),plugins:[plugin,catalogPlugin()],external:['/assets/*'],format:'esm',target:'es2022',minify:true,outdir:join(root,'reference')})
}
async function run(browser,url,ref){
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,reducedMotion:'no-preference'})
  const errors=[],requests=[],frames={},prefix=ref?'original':'stream'
  page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url());requests.push([new URL(r.url()).pathname,r.headers()['content-length']])})
  await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
  if(ref)await page.route('**/main.js*',r=>r.continue({url:url.split('?')[0]+'reference/main.js'}))
  await page.addInitScript(epoch=>{
    const Real=Date
    window.Date=class extends Real{constructor(...a){super(...(a.length?a:[epoch]))}static now(){return epoch}}
    let n=12345
    window.__take={get seed(){return n},drain:()=>window.walk.streaming?.drain(),animations(){},advance(){walk.advance()}}
    Math.random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)
    localStorage.setItem('waterloo.atmosphere.v1','{"sky":"Clear","minute":720}')
    const raf=requestAnimationFrame.bind(window)
    window.requestAnimationFrame=fn=>raf(t=>{window.walk?.freeze();fn(t)})
  },epoch)
  try{
    await page.goto(url)
    await page.waitForFunction(()=>!document.querySelector('#retry').hidden||window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    assert.deepEqual(errors,[])
    const pose=async args=>page.evaluate(async args=>{
      const w=walk
      w.freeze();await w.go(...args);await w.terrain.loadStart(args[0],args[1],410)
      await w.streaming?.drain();w.update(0,true)
      await Promise.all([...w.gfx.lights.maps.values()].map(m=>m.ready))
      w.render()
      return {info:w.info(),keys:w.streaming?.stats().keys,tiles:[...w.terrain.tiles.keys()].sort()}
    },args)
    const shot=async(name,wide=false)=>{
      const result=await page.evaluate(({wide,matrix})=>{
        const w=walk,c=w.chase.camera,old=c.clone()
        if(wide){c.fov=76;c.position.set(62.8,15.207,64.1);c.lookAt(57.8,6.207,58.1);c.updateProjectionMatrix()}
        if(matrix){c.matrix.fromArray(matrix);c.matrix.decompose(c.position,c.quaternion,c.scale)}
        const capture=()=>{w.render();return w.renderer.domElement.toDataURL().split(',')[1]}
        const png=capture(),camera=c.matrix.toArray(),projection=c.projectionMatrix.toArray()
        w.streaming?.fullDetail()
        const full=capture(),info=w.info()
        c.copy(old)
        return {png,full,camera,projection,info}
      },{wide,matrix:ref?null:original[name].camera})
      for(const k of ['png','full']){
        const file=join(out,prefix+'-'+name+(k==='full'?'-full':'')+'.png')
        writeFileSync(file,Buffer.from(result[k],'base64'));delete result[k]
      }
      frames[name]=result
      if(!ref&&name.startsWith('A'))await page.screenshot({path:join(out,wide?'wide.jpg':'close.jpg'),quality:90})
    }
    const A=await pose([57.8,58.1,1.438,.084])
    console.log(prefix,A.info.x,A.info.y,A.tiles.length)
    assert.equal(A.tiles.length,15)
    if(!ref)assert.deepEqual(A.keys,inventory.positions.A.keys)
    if(!ref)assert.equal(requests.filter(([path])=>/world-streaming\/-?\d+_-?\d+\.json$/.test(path)).length,25)
    await shot('A');await shot('A-wide',true)
    const C=await pose([1,70,Math.PI/2,.12])
    if(!ref)assert.equal(C.keys.length,30)
    await shot('C')
    const trajectory=[],actors=[]
    await page.evaluate(async()=>{walk.sound.enable(true);await walk.sound.engine.ready})
    await page.keyboard.down('w')
    for(let i=1;i<=75;i++){
      if(i===61)await page.keyboard.up('w')
      const row=await page.evaluate(boundary,{tick:i,views:[]})
      actors.push(row.actors)
      const q=await page.evaluate(()=>({...walk.info(),steps:walk.sound.engine.footsteps,grounded:walk.p.grounded}))
      trajectory.push(q)
      if([35,36,75].includes(i))await shot('C'+i)
    }
    save(prefix+'-steps',trajectory)
    save(prefix+'-actors',actors)
    for(const [n,x] of [[30,.187547],[40,-.133792],[60,-.777075],[75,-.875352]])assert(Math.abs(trajectory[n-1].x-x)<.001,JSON.stringify(trajectory[n-1]))
    assert(Math.abs(trajectory.at(-1).y-5.414377)<.001)
    assert(trajectory.every(q=>q.grounded&&!q.wet&&!q.blocked))
    assert(trajectory.at(-1).steps>0)
    if(!ref){
      const baseline=JSON.parse(readFileSync(join(out,'original-steps.json')))
      assert.deepEqual(trajectory.map(q=>q.steps),baseline.map(q=>q.steps))
      assert.equal(JSON.stringify(actors)===JSON.stringify(JSON.parse(readFileSync(join(out,'original-actors.json')))),true,'actor drift')
      for(const [i,q] of trajectory.entries())assert(Math.hypot(q.x-baseline[i].x,q.y-baseline[i].y,q.z-baseline[i].z)<.001)
      const entries=await page.evaluate(()=>walk.streaming.trace.filter(e=>e.event==='entering').map(e=>e.key))
      assert.deepEqual(entries,C.keys.filter(k=>!A.keys.includes(k)))
    }
    assert.equal(trajectory.filter((q,i)=>q.x<0&&(trajectory[i-1]?.x??1)>=0).length,1)
    if(!ref){
      assert(!requests.some(([u])=>/\/(ground|cover)\.bin$/.test(u)))
      await pose([57.8,58.1,1.438,.084])
      await page.evaluate(()=>{
        const c=walk.chase.camera
        c.fov=76;c.position.set(62.8,15.207,64.1);c.lookAt(57.8,6.207,58.1);c.updateProjectionMatrix();walk.render()
      })
      const report=await page.evaluate(async()=>{
        const s=walk.streaming,W={x:1219.8,z:505.07},A={x:57.8,z:58.1}
        const check=(ok,name)=>{if(!ok)throw Error(name)}
        for(const method of ['release','reject']){
          const held=s.hold(),a=s.prepare(W),b=s.prepare(W)
          await held;a.cancel();check(a.generation===b.generation,'shared')
          b.cancel()
          const fresh=s.prepare(W);await fresh.staged;s[method]()
          await s.drain();fresh.cancel()
          check(s.stats().disposed===(method==='release'?1:2),'late disposal')
        }
        const w=s.prepare(W),back=s.prepare(A)
        await back.commit()
        check(await w.ready.then(()=>false,e=>e.name==='AbortError'),'superseded')
        await walk.things.stop();await walk.things.stop();await walk.things.restart();s.subscribe();await s.drain()
        const stats=s.stats()
        check(stats.pages===25&&stats.jobs===0&&stats.providers===1,'restart')
        check(s.trace.filter(e=>e.event==='entering'&&e.key==='4_1').length===0,'stale publication')
        return {stats,trace:s.trace}
      })
      save('lifetime',report)
    }
    assert.deepEqual(errors,[])
    save(prefix+'-frames',frames)
    return frames
  }finally{save(prefix+'-requests',requests);await page.close()}
}
let original
await withViewBuild(out,async root=>{
  const rebuilt=pack(join(out,'reverse'),true)
  assert.equal(rebuilt.version,JSON.parse(readFileSync(join(root,'assets/things/world-streaming/start.json'))).version)
  await reference(root)
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal']})
    original=await run(browser,url,true)
    await run(browser,url,false)
  }finally{try{await browser?.close()}finally{server.kill()}}
})
const pixels=async f=>{
  const img=await loadImage(join(out,f)),ctx=createCanvas(960,540).getContext('2d')
  ctx.drawImage(img,0,0)
  return ctx.getImageData(0,0,960,540).data
}
for(const name of Object.keys(original))for(const suffix of ['','-full']){
  const f=name+suffix+'.png',a=await pixels('original-'+f),b=await pixels('stream-'+f)
  let max=0
  for(let i=0;i<a.length;i++)max=Math.max(max,Math.abs(a[i]-b[i]))
  console.log(f,max);assert(max<=1)
}
