import {readFileSync,writeFileSync,cpSync,renameSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const read=f=>JSON.parse(readFileSync(f))
const epoch=Date.parse('2026-12-19T17:00:00Z')
export async function start(browser,url,truncate=false,instrument){
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,reducedMotion:'no-preference'})
  const cdp=await page.context().newCDPSession(page)
  await cdp.send('Network.enable')
  await cdp.send('Network.setCacheDisabled',{cacheDisabled:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(String(e)))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
  await page.addInitScript(epoch=>{
    const Real=Date
    window.Date=class extends Real{constructor(...a){super(...(a.length?a:[epoch]))}static now(){return epoch}}
    let n=12345
    Math.random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)
    localStorage.setItem('waterloo.atmosphere.v1','{"sky":"Clear","minute":720}')
    performance.setResourceTimingBufferSize(20000)
    const raf=requestAnimationFrame.bind(window)
    const freeze=()=>{if(window.walk&&document.body.classList.contains('ready')){window.readyMs=performance.now();walk.freeze()}else raf(freeze)}
    raf(freeze)
    window.requestAnimationFrame=fn=>raf(t=>{window.walk?.freeze();fn(t)})
  },epoch)
  if(truncate)await page.route('**/0_0.json',r=>r.fulfill({body:'{"key":'}),{times:1})
  if(instrument)await page.addInitScript(instrument)
  await page.goto(url)
  if(truncate){
    await page.waitForSelector('#retry')
    assert.equal(await page.evaluate(()=>document.body.classList.contains('ready')),false)
    errors.length=0
    await page.click('#retry')
  }
  await page.waitForFunction(()=>window.readyMs&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:90000}).catch(e=>{throw Error(errors.join('\n')||e)})
  assert.deepEqual(errors,[])
  return {page,cdp,errors}
}
export const stops={
  A:[[57.8,58.1,1.438,.084],[62.8,15.207,64.1],[57.8,6.207,58.1]],
  P:[[-22.71,39.35,1.54,.14],[-19.7,9.2,37.9],[-24.45,8.15,38.69]],
  W:[[1219.8,505.07,1.353,-.167],[1224.8,5.60355,511.07],[1219.8,-3.39645,505.07]]
}
export async function settle(page,name,move=true){
  return page.evaluate(async({args,move})=>{
    const w=walk
    w.scene.traverse(node=>{
      const state=node.userData.reflections
      if(state&&!state.clock){let t=0;state.clock=()=>t+=1000/60}
    })
    if(move)await w.go(...args)
    await w.streaming.drain();w.update(0,true)
    await Promise.all([...w.gfx.lights.maps.values()].map(m=>m.ready))
    w.render()
    const requests=['navigation','resource'].flatMap(k=>performance.getEntriesByType(k).map(r=>[new URL(r.name).pathname,r.decodedBodySize])).sort()
    const {calls,triangles,geometries,textures,x,y,z,wet,blocked}=w.info()
    const {keys,bytes,ids,handles,reserved,providers,subscribers}=w.streaming.stats()
    return {requests,ready:readyMs,calls,triangles,geometries,textures,x,y,z,wet,blocked,keys,bytes,ids,handles,reserved,providers,subscribers}
  },{args:stops[name][0],move})
}
export async function pair(page,out,name,tag){
  return page.evaluate(([,eye,look])=>{
    const w=walk,c=w.chase.camera,old=c.clone()
    const shot=()=>{w.render();const {calls,triangles}=w.info();return {calls,triangles,png:w.renderer.domElement.toDataURL().split(',')[1]}}
    try{
      const a=shot()
      c.fov=76;c.position.set(...eye);c.lookAt(...look);c.updateProjectionMatrix()
      return [a,shot()]
    }finally{c.copy(old);w.render()}
  },stops[name]).then(list=>list.map(({png,...draw},i)=>{
    writeFileSync(join(out,tag+'-'+name+i+'.png'),Buffer.from(png,'base64'))
    return draw
  }))
}
export async function scale(browser,url,root,out){
  const path=join(root,'assets/things/world-streaming'),base=join(out,'base'),large=join(out,'large')
  cpSync(path,large,{recursive:true})
  const keys=read('public/assets/campus.json').tiles
  for(const k of keys){
    const page=read(join(path,k+'.json')),[i,j]=k.split('_').map(Number)
    for(let n=1;n<=100;n++){
      const key=(i+n*128)+'_'+j,dx=n*32768
      writeFileSync(join(large,key+'.json'),JSON.stringify({...page,key,dx,namespace:n+'/',bounds:page.bounds.map((v,i)=>i%2?v:v+dx)}))
    }
  }
  const runs=[]
  for(let i=0;i<5;i++)for(const expanded of [false,true]){
    if(expanded){renameSync(path,base);renameSync(large,path)}
    const {page,cdp,errors}=await start(browser,url)
    try{
      const tag=(expanded?'large':'base')+i,run={}
      for(const name of Object.keys(stops)){
        const {ready,...state}=await settle(page,name,name!=='A')
        if(name==='A'){
          await cdp.send('HeapProfiler.collectGarbage')
          const {usedSize,backingStorageSize}=await cdp.send('Runtime.getHeapUsage')
          Object.assign(run,{ready,heap:usedSize+backingStorageSize})
        }
        if(!i)state.draw=await pair(page,out,name,tag)
        assert(!state.requests.some(([p])=>/\/(campus|population|assembly|catalogue)\.json$|\/(ground|cover)\.bin$/.test(p)))
        run[name]=state
      }
      if(expanded){
        const remote=await page.evaluate(()=>walk.streaming.inspect('12800_0'))
        assert(remote.shells.length&&remote.shells.every(id=>id.startsWith('100/')))
      }
      console.log(tag,run.ready,run.heap,errors)
      writeFileSync(join(out,tag+'.json'),JSON.stringify(run))
      runs.push(run)
      assert.deepEqual(errors,[])
    }finally{
      await page.close()
      if(expanded){renameSync(path,large);renameSync(base,path)}
    }
  }
  const median=(k,i)=>runs.filter((_,j)=>j%2===i).map(r=>r[k]).sort((a,b)=>a-b)[2]
  console.log('medians', ...['ready','heap'].map(k=>[median(k,0),median(k,1)]))
  for(let i=0;i<10;i+=2)for(const name of Object.keys(stops))assert.deepEqual(runs[i][name],runs[i+1][name])
}
