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
const through=Number(args[args.indexOf('--through')+1])
assert([1,2,3].includes(through))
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
        .replace('bootstrap(origin)',`Promise.all(['ground.bin','cover.bin'].map(n=>asset(n).then(r=>r.arrayBuffer()))).then(async([a,b])=>({campus:await asset('campus.json').then(r=>r.json()),ground:new Ground(a,b),bind(){},supported(){return true},async move(){}}))`)
        .replace('sessions.set(plan,session)','').replace('areaControls(session)','undefined')
      return {contents,loader:'ts'}
    })
  }}
  await build({entryPoints:['src/main.ts'],bundle:true,preserveSymlinks:true,absWorkingDir:process.cwd(),plugins:[plugin,catalogPlugin()],external:['/assets/*'],format:'esm',target:'es2022',minify:true,outdir:join(root,'reference')})
}
async function run(browser,url,ref){
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,reducedMotion:'no-preference'})
  page.setDefaultTimeout(120000)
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
    window.__take={get seed(){return n},set seed(v){n=v},drain:()=>window.walk.streaming?.drain(),animations(){},advance(){walk.advance()}}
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
      // The lake blends reflections with wall time. Give both exposures
      // the same presentation clock, independent of downloads or GPU stalls.
      w.scene.traverse(node=>{
        const state=node.userData.reflections
        if(state&&!state.clock){
          let time=0
          state.clock=()=>time+=1000/60
        }
      })
      w.freeze();await w.go(...args);await w.terrain.loadStart(args[0],args[1],410)
      await w.streaming?.drain();w.update(0,true)
      await Promise.all([...w.gfx.lights.maps.values()].map(m=>m.ready))
      w.render()
      return {info:w.info(),keys:w.streaming?.stats().keys,tiles:[...w.terrain.tiles.keys()].sort()}
    },args)
    const shot=async(name,wide=false)=>{
      const result=await page.evaluate(({wide,matrix})=>{
        const w=walk,c=w.chase.camera,old=c.clone()
        if(wide){c.fov=76;c.position.set(...wide[0]);c.lookAt(...wide[1]);c.updateProjectionMatrix()}
        if(matrix){c.matrix.fromArray(matrix);c.matrix.decompose(c.position,c.quaternion,c.scale)}
        const capture=()=>{w.render();return w.renderer.domElement.toDataURL().split(',')[1]}
        const layers={},roots=new Map(),draw=w.renderer.renderBufferDirect
        for(const name of ['arch','terrain','site','woods','rooms','motors','crowd','transit','avatar']){
          const group=w[name]?.group
          if(group)roots.set(group,name)
        }
        w.renderer.renderBufferDirect=function(...args){
          const [,,,,object]=args
          let node=object
          while(node?.parent&&!roots.has(node))node=node.parent
          const name=roots.get(node)??'other'
          const entry=layers[name]??={calls:0,triangles:0}
          const {calls,triangles}=this.info.render
          draw.apply(this,args)
          entry.calls+=this.info.render.calls-calls
          entry.triangles+=this.info.render.triangles-triangles
        }
        let png
        try{png=capture()}finally{w.renderer.renderBufferDirect=draw}
        const camera=c.matrix.toArray(),projection=c.projectionMatrix.toArray()
        const info=w.info(),undo=[],seed=__take.seed
        let full
        try{
          // Keep the selected transforms and visibility. Swap only geometry,
          // never the camera, owner records or the physics representation.
          const replace=(mesh,source)=>{
            const before=mesh.geometry
            mesh.geometry=source.geometry
            undo.push(()=>mesh.geometry=before)
          }
          for(const tier of w.woods.layers.slice(1))for(const [i,stand] of tier.entries()){
            const near=w.woods.layers[0][i]
            replace(stand.bark,near.bark);replace(stand.crown,near.crown)
          }
          for(const [layout,model] of w.arch.live){
            if(model.near||!model.group.visible)continue
            const {group}=w.arch.make(layout,true)
            model.group.visible=false
            w.arch.group.add(group)
            undo.push(()=>{
              model.group.visible=true;group.removeFromParent()
              group.traverse(o=>{if(o.isMesh&&!o.userData.shared)o.geometry.dispose();if(o.isInstancedMesh)o.dispose()})
            })
          }
          for(const t of w.terrain.tiles.values()){
            const visible=t.mesh.visible
            undo.push(()=>t.mesh.visible=visible)
            t.mesh.visible=true
          }
          full=capture()
        }finally{
          for(const f of undo.reverse())f()
          __take.seed=seed
          c.copy(old)
        }
        return {png,full,camera,projection,info,layers}
      },{wide,matrix:ref?null:original[name]?.camera})
      for(const k of ['png','full']){
        const file=join(out,prefix+'-'+name+(k==='full'?'-full':'')+'.png')
        writeFileSync(file,Buffer.from(result[k],'base64'));delete result[k]
      }
      frames[name]=result
      if(!ref&&name.startsWith('A')){
        const canvas=createCanvas(960,540)
        canvas.getContext('2d').drawImage(await loadImage(join(out,prefix+'-'+name+'.png')),0,0)
        writeFileSync(join(out,wide?'wide.jpg':'close.jpg'),canvas.toBuffer('image/jpeg',94))
        await page.screenshot({path:join(out,name+'-hud.jpg'),quality:90})
      }
    }
    const A=await pose([57.8,58.1,1.438,.084])
    console.log(prefix,A.info.x,A.info.y,A.tiles.length)
    assert.equal(A.tiles.length,15)
    if(!ref)assert.deepEqual(A.keys,inventory.positions.A.keys)
    if(!ref)assert.equal(requests.filter(([path])=>/world-streaming\/-?\d+_-?\d+\.json$/.test(path)).length,25)
    await shot('A');await shot('A-wide',[[62.8,15.207,64.1],[57.8,6.207,58.1]])
    if(through>=2){
      const P=[-22.71,39.35,1.54,.14],W=[1219.8,505.07,1.353,-.167]
      const state=()=>page.evaluate(()=>{
        const w=walk,ids=w.crowd.selected.map(r=>[r.id,r.x,r.z,r.action,r.route?.time])
        let screens=0
        w.rooms.group.traverse(o=>{if(o.name==='Porter self-check')screens++})
        return {ids,screens,level:w.rooms.active?.level??null,buildings:[...w.arch.live.keys()].map(l=>l.b.id).sort(),
          rooms:[...w.rooms.live.values()].map(r=>[r.l.b.id,r.level]).sort(),cash:w.city.state.data.cash,
          history:w.city.state.data.history.filter(s=>s==='area check').length}
      })
      const route={A:await state()}
      for(const [name,position,wide,count,images] of [
        ['P',P,[[-19.7,9.2,37.9],[-24.45,8.15,38.69]],30,16],
        ['W',W,[[1224.8,5.60355,511.07],[1219.8,-3.39645,505.07]],29,15],
        ['return',[57.8,58.1,1.438,.084],[[62.8,15.207,64.1],[57.8,6.207,58.1]],25,15]
      ]){
        const q=await pose(position)
        console.log(prefix,name,q.info.y,q.keys?.length,q.tiles.length)
        assert.equal(q.tiles.length,images)
        if(!ref)assert.equal(q.keys.length,count)
        await shot(name);await shot(name+'-wide',wide)
        route[name]={...await state(),tiles:q.tiles}
        if(name==='P'){assert.equal(route.P.level,2);assert.equal(route.P.screens,1)}
      }
      save(prefix+'-visits',route)
      if(!ref){
        const baseline=JSON.parse(readFileSync(join(out,'original-visits.json')))
        for(const [stop,{ids,...state}] of Object.entries(route)){
          const {ids:expected,...reference}=baseline[stop]
          assert.deepEqual(state,reference)
          assert.equal(ids.length,expected.length)
          for(const [i,[id,x,z,action,time]] of ids.entries()){
            const [other,u,v,pose,offset]=expected[i]
            assert.equal(id,other);assert.equal(action,pose)
            assert(Math.hypot(x-u,z-v)<=.001)
            if(offset===null)assert.equal(time,undefined)
            else assert(Math.abs(time-offset)<1e-9)
          }
        }
      }
      if(!ref)await (await import('./transfers.mjs')).transfers(page,pose,shot,state,save)
      await pose(P)
      await page.evaluate(()=>walk.city.state.record('area check',0))
      await pose(W);await pose(P)
      const before=await state()
      assert.equal(before.cash,45);assert.equal(before.history,1);assert.equal(before.screens,1)
      await page.reload()
      await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
      await pose(P)
      const after=await state()
      assert.equal(after.history,1);assert.equal(after.cash,45);assert.equal(after.screens,1)
      save(prefix+'-saved',{before,after})
      await pose([57.8,58.1,1.438,.084])
      if(!ref)await page.evaluate(()=>walk.streaming.trace.length=0)
    }
    const C=await pose([1,70,Math.PI/2,.12])
    if(!ref)assert.equal(C.keys.length,30)
    await shot('C')
    const trajectory=[],actors=[]
    await page.evaluate(async()=>{walk.sound.enable(true);await walk.sound.engine.ready})
    const seed=ref?await page.evaluate(()=>__take.seed):JSON.parse(readFileSync(join(out,'initial-seed.json')))
    if(ref)save('initial-seed',seed)
    await page.evaluate(seed=>__take.seed=seed,seed)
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
      const prior=JSON.parse(readFileSync(join(out,'original-actors.json')))
      for(const [i,frame] of actors.entries()){
        for(const type of ['traffic','people']){
          assert.equal(frame[type].length,prior[i][type].length)
          for(const [j,row] of frame[type].entries())for(const [k,v] of row.entries()){
            const original=prior[i][type][j][k]
            if(typeof v==='number'&&k>0)assert(Math.abs(v-original)<1e-9)
            else assert.equal(v??null,original)
          }
        }
        assert.equal(frame.seed,prior[i].seed)
      }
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
        check(stats.pages===25&&stats.jobs===0&&stats.providers===6,'restart')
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
  if(!process.env.STREAM_ONLY){
  const rebuilt=pack(join(out,'reverse'),true)
  assert.equal(rebuilt.version,JSON.parse(readFileSync(join(root,'assets/things/world-streaming/start.json'))).version)
  await reference(root)
  }
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal']})
    if(!process.env.STREAM_ONLY){
      original=await run(browser,url,true)
      await run(browser,url,false)
    }else original={}
    if(through===3){
      for(const task of (process.env.STREAM_ONLY||'scale,journey,audit,returns').split(',')){
        const mod=await import('./'+task+'.mjs')
        await mod[task](browser,url,root,out)
      }
    }
  }finally{try{await browser?.close()}finally{server.kill()}}
},{compressed:true})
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

