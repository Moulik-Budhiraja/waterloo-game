import assert from 'node:assert/strict'
import {prices} from '../../../src/city-state.ts'
import {portions} from '../../../src/life.ts'

export async function throws({page,save,snap,reset,advance,near,c,settle}){
  const profile=()=>page.evaluate(()=>{
    const lab=walk.bodyLab,tick=lab.tick,ms=[]
    for(let i=0;i<=20;++i){
      const start=wallClock()
      for(let j=0;j<30;++j)walk.update(1/60)
      if(i)ms.push((wallClock()-start)/30)
    }
    ms.sort((a,b)=>a-b)
    if(lab.tick-tick!==1260)throw Error('dropped time')
    return {median:ms[9],p95:ms[18],ticks:lab.tick-tick}
  })
  const equip=(...args)=>equipProduct(page,...args)
  const sample=()=>page.evaluate(()=>{
    const {city,bodyLab:lab}=walk
    const {events}=lab.trace(),objects=lab.service.throws.save().objects
    const impacts=events.filter(e=>e.kind==='impact')
    const incidents=city.state.data.people[321]?.hits??0
    const duplicate=!!city.projectile||objects.some(o=>city.state.data.property.food===o.id)
    return {time:lab.time,objects,duplicate,incidents,hits:walk.crowd.encounters.active.get(321)?.hits??0,
      releases:events.filter(e=>e.kind==='release').length,
      faults:events.filter(e=>e.kind==='fault').map(e=>e.reason),
      first:impacts.slice(0,1).map(e=>({time:e.time,a:e.a.id,b:e.b.id,parts:e.parts,materials:e.materials}))[0],
      held:city.life.hands.held?.visible,product:city.life.product,item:city.state.data.item}
  })
  const one=(s,id)=>{
    assert.equal(s.releases,1);assert.equal(s.objects.length,1)
    assert.equal(s.objects[0].id,id)
    assert(!s.held&&!s.item&&!s.product&&!s.duplicate)
    assert.deepEqual(s.faults,[])
    return s.objects[0]
  }
  const vector=(a,b)=>a.forEach((x,i)=>near(x,b[i],.00001))
  await reset('F')
  save('empty',await profile())
  await reset('F')
  const held=await equip()
  save('owned',held)
  await snap('grip','hand')
  await page.keyboard.down('t')
  const initial=one(await sample(),held.id)
  save('release',initial)
  vector(initial.velocity,[0,2.46,-9]);vector(initial.spin,[6,0,0])
  vector(initial.position.map((v,i)=>v-initial.center[i]),held.origin)
  await advance(.05)
  await snap('throw','hand')
  await advance(.05)
  await page.keyboard.down('t')
  await advance(.1)
  await page.keyboard.up('t')
  const flight=one(await sample(),held.id)
  await snap('follow','normal')
  await snap('wide','wide')
  const change=flight.position.map((v,i)=>v-initial.position[i])
  const spin=2*Math.acos(flight.orientation[3])
  save('flight',{change,spin})
  vector(change,[0,.2958,-1.8]);near(spin,1.2)
  await page.evaluate(()=>{
    const l=walk.bodyLab
    while(l.time<1&&!l.trace().events.some(e=>e.kind==='impact'))l.advance(1/120)
    l.advance(1/120)
  })
  await snap('turf','contact')
  const contact=(await sample()).first
  assert(contact.b.startsWith('terrain/'))
  await advance(3.5-(await sample()).time)
  const landing=await sample()
  one(landing,held.id)
  assert.equal(landing.hits,0)
  save('landing',{contact,mode:landing.objects[0].mode,at:landing.time})
  save('rolling',await profile())

  await reset('F')
  const touch=await equip()
  await page.keyboard.press('p')
  await page.locator('#phonePanel button').filter({hasText:/throw/i}).first().tap({timeout:8000})
  const phone=one(await sample(),touch.id)
  for(const name of ['position','orientation','velocity','spin'])vector(phone[name],initial[name])
  save('touch',{velocity:phone.velocity,spin:phone.spin})
  await advance(1)

  for(const pane of [true,false]){
    await reset('F')
    const own=await equip()
    await page.evaluate(({pane,x})=>{
      const l=walk.bodyLab
      if(pane){
        const placed=l.place({id:'glass',position:[0,1,-2],mode:'static',accepts:['thrown'],material:'wall',
          parts:[{id:'pane',shape:{kind:'box',half:[1,1,.005]}}]})
        if(!placed.ok)throw Error(placed.reason)
      }
      l.resident(pane?0:x-l.origin[0])
    },{pane,x:initial.position[0]})
    await page.keyboard.press('t')
    await advance(.2)
    await snap(pane?'glass':'open','wide')
    await advance(.8)
    const s=await sample()
    save(pane?'glass':'open',s)
    one(s,own.id)
    assert.equal(s.hits,pane?0:1)
    assert.equal(s.incidents,pane?0:1)
    assert([s.first.a,s.first.b].includes(pane?'glass':'321'))
  }
  await reset('F')
  const interrupted=await equip()
  await page.evaluate(()=>{
    const t=walk.bodyLab.service.throws.reserve()
    t.cancel()
    walk.bodyLab.advance(.1)
    if(t.release())throw Error('cancelled ticket committed')
  })
  const cancel=await sample()
  save('cancel',cancel)
  assert.equal(cancel.releases+cancel.objects.length,0)
  assert.deepEqual(cancel.item,interrupted.item)
  const blocked=await page.evaluate(()=>{
    const lab=walk.bodyLab
    const placed=lab.place({id:'block',position:[.19,1.1,-.27],mode:'static',
      parts:[{id:'wall',shape:{kind:'box',half:[.1,.1,.1]}}]})
    if(!placed.ok)throw Error(placed.reason)
    walk.city.throwItem()
    const kept=walk.city.state.data.property.food
    lab.command(lab.time,{kind:'remove',id:'block'})
    lab.advance(1/120)
    return kept
  })
  assert.equal(blocked,interrupted.id)
  await page.keyboard.press('t')
  await advance(1)
  one(await sample(),interrupted.id)
  save('blockedThenClear',true)

  const results={}
  for(const product of Object.keys(prices)){
    await reset('F')
    const own=await equip(product,true)
    await page.keyboard.press('t')
    const r=one(await sample(),own.id)
    const speed=['coffee','tea','drink','snack','cone'].includes(product)?9:5
    vector(r.velocity,[0,2.46,-speed])
    results[product]=[r.shape.kind,-r.velocity[2]]
    await advance(1)
  }
  save('products',results)

  await reset('F')
  const first=await equip()
  await page.keyboard.press('t')
  await advance(.5)
  const second=await equip()
  await page.keyboard.press('t')
  await advance(.25)
  const before=await sample()
  save('double',before)
  assert.equal(before.releases,2)
  assert.deepEqual(before.objects.map(r=>r.id),[first.id,second.id])
  assert(!before.held&&!before.duplicate)
  await page.evaluate(()=>walk.things.flush())
  await page.reload()
  await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&walk.things.ready)
  await page.evaluate(settle,{...c,fixtures:{},wait:[]})
  const resumed=await page.evaluate(async()=>{
    const s=walk.phys.bodies,events=[]
    s.on('*',e=>{if(['release','fault'].includes(e.kind))events.push(e.kind)})
    await foodLab.wait()
    const start=s.throws.save().objects.map(o=>structuredClone(o))
    const tick=s.tick
    for(let i=0;i<180;i++)walk.update(1/60)
    const end=s.throws.save().objects,units=foodLab.receipt().units
    return {start,end,ticks:s.tick-tick,events,held:!!walk.life.product||!!walk.city.state.data.item,
      ledger:end.map(o=>units.filter(u=>(u.from??u.id)===o.id).map(u=>u.outcome))}
  })
  save('restored',resumed)
  assert.equal(resumed.ticks,360);assert.deepEqual(resumed.events,[])
  assert(!resumed.held)
  assert.deepEqual(resumed.end.map(r=>r.id),[first.id,second.id])
  for(const [i,r] of resumed.start.entries()){
    vector(r.position,before.objects[i].position)
    vector(r.velocity,before.objects[i].velocity)
    assert.deepEqual(resumed.ledger[i].sort(),['shell','spent'])
  }

  // A gentle owner-supplied release must also survive at rest. Use the
  // ordinary free-roam update here, outside the isolated fixture clock.
  const snack=await equip('snack',true)
  const rest=await page.evaluate(async id=>{
    const s=walk.phys.bodies,owner=s.throws
    const ticket=owner.reserve()
    if(!ticket?.release({velocity:[0,0,-.6],spin:[0,0,0]}))throw Error('custom release')
    ticket.cancel()
    const find=()=>walk.phys.bodies.throws.save().objects.find(r=>r.id===id)
    const initial=structuredClone(find())
    for(let i=0;i<180;i++)walk.update(1/60)
    const settled=structuredClone(find())
    walk.things.flush();walk.things.stop();walk.things.stop()
    if(walk.phys.bodies||walk.scene.getObjectByName('Thrown snack'))throw Error('leak')
    await walk.things.restart()
    const restored=structuredClone(find())
    await foodLab.wait()
    const start=walk.p.z
    return {initial,settled,restored,start,
      attached:!!walk.phys.bodies.throws.mesh(id)?.children.length,
      duplicates:walk.scene.children.filter(o=>o.name==='Thrown snack').length}
  },snack.id)
  save('rest',rest)
  assert.equal(rest.duplicates,1);assert(rest.attached)
  assert.equal(rest.settled.mode,'sleeping');assert(rest.settled.settled&&rest.settled.consumed)
  assert.equal(rest.restored.mode,'sleeping')
  assert(rest.settled.support)
  assert.equal(rest.restored.support,rest.settled.support)
  vector(rest.restored.position,rest.settled.position)
  await snap('rest',rest.restored.position)
  await page.keyboard.down('w')
  try{
    const recovery=await page.evaluate(id=>{
      for(let i=0;i<30;i++)walk.update(1/60)
      return {z:walk.p.z,snack:walk.phys.bodies.throws.save().objects.filter(o=>o.id===id).length}
    },snack.id)
    save('recovery',recovery)
    assert(Math.abs(recovery.z-rest.start)>.2&&recovery.snack===1)
  }finally{await page.keyboard.up('w')}
}

export async function equipProduct(page,product='coffee',fixture=false){
  const held=await page.evaluate(async({product,fixture,price,left})=>{
    const {city,life}=walk,{state}=city
    const item={type:product,left,stolen:false}
    const ok=fixture?state.food.order(item,price,()=>{state.data.item=item;state.save();return true},true):
      state.purchase(product,false,true)
    if(!ok)throw Error('purchase '+product)
    city.equip()
    walk.update(0,true)
    await foodLab.wait()
    walk.update(0,true)
    await foodLab.wait()
    const {property}=state.data,obj=life.hands.held
    if(!life.product||!obj?.visible||!state.food.stamp()||!city.allows('throw','life'))throw Error('unavailable hand '+product)
    return {id:property.food,item:state.data.item,product:life.product,visible:obj.visible,
      origin:obj.getWorldPosition(obj.position.clone()).toArray()}
  },{product,fixture,price:prices[product],left:portions[product]})
  assert.equal(held.product,product)
  assert.deepEqual(held.item,{type:product,left:portions[product],stolen:false})
  return held
}
