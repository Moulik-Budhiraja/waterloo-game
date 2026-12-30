import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
export async function verifyWork(page,out,errors){
  const traces={}
  async function run(kind,mode='key',variant='normal'){
    const name=[kind,mode,variant].join('-'),events=traces[name]=[]
    const resident=mode==='resident',upper=kind==='upper',store=['upper','fridge','drawer','cupboard'].includes(kind)
    await page.evaluate(async({kind,resident,upper,variant})=>{
      const w=walk,f=w.furnitureQA
      f.reset()
      w.p.teleport(upper?-392.560872:-379.511470,w.rooms.active.y,upper?73.116903:81.553753,upper?.734633:-.836163)
      w.chase.place(w.p.heading,upper?.52:.23);w.update(0,true)
      await f.stage(kind,variant==='empty')
      if(resident)f.actor()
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
    const d=Math.hypot(start.x-start.stance.x,start.z-start.stance.z)
    const H=250+Math.max(300,Math.ceil(d*1000/1.28-1e-9))
    const began=await down(100)
    assert(began.busy,'no begin')
    if(variant==='stale'){await at(H-1);await page.evaluate(()=>walk.furnitureQA.fault('stale'))}
    const hit=await at(H,true)
    console.log('hit',hit.trace.map(e=>[e.event,e.time,e.detail]))
    if(variant==='stale'){assert(!hit.state.on&&!hit.state.channel&&!hit.busy);return}
    assert(hit.trace.some(e=>e.event==='contact'&&e.time===H))
    if(store){
      const half=await at(H+200,true)
      assert.equal(half.state.fraction,.5)
      assert(!half.accessible)
      if(kind==='fridge')assert(half.lit)
      if(variant==='stop')await page.evaluate(()=>walk.furnitureQA.obstacle('stop'))
      const end=await at(H+400,true),finish=await at(H+700,true)
      assert.equal(end.state.fraction,variant==='stop'?.5:1)
      assert(!finish.busy)
      assert.equal(!!end.accessible,variant!=='stop')
      if(variant!=='stop')assert.equal(finish.trace.filter(e=>e.event==='finish'&&e.time===H+700).length,1)
      if(variant==='stop'){await at(H+850);await page.evaluate(()=>walk.furnitureQA.obstacle('open'))}
      const t=H+950
      assert((await down(t)).busy,'retry refused')
      await at(t+450,true)
      const result=await at(t+(variant==='stop'?650:850),true)
      assert.equal(result.state.fraction,variant==='stop'?1:0)
      assert.equal(start.id,result.id)
      if(kind==='fridge')assert.equal(result.lit,variant==='stop')
      assert(!(await at(t+1150,true)).busy)
    }else if(kind==='stove'){
      assert(hit.state.on)
      const raised=await at(H+480,true),lower=await at(H+1440,true)
      if(variant!=='empty')assert(raised.bowl>lower.bowl+.2)
      assert.notEqual((await at(H+4319)).food,'meal')
      if(variant==='cut')await page.evaluate(()=>walk.furnitureQA.supply(false))
      if(variant==='cancel')await page.keyboard.down('w')
      const meal=await at(H+4320,true)
      if(variant==='cancel')await page.keyboard.up('w')
      assert.equal(meal.food,variant==='normal'?'meal':variant==='empty'?undefined:'ingredient')
      assert.equal(meal.state.on,variant!=='cut')
      assert.equal(meal.steam,variant==='normal')
      assert.equal(meal.trace.filter(e=>e.event==='mealReady').length,variant==='normal'?1:0)
      assert(!(await at(H+4470,true)).busy)
    }else{
      const tv=kind==='tv'
      assert(tv?hit.state.channel===1:hit.state.on)
      if(variant==='cut'){
        await at(600);await page.evaluate(()=>walk.furnitureQA.supply(false));await at(601,true)
        await at(900);await page.evaluate(()=>walk.furnitureQA.supply(true))
        const final=await at(901,true)
        assert(tv?!final.state.channel:final.state.on&&final.lit)
        return
      }
      await at(H+150,true)
      for(const t of [1000,1900]){
        assert((await down(t)).busy)
        const s=await at(t+450,true)
        assert(tv?s.state.channel===(t===1000?2:0):s.state.on===(t===1900))
        if(tv)assert.equal(s.trace.filter(e=>e.event==='sound').length,t===1000?2:3)
        else assert.equal(s.lit,s.state.on)
        await at(t+600,true)
      }
    }
  }
  async function verify(...args){
    try{await run(...args)}catch(e){errors.push(args.join('/')+' '+e.message);console.error(args,e.message);await page.keyboard.up('e');await page.keyboard.up('w')}
  }
  const kinds=['fridge','drawer','cupboard','upper','tv','switch','stove']
  for(const k of kinds)await verify(k)
  if(!process.env.QUICK){
    for(const mode of ['touch','resident'])for(const k of kinds)await verify(k,mode)
    for(const k of kinds.slice(0,4))await verify(k,'key','stop')
    for(const k of ['tv','switch'])for(const v of ['cut','stale'])await verify(k,'key',v)
    for(const v of ['cut','cancel','empty'])await verify('stove','key',v)
  }
  // Run the normal update loop, including the controller, camera and other
  // systems, independently of the frozen marker samples above.
  for(const kind of ['tv','fridge','stove']){
    const before=await page.evaluate(async kind=>{
      const w=walk,f=w.furnitureQA
      f.reset()
      w.p.teleport(-379.51147,w.rooms.active.y,81.553753,-.836163)
      w.chase.place(-.836163,.23);w.update(0,true)
      await f.stage(kind)
      f.record()
      return f.snapshot()
    },kind)
    await page.keyboard.press('e')
    const after=await page.evaluate(n=>{
      for(let i=0;i<n;i++)walk.update(.01)
      return walk.furnitureQA.snapshot()
    },kind==='stove'?506:130)
    writeFileSync(join(out,'live-'+kind+'.json'),JSON.stringify({before,after},null,2))
    console.log('live',kind,before.winner,after.state,after.food,after.trace.map(e=>e.event))
    if(!(kind==='tv'?after.state.channel===1:kind==='fridge'?after.state.fraction===1:after.food==='meal'))errors.push('live '+kind)
  }
  const transfer=[]
  const sample=async(ms,contents=false)=>{
    const s=await page.evaluate(({ms,contents})=>{
      const f=walk.furnitureQA
      f.advanceTo(ms);f.record(contents)
      return f.snapshot()
    },{ms,contents})
    transfer.push(s)
    writeFileSync(join(out,'transfer.json'),JSON.stringify(transfer,null,2))
    console.log('transfer',ms,s.winner,s.primary,s.food,s.held,s.trace.at(-1)?.event)
    return s
  }
  await page.evaluate(async()=>{
    const w=walk,f=w.furnitureQA
    f.reset()
    w.p.teleport(-379.51147,w.rooms.active.y,81.553753,-.836163)
    w.chase.place(-.836163,.23);w.update(0,true)
    await f.stage('fridge')
  })
  const first=await sample(100)
  await page.keyboard.press('e')
  await sample(1400,true)
  await page.keyboard.press('e')
  const carried=await sample(2100)
  if(carried.held===first.id){
    await page.evaluate(()=>walk.furnitureQA.nextRange())
    await sample(2200,true)
    await page.mouse.click(480,270)
    const placed=await sample(3250)
    if(placed.id!==first.id)errors.push('primary placement')
    else{
      await page.keyboard.press('e')
      const hot=await sample(8400)
      if(hot.food!=='meal'||hot.held)errors.push('cook after placement')
    }
  }else errors.push('shelf pickup')
  if(errors.length)throw Error(errors.join('\n'))
}
