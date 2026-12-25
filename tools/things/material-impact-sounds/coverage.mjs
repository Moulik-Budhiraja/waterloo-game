import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {equipProduct} from '../physics-and-ragdoll/throws.mjs'
import {matrix} from './matrix.mjs'

export async function coverage(page,mode,out,result){
  const save=(name,data)=>writeFileSync(resolve(out,name),data)
  const picture=async name=>{
    const url=await page.evaluate(view=>walk.bodyLab.record(view),name.endsWith('Wide')?'wide':'normal')
    save(name+'.jpg',Buffer.from(url.split(',')[1],'base64'))
  }
  const origin=await page.evaluate(()=>walk.impactLab.reset('empty'))
  const state=result.cases[mode]={origin}
  const trace=()=>page.evaluate(()=>walk.impactLab.trace())
  const admitted=async()=> (await trace()).filter(e=>e.phase==='admitted')
  const near=(a,b)=>assert(Math.abs(a-b)<.0001,a+' vs '+b)
  if(mode==='throw'||mode==='silent'){
    const held=await equipProduct(page)
    assert(held.visible)
    await page.evaluate(silent=>{
      if(silent)walk.sound.service.gate(false)
      const t=walk.bodyLab.service.throws.reserve()
      t.cancel()
      if(t.release()||!walk.life.hands.held.visible||walk.bodyLab.service.throws.save().objects.length)throw Error('cancel')
    },mode==='silent')
    await picture(mode+'Held')
    await page.keyboard.down('t')
    const sample=()=>page.evaluate(()=>{
      const l=walk.bodyLab
      return {objects:l.service.throws.save().objects,held:!!walk.life.hands.held?.visible,
        item:!!walk.city.state.data.item,product:!!walk.life.product,releases:l.trace().events.filter(e=>e.kind==='release').length,
        hits:walk.crowd.encounters.active.get(321)?.hits??0}
    })
    state.initial=await sample()
    state.initial.objects[0].velocity.forEach((v,i)=>near(v,[0,2.46,-9][i]))
    for(let i=0;i<=30;i++){
      if(i===3)await page.keyboard.down('t')
      if(i===6)await page.keyboard.up('t')
      if(i)await page.evaluate(()=>walk.bodyLab.advance(1/30,60))
      if([0,6,23,24,30].includes(i))for(const v of ['Normal','Wide'])await picture(mode+i+v)
    }
    state.final=await sample()
    for(const s of [state.initial,state.final]){
      assert.equal(s.objects.length,1);assert.equal(s.releases,1)
      assert(!s.held&&!s.item&&!s.product&&!s.hits)
    }
    state.impacts=await page.evaluate(()=>walk.bodyLab.trace().events.filter(e=>e.kind==='impact'))
    if(mode==='silent')await page.evaluate(()=>{walk.sound.service.gate(true);walk.impactLab.service.flush()})
    state.starts=await admitted()
    console.log(state.impacts.map(e=>[e.step,e.time,e.energy]),state.starts.map(e=>e.pair))
    if(mode==='silent'){
      assert.equal(state.starts.length,0)
      if(result.cases.throw)for(const key of ['initial','final','impacts'])assert.deepEqual(state[key],result.cases.throw[key])
    }else{
      assert.equal(state.starts.length,1)
      const [hit]=state.starts,[e]=state.impacts
      assert.deepEqual(hit.pair,['paper','soil']);assert.equal(hit.time,e.time)
      near(hit.gain,(e.energy/64)**.25)
    }
    return
  }
  if(mode==='costOff'||mode==='costOn'){
    // Reset the entire seeded city in a fresh page of the same browser.
    // bodyLab.reset alone leaves ambient traffic 11.5 seconds farther along.
    const connected=mode==='costOn'
    const data=await page.evaluate(async connected=>{
      const lab=walk.impactLab,l=walk.bodyLab
      await lab.reset('A',138,['glass','concrete'])
      if(!connected)lab.disconnect()
      l.advance(.3)
      const draws=[]
      for(const view of ['normal','wide']){
        l.record(view)
        const {calls,triangles}=walk.info()
        draws.push([calls,triangles])
      }
      l.advance(.7)
      const ms=[]
      for(let i=0;i<21;i++){
        const t=wallClock()
        for(let j=0;j<30;j++)walk.update(1/60)
        if(i)ms.push((wallClock()-t)/30)
      }
      ms.sort((a,b)=>a-b)
      return {draws,ms,median:ms[9],p95:ms[18],tick:l.tick}
    },connected)
    console.log(data)
    assert.equal(data.tick,1380)
    Object.assign(state,data)
    if(connected){
      assert.deepEqual(data.draws,result.cases.costOff.draws)
      assert(data.p95-result.cases.costOff.p95<=.5)
    }
    return
  }
  await picture(mode+'Wide')
  if(mode==='matrix'){Object.assign(state,await page.evaluate(matrix));console.log(state.count,state.distinct);return}
  if(mode==='ports'){
    for(const owner of ['breakage-and-debris',...result.consumers]){
      state[owner]=await page.evaluate(async owner=>{
        const lab=walk.impactLab,l=walk.bodyLab,s=lab.service
        const [x,y,z]=await lab.reset('A',138,['glass','concrete'])
        const p=s.register(owner,1)
        l.advance(.25)
        const e=l.trace().events.find(e=>e.kind==='impact')
        const mirror=id=>p.forward({kind:'impact',id,event:e,material:id==='A'?'glass':'concrete'})
        const sides=[mirror('A'),mirror('B')]
        l.advance(.25)
        mirror('B');mirror('A')
        l.advance(.5)
        const r={serial:1,actor:'shard',pair:'ground',parts:['piece','top'],materials:['glass','concrete'],
          point:{x:x-.2,y:y+1,z:z-3},normal:[1,0,0],level:0,mass:.5,closing:2,time:1}
        if(!p.hit(r).ok)throw Error('fragment')
        s.flush();l.advance(.1)
        if(p.hit({...r,time:1.1}).ok)throw Error('duplicate')
        l.advance(.9)
        const hits=()=>lab.trace().filter(e=>e.phase==='admitted')
        const before=hits()
        p.dispose();p.dispose()
        await lab.reset('A',138,['glass','concrete'])
        if(p.hit({...r,serial:2}).ok)throw Error('stale')
        l.advance(.5)
        return {sides,before,after:hits()}
      },owner)
      const {sides,before,after}=state[owner]
      assert.deepEqual(sides.map(s=>s.side).sort(),[0,1])
      assert.deepEqual(before.map(e=>e.energy),[8,1]);near(before[1].gain,.35355)
      assert.deepEqual(after.map(e=>e.energy),[8])
    }
    return
  }
  if(mode==='examples'){
    await picture('examplesNormal')
    state.events=await page.evaluate(()=>{
      const l=walk.impactLab,s=l.service,p=s.register('examples',1),[x,y,z]=walk.bodyLab.origin
      const h={owner:'examples',id:'actor',generation:1}
      function hit(time,mass,closing,a,b,part){
        l.clock(time)
        const r=p.hit({time,serial:time+1,actor:'actor',pair:'other',parts:[part,'base'],materials:[a,b],
          point:{x:x-.2,y:y+1,z:z-3},level:0,normal:[1,0,0],mass,closing})
        if(!r.ok)throw Error(r.reason)
        s.flush()
      }
      hit(0,.2,2,'hard','concrete','phone-case')
      hit(1,.5,8,'hard','concrete','bottle')
      hit(2,2,2,'hard','plastic','sole')
      hit(3,32,5,'flesh','sheet','coat')
      hit(4,.2,2,'unknown-finish','concrete','case')
      const off=s.bind(h,'case',1,'plastic')
      s.bind(h,'case',2,'pipe');off()
      hit(5,.2,2,'hard','concrete','case')
      hit(6,.2,2,'wall','concrete','screen')
      return l.trace().filter(e=>e.phase==='admitted')
    })
    console.log(state.events.map(e=>[e.pair,e.gain]))
    assert.deepEqual(state.events.map(e=>e.pair[0]),['plastic','glass','rubber','fabric','concrete','pipe','glass'])
    assert(state.events[4].inferred[0]&&state.events[4].raw[0]==='unknown-finish')
    for(const [i,g] of [.28117,.70711,.5,1,.28117,.28117,.28117].entries())near(state.events[i].gain,g)
    for(const side of [undefined,0,1]){
      const pcm=await page.evaluate(i=>walk.impactLab.dry(i),side)
      assert(pcm.every(Number.isFinite))
      save('examples'+(side??'Pair')+'.f32',new Float32Array(pcm))
    }
    return
  }
  assert.equal(mode,'burst')
  for(const closed of [false,true]){
    const data=await page.evaluate(async closed=>{
      const l=walk.impactLab,s=l.service,a=walk.sound.service
      const [x,y,z]=await l.reset('empty')
      const p=s.register('burst',1)
      if(closed)a.gate(false)
      const start=walk.sound.engine.ctx.currentTime
      for(let i=0;i<100;i++)p.hit({serial:i+1,actor:String(i).padStart(3,'0'),pair:'floor',parts:['ball','top'],
        materials:['glass','concrete'],point:{x:x-.2,y:y+1,z:z-3},normal:[1,0,0],level:0,mass:1,closing:4,time:0})
      s.flush()
      return {start,voices:s.voices,bytes:l.bytes(),stats:a.stats()}
    },closed)
    await page.waitForFunction(t=>walk.sound.engine.ctx.currentTime>=t+1,data.start)
    Object.assign(data,await page.evaluate(async()=>{
      const l=walk.impactLab
      walk.sound.service.gate(true);l.service.flush()
      const voices=l.service.voices,trace=l.trace()
      await l.reset('empty')
      return {voicesAfter:voices,resetBytes:l.bytes(),starts:trace.filter(e=>e.phase==='admitted').map(e=>JSON.parse(e.key)[1]),
        drops:trace.filter(e=>e.reason==='rank or range').length,
        files:performance.getEntriesByType('resource').map(r=>r.name).filter(n=>/\.(wav|opus|mp3|ogg)/.test(n))}
    }))
    console.log(data)
    assert.equal(data.drops,88);assert.equal(data.voicesAfter,0);assert.equal(data.resetBytes,0)
    assert(data.voices<=12&&data.bytes+9600<=4000000)
    assert.deepEqual(data.starts.sort(),Array.from({length:closed?0:12},(_,i)=>String(i).padStart(3,'0')))
    state[closed]=data
  }
}
