import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {expected,near} from './reference.mjs'
import {lifecycle} from './lifecycle.mjs'

export async function coverage(page,id,dir,views,draw,faults){
  const keys=new Set(JSON.parse(readFileSync('public/assets/campus.json')).tiles)
  const points=Array.from(keys,key=>{
    const [x,z]=key.split('_').map(n=>Number(n)*256+128)
    return {x,y:0,z}
  })
  points.push({x:4207.84,y:0,z:2222.2})
  const captureViews=async()=>{
    const result=[]
    for(const view of views.slice(0,2)){
      await page.evaluate(()=>{
        const paint=walk.render
        walk.render=()=>{
          try{paint();window.lastFrame=walk.renderer.domElement.toDataURL().split(',')[1]}
          finally{walk.render=paint}
        }
      })
      await page.evaluate(draw,{view,tick:0,control:true})
      result.push(await page.evaluate(()=>{const frame=lastFrame;delete window.lastFrame;return frame}))
    }
    return result
  }
  const before=await captureViews()
  const trace=await page.evaluate(async({id,points})=>{
    const {terrain,p,environmentQA,ephemerisQA}=walk
    const state=()=>({reading:capture.observe(0).observations[id],player:[p.x,p.y,p.z],seed:__take.seed,
      tiles:[...terrain.tiles.keys()],pages:[...terrain.ground.pages.keys()],requests:performance.getEntriesByType('resource').length})
    const start=state()
    await capture.prepare({[id]:{points}},17)
    const samples=capture.observe(0).observations[id].points
    await capture.prepare({[id]:{}},17)
    const local=points.map(point=>{
      const {sun,moonDirection,instant,cloud,snowDepthM}=environmentQA.at({...point,enclosure:{exposure:'open',clearSky:true}})
      const orbit=ephemerisQA.service().at(point,instant)
      return {sun,moonDirection,instant,cloud,snowDepthM,orbit:[orbit.sun,orbit.moonDirection]}
    })
    return {start,samples,local,end:state()}
  },{id,points})
  assert.deepEqual(trace.end,trace.start)
  assert.equal(trace.start.reading.registrations.bindings,1)
  assert.equal(trace.samples.length,keys.size+1)
  assert.equal(new Set(trace.samples.map(s=>s.sun.join())).size,points.length)
  for(const [i,s] of trace.samples.entries()){
    const local=trace.local[i]
    assert.equal(s.providers.lunar,trace.start.reading.sample.providers.lunar)
    assert.deepEqual(s.point,points[i])
    assert.equal(s.instant,local.instant)
    assert.equal(s.instant,trace.start.reading.sample.instant)
    near(s.sun,local.sun);near(s.moonDirection,local.moonDirection)
    near(s.sun,local.orbit[0]);near(s.moonDirection,local.orbit[1])
    for(const [k,v] of Object.entries(expected(local,s)))near(s[k],v,k.endsWith('RGB')?.0001:1e-6,k)
  }
  if(faults)trace.recovery=await lifecycle()
  const after=await captureViews()
  for(const [i,png] of after.entries()){
    writeFileSync(join(dir,'restored-'+views[i].id+'.png'),Buffer.from(png,'base64'))
    assert(png===before[i],'View changed after probe '+views[i].id)
  }
  writeFileSync(join(dir,faults?'coverage.json':'coverage-flight.json'),JSON.stringify(trace))
  console.log('Open queries',points.length,'distinct local suns, unchanged player, pages, close and wide')
}

// Run last. The capture harness deliberately throws on context loss in an
// ordinary take. Require exactly that exception for this injected failure.
export async function restoreContext(page,id,dir,errors){
  assert.deepEqual(errors,[])
  const {firstPNG,settledPNG,...state}=await page.evaluate(async id=>{
    const {renderer,atmosphere}=walk,canvas=renderer.domElement
    const get=()=>capture.observe(0).observations[id]
    const gl=renderer.getContext(),before=get(),lost=atmosphere.lighting
    const initial=gl.getError()
    const event=name=>new Promise((resolve,reject)=>{
      const deadline=realTimers[0].call(window,()=>reject(Error('Timeout '+name)),20000)
      canvas.addEventListener(name,()=>{realTimers[1].call(window,deadline);resolve()},{once:true})
    })
    const down=event('webglcontextlost')
    renderer.forceContextLoss()
    await down
    if(atmosphere.lighting||get())throw Error('Lighting survived loss')
    await new Promise(resolve=>realTimers[0].call(window,resolve,150))
    const up=event('webglcontextrestored')
    renderer.forceContextRestore()
    await up
    if(lost===atmosphere.lighting||lost(walk.waterloo.value,.132,walk.p))throw Error('Stale binding')
    const first=get(),restored=gl.getError()
    walk.update(0,true)
    const applied=gl.getError()
    walk.render()
    const firstDraw=gl.getError(),firstPNG=canvas.toDataURL().split(',')[1]
    await walk.skyQA.settled()
    walk.update(0,true);walk.render()
    const settled=gl.getError(),settledPNG=canvas.toDataURL().split(',')[1]
    walk.render()
    return {before,first,after:get(),firstPNG,settledPNG,
      gl:{initial,restored,applied,firstDraw,settled,repeat:gl.getError()}}
  },id)
  assert.equal(errors.length,1)
  assert.match(errors[0],/^Error: Lost WebGL context$/)
  errors.length=0
  writeFileSync(join(dir,'context-first.png'),Buffer.from(firstPNG,'base64'))
  writeFileSync(join(dir,'context-settled.png'),Buffer.from(settledPNG,'base64'))
  writeFileSync(join(dir,'context-recovery.json'),JSON.stringify(state))
  console.log('GL recovery',state.gl)
  const {firstDraw,...clean}=state.gl
  assert.deepEqual(clean,{initial:0,restored:0,applied:0,settled:0,repeat:0})
  // The pre-milestone scene also attempts to delete old GL handles on
  // its first render after a reset. Keep this separate from the rebind.
  assert(firstDraw===0||firstDraw===0x0501)
  assert(state.first.sample.skyGeneration>state.before.sample.skyGeneration)
  for(const s of [state.first,state.after]){
    assert.equal(s.registrations.bindings,1)
    assert.equal(s.sample.instant,state.before.sample.instant)
    near(s.actual.axis,state.before.actual.axis)
    near(s.actual.beam,state.before.actual.beam)
    near(s.actual.sky,state.before.actual.sky)
    near(s.actual.ground,state.before.actual.ground)
  }
  console.log('Context restored with one current binding',state.after.sample.skyGeneration)
}
