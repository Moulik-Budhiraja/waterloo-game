import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

function detached(keys){
  const q=exposureQA,{renderer,scene,chase}=walk,gl=renderer.getContext()
  const width=gl.drawingBufferWidth,height=gl.drawingBufferHeight
  const check=(ok,label)=>{if(!ok)throw Error(label)}
  const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
  function throws(fn,name){
    try{fn()}catch(e){if(e.name===name)return;throw e}
    throw Error('Expected '+name)
  }
  const timeline=[],errors=[]
  let local=q.detached()
  const start=fault=>{
    local.instance.qa.fault(fault)
    local.instance.resume()
    const mode=local.adapter.observe().mode
    check(mode===(fault?'legacy':'hdr'),'unexpected mode '+mode)
    timeline.push([mode,local.instance.qa.warning])
  }
  const seed=()=>{
    const first=local.adapter.probe({id:'player',primary:true,seconds:0},{grey:.72})
    check(first.serial===1&&Math.abs(first.values[2]+1)<.002,'fresh seed')
    return first
  }
  const draw=(dt,grey)=>{
    local.instance.advance(dt)
    return local.adapter.probe({id:'player',primary:true,seconds:local.instance.qa.seconds},{grey})
  }
  try{
    start()
    const origin=seed()
    // Active time stops. A preview may render, but it has its own pixel.
    check(equal(draw(0,.045),origin),'pause')
    local.lens.exposure.preview(true)
    const temporary=draw(1,.045)
    check(Math.abs(temporary.values[2]-1)<.002,'temporary seed')
    local.lens.exposure.preview(false)
    check(equal(local.adapter.state('player'),origin),'cancel preview')
    const resumed=draw(14/30,.045)
    check(Math.abs(resumed.values[2]-.8)<.002,'paused time consumed')
    timeline.push({origin,temporary,resumed})
    renderer.setSize(0,0,false);local.lens.resize(renderer)
    local.lens.draw(renderer,scene,chase.camera)
    renderer.setSize(width,height,false);local.lens.resize(renderer)
    check(equal(local.adapter.state('player'),resumed),'zero size')
    // A rejected replacement must leave a still-valid old target and state.
    const retained=local.lens.screen
    local.instance.qa.fault('allocate')
    renderer.setSize(width/2,height/2,false);local.lens.resize(renderer)
    check(local.adapter.observe().mode==='legacy','replacement fallback')
    local.instance.qa.fault()
    renderer.setSize(width,height,false);local.lens.resize(renderer)
    check(local.lens.screen===retained&&equal(local.adapter.state('player'),resumed),'replacement rollback')
    renderer.setSize(width/2,height/2,false);local.lens.resize(renderer)
    check(local.lens.screen!==retained&&local.lens.screen.width===width/2,'positive resize')
    renderer.setSize(width,height,false);local.lens.resize(renderer)
    check(equal(local.adapter.state('player'),resumed),'resize preserved E')
    const before=renderer.getRenderTarget(),material=local.lens.pass.material,render=renderer.render
    const saved=chase.camera.clone(),flares=walk.atmosphere.flares.visible
    let interrupted=false
    renderer.render=function(object,...args){
      if(object===local.lens.pass&&object.material.name==='Exposure/display')throw Error('borrowed draw')
      return render.call(this,object,...args)
    }
    try{
      chase.camera.position.y+=2
      draw(.1,.72)
    }catch(e){if(e.message!=='borrowed draw')throw e;interrupted=true}
    finally{renderer.render=render;chase.camera.copy(saved)}
    check(interrupted&&before===renderer.getRenderTarget()&&material===local.lens.pass.material&&
      walk.atmosphere.flares.visible===flares&&equal(local.adapter.state('player'),resumed),'failed frame')
    const recovered=draw(0,.72)
    check(recovered.serial===resumed.serial+1&&Math.abs(recovered.values[2]-(-1+1.8*10**(-.1*30/7)))<.002,'retry')
    const old=local.lens.exposure,expired=local.instance.service.current('player').gpu
    local.instance.suspend()
    check(!local.lens.exposure,'suspended')
    throws(()=>expired.texture,'AbortError')
    start()
    const fresh=seed()
    old.cut();old.forget('player')
    check(equal(fresh,local.adapter.state('player'))&&fresh.generation!==origin.generation,'stale callback')
    const stopped=local.instance.service
    local.instance.stop();local.instance.stop()
    throws(()=>stopped.current('player'),'AbortError')
    throws(()=>stopped.bindGlare('old',()=>{}),'AbortError')
    local.dispose()
    local=q.detached()
    for(const fault of ['allocate','float']){
      start(fault)
      check(local.lens.screen.texture.type===1009,'not byte fallback')
      local.instance.suspend()
      start()
      seed()
      local.instance.suspend()
    }
    start()
    const service=local.instance.service
    const latest=seed()
    old.cut()
    check(equal(latest,local.adapter.state('player')),'old completion')
    local.lens.exposure.cut()
    const black=t=>local.adapter.probe({id:'player',primary:true,seconds:t},{grey:0})
    const initial=black(0)
    let retainedAdd,retainedBinding
    const add=({add,gpu,scene,depth,view,projection,sun})=>{
      check(gpu.texture&&scene&&depth&&sun.length===3&&projection.isMatrix4&&view.isMatrix4,'glare inputs')
      retainedBinding=gpu;retainedAdd=add
      add(()=>{
        renderer.setClearColor(walk.sun.color.clone().setRGB(.18,.18,.18),1)
        renderer.clear(true,false,false)
      })
    }
    const code=()=>local.adapter.display()[4*(270*width+480)]
    const fail=service.bindGlare('broken',view=>{add(view);throw Error('after partial glare')})
    throws(()=>service.bindGlare('other',add),'RangeError')
    const failed=black(1),partial=code()
    fail();fail()
    const remove=service.bindGlare('grey',add)
    const lit=black(2),value=code()
    throws(()=>retainedAdd(()=>{}),'AbortError')
    throws(()=>retainedBinding.texture,'AbortError')
    remove();remove()
    const after=black(3),residual=code()
    check(partial===0&&Math.abs(value-131)<=1&&residual===0&&!local.instance.qa.gpu.glare.layer&&
      [failed,lit,after].every(f=>equal(initial.values,f.values)),'glare '+[partial,value,residual])
    timeline.push({recovered,fresh,latest,partial,value,residual})
    // Keep the identical resolved Roslin scene. Only logical identity
    // changes, including the unloaded future address.
    const pages=walk.terrain.ground.pages.size
    let reference,values
    local.adapter.reset()
    local.adapter.input(()=>({texture:walk.lens.screen.texture}))
    for(const id of keys){
      local.lens.presentation={id,seconds:0,primary:false}
      local.lens.draw(renderer,scene,chase.camera)
      const current=local.adapter.state(id),pixels=local.adapter.display()
      reference??=pixels;values??=current.values
      check(current.serial===1&&equal(current.values,values)&&!pixels.some((v,i)=>v!==reference[i]),'map parity '+id)
      local.adapter.forget(id)
    }
    check(values[0]!==-4&&pages===walk.terrain.ground.pages.size,'terrain or empty image')
    for(const id of keys.slice(0,8)){
      local.lens.presentation={id,seconds:0,primary:false}
      local.lens.draw(renderer,scene,chase.camera)
    }
    local.lens.presentation={id:'ninth',seconds:0,primary:false}
    throws(()=>local.lens.draw(renderer,scene,chase.camera),'RangeError')
    const ledger=local.adapter.ledger()
    check(ledger.filter(t=>t.name==='Exposure/state').length===9,'shared candidate')
    errors.push(gl.getError())
    return {timeline,keys:keys.length,values,pages,ledger,errors}
  }finally{
    if(gl.drawingBufferWidth!==width||gl.drawingBufferHeight!==height)renderer.setSize(width,height,false)
    local.dispose()
  }
}

export async function recovery(page,c,save,image,errors){
  const keys=[...new Set(JSON.parse(readFileSync('public/assets/campus.json')).tiles),'future-kitchener']
  // The optional interrupted-draw probe has already advanced close to
  // one second. Begin a fresh detached take at the identical world pose.
  await page.evaluate(view=>{
    exposureQA.forget(view.id)
    drawTake({view,tick:0,control:true})
  },c.cameras[0])
  const trace=await page.evaluate(detached,keys)
  save('lifecycle',trace)
  console.log('Detached recovery, glare, tile responses',trace.timeline.at(-1),trace.keys,trace.errors)
  assert.equal(trace.keys,keys.length)
  assert.deepEqual(trace.errors,[0])
  const {first,settled,...result}=await page.evaluate(async()=>{
    const {renderer,lens}=walk,canvas=renderer.domElement,gl=renderer.getContext()
    const wait=name=>new Promise((resolve,reject)=>{
      const timer=realTimers[0].call(window,()=>reject(Error('Missing '+name)),30000)
      canvas.addEventListener(name,()=>{realTimers[1].call(window,timer);resolve()},{once:true})
    })
    const before=exposureQA.observe(),stale=lens.exposure
    const down=wait('webglcontextlost')
    renderer.forceContextLoss()
    await down
    const released=!lens.exposure&&!window.exposureQA
    await new Promise(resolve=>realTimers[0].call(window,resolve,180))
    const up=wait('webglcontextrestored')
    renderer.forceContextRestore()
    await up
    const restored=gl.getError()
    walk.update(0,true);walk.render()
    const firstDraw=gl.getError(),first=canvas.toDataURL().split(',')[1]
    const seed=exposureQA.state('player')
    stale.cut()
    await walk.skyQA.settled()
    await capture.ready(['time-of-day-lighting/applied','ambient-light-and-occlusion/applied','exposure-and-tonemapping/ready'])
    walk.update(0,true);walk.render()
    const clean=gl.getError(),settled=canvas.toDataURL().split(',')[1]
    walk.render()
    return {before,released,after:exposureQA.observe(),seed,current:exposureQA.state('player'),
      first,settled,restored,firstDraw,clean,repeat:gl.getError()}
  })
  image('restored-first',first);image('restored-settled',settled)
  save('context-loss',result)
  console.log('GL restore/first/settled/repeated',result.restored,result.firstDraw,result.clean,result.repeat)
  assert(result.released&&result.before.generation!==result.after.generation&&result.seed.serial===1&&result.current.serial===1)
  assert(!result.clean&&!result.repeat)
  assert(errors.every(e=>e==='Error: Lost WebGL context'))
  errors.length=0
  await page.reload({timeout:120000})
  await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready'),null,{timeout:240000})
  assert(await page.evaluate(()=>walk.lens.exposure&&![localStorage,sessionStorage].some(
    store=>Object.keys(store).some(key=>/exposure-and-tonemapping|lensExposure|bloomImage/.test(key+store.getItem(key))))))
}
