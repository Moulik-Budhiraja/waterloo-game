import assert from 'node:assert/strict'

// Controlled producers run inside the real host. Only the car and non-rendered
// test bodies are fixtures. Use the existing resident, rig, care and bag owners.
function pin({visible,physical}){
  const {city,crowd,phys}=walk,m=city.damage,p=walk.damageProbe
  const r=crowd.selected.find(a=>a.id===100064),w=crowd.selected.find(a=>a.id===100063)
  if(!r||!w?.actor?.person.group.visible)throw Error('Missing helper or crash target')
  Object.assign(w,{x:45.34,y:5.5146,z:42.96,a:-1.06,action:'walk'})
  city.state.remember(w.id).trust=0
  city.perception.sees=observer=>visible&&observer.id===w.id
  const record=city.state.record.bind(city.state)
  p.calls=0
  city.state.record=(line,...args)=>{
    if(JSON.stringify(line).includes('called-for-help'))p.calls++
    return record(line,...args)
  }
  p.journal=[]
  const solver=phys.bodies
  if(!physical)solver.falls.residentDown=()=>false
  for(const kind of ['down','brace','recovered','fault','impact','contactEnd'])solver.on(kind,e=>{
    if((e.a.id===String(r.id)||e.b?.id===String(r.id))&&(!['impact','contactEnd'].includes(kind)||e.a.owner==='cars'||e.b?.owner==='cars'))
      p.journal.push({kind,time:e.time,step:e.step,closing:e.closing,reason:e.reason,episode:e.episode,parts:e.parts})
  })
  p.collision=speed=>city.collision(r,speed,0)
  p.crash=()=>{
    const f=crowd.encounters.active.get(r.id),b=m.readBody(p.target)
    return {state:b.state,hp:b.hp,due:b.due,mode:f?.mode,physical:solver.falls.owns(r.id),
      calls:p.calls,incidents:city.state.data.incidents?.filter(i=>/collision/i.test(i.description)).length??0,
      contacts:p.trace().flatMap(t=>t.events.filter(e=>e.kind==='resolved'&&e.target===p.target)),
      journal:p.journal,person:walk.residents.service.get(p.target.slice(9))?.death,storage:m.storage}
  }
}
function bumper(trial){
  const glance=trial!=='physical'
  const s=walk.phys.bodies,p=walk.damageProbe,r=walk.crowd.selected.find(r=>r.id===100064)
  const material=s.material('qa-bumper',{friction:0,restitution:0})
  if(!material.ok)throw Error(material.reason)
  // An isolated central contact calibrates the offered velocity. The live
  // fifteen-part rig decides which bone actually takes the collision.
  const collisions=[]
  const off=s.on('impact',e=>{
    if(e.a.owner==='calibration'||e.b?.owner==='calibration')collisions.push(e.impulse/75)
  })
  const rows=[1500,75].map((mass,i)=>s.registerBody({owner:'calibration',id:String(i),group:'calibration',
    accepts:['calibration'],mass,gravity:false,material:'qa-bumper',velocity:[i?0:6,0,0],
    position:[r.x-.5+i*.5,r.y+1,r.z],parts:[{id:'center',shape:{kind:'sphere',radius:.2}}]}))
  if(rows.some(row=>!row.ok))throw Error(JSON.stringify(rows))
  // Aim through the centre of the spherical part. A low, wide sweep can
  // instead graze the forearm and hit a second part at a different speed.
  const binding=s.bindRig(r.actor.person,r)
  const [x,y,z]=s.pose(binding).parts.find(part=>part.owner==='rig/Head').position
  const car=s.registerBody({owner:'cars',id:'trial',group:'car',accepts:['actor'],instigator:'player',
    gravity:false,mass:1500,material:'qa-bumper',position:glance?[r.x-.78,r.y+.98,r.z+.24]:[x-.4,y,z],velocity:[6,0,0],
    parts:[{id:'bumper',shape:glance?{kind:'box',half:[.12,.27,.4]}:{kind:'sphere',radius:.12}}]})
  if(!car.ok)throw Error(car.reason)
  for(let i=0;i<20&&!s.falls.owns(r.id);i++)walk.update(1/120)
  // Leave the broad bumper in motion across the first four post-takeover
  // solver steps too. The short graze is a separate test of the same aim.
  if(trial==='glancing')for(let i=0;i<4;i++)walk.update(1/120)
  car.remove()
  // The head contact may precede the calibration pair by a substep.
  p.advance(200)
  for(const row of rows)row.remove()
  off();material.remove()
  return {collisions,crash:p.crash()}
}
export async function visits({check,visit,capture,advance,snapshot,submit,audit}){
  const trial=(name,run)=>check(name,()=>visit({trial:name},run))
  const crash=page=>page.evaluate(()=>walk.damageProbe.crash())
  for(const name of ['collision','blind','fatal','physical','glancing','graze'])await trial(name,async(page,reload)=>{
    const physical=['physical','glancing','graze'].includes(name),fatal=name==='fatal',visible=name!=='blind'
    await page.evaluate(pin,{physical,visible})
    if(name==='collision')await capture(page,'4-before')
    if(physical){
      const {collisions,crash:initial}=await page.evaluate(bumper,name)
      console.log('rig takeover',collisions,initial)
      assert.equal(collisions.length,1)
      assert(Math.abs(collisions[0]-6*1500/1575)<.01)
      assert(initial.physical&&initial.mode==='down')
      await advance(page,700)
      await capture(page,'4-'+name)
      const result=await page.evaluate(()=>{
        const p=walk.damageProbe
        let support=false
        for(let i=0;i<720;i++){
          const f=walk.crowd.encounters.active.get(100064),s=walk.phys.bodies
          if(!s.falls.owns(100064))return {support,...p.crash()}
          if(f?.mode!=='down')throw Error('Early route return')
          const h=walk.crowd.selected.find(r=>r.id===100064).actor.person.body
          if(s.pose(h)?.supported>0)support=true
          walk.update(1/60)
        }
        const h=walk.crowd.selected.find(r=>r.id===100064).actor.person.body
        const {phase,supported,parts}=walk.phys.bodies.pose(h)
        throw Error(JSON.stringify({...p.crash(),phase,supported,hips:parts[0],until:walk.crowd.encounters.active.get(100064)?.until,elapsed:walk.p.elapsed}))
      })
      console.log('rig recovered',name,JSON.stringify(result))
      assert.equal(result.incidents,1)
      assert(result.support&&result.state==='standing')
      assert.equal(result.journal.filter(e=>e.kind==='recovered').length,1)
      // Different bones touching the same bumper form one parent contact.
      // The moving rig can subsequently hit the player's foot. That is a
      // separate pair and must have its own episode, dose and HP change.
      const impacts=result.journal.filter(e=>e.kind==='impact')
      const car=result.contacts.filter(c=>c.actor==='cars:trial')
      assert.equal(car.length,1)
      assert.equal(car[0].contact.impact.episode,impacts[0].episode)
      assert.equal(result.hp,100-result.contacts.reduce((sum,c)=>sum+c.loss,0))
      assert.equal(new Set(result.contacts.map(c=>c.contact.impact.episode)).size,result.contacts.length)
      if(name==='glancing'){
        assert(impacts.length>=2)
        const exit=result.journal.find(e=>e.kind==='contactEnd').time
        assert(impacts.every(e=>e.time<=exit))
        for(const c of result.contacts.slice(1)){
          assert.equal(c.actor,'player')
          assert(c.contact.time>exit*1000)
          assert.equal(c.loss,Math.floor(c.contact.impact.speed*Math.sqrt(75/60)))
        }
      }else assert.equal(result.contacts.length,1)
      assert.equal(result.calls,1)
      return
    }
    assert(await page.evaluate(v=>walk.damageProbe.collision(v),fatal?25:6))
    await advance(page,1000)
    const s=await crash(page)
    console.log(name,s)
    assert.equal(s.storage,'durable')
    assert.equal(s.mode,'down')
    assert.equal(s.state,fatal?'dead':'down')
    assert.equal(s.hp,fatal?0:70)
    assert.equal(s.incidents,1)
    assert.equal(s.calls,+(visible&&!fatal))
    assert.equal(s.contacts.length,1)
    assert.equal(s.contacts[0].dose,fatal?125:30)
    assert.equal(s.contacts[0].reaction.dose,fatal?27:6)
    if(fatal){
      assert(Number.isInteger(s.person))
      const key=await page.evaluate(()=>{walk.things.flush();return walk.damageProbe.target})
      await reload(true,true)
      const restored=await page.evaluate(()=>{
        const {city,crowd,residents,damageProbe:p}=walk
        return {key:p.target,body:city.damage.readBody(p.target),death:residents.service.get(p.target.slice(9))?.death,
          visible:crowd.selected.some(r=>r.id===100064&&r.actor?.person.group.visible),
          incidents:city.state.data.incidents?.filter(i=>/collision/i.test(i.description)).length}
      })
      console.log('deceased reload',restored)
      assert.equal(restored.key,key)
      assert.equal(restored.body.state,'dead')
      assert.equal(restored.death,s.person)
      assert.equal(restored.visible,false)
      assert.equal(restored.incidents,1)
      assert.equal((await audit(page)).contacts.length,0)
      return
    }
    if(name==='collision')await capture(page,'4-after')
    await advance(page,2399)
    assert.equal((await crash(page)).state,'down')
    await advance(page,2400)
    const end=await crash(page)
    assert.equal(end.hp,70);assert.equal(end.state,'standing');assert.notEqual(end.mode,'down')
  })
  await trial('dog',async(page,reload)=>{
    await capture(page,'5-before')
    const first=await page.evaluate(()=>{
      const {crowd,city,damageProbe:p}=walk
      const route=[...crowd.dogs.routes.keys()].sort((a,b)=>a.tag-b.tag)[0]
      const key=crowd.encounters.companion(route.tag),handler=crowd.encounters.register(route.tag)
      const b=city.damage.readBody(key)
      p.submit('bite',{target:key,revision:b.revision,zone:'leftArm'})
      const choice=crowd.dogs.routes.get(route)
      crowd.dogs.routes.delete(route)
      p.skip(60)
      crowd.dogs.routes.set(route,choice)
      walk.things.flush()
      return {key,handler,id:route.tag,body:city.damage.readBody(key)}
    })
    console.log('unloaded companion',first)
    assert.equal(first.body.hp,41)
    assert.equal(first.body.wounds[0].work,2820)
    await reload()
    const result=await page.evaluate(({id,key,handler})=>{
      const {crowd,city,damageProbe:p}=walk,e=crowd.encounters
      if(e.companion(id)!==key||e.register(id)!==handler)throw Error('Changed pair')
      const b=city.damage.readBody(key)
      p.submit('firstAid',{target:key,revision:b.revision})
      p.skip(1410)
      return {before:b,after:city.damage.readBody(key),handler:e.register(id)}
    },first)
    console.log('dog rebind and treatment',result)
    assert.deepEqual(result.before,first.body)
    assert.equal(result.handler,first.handler)
    assert(result.after.healthy&&result.after.hp===60)
    await capture(page,'5-after')
  })
  for(const at of [9,10])await trial('rescue'+at,async page=>{
    const result=await page.evaluate(at=>{
      const m=walk.city.damage,p=walk.damageProbe,key='animal:rescue',producer=p.producer
      const release=p.bind({key,kind:'animal',maximum:60,owner:'fixture'})
      p.submit('fire',{target:key,revision:0,dose:60})
      p.skip(8)
      const serial=m.next(producer)
      const aid=()=>({target:key,producer,serial,revision:m.readBody(key).revision,receipt:'vet/1',
        cause:'veterinary',actor:'vet',incident:'rescue'})
      const planned=m.preview([aid()])
      // The provider cancels before issuing a confirmed finish.
      const cancelled=m.readBody(key)
      release();p.skip(at-8)
      const result=m.recover(aid())
      return {planned:planned.status,cancelled,result:result.status,after:m.readBody(key),storage:m.storage}
    },at)
    console.log('veterinary completion',at,result)
    assert.equal(result.planned,'accepted')
    assert.equal(result.cancelled.hp,0);assert.equal(result.cancelled.due,10)
    assert.equal(result.result,at===9?'accepted':'rejected')
    assert.equal(result.after.hp,at===9?40:0)
    assert.equal(result.after.state,at===9?'standing':'dead')
    assert.equal(result.storage,'durable')
  })
  for(const blocked of [false,true])await trial(blocked?'blocked':'blows',async page=>{
    const key=await page.evaluate(blocked=>{
      const {crowd,city,phys,damageProbe:p}=walk
      phys.bodies.falls.residentDown=()=>false
      p.drops=0
      const r=crowd.selected.find(r=>r.id===100064),e=crowd.encounters
      const interrupt=city.impact
      city.impact=(subject,id)=>{
        if(subject?.id===r.id&&e.active.get(r.id)?.mode==='down')p.drops++
        return interrupt(subject,id)
      }
      p.bag=()=>{
        const id=walk.residents.service.resolve('city',r.id)
        const units=walk.inventoryQA.service.byProvider('satchels').filter(u=>u.owner===id)
        return {count:units.length,held:units[0]?.holder===id,anchor:units[0]?.place.anchor,
          bags:e.bags.has(r.id),carrying:e.carrying}
      }
      if(blocked){
        const solid=phys.blocked.bind(phys)
        p.clear=()=>{phys.blocked=solid}
        phys.blocked=(x,y,z,w,h,...a)=>a[0]==='arm'||w===.26&&h===.38||solid(x,y,z,w,h,...a)
      }
      p.punch=()=>{const ok=city.hit(r);e.active.get(r.id).counter=Infinity;return ok}
      return p.target
    },blocked)
    if(!blocked)await capture(page,'6-before')
    for(let i=0;i<5;i++){
      if(i)await advance(page,i*500)
      assert(await page.evaluate(()=>walk.damageProbe.punch()))
    }
    await advance(page,2700)
    if(!blocked)await capture(page,'6-after')
    else{
      const held=await page.evaluate(()=>{const p=walk.damageProbe,b=p.bag();p.clear();return b})
      console.log('blocked satchel',held)
      assert.equal(held.count,1)
      assert(held.held||held.anchor===JSON.stringify(['satchel',100064]))
    }
    await advance(page,22999)
    const before=await snapshot(page)
    assert.equal(before.resident.state,'unconscious')
    await advance(page,23000)
    const after=await snapshot(page)
    const evidence=await page.evaluate(()=>({drops:walk.damageProbe.drops,...walk.damageProbe.bag()}))
    console.log('blows',key,blocked,before.resident.state,after.resident.hp,evidence)
    assert.equal(after.resident.hp,25);assert.equal(after.resident.state,'standing')
    assert.equal(evidence.drops,1);assert.equal(evidence.count,1)
    assert.equal(evidence.carrying,undefined)
    assert(evidence.held?!evidence.bags:evidence.bags&&evidence.anchor===JSON.stringify(['satchel',100064]))
    assert.equal((await audit(page)).contacts.length,5)
  })
  await trial('fracture',async page=>{
    const result=await page.evaluate(()=>{
      const {city,damageProbe:p}=walk,m=city.damage,key='resident:traveller'
      const release=p.bind({key,kind:'resident',maximum:100,owner:'fixture'})
      p.submit('kick',{target:key,revision:0,zone:'rightLeg'})
      release();p.skip(10080)
      const before=m.readBody(key),clock=walk.clockQA.live(),high=clock.now().instant
      walk.clockQA.pin(high-86400000,'Clear')
      walk.clockQA.pin(high,'Clear')
      const after=m.readBody(key)
      p.submit('professional',{target:key,revision:after.revision})
      p.skip(2520)
      return {before,after,final:m.readBody(key)}
    })
    console.log('fracture',result)
    assert.equal(result.before.wounds[0].work,10080)
    assert.deepEqual(result.after,result.before)
    assert.equal(result.final.wounds.length,0)
  })
}
