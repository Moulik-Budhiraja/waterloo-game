import assert from 'node:assert/strict'
import {extra} from './extra.mjs'

export async function ownership({page,save,near,down,up,snap,reset,advance}){
  const failures=[]
  async function run(name,fn){
    const subset=process.argv.find(o=>o.startsWith('--cases='))?.slice(8)
    if(subset&&!subset.split(',').includes(name))return
    try{await fn()}catch(e){
      save(name+'-failure',String(e.stack??e).slice(0,1200))
      failures.push(name)
      await up('w','s','Shift','Space')
    }
  }
  await run('return',async()=>{
    for(const press of [false,true]){
      const name=press?'return-space':'return'
      await reset(name,[],'F')
      await page.evaluate(()=>{
        const l=walk.bodyLab
        walk.activityTest.isolate(false)
        l.traceSteps(true,false)
        l.falls.stand()
        if(!l.falls.hit(240))throw Error('No down')
        l.advance(.25)
        if(!l.service.falls.player||walk.controllerTest.read().owner!=='physics')throw Error('Duplicate owner')
      })
      await snap(name+'-down')
      if(press){await down('Space');await up('Space')}
      for(const kind of ['brace','lift','recovered']){
        await page.evaluate(kind=>{
          const l=walk.bodyLab
          while(l.service.falls.player&&l.tick<540&&!l.trace().events.some(e=>e.kind===kind))l.advance(1/120,120)
        },kind)
        await snap(name+'-'+kind)
      }
      const path=await page.evaluate(()=>{
        const {bodyLab:l,p,controllerTest:c}=walk
        l.falls.handback()
        walk.activityTest.isolate(true)
        const events=l.trace().events.filter(e=>['down','brace','lift','recovered'].includes(e.kind))
        return {events:events.map(e=>[e.kind,e.time]),tick:l.tick,start:[p.x,p.y,p.z],
          movement:c.trace().filter(e=>e.kind==='motion').length,owner:c.read().owner}
      })
      await down('w','Shift')
      const first=await advance(1/120),end=await advance(59/120)
      await up('w','Shift')
      const distance=Math.hypot(end.d+path.start[2]-172.3,end.x+588.2-path.start[0])
      save(name,{path,first,end,distance})
      await snap(name+'-sprint')
      assert.deepEqual(path.events.map(e=>e[0]),['down','brace','lift','recovered'])
      assert.equal(path.movement,0);assert.equal(path.owner,'walker')
      near(path.events[2][1]-path.events[1][1],.4,1/120)
      near(path.events[3][1]-path.events[2][1],.55,1/120)
      assert(first.speed>0&&first.owner==='walker'&&end.gait==='running'&&!end.launches)
      near(distance,2.03)
    }
  })
  await run('aisle',async()=>{
    for(const walk of [false,true]){
      const name=walk?'moving-aisle':'moving-plate'
      const sides=walk?[-1,1].map(i=>({id:'side'+i,position:[.35*i,1.4,-1.5],half:[.05,1,1],driven:true})):[]
      await reset(name,sides,'P',undefined,true)
      await page.evaluate(ids=>{
        const l=window.walk.bodyLab,s=l.service
        for(const id of ids){
          const h=l.handle(id),state=s.read(h),[x,y,z]=state.position
          if(state.mode!=='driven'||!s.drive(h,state,{position:[x+1,y,z]},1).ok)throw Error(id)
        }
      },['plate',...sides.map(s=>s.id)])
      if(walk)await down('w')
      const middle=await advance(.5)
      await snap(name+'-middle')
      const stopped=await advance(.5)
      if(walk)await up('w')
      const end=await advance(.2)
      save(name,{middle,stopped,end})
      await snap(name+'-end')
      near(middle.x,.5);near(stopped.x,1);near(end.x,1);near(end.d,walk?1.8335:0)
      near(end.phase,walk?1.8335*Math.PI*2/1.62:0)
      assert.equal(end.contacts+end.air,0)
    }
  })
  await run('refusal',async()=>{
    await reset('pane',[{id:'pane',position:[0,1.4,-1],half:[1,1,.005]}])
    const refusal=await page.evaluate(()=>{
      const {p,controllerTest:c,bodyLab:l}=walk,{session,generation,step}=c.read()
      const h=l.handle('pane'),before=JSON.stringify([c.read(),l.service.read(h)])
      const r=c.controller.transfer({owner:'vehicle-enter-and-exit',session,generation,step,token:'pane',feet:[p.x,p.y,p.z-1],heading:0})
      return {reason:r.reason,same:before===JSON.stringify([c.read(),l.service.read(h)])}
    })
    await down('s');const back=await advance(.5);await up('s')
    save('refusal',{refusal,back})
    assert(refusal.same&&refusal.reason==='blocked');near(back.d,-.6755)
    await snap('pane-back')
  })
  await run('cost',async()=>{
    const t=await page.evaluate(async()=>{
      await walk.controllerTest.reset('F')
      return walk.controllerTest.measure(wallClock)
    })
    t.added=(t.managed.p95-t.legacy.p95)/120
    save('cost',t);near(t.managed.distance,1.351)
    assert(t.managed.steps===2520&&t.added<=.25&&t.paired.p95<=.25)
  })
  await run('rates',async()=>{
    for(const hz of [30,60,120,144]){
      await page.evaluate(()=>walk.controllerTest.reset('F'))
      await down('w');await advance(.75,hz);await up('w')
      const last=await advance(.25,hz)
      save('hz'+hz,last);near(last.d,1.351);assert.equal(last.step,120)
    }
  })
  await run('pixels',async()=>{
    for(const place of ['F','P','A']){
      await reset('pixels-'+place,[],place)
      await down('w');await advance(place==='A'?1.1:.3);await up('w')
      await advance(.25)
      await page.evaluate(async()=>{await __take.drain();walk.render()})
      await snap('pixels-'+place+'-end')
      for(const wide of [false,true]){
        const result=await page.evaluate(wide=>walk.controllerTest.compare(wide),wide)
        const key=place+(wide?'-wide':'-follow')
        save(key,result)
        if(!(result.lit>10000&&result.max<=1&&result.control<=1&&result.events===0&&
          result.disabled.every((v,i)=>v===result.reduced[i])))failures.push(key)
      }
    }
  })
  await run('repair',async()=>{
    for(const [name,d] of [['below',[0,-1,0]],['floating',[0,1,0]],['inside',[0,0,-1]]]){
      await reset(name,[],'F')
      const rejected=await page.evaluate(d=>{
        const {controllerTest:c,p,phys}=walk,old=phys.furniture
        try{
          phys.furniture=new old.constructor()
          phys.furniture.circle(p.x,p.z-1,.01,p.y,2,false).slender=true
          const valid=c.signal({candidate:[p.x+d[0],p.y+d[1],p.z+d[2]]})
          return {valid,position:c.read().feet,fault:c.trace().find(e=>e.kind==='repair')?.fault}
        }finally{phys.furniture=old}
      },d)
      const idle=await advance(1/120)
      await snap(name+'-repaired')
      await down('w');const back=await advance(.3);await up('w')
      const count=await page.evaluate(()=>walk.controllerTest.trace().filter(e=>e.kind==='repair').length)
      save(name,{rejected,idle,back,count})
      assert(!rejected.valid&&count===1&&back.launches===0)
      near(idle.d,0);near(idle.y,0);near(back.speed,1.93)
      await snap(name+'-walk')
    }
    await reset('true-fall',[],'F',[0,1,0])
    await page.evaluate(()=>{walk.p.grounded=false})
    const fall=await advance(.1)
    await snap('true-fall-air')
    const end=await advance(.6)
    await snap('true-fall-end')
    const faults=await page.evaluate(()=>walk.controllerTest.trace().filter(e=>e.kind==='repair').length)
    save('fall',{fall,end,faults})
    near(1-fall.y,.08558333);assert(fall.state==='airborne'&&end.landings===1&&!faults)
  })
  await run('live',async()=>{
    await page.evaluate(()=>walk.controllerTest.clear())
    await extra({page,save,near,down,up})
  })
  await run('tickets',async()=>{
    await reset('travel')
    const outcome=await page.evaluate(async()=>{
      const {bodyLab:l,controllerTest:c}=walk
      const destination=[-13.25,4.294641,105]
      const offer=token=>{
        const {session,generation,step}=c.read()
        return c.controller.transfer({owner:'stuck-recovery',session,generation,step,token,feet:destination,heading:-Math.PI/2,defer:true})
      }
      const old=offer('one')
      l.advance(.1)
      if(!old.ok||!old.cancel())throw Error('cancel failed '+old.reason)
      l.advance(.1)
      const retry=offer('two')
      l.advance(.1)
      if(old.commit().ok||!retry.ok)throw Error('old success took over')
      l.advance(.1)
      if(!retry.cancel())throw Error('retry displaced')
      l.advance(.1)
      const ticket=offer('three')
      await c.load(-13.25,105)
      await __take.drain()
      if(!ticket.ok||!ticket.commit().ok)throw Error('verified Arts arrival refused')
      const arrivals=c.trace().filter(e=>e.kind==='transfer').length
      const at=c.read(),late=offer('late')
      walk.chase.place(-Math.PI/2,.18)
      walk.update(0,true)
      await __take.drain()
      walk.render()
      window.oldArrival=late
      return {arrivals,feet:at.feet,contacts:at.contacts.length,late:late.ok}
    })
    save('travel',outcome)
    await snap('travel-arrived')
    assert.equal(outcome.arrivals,1);assert.equal(outcome.contacts,0);assert(outcome.late)
    const restart=await page.evaluate(async()=>{
      const {things,p}=walk
      things.stop();things.stop()
      if(walk.controllerTest)throw Error('retained controller')
      await things.restart()
      const from=[p.x,p.y,p.z],c=walk.controllerTest
      let sounds=0,late
      const tick=walk.sound.tick
      try{
        walk.sound.tick=function(...args){sounds++;return tick.apply(this,args)}
        late=window.oldArrival.commit()
      }finally{walk.sound.tick=tick;delete window.oldArrival}
      return {late,from,to:[p.x,p.y,p.z],events:c.trace().length,sounds,bound:!!walk.phys.bodies.movement}
    })
    save('restart',restart)
    assert(restart.bound&&!restart.late.ok&&!restart.events&&!restart.sounds);assert.deepEqual(restart.from,restart.to)
  })
  assert.deepEqual(failures,[])
}
