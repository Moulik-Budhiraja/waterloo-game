import {approachBag} from '../../../tests/contact.mjs'
import {checks} from './shared.mjs'
import assert from 'node:assert/strict'

export async function impact({n,page,views,trace,call,go,out}){
  const key=k=>page.keyboard.press(k)
  const advance=async(steps,label)=>{
    const row=await page.evaluate(([steps,label])=>{
      const {p,crowd,city,inventoryQA:{service:s},chase}=walk,e=crowd.encounters,b=city.satchels,id=100064
      const changes=[]
      for(let i=1;i<=steps;i++){
        const mode=e.active.get(id)?.mode,held=e.carrying,air=b.air.has(id)||b.falling(id),loose=e.bags.has(id)
        walk.update(1/60)
        if(mode!==e.active.get(id)?.mode||held!==e.carrying||air!==(b.air.has(id)||b.falling(id))||loose!==e.bags.has(id))
          changes.push([i,e.active.get(id)?.mode,e.carrying,b.air.has(id)||b.falling(id),e.bags.has(id)])
      }
      const u=s.byProvider('satchels').find(u=>u.place.anchor===JSON.stringify(['satchel',id])||u.holder==='player')
      return {label,steps,changes,hits:e.active.get(id)?.hits,rx:e.active.get(id)?.x,rz:e.active.get(id)?.z,mode:e.active.get(id)?.mode,carrying:e.carrying,air:b.falling(id)||b.air.has(id),
        bag:e.bags.get(id),id:u?.id,owner:u?.owner,revision:u?.revision,slot:u?.place.slot,grip:u?.grip,
        pos:[p.x,p.y,p.z],yaw:chase.yaw,pitch:chase.pitch,owed:city.state.data.owed,fees:city.state.data.incidents?.map(i=>i.fine),
        copies:b.pool.filter(o=>o.visible&&Math.hypot(o.position.x-p.x,o.position.z-p.z)<3).length,
        last:b.last.get(id)?.pos.toArray(),target:city.bag()?.id,prompt:document.querySelector('#act').innerText}
    },[steps,label])
    if(['before','rest','live pickup','reload','other actor won'].includes(label)){
      row.coverage=await call('coverage')
    }
    trace.push(row)
    console.log(JSON.stringify({...row,coverage:undefined}))
    return row
  }
  if(n===6){
    await page.mouse.down()
    const before=await advance(7,'before')
    const hit=await advance(1,'contact')
    if(!process.argv.includes('--live-only'))await views('hit')
    await advance(4,'opening')
    await page.mouse.up()
    await advance(6,'descending')
    if(!process.argv.includes('--live-only'))await views('descending')
    const rest=await advance(12,'rest')
    if(!process.argv.includes('--live-only'))await views('settled')
    assert.equal(hit.mode,'fight')
    assert(hit.air&&!hit.target&&hit.copies===1)
    assert.equal(hit.id,rest.id);assert.equal(hit.owner,rest.owner)
    assert(Math.abs(hit.bag.x-before.last[0])<1e-8&&Math.abs(hit.bag.z-before.last[2])<1e-8)
    assert(!rest.air&&rest.target===100064&&rest.copies===1)
    assert.deepEqual([hit.revision,rest.revision],[1,2])
    const click=()=>page.mouse.click(600,360)
    const step=steps=>page.evaluate(n=>{for(let i=0;i<n;i++)walk.update(1/60)},steps)
    for(let i=0;i<3;i++){await click();await step(30)}
    const run=await advance(0,'run')
    assert.equal(run.mode,'run')
    await page.keyboard.down('Shift');await page.keyboard.down('w')
    await click();await step(30)
    await page.keyboard.up('w');await page.keyboard.up('Shift')
    const down=await advance(25,'after pursuit')
    assert(['run','down'].includes(down.mode))
    assert.equal(down.owed,down.fees.reduce((a,b)=>a+b,0))
    for(const row of [run,down])assert.deepEqual(row.bag,rest.bag)
    await approachBag(page,step)
    await advance(0,'aim')
    await key('e')
    const took=await advance(72,'live pickup')
    if(!process.argv.includes('--live-only'))await views('live-pickup')
    assert.equal(took.carrying,100064);assert.equal(took.id,rest.id)
    assert.equal(took.owed,down.owed+18);assert.equal(took.owner,rest.owner)
    await key('t')
    const released=await advance(24,'voluntary drop')
    assert.equal(released.id,rest.id);assert.equal(released.revision,4)
    if(process.argv.includes('--live-only'))return
    await go(45.899,42.648,5.342)
    await checks(6,call,views,out,trace)
  }else{
    await go(48.113210,41.034906,5.342)
    await page.evaluate(()=>{
      const e=walk.crowd.encounters,r=walk.crowd.selected.find(r=>r.id===100064)
      const f=e.strike(r,walk.p.elapsed-1,false)
      Object.assign(f,{mode:'down',until:walk.p.elapsed+50,x:47.431453,y:5.547505,z:41.533803})
      const bag={id:100064,x:47.887023623,y:5.554451542,z:40.611330115,angle:2*Math.atan2(.454715302,-.890636848)}
      f.a=bag.angle
      if(!e.property('drop',bag))throw Error('G')
      e.bags.set(bag.id,bag)
      walk.city.satchels.last.delete(bag.id)
      walk.update(0,true)
    })
    await key('e')
    const g=await advance(1,'off-axis')
    assert.equal(g.revision,1);assert(!g.carrying&&g.copies===1)
    for(const k of ['ArrowLeft','ArrowUp'])await page.keyboard.down(k)
    await advance(40,'look')
    for(const k of ['ArrowLeft','ArrowUp'])await page.keyboard.up(k)
    const aim=await advance(8,'aim')
    assert.match(aim.prompt,/Pick up satchel/)
    assert(Math.abs(aim.yaw-6.782)<.001&&Math.abs(aim.pitch-1.126667)<.001)
    await key('e');await advance(12,'reach')
    await page.keyboard.down('s');await advance(1,'reverse');await page.keyboard.up('s')
    const recovered=await advance(35,'recovered')
    assert.deepEqual(recovered.bag,g.bag)
    assert.equal(recovered.owed,0)
    await key('e')
    assert.equal((await advance(33,'retry')).revision,1)
    const contact=await advance(1,'grasp')
    assert.equal(contact.carrying,100064);assert.equal(contact.slot,'left')
    assert.equal(contact.owed,18);assert.equal(contact.revision,2)
    await views('grasp')
    await advance(38,'lift')
    await key('t')
    const released=await advance(24,'drop')
    for(const row of [contact,released]){
      assert.equal(row.id,g.id);assert.equal(row.owner,g.owner);assert.equal(row.copies,1)
    }
    assert.equal(released.revision,3)
    assert.equal(released.owed,18)
    await page.evaluate(()=>walk.things.flush())
    await page.reload()
    await page.waitForFunction(()=>window.walk&&walk.things.ready&&walk.city.satchels.model&&walk.avatar.body&&
      walk.city.devices.mobile&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0)
    await go(48.113210,41.034906,5.342)
    const restored=await advance(1,'reload')
    assert.equal(restored.revision,3);assert.equal(restored.id,g.id);assert.equal(restored.copies,1)
    assert.equal(restored.owner,g.owner);assert.equal(restored.owed,18)
    assert(!restored.carrying&&!restored.air)
    await approachBag(page,steps=>page.evaluate(n=>{for(let i=0;i<n;i++)walk.update(1/60)},steps))
    await key('e')
    const race=await advance(33,'race')
    assert.equal(race.revision,3)
    assert(await page.evaluate(()=>!!walk.city.satchels.move))
    await recover(page)
    const stale=await advance(40,'other actor won')
    assert(!stale.carrying&&stale.owed===18)
    assert(await page.evaluate(id=>{
      const u=walk.inventoryQA.service.get(id)
      return u.holder===u.owner&&u.revision===4&&!u.thefts?.length
    },g.id))
    await page.evaluate(()=>{walk.chase.place(6.782,1.126667);walk.update(0,true)})
    await phone(page,trace,views)
  }
}

async function recover(page){
  await page.evaluate(()=>{
    const {service:s,command}=walk.inventoryQA,e=walk.crowd.encounters
    const old=e.bags.get(100064)
    if(old){
      const u=s.at(JSON.stringify(['satchel',old.id]))[0]
      const result=command({producer:'satchels',actor:u.owner,changes:[{id:u.id,kind:'recover',case:u.thefts[0],place:{actor:u.owner,slot:'left'}}]})
      if(result.status!=='committed')throw Error(result.reason)
      if(e.bags.has(old.id)||walk.city.satchels.move)throw Error('stale offer')
    }
  })
}
async function phone(page,trace,views){
  const id=await page.evaluate(()=>{
    const {service:s,command}=walk.inventoryQA
    const u=s.byProvider('city-property').find(u=>u.def.kind==='phone')
    const x=47.887023623,z=40.611330115
    const place={anchor:JSON.stringify(['loose',u.id]),city:'Waterloo',room:'exterior',level:0,
      xyz:[x,walk.phys.height(x,z)+.00625,z],q:[-Math.SQRT1_2,0,0,Math.SQRT1_2]}
    const result=command({changes:[{id:u.id,kind:'drop',place}]})
    if(result.status!=='committed')throw Error(result.reason)
    walk.update(1/60)
    return u.id
  })
  const read=async(steps,dt=1/60)=>{
    const data=await page.evaluate(([steps,dt,id])=>{
      for(let i=0;i<steps;i++)walk.update(dt)
      const u=walk.inventoryQA.service.get(id),a=walk.city.activity.read()
      return {steps,dt,action:a.action,hands:a.hands,prompt:document.querySelector('#act').innerText,place:u.place,
        grip:u.grip,revision:u.revision,owner:u.owner}
    },[steps,dt,id])
    console.log('phone',JSON.stringify(data));trace.push(data)
    return data
  }
  const ground=await read(1)
  assert.match(ground.prompt,/Pick up phone/)
  await page.keyboard.press('e')
  assert((await read(12)).action)
  await page.keyboard.down('s');await read(1);await page.keyboard.up('s')
  const reversed=await read(35)
  assert.deepEqual(reversed.place,ground.place)
  assert.equal(reversed.revision,ground.revision)
  assert(!reversed.action&&!reversed.hands)
  assert.match(reversed.prompt,/Pick up phone/)
  await page.keyboard.press('e')
  assert.equal((await read(34)).grip,0)
  assert.equal((await read(1,.58-34/60)).place.slot,'right')
  await views('phone-contact')
  await read(32)
  const lifted=await read(1,1.12-.58-32/60)
  assert.equal(lifted.hands.id,id);assert.equal(lifted.grip,1)
  assert.equal((await read(5)).revision,2)
  await views('phone-lift')
}
