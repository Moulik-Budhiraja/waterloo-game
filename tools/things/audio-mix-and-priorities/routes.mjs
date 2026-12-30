import assert from 'node:assert/strict'

// Input edges from the dated spec replay, using the live owners and listener.
export async function porter({page,pose,O,report,snap}){
  await pose(O)
  await page.evaluate(()=>{
    window.original=walk.sound.engine
    window.frame=0
    window.attacks=[]
    window.unwatch=walk.sound.service.observe(c=>{
      if(c.phase==='start'&&['foot','tone-184'].includes(c.kind))attacks.push([frame,c.kind])
    })
  })
  report.frames=[]
  const movie=async i=>{
    await page.evaluate(i=>{window.frame=i},i)
    if(i===1||i===55)await page.keyboard.down('w')
    if(i===36||i===74)await page.keyboard.up('w')
    if(i===38||i===76){
      await page.evaluate(()=>document.exitPointerLock())
      await page.waitForFunction(()=>!document.pointerLockElement)
      await page.locator('#audio').hover()
    }
    if(i===39||i===77)await page.mouse.down()
    if(i===41||i===79)await page.mouse.up()
    if(i===42||i===83)await page.waitForFunction(()=>walk.sound.engine.ctx.state==='suspended')
    if(i===54)await pose(O)
    if(i===82)await page.keyboard.press('m')
    if(i===84){await page.click('#settings-open');await page.click('#settings-tab-accessibility')}
    if(i===85)await page.focus('#settings-settings-menu-subtitle-size')
    if(i===86)await page.keyboard.press('ArrowRight')
    if(i===87||i===89)await page.keyboard.press('Escape')
    if(i===79||i===90)await page.waitForFunction(()=>walk.sound.engine.ctx.state==='running')
    const row=await page.evaluate(async i=>{
      const w=walk,e=w.sound.engine
      if(i&&i<82&&i!==54){w.update(1/30);await w.rooms.active?.ready}
      w.render()
      return {i,mask:w.mixQA.levels().mask,room:w.rooms.active?.level,on:w.sound.enabled,active:e.active,state:e.ctx.state,steps:e.footsteps,
        same:original===e,map:!document.querySelector('#overlay').hidden,settings:!document.querySelector('#settings-page').hidden,
        range:document.querySelector('#settings-settings-menu-subtitle-size').value}
    },i)
    report.frames.push(row)
    if(i===17||i===71)await snap('porter-'+i)
  }
  for(let i=0;i<=91;i++)await movie(i)
  report.starts=await page.evaluate(()=>{unwatch();return attacks})

  console.log('Porter',report.starts)
  assert.deepEqual(report.starts,[[15,'foot'],[17,'tone-184'],[28,'foot']])
  assert(report.frames.every(r=>r.same))
  assert.equal(report.frames[71].room,2)
  assert.equal(report.frames[71].on,false)
  assert(report.frames[82].map&&!report.frames[82].active&&report.frames[84].settings)
  assert.equal(report.frames[86].range,'1.25')
  assert(report.frames[90].active&&!report.frames[90].map)

  for(const r of report.frames)assert.equal(r.mask,(r.room?1:0)|(r.map?32:0))
  assert(report.frames[87].map&&!report.frames[87].active)
  await pose(O)
  await page.evaluate(()=>{walk.audioQA.record()})
  await page.keyboard.down('w');await page.evaluate(()=>walk.mixQA.step(1/30));await page.keyboard.up('w')
  await page.evaluate(()=>{for(let i=0;i<15;i++)walk.update(1/30);walk.render()})
  assert(await page.evaluate(()=>!walk.rooms.active&&!walk.audioQA.trace().some(e=>e.kind==='tone-184')))
}

export async function routes({page,pose,O,P,report,snap}){
  await pose(P)
  await page.evaluate(async()=>{
    const w=walk,r=w.rooms.active
    w.p.teleport(r.lift.x,r.y,r.lift.z,r.lift.angle)
    w.chase.place(r.lift.angle,.063);await r.ready;w.update(0,true);w.render()
    w.audioQA.record()
  })
  await page.keyboard.press('e')
  assert.equal(await page.evaluate(()=>walk.mixQA.levels().mask),17)
  await page.keyboard.press('Escape')
  assert.equal(await page.evaluate(()=>walk.mixQA.levels().mask),1)
  await page.evaluate(()=>walk.mixQA.step(.04))
  await page.click('#act')
  await page.waitForSelector('#lift',{timeout:2000})
  await page.keyboard.press('3')
  await page.waitForFunction(()=>walk.audioQA.trace().some(e=>e.kind==='tone-784'&&e.phase==='start'),null,{timeout:2000})
  report.lift=await page.evaluate(async()=>{
    await walk.rooms.active.ready
    return [walk.rooms.active.level,walk.mixQA.levels().mask,...walk.audioQA.trace().filter(e=>e.phase==='start'&&e.kind?.startsWith('tone-')).map(e=>e.kind)]
  })
  assert.deepEqual(report.lift,[3,1,'tone-659','tone-784'])
  async function sequence(name,last,action){
    const rows=report[name]=[]
    for(let i=0;i<=last;i++){
      if(i===0){
        await page.evaluate(()=>{window.fixedCamera=walk.mixQA.pair('fixed');walk.render()})
        await snap(name+'-fixed')
        await page.evaluate(()=>{fixedCamera();walk.render()})
      }
      const event=await action(i)
      const row=await page.evaluate(i=>{
        const w=walk,p=w.p
        if(i)w.step(.04)
        const {blocked,wet,x,y,z}=w.info()
        const {mask,factors}=w.mixQA.levels()
        return {mask,radio:factors.buses.radio.policy,x,y,z,blocked,wet,ear:w.sound.service.pose.ear.y,swimming:p.swimming,dive:p.dive,
          car:!!w.city.drive.car,exiting:!!w.cabins.exiting,menu:w.controls.activity.read().focus?.owner,
          busy:w.phoneQA.route.busy('player'),speech:w.sound.service.activeCues().filter(e=>e.bus==='speech').length}
      },i)
      rows.push({i,event,...row})
      if(i===0||name==='water'&&i===76||name==='car'&&[1,5,41].includes(i))await snap(name+'-'+i)
    }

    console.log(name,rows.filter((r,i)=>!i||r.event||['swimming','car','busy','exiting','menu'].some(k=>r[k]!==rows[i-1][k])||
      (r.ear< -6.267)!==(rows[i-1].ear< -6.267)).map(r=>[r.i,r.mask,r.event]))
    return rows
  }
  await pose(O)
  await sequence('call',6,async i=>page.evaluate(i=>{
    const q=walk.phoneQA,r=q.route
    if(i===1){
      r.endpoint(q.first,{open:true})
      window.dial={actor:'player',device:q.phone.status().id,target:q.first,event:'mix',channel:'call'}
      window.h=r.admit(dial)
      return typeof h==='string'?h:'reserved'
    }
    if(i===2)return 'answered '+r.complete(h)
    if(i===3){r.endpoint(q.first,{powered:false});return 'lost'}
    if(i===4){r.endpoint(q.first,{powered:true});return 'stale '+r.complete(h)}
    if(i===5){window.h=r.admit({...dial,event:'again'});return 'new '+r.complete(h)}
    if(i===6)return 'release '+r.release(h)
  },i))
  assert.deepEqual(report.call.map(r=>r.busy),[false,true,true,false,false,true,false])
  assert.deepEqual(report.call.slice(1).map(r=>r.event),['reserved','answered true','lost','stale false','new true','release true'])
  assert.deepEqual(report.call.map(r=>r.mask),[0,0,4,0,0,4,0])
  assert.deepEqual(report.call.map(r=>r.radio),[1,1,.5,1,1,.5,1])
  // No movement ticks. A call which drops while the map is up must not
  // restore its radio attenuation when the gate reopens.
  report.pausedCall=await page.evaluate(()=>{
    const r=walk.phoneQA.route,s=walk.sound,read=()=>walk.mixQA.levels().mask
    const h=r.admit({...dial,event:'while-paused'})
    if(typeof h==='string'||!r.complete(h))throw Error('call fixture unavailable')
    const states=[read()]
    s.pause(true);states.push(read())
    r.endpoint(dial.target,{powered:false});states.push(read())
    s.pause(false);states.push(read())
    r.endpoint(dial.target,{powered:true})
    return states
  })
  assert.deepEqual(report.pausedCall,[4,36,32,0])
  report.carPose=[255.95032047767523,-245.3892017137029,-1.0804190521068007,.3]
  await pose(report.carPose)
  assert(await page.evaluate(()=>!walk.info().blocked&&document.querySelector('#act').innerText.includes('Get in car')))
  await sequence('car',48,async i=>{
    if(i===1||i===4||i===9){await page.keyboard.press('e');return 'E'}
    if(i===2){await page.keyboard.press('Escape');return 'cancel'}
    if(i===5){
      const keys=page.locator('#phonePanel button').filter({hasText:'Get keys'}).first()
      await keys.click({timeout:4000})
      return 'keys'
    }
  })
  report.seat=await page.evaluate(()=>{const {x,z}=walk.city.drive.car;return [x,z]})
  assert(Math.hypot(report.seat[0]-257.449984387,report.seat[1]+246.189831566)<.001)
  assert(report.car[5].car&&report.car[9].exiting&&report.car[41].car&&!report.car[41].exiting)
  assert.deepEqual([1,2,4,5].map(i=>report.car[i].mask),[16,0,16,2])
  assert(report.car.slice(5).every(r=>!!(r.mask&2)===r.car))
  await pose([1075.717518399313,397.13139067668806,3.742792653589793,.18])
  assert.equal(await page.evaluate(()=>walk.mixQA.levels().mask),0)
  await page.evaluate(()=>{
    const c=walk.chase.camera,keep=c.clone(),ear=walk.sound.service.pose.ear
    c.position.y=-10;c.updateMatrixWorld();walk.render()
    if(walk.mixQA.facts().flags.underwater||ear!==walk.sound.service.pose.ear)throw Error('Camera changed listener')
    c.copy(keep);c.updateMatrixWorld();walk.render()
  })
  await sequence('water',98,async i=>{
    if(i===1){await page.keyboard.down('w');return 'W'}
    if(i===58){await page.keyboard.press('Space');return 'Space'}
    if(i===88){await page.keyboard.up('w');return 'release'}
  })
  const submerged=report.water.filter(r=>r.swimming&&r.ear< -6.267)
  assert(submerged.length&&report.water[98].swimming&&!report.water[98].dive)
  for(const r of report.water)assert.equal(r.mask,r.swimming&&r.ear< -6.267?8:0)
  const probe=[]
  for(const ear of [-6.268,-6.267,-6.266]){
    probe.push(await page.evaluate(y=>walk.mixQA.facts(0,y).mask,ear))
    await page.waitForTimeout(40)
  }
  assert.deepEqual(probe,[8,0,0]);report.threshold=probe
  await page.evaluate(()=>walk.mixQA.facts())
  console.log('Ear below Silver Lake',submerged.map(r=>r.i))
}


export async function recover({page,pose,O,enable,running,report}){
  await pose(O)
  report.gates=await page.evaluate(async()=>{
    const w=walk,s=w.sound,e=s.engine,values=[]
    const wait=ms=>new Promise(done=>setTimeout(done,ms))
    const take=()=>values.push([s.engine===e,e.active,e.ctx.state,w.mixQA.levels().mask])
    s.enable(false);take();await wait(50);s.enable(true);await wait(250);take()
    const hidden=v=>{
      Object.defineProperty(document,'hidden',{value:v,configurable:true})
      document.dispatchEvent(new Event('visibilitychange'))
    }
    try{
      window.dispatchEvent(new Event('blur'));take();await wait(50)
      hidden(true);take();await wait(50)
      window.dispatchEvent(new Event('focus'));take();await wait(50)
      hidden(false);take();await wait(180);take()
      window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}));take()
      s.pause(true);window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));take()
      s.pause(false);take()
    }finally{delete document.hidden}
    return values
  })
  console.log('Gates',report.gates)
  assert(report.gates.every(v=>v[0]))
  assert.equal(report.gates[1][2],'running')
  assert.deepEqual(report.gates.map(v=>v[1]),[false,true,false,false,false,true,true,false,false,true])
  await running()
  await page.evaluate(async()=>{
    await walk.audioQA.reset()
    walk.mixQA.configure({radio:{percent:42,muted:false}})
    window.request=window.fetch
    window.fetch=async(url,...rest)=>String(url).endsWith('/hall.mp3')?new Response('',{status:404}):request(url,...rest)
  })
  await page.click('#audio')
  await page.waitForFunction(()=>!walk.sound.enabled&&!walk.sound.engine&&!!walk.sound.failure,null,{timeout:15000})
  report.failed=await page.evaluate(()=>{
    window.fetch=(url,...args)=>String(url).endsWith('/hall.mp3')?new Promise(done=>{window.deliver=async()=>done(await request(url))}):request(url,...args)
    return walk.sound.failure
  })
  await page.click('#audio')
  await page.waitForFunction(()=>!!window.deliver)
  await page.evaluate(()=>{window.fetch=request;window.stale=walk.sound.engine.ctx})
  await page.click('#audio')
  await page.waitForFunction(()=>stale.state==='closed'&&!walk.sound.engine)
  await enable()
  await page.evaluate(async()=>{window.fresh=walk.sound.engine;window.total=starts;await deliver()})
  await page.waitForTimeout(300)
  report.recovery=await page.evaluate(()=>[walk.sound.engine===fresh,starts===total,walk.sound.engine.active,
    walk.mixQA.levels().committed.radio.percent,document.querySelectorAll('#settings-audio-mix-and-priorities-master').length])
  assert.deepEqual(report.recovery,[true,true,true,42,1])
  await page.evaluate(()=>{walk.mixQA.reset();walk.sound.enable(false)})
}
