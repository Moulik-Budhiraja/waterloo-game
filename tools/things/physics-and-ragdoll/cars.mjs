import assert from 'node:assert/strict'
import {lengths} from '../../../src/road-contact.ts'

export async function cars({page,save,snap,reset,advance,near}){
  const timing=()=>page.evaluate(()=>{
    const l=walk.bodyLab,first=l.tick,ms=[]
    for(let i=0;i<21;i++){
      const start=wallClock()
      for(let j=0;j<30;j++)walk.update(1/60)
      if(i)ms.push((wallClock()-start)/30)
    }
    ms.sort((a,b)=>a-b)
    return {median:ms[9],p95:ms[18],ticks:l.tick-first}
  })
  save('empty',await timing())
  const report=()=>page.evaluate(()=>{
    const lab=walk.bodyLab,{events,states}=lab.trace()
    return {tick:lab.tick,states:states.filter(b=>b.owner==='cars').map(b=>({id:b.id,mode:b.mode,
      p:b.position.map((x,i)=>x-lab.origin[i]),v:b.velocity,q:b.orientation,w:b.spin})),
      impacts:events.filter(e=>e.kind==='impact'||e.kind==='fault').map(e=>({kind:e.kind,t:e.time,
        pair:[e.a.id,e.b?.id],closing:e.closing,j:e.impulse,reaction:e.reaction,
        point:e.point?.map((x,i)=>x-lab.origin[i]),n:e.normal,parts:e.parts}))}
  })
  const masses=[1480,1980,1150,1380]
  for(const [family,mass] of masses.entries()){
    await reset('F')
    await page.evaluate(([family,L])=>{
      for(const dir of [-1,1]){
        const result=walk.bodyLab.place({id:dir<0?'A':'B',car:'free',family,
          position:[dir*(L+.5),1.5,-6],yaw:-Math.PI/2,speed:dir<0?10:0})
        if(!result.ok)throw Error(result.reason)
      }
    },[family,lengths[family]])
    await advance(.1)
    const hit=await report()
    save('pair-'+family,hit)
    assert.equal(hit.impacts.length,1)
    const [e]=hit.impacts
    near(e.t,.1,1/120);near(e.j,mass*5.7,.01)
    near(e.reaction[0][0],-e.reaction[1][0],.01)
    near(hit.states[0].v[0],4.3,.05);near(hit.states[1].v[0],5.7,.05)
    if(!family){
      await advance(1/120)
      await snap('pair-normal','normal');await snap('pair-wide','wide')
      await snap('pair-close',await page.evaluate(()=>{
        const [x,y,z]=walk.bodyLab.origin
        return [x+.5,y+1.4,z-6,x+1.4,y+2.38,z-2.2]
      }))
      await advance(.15-1/120)
    }else await advance(.15)
    const final=await report()
    assert(final.states.every(b=>b.v[0]>0)&&final.tick===30&&final.impacts.length===1)
  }
  const plate=async (car,speed,post=true)=>{
    await reset('F')
    await page.evaluate(({car,speed,post})=>{
      const lab=walk.bodyLab
      const fixed=(id,position,half)=>{
        const r=lab.place({id,position,mode:'static',parts:[{id,shape:{kind:'box',half}}]})
        if(!r.ok)throw Error(r.reason)
      }
      fixed('plate',[0,.35,-5],[5,.05,9])
      if(post)fixed('post',[.75,1.4,-6],[.1,1,.1])
      const r=lab.place({car,id:'sedan',position:[0,.4,-2],family:0,yaw:0,speed})
      if(!r.ok)throw Error(r.reason)
    },{car,speed,post})
  }
  for(const actor of ['player','traffic']){
    await plate(actor,6)
    await advance(.3)
    const turn=await report()
    save(actor+'-post',turn)
    const seated=await page.evaluate(()=>walk.cabins.group.children.filter(o=>o.visible).map(o=>o.userData.resident??'player'))
    assert.deepEqual(seated,[actor==='player'?'player':800000])
    save(actor+'-seat',seated)
    const impact=turn.impacts.find(e=>e.pair.includes('post'))
    assert(impact&&impact.point[0]>.64&&impact.point[2]<-5.89)
    assert(turn.states[0].q[1]<-.001&&turn.states[0].w[1]<0)
    await snap(actor+'-wide','wide')
    if(actor==='player'){
      await snap('drive-normal','normal')
      await snap('player-edge',await page.evaluate(()=>{
        const [x,y,z]=walk.bodyLab.origin
        return [x+.74,y+1.02,z-5.86,x+3.5,y+1.55,z-7.6]
      }))
    }
    await advance(.2)
    if(actor==='player')await page.evaluate(()=>walk.bodyLab.cars.input(0,0,true))
    await advance(1.5)
    const end=await report()
    save(actor+'-braked',end)
    assert.equal(end.tick,240)
    assert(!end.impacts.some(e=>e.kind==='fault'))
    const post=await page.evaluate(()=>{
      const lab=walk.bodyLab
      return lab.service.read(lab.handle('post')).position.map((v,i)=>v-lab.origin[i])
    })
    post.forEach((v,i)=>near(v,[.75,1.4,-6][i]))
  }
  await plate('player',0,false)
  await page.evaluate(()=>walk.bodyLab.cars.input(0,0,true))
  await advance(1)
  const held=await page.evaluate(()=>{
    const {bodyLab:l,city:{drive,cam},p,phys}=walk,c=drive.car
    const wheels=l.cars.wheels('sedan'),handle=l.handle('sedan')
    const speed=v=>{
      const state=l.service.read(handle)
      l.service.impulseAt(handle,state.position,[0,0,(-v-state.velocity[2])*state.mass])
      drive.speed=v
    }
    const cycles=[]
    for(let i=0;i<2;i++){
      speed(.56)
      const refused=!drive.park(p,cam)
      speed(.55)
      const parked=drive.park(p,cam)
      const walls=new Set([...phys.outdoor.grid.around(c.x,c.z,3)].filter(w=>c.parking.walls.includes(w))).size
      const ray=()=>l.service.ray([c.x-3,c.y+.8,c.z],[c.x+3,c.y+.8,c.z]).length
      const hits=ray()
      const entered=drive.enter(c,p,cam)
      cycles.push({refused,parked,walls,hits,entered,after:ray(),stable:l.service.cars.handle(c)===handle})
    }
    return {wheels,cycles}
  })
  save('parking',held)
  await plate('player',0,false)
  const bench=await timing()
  assert.equal(bench.ticks,1260)
  save('supported',bench)
  assert.equal(held.wheels.length,4)
  for(const w of held.wheels)near(w.load,3629.7,36.297)
  for(const c of held.cycles)assert.deepEqual(c,{refused:true,parked:true,walls:5,hits:1,entered:true,after:1,stable:true})
  // The curb hits one side only. Measure the response without playing a
  // canned tilt or forcing the car to leave the ground.
  await plate('player',6,false)
  const curb=await page.evaluate(()=>{
    const l=walk.bodyLab
    const placed=l.place({id:'kerb',mode:'static',position:[-.75,.46,-5.7],
      parts:[{id:'kerb',shape:{kind:'box',half:[.29,.06,.3]}}]})
    if(!placed.ok)throw Error(placed.reason)
    const h=l.handle('sedan'),initial=l.service.read(h),data=[]
    for(let i=0;i<90;i++){
      walk.update(1/60)
      const state=l.service.read(h)
      data.push({t:(i+1)/60,y:state.position[1]-initial.position[1],roll:2*state.orientation[2],
        z:state.position[2]-initial.position[2],touching:l.cars.wheels('sedan').filter(w=>w.part==='kerb').map(w=>w.index)})
    }
    return {first:data.find(r=>r.touching.length),peak:data.reduce((a,b)=>a.y>b.y?a:b),
      roll:data.reduce((a,b)=>Math.abs(a.roll)>Math.abs(b.roll)?a:b),last:data.at(-1),
      faults:l.trace().events.filter(e=>e.kind==='fault').length}
  })
  save('curb',curb)
  assert(curb.first&&curb.peak.y>.005&&Math.abs(curb.roll.roll)>.005)
  assert(curb.last.z < -5&&Math.abs(curb.last.y)<.03&&!curb.faults)
  await reset('F')
  await roam(page,save,snap)
  await interrupt(page,save,snap)
}

// Use a real keyed car in a disposable save on unobstructed turf. From
// here on the normal controls, camera and all the other city owners run.
async function roam(page,save,snap){
  const start=await page.evaluate(()=>{
    const {city,bodyLab:l,p,phys,motors,chase}=walk
    const [x,y,z]=l.origin
    l.clear()
    const drive=city.drive
    const car=[...motors.map.cells.values()].flat().find(c=>c.parking&&c.body===0)
    if(!drive.unstore(car))throw Error('missing parked car')
    car.x=x;car.y=y;car.z=z;car.a=0
    car.matrix.identity().setPosition(x,y,z)
    if(!city.state.access(car.parking.key,true,[]))throw Error('car-share purchase refused')
    drive.store(car)
    p.teleport(x-1.6,phys.height(x-1.6,z),z,-Math.PI/2)
    chase.place(p.heading,.3)
    walk.update(0,true)
    window.qaCar=car
    window.qaFaults=[]
    phys.bodies.on('fault',e=>qaFaults.push(e.reason))
    return {key:car.parking.key,x,y,z,eligible:drive.nearby(p)===car}
  })
  save('real',start)
  const tick=frames=>page.evaluate(frames=>{
    const {city,traffic,p,phys,avatar,cabins}=walk
    const before=phys.bodies.tick,time=wallClock(),ms=[]
    for(let i=0;i<frames;i++){
      const t=wallClock()
      walk.update(1/60)
      ms.push(wallClock()-t)
    }
    const elapsed=wallClock()-time,drive=city.drive
    const car=qaCar,s=phys.bodies,handle=s.cars.handle(car)
    ms.sort((a,b)=>a-b)
    return {x:car.x,y:car.y,z:car.z,a:car.a,driver:drive.car===car,speed:drive.speed,distance:drive.distance,
      seated:cabins.group.children.filter(o=>o.visible&&o.userData.resident===undefined).length,
      avatar:avatar.group.visible,hasKey:city.state.data.keys.includes(car.parking.key),exiting:!!cabins.exiting,
      supports:s.cars.wheels(car).length,chassis:handle?.id,traffic:traffic.cars.length,
      routes:traffic.cars.filter(d=>s.cars.owns(d)).length,elapsed,median:ms[Math.floor(ms.length/2)],
      p95:ms[Math.ceil(ms.length*.95)-1],steps:s.tick-before,faults:qaFaults.slice(0,3),
      player:[p.x,p.y,p.z],parked:drive.map.at(car.x,car.z)?.includes(car)??false}
  },frames)
  const press=async key=>page.keyboard.press(key)
  await tick(4)
  save('door',await page.evaluate(()=>({
    offer:walk.controls.arbitration.service.current().interact,can:walk.city.canDrive(),
    candidates:walk.controls.sources.vehicle({}).map(v=>v.label),
    support:walk.controls.activity.read().support,
    focus:document.hasFocus(),ready:walk.things.ready
  })))
  await press('e')
  const inCar=await tick(3)
  save('entry',inCar)
  assert(inCar.driver&&inCar.seated===1&&!inCar.avatar&&inCar.hasKey)
  await page.keyboard.down('w')
  let moving
  try{
    save('accelerate',await tick(48))
    await page.keyboard.down('d')
    try{moving=await tick(24)}finally{await page.keyboard.up('d')}
  }finally{await page.keyboard.up('w')}
  save('steer',moving)
  assert(moving.speed>1&&moving.distance>1&&moving.a<-.02&&moving.supports>0)
  await snap('roam','normal')
  await press('e')
  const stop=await tick(90)
  save('brake',stop)
  assert(stop.driver&&Math.abs(stop.speed)<.55&&!stop.exiting)
  await press('e')
  const exit=await tick(90)
  save('exit',exit)
  assert.deepEqual(exit.faults,[])
  assert(Math.hypot(exit.x-stop.x,exit.z-stop.z)<.05)
  assert(!exit.driver&&exit.avatar&&exit.parked&&exit.hasKey&&!exit.exiting)
  await snap('park','normal')
  const restored=await page.evaluate(async()=>{
    const {city,p,things,motors}=walk,c=qaCar
    const from=[c.x,c.y,c.z,c.a]
    things.flush()
    const saved=walk.phys.bodies.cars.save().find(r=>r.key===c.parking.key)
    if(!saved)throw Error('no car checkpoint')
    things.stop();things.stop();await things.restart()
    walk.phys.bodies.on('fault',e=>qaFaults.push(e.reason))
    walk.update(1/60)
    return {from,to:[c.x,c.y,c.z,c.a],keys:city.state.data.keys.filter(k=>k===c.parking.key).length,
      rows:[...motors.map.around(c.x,c.z,3)].filter(q=>q===c).length,
      count:walk.phys.bodies.states().filter(b=>b.id===c.parking.key).length}
  })
  save('restored',restored)
  assert(restored.from.every((v,i)=>Math.abs(v-restored.to[i])<.005))
  assert(restored.keys===1&&restored.rows===1&&restored.count===1)
  const trip=await page.evaluate(async()=>{
    const {p,chase,phys,city:{drive}}=walk,car=qaCar
    const home=[p.x,p.z,chase.yaw,chase.pitch]
    if(!await walk.go(618.171241,200.297193,-2.232796,.18))throw Error('travel to goal')
    await __take.drain()
    walk.update(1/60)
    const away=Math.hypot(car.x-p.x,car.z-p.z)
    if(!await walk.go(...home))throw Error('travel to parked car')
    await __take.drain()
    walk.update(1/60)
    return {away,eligible:drive.nearby(p)===car,rows:drive.map.at(car.x,car.z).filter(q=>q===car).length,
      count:phys.bodies.states().filter(b=>b.id===car.parking.key).length}
  })
  save('round-trip',trip)
  assert(trip.away>30&&trip.eligible&&trip.rows===1&&trip.count===1)
  await press('e')
  const again=await tick(5)
  save('again',again)
  assert(again.driver&&again.seated===1)
  const target=await page.evaluate(()=>{
    const {city:{drive},phys,motors}=walk,c=qaCar
    const car=[...motors.map.cells.values()].flat().find(q=>q.parking&&q.body===0&&q!==c)
    if(!drive.unstore(car))throw Error('missing target car')
    car.a=c.a;car.x=c.x-8*Math.sin(c.a);car.z=c.z-8*Math.cos(c.a)
    car.y=walk.plan.floor(car.x,car.z)
    car.matrix.makeRotationY(car.a).setPosition(car.x,car.y,car.z)
    drive.store(car)
    window.qaParked=car;window.qaHits=[]
    phys.bodies.on('impact',e=>{
      if([e.a.id,e.b.id].includes(car.parking.key))qaHits.push({t:e.time,j:e.impulse,
        pair:[e.a.id,e.b.id],closing:e.closing,reaction:e.reaction})
    })
    return {x:car.x,z:car.z,key:car.parking.key}
  })
  await page.keyboard.down('w')
  try{
    for(let i=0;i<16;i++){
      await tick(6)
      if(await page.evaluate(()=>qaHits.length))break
    }
  }finally{await page.keyboard.up('w')}
  await page.keyboard.down('Space')
  try{await tick(30)}finally{await page.keyboard.up('Space')}
  const collision=await page.evaluate(()=>{
    const {phys,motors,city:{drive}}=walk,c=qaParked
    const walls=new Set([...phys.outdoor.grid.around(c.x,c.z,4)].filter(w=>c.parking.walls.includes(w)))
    return {x:c.x,z:c.z,walls:walls.size,hits:qaHits,rows:drive.map.at(c.x,c.z).filter(o=>o===c).length,
      rendered:motors.receivers.some((list,i)=>list.slice(0,motors.parked[i]).includes(c.matrix)),
      chassis:phys.bodies.states().filter(b=>b.id===c.parking.key).length}
  })
  save('collision',{target,...collision})
  assert(collision.hits.length&&collision.hits[0].pair.includes(start.key))
  assert(Math.hypot(collision.x-target.x,collision.z-target.z)>.05)
  assert(collision.chassis===1&&collision.walls===5&&collision.rows===1&&collision.rendered)
  await snap('bumper',[collision.x,stop.y+1,collision.z+2,collision.x-5,stop.y+3,collision.z+1])
  await page.keyboard.down('s')
  try{
    const back=await tick(40)
    save('reverse',back)
    assert(back.speed<-.5&&back.seated===1)
    assert.deepEqual(back.faults,[])
  }finally{await page.keyboard.up('s')}
}

// One of the stopped-queue approaches from driver-interrupt-play. A real
// retreat midway through removal must return the same driver to the seat.
async function interrupt(page,save,snap){
  const setup=await page.evaluate(async()=>{
    const w=walk,{traffic:t}=w,lane=t.lanes[10],s=2220
    const [cx,cz]=lane.at(s),a=lane.headings[lane.find(s)]
    if(!await w.go(cx-1.73*Math.cos(a),cz+1.73*Math.sin(a),a-Math.PI/2))throw Error('arrival refused')
    await __take.drain()
    t.cars=t.cars.filter(o=>Math.hypot(o.x-cx,o.z-cz)>25)
    const d=window.qaDriver=t.spawn(lane,s)
    Object.assign(d,{body:0,half:2.368,velocity:0,stunned:10})
    const x=d.x-1.73*Math.cos(d.a),z=d.z+1.73*Math.sin(d.a)
    w.p.teleport(x,w.phys.height(x,z),z,d.a-Math.PI/2)
    w.chase.place(w.p.heading,.18)
    w.update(0,true)
    for(let i=0;i<4;i++)w.update(1/60)
    window.qaOriginal=w.phys.bodies.cars.handle(d)
    const next=w.cabins.nearby(t,w.p,w.phys),current=()=>w.controls.arbitration.service.current().interact?.key
    const before=current()
    if(next&&!before){
      // The interaction owner aims the open command at the pavement
      // approach to the driver's door, just behind the standing player.
      w.chase.place(Math.atan2(x-next.x,z-next.z),.35)
      w.update(0,true)
      w.update(1/60)
    }
    return {x,z,key:qaOriginal?.id,canOpen:next?.driver===d,before,offer:current(),canDrive:w.city.canDrive()}
  })
  save('queue',setup)
  assert(setup.key&&setup.canOpen)
  const run=frames=>page.evaluate(n=>{
    const w=walk,d=qaDriver,{cabins,phys}=w
    for(let i=0;i<n;i++)w.update(1/60)
    return {phase:cabins.pulling?.phase??'closed',retreat:cabins.pulling?.reverseAt!==undefined,
      driver:cabins.group.children.filter(o=>o.visible&&o.userData.resident===800000+d.id).length,
      player:w.avatar.group.visible,owned:phys.bodies.cars.handle(d)===qaOriginal,
      chassis:phys.bodies.states().filter(b=>b.id===qaOriginal.id).length,
      key:w.city.state.data.keys.includes(qaOriginal.id),traffic:w.traffic.cars.includes(d),
      seated:!!w.city.drive.car,velocity:d.velocity,faults:qaFaults.slice(0,3)}
  },frames)
  await page.keyboard.press('e')
  save('opening',await run(2))
  const opened=await run(113)
  save('opened',opened)
  assert.equal(opened.phase,'open')
  await page.keyboard.press('e')
  const pulling=await run(24)
  save('removing',pulling)
  assert.equal(pulling.phase,'remove')
  await snap('interrupted','normal')
  await page.keyboard.down('s')
  try{
    const returning=await run(1)
    save('interrupted',returning)
    assert(returning.retreat)
  }finally{await page.keyboard.up('s')}
  const back=await run(65)
  save('returned',back)
  assert(back.phase==='closed'&&back.driver===1&&back.player&&!back.seated&&back.owned&&back.traffic)
  assert.equal(back.chassis,1)
  assert.equal(back.key,false)
  assert.deepEqual(back.faults,[])
  assert(back.velocity>0)
  await snap('returned','normal')
}
