import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
export async function verifyWater(page,out,errors){
  const traces={}
  async function run(kind,mode='key',variant='normal'){
    const name=[kind,mode,variant].join('-'),events=traces[name]=[]
    const resident=mode==='resident',upper=kind==='sink',store=['upper','fridge','drawer','cupboard'].includes(kind)
    await page.evaluate(async({kind,resident,upper,variant})=>{
      const w=walk,f=w.furnitureQA
      f.reset()
      w.p.teleport(upper?-392.560872:-379.511470,w.rooms.active.y,upper?73.116903:81.553753,upper?.734633:-.836163)
      w.chase.place(w.p.heading,upper?.52:.23);w.update(0,true)
      await f.stage(kind,variant==='empty')
      if(resident)f.actor();f.dirty()
      f.record()
    },{kind,resident,upper,variant})
    async function at(ms,photo=false){
      const result=await page.evaluate(({ms,photo,upper})=>{
        const w=walk,f=w.furnitureQA,c=w.chase.camera
        f.advanceTo(ms)
        if(!photo)return {s:f.snapshot()}
        f.record()
        const old=c.clone()
        function snap(){w.render();return w.renderer.domElement.toDataURL('image/jpeg',.88).split(',')[1]}
        const close=snap()
        c.fov=55;c.updateProjectionMatrix()
        c.position.set(...upper?[-390.67148,5.459,72.137909]:[-382.157532,5.499,81.264962])
        c.lookAt(...upper?[-393.152005,4.099,72.46501]:[-378.769394,4.559,80.883438])
        c.updateMatrixWorld()
        const prev=w.avatar.model.visible
        w.avatar.model.visible=true
        const wide=snap()
        w.avatar.model.visible=prev;c.copy(old);c.updateMatrixWorld()
        return {s:f.snapshot(),close,wide}
      },{ms,photo,upper})
      if(photo)for(const key of ['close','wide']){
        const buf=Buffer.from(result[key],'base64')
        assert(buf.length>6000)
        writeFileSync(join(out,name+'-'+ms+'-'+key+'.jpg'),buf)
      }
      events.push(result.s)
      writeFileSync(join(out,'trace.json'),JSON.stringify(traces))
      return result.s
    }
    const down=async t=>{
      await at(mode==='touch'?t-50:t)
      if(resident)await page.evaluate(()=>walk.furnitureQA.request())
      else if(mode==='touch')await page.evaluate(()=>{
        const [x,y]=walk.furnitureQA.aim()
        window.up=walk.controls.arbitration.service.tap(x,y,'touch','scene')
      })
      else await page.keyboard.down('e')
      if(mode==='touch'){await at(t);await page.evaluate(()=>window.up(...walk.furnitureQA.aim()))}
      const s=await at(t+50)
      if(mode==='key')await page.keyboard.up('e')
      return s
    }
    const start=await at(0,true)
    console.log(name,start.winner,start.stance,start.control)
    const began=await down(100)
    assert(began.busy,'no begin '+JSON.stringify(began))
    if(kind==='toilet'){
      await at(700)
      assert(await page.evaluate(()=>walk.furnitureQA.wait(true)))
      assert((await at(850,true)).trace.some(e=>e.event==='occupied'))
      if(variant==='flee'){await at(1000);await page.evaluate(()=>walk.furnitureQA.wait(false))}
      assert((await at(2700,true)).trace.some(e=>e.event==='vacated'))
      if(variant==='broken'){await at(2849);await page.evaluate(()=>walk.furnitureQA.breakDrain())}
      const hit=await at(2850,true)
      console.log(hit.trace)
      if(variant==='broken'){assert(!hit.busy&&hit.state.soiled&&!hit.state.refill);return}
      assert(!hit.state.soiled&&hit.state.refill===3000)
      assert.equal(hit.trace.filter(e=>e.event==='flushed').length,1)
      await at(3000,true)
      assert.equal((await at(4850,true)).state.refill,1000)
      assert(!(await at(5849)).trace.some(e=>e.event==='grant'))
      assert.equal((await at(5850,true)).trace.filter(e=>e.event==='grant').length,variant==='flee'?0:1)
      return
    }
    const hit=await at(550,true)
    console.log(hit.trace)
    assert(hit.state.on&&hit.dirt===15)
    assert.equal((await at(1550,true)).dirt,14)
    if(variant==='cut'){
      await at(2549);await page.evaluate(()=>walk.furnitureQA.supply(false))
      await at(3000,true);await page.evaluate(()=>walk.furnitureQA.supply(true))
      const end=await at(5000,true)
      assert(!end.busy&&end.dirt===14)
      return
    }
    assert.equal((await at(2550,true)).dirt,12)
    if(!upper){
      assert.equal((await at(3550,true)).dirt,8)
      assert.equal((await at(4550,true)).dirt,0)
    }
    const t=upper?2700:4700
    assert(!(await at(t,true)).state.on)
    assert(!(await at(t+150,true)).busy)
  }
  for(const mode of ['key','touch','resident'])for(const kind of ['sink','shower','toilet']){
    for(const variant of mode==='key'?kind==='toilet'?['normal','broken','flee']:['normal','cut']:['normal']){
      try{await run(kind,mode,variant)}catch(e){console.error(kind,mode,variant,e);errors.push(String(e))}
    }
  }
  const live=async n=>page.evaluate(n=>{
    for(let i=0;i<n;i++)walk.update(.01)
    return walk.furnitureQA.snapshot()
  },n)
  const routine=await page.evaluate(async()=>{
    const w=walk,f=w.furnitureQA
    f.reset()
    w.p.teleport(-393.228741,w.rooms.active.y,73.720187,.734633)
    w.chase.place(.734633,.52)
    await f.stage('sink')
    w.waterloo.set({sky:'Clear',minute:780})
    w.update(0,true)
    f.record()
    return f.snapshot()
  })
  await page.keyboard.press('e')
  const refusal=await live(90)
  console.log('dishes',routine,refusal)
  await page.evaluate(()=>{
    const w=walk,r=w.rooms.active
    w.waterloo.set({sky:'Clear',minute:720})
    w.update(0,true)
    w.rooms.enter()
    w.furnitureQA.advanceTo(10)
    w.rooms.enter(r)
    w.p.teleport(-392.560872,r.y,73.116903,.734633)
    w.chase.place(.734633,.52)
    w.update(0,true)
    w.furnitureQA.dirty()
    w.furnitureQA.record()
  })
  await page.keyboard.press('e')
  const flow=await live(46),clean=await live(234)
  console.log('live wash',flow,clean)
  writeFileSync(join(out,'live.json'),JSON.stringify({routine,refusal,flow,clean},null,2))
  if(!routine.state.on||refusal.trace.some(e=>e.event==='commit')||!flow.state.on||clean.dirt!==12||clean.busy)errors.push('live wash')
  const stress=await page.evaluate(async()=>{
    const w=walk,f=w.furnitureQA
    f.reset()
    w.p.teleport(-379.511470,w.rooms.active.y,81.553753,-.836163)
    w.chase.place(-.836163,.23);w.update(0,true)
    function count(){
      w.render()
      const {render,memory}=w.renderer.info
      return [render.calls,render.triangles,memory.textures]
    }
    const kit=await f.stress()
    f.showKit(false);count()
    const before=count()
    f.showKit(true)
    const during=count()
    f.reset()
    const after=count()
    return {before,kit,during,after}
  })
  console.log('stress',stress)
  writeFileSync(join(out,'stress.json'),JSON.stringify(stress))
  assert.deepEqual(stress.before,stress.after)
  assert(stress.kit.count<=32&&stress.kit.triangles<=65536)
  assert(stress.during[0]-stress.before[0]<=36&&stress.during[1]-stress.before[1]<=93760)
  if(errors.length)throw Error(errors.join('\n'))
}
