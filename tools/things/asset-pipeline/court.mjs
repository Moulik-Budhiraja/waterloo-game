import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {writeFileSync,readFileSync} from 'node:fs'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {withViewBuild} from '../../build.mjs'
import {demo} from '../../world/demo.mjs'
import {build} from './asset.mjs'
import {bench,key,fixtures,interrupt} from './fixtures.mjs'
import {partsFor,socketsFor,shapesFor} from '../../../src/things/asset-pipeline/index.ts'
import * as esbuild from 'esbuild'

async function start(browser,url){
  const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1,isMobile:false,hasTouch:false})
  page.setDefaultTimeout(90000)
  const clock=Date.parse('2026-10-06T17:00:00Z')
  await page.clock.setFixedTime(new Date(clock))
  await page.route('**/conditions',route=>route.fulfill({json:{clock,report:null,stale:false}}))
  await page.addInitScript(()=>{
    let seed=37
    Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
  })
  page.on('pageerror',e=>console.error(e))
  await page.goto(url)
  await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
  const initial=await page.evaluate(async()=>{
    walk.freeze()
    walk.waterloo.set({sky:'Clear',minute:780})
    if(!await walk.go(17.65,66.70,2.45,.38))throw Error('Destination rejected')
    walk.update(0,true)
    walk.render()
    const f=walk.site.furniture,item=f.items[0],c=walk.chase.camera
    return {info:walk.info(),camera:c.position.toArray(),fov:c.fov,center:[item.x,item.z],
      ready:item.present&&item.timber&&f.pools.has('BackedTimber')&&f.pools.has('BackedFrameyellow')}
  })
  console.log(initial)
  assert(initial.ready&&!initial.info.blocked&&!initial.info.wet&&Math.abs(initial.info.y-5.6905)<=.001)
  initial.center.forEach((x,i)=>assert(Math.abs(x-[15.870719,67.828737][i])<=.001))
  assert.equal(initial.fov,55)
  initial.camera.forEach((x,i)=>assert(Math.abs(x-[20.522507,8.869464,63.23086][i])<=.001))
  return page
}
export async function baseline(out,n){
    // The harness records the initial pose. The frozen pairs below also need
    // the original 55 degree projection and no simulation updates.
    const harness=await import('../capture-harness/run.mjs')
    const data={version:1,id:'court-'+n,device:'desktop',viewport:[1440,900],
      pose:[17.65,66.70,2.45,.38],level:'ground',when:'2026-10-06T13:00:00-04:00',sky:'Clear',seed:37,
      wait:['game','fonts','terrain','pose','asset-pipeline/court'],fixtures:{'asset-pipeline':{case:n,present:true,timber:true}},
      ticks:2,inputs:[],cameras:[{id:'chase',type:'player'}],stills:[0],video:false}
    for(const suffix of ['','-retry']){
      const manifest=await harness.record(data,out+'/baseline'+suffix)
      const result=await harness.replay(manifest,out+'/baseline-replay'+suffix)
      if(result.exact)return
      const report=JSON.parse(readFileSync(result.comparison))
      if(report.kind!=='cross-build'||suffix)throw Error('Game capture replay changed '+JSON.stringify(report))
    }
}
export async function court(out,n,signal){
  assert([1,2,3,4,5,6,7,8,9].includes(n))
  if(n>=4)await baseline(out,n)
  await withViewBuild(out,async root=>{
    await esbuild.build({preserveSymlinks:true,stdin:{contents:"export * from './src/things/asset-pipeline/index.ts';export {MeshBasicMaterial,Color} from 'three'",resolveDir:process.cwd()},outfile:root+'/reader.js',format:'esm',bundle:true})
    const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
    let browser
    try{
      const [line]=await once(server.stdout,'data')
      const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
      browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
      const page=await start(browser,url)
      await run(page,out,n,signal)
      if(n===3){
        await page.close()
        const fresh=await start(browser,url)
        assert.equal(await fresh.evaluate(()=>walk.site.furniture.items.filter(i=>i.id===0&&i.present&&i.timber).length),1)
      }
    }finally{
      try{await browser?.close()}finally{server.kill()}
    }
  })
  if(n===7&&JSON.parse(readFileSync(out+'/failures.json')).length){
    process.exitCode=1
    console.error('Incomplete catalogue. See failures.json and pending.json.')
    return
  }
  writeFileSync(out+'/complete.json',JSON.stringify({case:n}))
}
async function run(page,out,n,signal){
  const asset=bench(),results=[],baseline=new Map()
  // Finish first-use uploads in both projections before freezing the pair.
  // Keep the subsequent exact image and resource checks independent.
  if(n>=7)await page.evaluate(async()=>{
    const c=walk.chase.camera,saved=c.clone()
    let last,stable=0
    try{
      for(let i=0;i<20;i++){
        c.position.set(28,20.6905,55);c.up.set(0,1,0);c.lookAt(19,6.1905,73)
        walk.render()
        c.copy(saved);c.updateMatrixWorld(true)
        walk.render()
        const image=walk.renderer.domElement.toDataURL()
        stable=image===last?stable+1:0
        if(stable===3)return
        last=image
        await new Promise(resolve=>requestAnimationFrame(resolve))
      }
      throw Error('Court did not settle')
    }finally{c.copy(saved);c.updateMatrixWorld(true)}
  })
  await page.evaluate(()=>{
    const snapshots=[]
    walk.scene.traverse(o=>{
      if(o.isCamera)return
      snapshots.push({o,p:o.position.clone(),q:o.quaternion.clone(),s:o.scale.clone(),time:o.time,
        morph:o.morphTargetInfluences?.slice(),instances:o.isInstancedMesh&&!o.name.startsWith('Arts ')?o.instanceMatrix.array.slice():null})
    })
    window.restoreActors=()=>{
      for(const {o,p,q,s,time,morph,instances} of snapshots){
        if(!o.position.equals(p)||!o.quaternion.equals(q)||!o.scale.equals(s)||o.time!==time)throw Error('Unrelated scene change '+o.name)
        o.position.copy(p);o.quaternion.copy(q);o.scale.copy(s)
        if(morph)o.morphTargetInfluences.splice(0,morph.length,...morph)
        if(instances)o.instanceMatrix.array.set(instances)
      }
    }
  })
  async function capture(t,view,state){
    signal.throwIfAborted()
    const observation=await page.evaluate(({view,state})=>{
      window.restoreActors()
      const f=walk.site.furniture,item=f.items[0],cam=walk.chase.camera,old=cam.clone()
      if(state){
        f.set(0,state)
        f.update(walk.p.x,walk.p.z)
      }
      try{
        if(view==='W'){cam.position.set(28,20.6905,55);cam.up.set(0,1,0);cam.lookAt(19,6.1905,73)}
        if(view.startsWith('F')){
          cam.position.set(17.65,[25.869464,80.869464,202][Number(view[1])],66.70)
          cam.rotation.set(-Math.PI/2,2.45,0,'YXZ')
        }
        const r=walk.renderer,draw=r.renderBufferDirect,pools=[]
        if(state?.timber!==undefined||!state){
          r.renderBufferDirect=function(...args){
            const mesh=args[4]
            if(mesh?.isInstancedMesh&&mesh.name.startsWith('Arts ')&&mesh.name!=='Arts Pads')
              pools.push({name:mesh.name,count:mesh.count,triangles:(mesh.geometry.index?.count??mesh.geometry.attributes.position.count)/3})
            return draw.apply(this,args)
          }
        }
        try{walk.render()}finally{r.renderBufferDirect=draw}
        const {triangles,calls,textures}=walk.info()
        const png=walk.renderer.domElement.toDataURL('image/png').split(',')[1]
        return {png,triangles,calls,textures,pools,present:item.present,timber:item.timber,seats:item.seats.map(s=>s.y),
          barriers:item.barriers.map(b=>{
            if(!item.present&&b.top!==-Infinity)throw Error('Inactive barrier still has a top')
            return {active:Number.isFinite(b.top),top:Number.isFinite(b.top)?b.top:null}
          }),
          counts:['BackedFrameyellow','BackedTimber'].map(k=>f.pools.get(k).mesh.count)}
      }finally{cam.copy(old);cam.updateMatrixWorld(true)}
    },{view,state})
    const {png,...row}=observation
    if(row.present&&row.timber){
      if(baseline.has(view))assert(png===baseline.get(view),'Unrelated change at '+view)
      else baseline.set(view,png)
    }
    const file=out+'/'+t+'-'+view+(state?'-edit':'')+'.png'
    writeFileSync(file,Buffer.from(png,'base64'))
    if(t<2)writeFileSync(out+'/'+(t?'wide':'close')+'.jpg',Buffer.from(await demo(file),'base64'))
    if(state){for(const [k,v] of Object.entries(state))assert.equal(row[k],v)}
    if(!state)assert(row.present&&row.timber)
    const active={instance:'court-0',present:row.present,timber:row.timber}
    const parts=partsFor(asset,active).map(p=>p.id)
    assert.deepEqual(parts,!row.present?[]:row.timber?['frame','timber']:['frame'])
    assert.equal(row.barriers.length,4)
    assert.equal(row.seats.length,3)
    const sit=socketsFor(asset,active).length===3
    const solid=shapesFor(asset,active).length>0
    row.seats.forEach((y,i)=>assert(Math.abs(y-(sit?[5.683369,5.667895,5.652421][i]:-10000))<=.001))
    for(const b of row.barriers)assert(solid?b.active&&Math.abs(b.top-6.505895)<=.001:!b.active)
    if(results.length)assert.deepEqual(row.counts,results[0].counts.map((v,i)=>v-(parts.includes(i?'timber':'frame')?0:1)))
    results.push({t,view,parts,...row})
    writeFileSync(out+'/observations.json',JSON.stringify(results,null,2))
    return row
  }
  const close=await capture(0,'C')
  const wide=await capture(1,'W')
  await capture(2,'C')
  if(n>=7){
    const same=(a,b)=>{
      for(const k of ['calls','triangles','textures','pools'])assert.deepEqual(a[k],b[k],k)
    }
    if(n===8){
      const {fixture}=await import('./catalogue.mjs')
      await fixture(out)
      await page.evaluate(async manifest=>{
        const api=await import('/reader.js'),asset=api.readAsset(manifest)
        const before=walk.scene.children.slice(),item=walk.site.furniture.items[0],barriers=item.barriers.slice()
        const controller=new AbortController(),original=Response.prototype.arrayBuffer
        let received,resume
        const started=new Promise(r=>received=r),gate=new Promise(r=>resume=r)
        Response.prototype.arrayBuffer=async function(){
          const bytes=await original.call(this)
          if(this.url.endsWith('/yellow-l0.glb')){received();await gate}
          return bytes
        }
        try{
          const pending=api.loadLevel(asset,'yellow',0,controller.signal)
          await Promise.race([started,pending])
          controller.abort()
          resume()
          try{await pending;throw Error('Stale result')}catch(e){if(e.name!=='AbortError')throw e}
        }finally{resume();Response.prototype.arrayBuffer=original}
        const retry=await api.loadLevel(asset,'yellow',0,new AbortController().signal)
        if(retry.scene.parent||retry.parts.size!==2)throw Error('Retry failed')
        retry.release()
        for(const [a,b] of [[before,walk.scene.children],[barriers,item.barriers]])
          if(a.length!==b.length||a.some((v,i)=>v!==b[i]))throw Error('Stale attachment')
      },asset)
    }
    if(n===7){
      const {audit}=await import('./catalogue.mjs')
      await audit(out,signal)
    }
    if(n!==8){
      for(let i=0;i<3;i++){
        const a=await capture(3+i,'F'+i)
        same(a,await capture('repeat','F'+i))
      }
    }
    if(n===9){
      const {courtTotals}=await import('./catalogue.mjs')
      assert.deepEqual(courtTotals(),[67148,3536])
      const removed=await capture(6,'C',{timber:false})
      assert.equal(close.triangles-removed.triangles,560)
      same(close,await capture(7,'C',{timber:true}))
      assert(close.pools.some(p=>p.name==='Arts BackedTimber'&&p.count>1&&p.triangles===280))
    }
    same(wide,await capture('after','W'))
    same(close,await capture('after','C'))
    return
  }
  if(n===4||n===5)await (await import('./acceptance.mjs')).compareCourt(out,n,signal,capture)
  if(n===6)await (await import('./matched.mjs')).matched(page,out,asset,signal)
  if(n===1){
    const m=await build(key,out+'/check',{compare:true,signal})
    assert.deepEqual(Object.values(m.files).map(f=>f.triangles),[2558,148,148])
    await page.evaluate(async manifest=>{
      const api=await import('/reader.js'),asset=api.readAsset(manifest)
      for(let l=0;l<3;l++){
        const result=await api.loadLevel(asset,'yellow',l,new AbortController().signal)
        if(result.parts.size!==2||result.scene.parent)throw Error('Unexpected placement')
        result.release();result.release()
      }
    },asset)
  }
  if(n===2){
    writeFileSync(out+'/rejected.json',JSON.stringify(fixtures()))
    await interrupt(out+'/retry',signal)
  }
  if(n===3){
    for(const view of ['C','W']){
      await capture(2,view,{timber:false})
      await capture(3,view,{present:false})
      await capture(4,view,{present:true,timber:true})
    }
  }else await capture('after','C')
}
