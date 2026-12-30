import assert from 'node:assert/strict'

export async function falls({page,save,snap,reset,advance,near}){
  const dt=1/120
  const plate=()=>page.evaluate(()=>{
    const result=walk.bodyLab.place({id:'plate',mode:'static',position:[0,.35,-5],
      parts:[{id:'floor',shape:{kind:'box',half:[5,.05,9]}}]})
    if(!result.ok)throw Error(result.reason)
  })
  const summary=()=>page.evaluate(()=>{
    const {bodyLab:l,p,avatar}=walk,{events,states}=l.trace(),pose=l.falls.pose()
    return {time:l.time,markers:l.falls.markers.map(m=>[m.type,m.time,m.token]),
      events:events.filter(e=>['down','interrupted','brace','recovered','low','lift','fault'].includes(e.kind))
        .map(e=>[e.kind,e.time,e.reason]),parts:states.filter(b=>b.owner.startsWith('rig/')).length,
      authority:!!avatar.body.controlled,phase:pose?.phase,supported:pose?.supported,
      x:p.x-l.origin[0],y:p.y-l.origin[1],z:p.z-l.origin[2],speed:p.speed,pace:p.pace,head:avatar.bones.Head.matrixWorld.elements[13]-l.origin[1]}
  })
  const event=(s,kind)=>s.events.find(e=>e[0]===kind)?.[1]
  const wait=kind=>page.evaluate(kind=>{
    const l=walk.bodyLab
    for(let i=0;i<600;i++){
      if(l.trace().events.some(e=>e.kind===kind))return true
      l.advance(1/120,120)
    }
    return false
  },kind)
  const input=async down=>{
    for(const key of ['w','Shift'])await page.keyboard[down?'down':'up'](key)
  }
  const close=async(name,body='player')=>snap(name,await page.evaluate(id=>{
    const l=walk.bodyLab,hip=l.service.states().find(b=>b.owner==='rig/Hips'&&b.id===id)
    const [x,y,z]=hip.position
    return [x,y+.14,z,x+1.53,y+1.25,z+1.72]
  },body))
  const hit=n=>page.evaluate(n=>{
    const {avatar,bodyLab:l}=walk
    l.falls.stand()
    const before=Object.values(avatar.bones).map(b=>b.matrixWorld.toArray())
    const accepted=l.falls.hit(n)
    const error=Math.max(...Object.values(avatar.bones).flatMap((b,i)=>b.matrixWorld.elements.map((v,j)=>Math.abs(v-before[i][j]))))
    const pose=l.falls.pose()
    return {accepted,error,bones:before.length,joints:pose?.joints,parts:pose?.parts.length,
      mass:pose?.parts.reduce((a,b)=>a+b.mass,0),capsules:l.service.states().filter(b=>b.owner==='throw-target').length}
  },n)
  await reset('F')
  save('empty',await page.evaluate(()=>{
    const ms=[]
    for(let i=0;i<21;i++){
      const start=wallClock()
      for(let j=0;j<30;j++)walk.update(1/60)
      if(i)ms.push((wallClock()-start)/30)
    }
    ms.sort((a,b)=>a-b)
    return {median:ms[9],p95:ms[18],tick:walk.bodyLab.tick}
  }))
  await reset('F')
  const initial=await hit(240)
  save('9-handoff',initial)
  assert(initial.accepted&&initial.error<.001&&initial.bones===17&&initial.joints===14&&initial.parts===15&&initial.capsules===0)
  near(initial.mass,75)
  save('9-active',await page.evaluate(()=>{
    const ms=[],l=walk.bodyLab
    for(let i=0;i<15;i++){
      const start=wallClock();walk.update(1/60)
      if(i)ms.push(wallClock()-start)
    }
    ms.sort((a,b)=>a-b)
    return {median:ms[6],p95:ms[13],tick:l.tick,elapsed:l.time}
  }))
  await snap('fall-follow','normal')
  await close('fall-close');await snap('fall-context','wide')
  await advance(.175,120)
  await close('fall-late')
  save('9-support',await page.evaluate(()=>{
    const l=walk.bodyLab
    for(let i=0;i<130;i++){
      const contact=l.trace().events.find(e=>e.kind==='support'&&
        ['rig/Spine','rig/Hips'].includes(e.a.owner)&&e.b.owner==='world')
      if(contact)return {time:contact.time,body:contact.a.owner,part:contact.parts[0][1]}
      l.advance(1/120,120)
    }
    return null
  }))
  await close('touch')
  assert(await wait('brace'))
  await input(true)
  try{
    await snap('rest-follow','normal');await close('settled')
    await advance(.25)
    await close('plant')
    await advance(.15)
    await close('lift')
    const plants=await page.evaluate(()=>{
      const l=walk.bodyLab
      return l.falls.pose().plants.map(({name,point})=>[name,...point.map((x,i)=>x-l.origin[i])])
    })
    save('9-plants',plants)
    assert.deepEqual(plants.map(p=>p[0]),['palmL','palmR','ballL','ballR'])
    await advance(.55)
    const end=await summary()
    save('9-return',end)
    assert.equal(end.events.filter(e=>e[0]==='down').length,1)
    near(event(end,'lift')-event(end,'brace'),.4,dt)
    near(event(end,'recovered')-event(end,'brace'),.95,dt)
    assert(!end.authority&&end.parts===0)
    await advance(dt,120)
    const first=await summary()
    await advance(.5-dt)
    const full=await summary()
    save('9-sprint',{first:first.z-end.z,distance:end.z-full.z,speed:full.speed})
    assert(first.z<end.z&&full.speed>5.5&&full.pace===Infinity)
    await snap('running','normal')
  }finally{await input(false)}
  for(const n of [239.25,240.75]){
    await reset('F')
    const status=await hit(n)
    await advance(dt,120)
    save('9-'+n,{...status,after:await summary()})
    assert.equal(status.accepted,n>240)
  }
  for(const speed of [9,25]){
    await reset('F');await plate()
    await page.evaluate(speed=>{
      const {city,crowd,bodyLab:l}=walk
      const car=l.place({id:'driver',car:'player',family:0,position:[0,.4,-2],yaw:0,speed})
      if(!car.ok||!l.resident(0,-6,.4))throw Error('invalid fixture')
      const original=city.state.incident,nearby=crowd.selected
      window.incidents=[]
      city.state.incident=function(...args){
        incidents.push([args[0],args[3]])
        return original.apply(this,args)
      }
      crowd.selected=[]
      window.restore=()=>{city.state.incident=original;crowd.selected=nearby}
      for(let i=0;i<100&&!incidents.length;i++)l.advance(1/120,120)
      l.cars.input(0,0,true)
      if(speed===25){
        const h=l.handle('driver'),state=l.service.read(h)
        l.service.impulseAt(h,state.position,state.velocity.map(x=>-x*state.mass))
      }
    },speed)
    const collision=()=>page.evaluate(()=>{
      const l=walk.bodyLab,{events,states}=l.trace(),r=walk.crowd.encounters.active.get(321)
      const impact=events.find(e=>e.kind==='impact'&&e.a.owner==='cars'&&e.b?.id==='321')
      const parts=states.filter(b=>b.id==='321')
      const rig=l.service.throws.targets.residents[0].actor.person.body
      return {t:l.time,incidents,mode:r?.mode,until:r?.until,impact:r?.impact,crash:!!r?.crash,
        fatal:r?.fatal,hit:impact&&[impact.time,impact.closing,impact.parts,impact.impulse],
        down:events.filter(e=>e.kind==='down').length,
        support:events.find(e=>e.kind==='support'&&[e.a,e.b].some(b=>b?.id==='321')&&
          [e.a,e.b].some(b=>b?.owner==='world'||b?.id==='plate'))?.time,
        returned:events.find(e=>e.kind==='recovered')?.time,
        faults:events.filter(e=>e.kind==='fault').length,parts:parts.length,
        angular:Math.max(0,...parts.map(b=>Math.hypot(...b.spin))),
        asleep:parts.filter(b=>b.mode==='sleeping').length,
        moving:l.time>=29?parts.map(b=>[b.owner,Math.hypot(...b.velocity),Math.hypot(...b.spin),b.support?.part]):undefined,
        error:l.service.pose(rig)?.error,
        pelvis:parts.find(b=>b.owner==='rig/Hips')?.position.map((v,i)=>v-l.origin[i])}
    })
    try{
      const impact=await collision()
      save('10-hit-'+speed,impact)
      assert(impact.hit&&impact.incidents.length===1&&impact.down===1&&impact.parts===15&&!impact.crash)
      assert.equal(impact.fatal,speed===25)
      if(speed===9)near(impact.until-impact.impact,3+.81*impact.hit[1],.01)
      await advance(.18)
      const launched=await collision()
      save('10-motion-'+speed,launched)
      assert(launched.angular>0&&Number.isFinite(launched.angular)&&launched.error<.01)
      await snap('car-'+speed,'wide');await close('resident-'+speed,'321')
      await advance(2)
      save('10-ground-'+speed,await collision())
      await snap('ground-'+speed,'wide')
      // All support deadlines and the initial tumble have been recorded.
      // Keep transitions through 30 s, without retaining thousands of skins.
      await page.evaluate(()=>walk.bodyLab.traceSteps(true,false))
      await advance((speed===9?impact.until+2:30)-launched.t-2,60)
      const final=await collision()
      save('10-result-'+speed,final)
      assert.equal(final.faults,0)
      assert.equal(final.incidents.length,1)
      assert.equal(final.down,1);assert(final.support!==undefined)
      if(speed===9)assert(final.returned&&final.mode==='return'&&final.parts===0)
      else assert(!final.returned&&final.mode==='down'&&final.parts===15)
    }finally{await page.evaluate(()=>restore())}
  }
  for(const mode of ['up','down','reimpact','ceiling']){
    await reset('F');await plate()
    await page.evaluate(mode=>{
      const l=walk.bodyLab
      if(mode==='ceiling'){
        const placed=l.place({id:'ceiling',mode:'static',position:[0,1.35,-5],parts:[{id:'top',shape:{kind:'box',half:[5,.05,9]}}]})
        if(!placed.ok)throw Error(placed.reason)
      }
      l.falls.settle(mode==='up')
    },mode)
    await advance(.2)
    const start=await summary()
    save('11-start-'+mode,start)
    if(mode!=='ceiling')near(event(start,'brace'),.2,dt)
    if(mode==='reimpact'){
      await advance(.1)
      assert(await page.evaluate(()=>walk.bodyLab.falls.hit(240)&&!walk.bodyLab.falls.stale()))
      await advance(3.4)
      const end=await summary()
      save('11-interrupted',end)
      assert(end.events.filter(e=>e[0]==='interrupted').length===1&&end.markers.filter(m=>m[0]==='returned').length===1)
    }else if(mode==='ceiling'){
      await advance(2.3)
      await input(true)
      try{
        const before=await summary()
        await advance(.5)
        const low=await summary()
        save('11-low',low)
        await snap('low',await page.evaluate(()=>{
          const {p,bodyLab:l}=walk,y=l.origin[1]
          return [p.x,y+.65,p.z,p.x+1.9,y+.96,p.z+.44]
        }))
        assert(low.z<before.z&&low.head<1.3&&low.phase==='low')
        await advance(.1)
        await page.evaluate(()=>{const l=walk.bodyLab;l.command(3.1,{id:'ceiling',kind:'remove'})})
        await advance(.275,120)
        await close('expanding')
        await advance(.275,120)
        const end=await summary()
        save('11-expanded',end)
        assert(!end.authority&&event(end,'recovered')<=3.65+.000001)
        near(end.speed,5.8,.01)
      }finally{await input(false)}
    }else{
      await snap('brace-'+mode,'wide')
      await advance(.1);await close('roll-'+mode)
      await advance(.16);await close('plant-'+mode)
      await advance(.69)
      const end=await summary()
      save('11-end-'+mode,end)
      near(event(end,'recovered'),1.15,dt)
      await snap('end-'+mode,'normal')
    }
  }
  for(const [height,exact,ride] of [[1.4,false,false],[1.6,false,false],[1.5,true,false],[1.5,true,true]]){
    await reset('F')
    const incoming=await page.evaluate(([height,exact,ride])=>{
      const l=walk.bodyLab,p=walk.p
      l.falls.drop(height,exact,ride)
      for(let i=0;i<90;i++){
        const v=p.vy-15.8/120
        l.advance(1/120,120)
        if(p.grounded||p.swimming||p.vy===0||l.service.falls.player)return v
      }
    },[height,exact,ride])
    await advance(3.35)
    const end=await summary()
    save('12-'+height+(ride?'-riding':''),{incoming,end})
    assert.equal(end.events.filter(e=>e[0]==='down').length,+(height>=1.5&&!ride))
    assert(!end.authority&&end.pace===Infinity)
  }
  // Repeat outside isolation, including live schedules, animation and input.
  await reset('F')
  await page.evaluate(()=>{walk.bodyLab.clear();walk.controls.clear()})
  await input(true)
  try{
    const real=await page.evaluate(()=>{
      const {phys,p,avatar}=walk
      const s=phys.bodies,h=s.bindRig(avatar)
      window.fallEvents=[]
      window.stopFallTrace=s.on('*',e=>{
        if(e.a.id==='player'&&['down','recovered'].includes(e.kind))fallEvents.push(e.kind)
      })
      if(!h||!s.knockDown(h,[240,0,0]))throw Error('no live takeover')
      return {tick:s.tick,x:p.x,z:p.z}
    })
    const moved=await page.evaluate(()=>{
      const {phys,p,avatar}=walk,s=phys.bodies
      let n=0
      while(n++<260&&avatar.body.controlled)walk.update(1/60)
      const z=p.z
      for(let i=0;i<30;i++)walk.update(1/60)
      stopFallTrace()
      return {events:fallEvents,authority:!!avatar.body.controlled,tick:s.tick,first:n,keys:[...walk.controls.keys],status:walk.controls.activity.read().status,distance:z-p.z,speed:p.speed,pace:p.pace}
    })
    save('live',{real,moved})
    assert.deepEqual(moved.events,['down','recovered'])
    assert(!moved.authority&&moved.distance>1.5&&moved.speed>5.5)
  }finally{await input(false)}
  await reset('P')
  const travel=await page.evaluate(()=>{
    const l=walk.bodyLab
    l.falls.stand();l.falls.hit(240);l.advance(.1)
    return !!walk.avatar.body.controlled
  })
  assert(travel)
  await reset('F')
  const clean=await page.evaluate(()=>!walk.avatar.body.controlled&&walk.bodyLab.service.states().length===0)
  save('travel',clean);assert(clean)
  if(process.argv.includes('--profile')){
    const batches=[]
    for(let i=0;i<21;i++){
      await reset('F')
      assert((await hit(240)).accepted)
      const measured=await page.evaluate(()=>{
        const start=wallClock()
        for(let j=0;j<30;j++)walk.update(1/60)
        return {ms:(wallClock()-start)/30,tick:walk.bodyLab.tick,active:!!walk.avatar.body.controlled}
      })
      assert(measured.active&&measured.tick===60)
      if(i)batches.push(measured.ms)
    }
    batches.sort((a,b)=>a-b)
    save('profile-one-fall',{median:batches[9],p95:batches[18],batches})
  }
}
