// Populated compatibility route and controlled alternatives. The game itself
// owns the gesture, the counter, the player's money and the inventory ledger.
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
const B=[39606058,4.25,7.74,-1,.12,2.64,2.32,9.2,5.398,1.1,7.148,64]
const D=[225058918,-18.388,-21.5415,0,.18,-14.94,3.43,-17.80,-18.388,1.1,-22.536,73]
const C=[555850424,-2.876,13.83,1,.27,-4.1,2.83,19.7,-4.146,1.17,14.391,72]
export async function game(n,browser,url,out,probe,market=n===4){
 const minute=market?1023:780,seed=market?12345:421
 const viewport=market?{width:1060,height:648}:{width:960,height:540}
 const page=await browser.newPage({viewport,deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto'})
 const rows=[],errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text().slice(-600))}})
 page.setDefaultTimeout(160000)
 const utc=market?'2026-09-17T21:03:00Z':'2026-10-06T17:00:00Z'
 await page.clock.setFixedTime(new Date(utc))
 await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(utc),report:null}}))
 await page.addInitScript(({seed,minute})=>{
  let s=seed
  Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
  localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute}))
  const o=new MutationObserver(()=>{
   if(window.walk&&document.body.classList.contains('ready')){walk.freeze();o.disconnect()}
  })
  o.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
 },{seed,minute})
 const ready=()=>page.waitForFunction(()=>{
  if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
  return window.walk&&window.foodLab&&walk.things.ready&&document.body.classList.contains('ready')&&
   +getComputedStyle(document.querySelector('#loading')).opacity===0
 })
 let current
 async function place(pose){
  current=pose
  await page.evaluate(async({pose:[id,u,v,q,pitch],minute})=>{
   const w=walk,l=w.plan.layouts.find(l=>l.b.id===id),door=l.doors[0]
   w.waterloo.set({minute,sky:'Clear'})
   if(!await w.go(door.x,door.z,door.yaw,.14))throw Error('travel')
   const r=w.rooms.load(l,1)
   await r.ready;await document.fonts.ready
   const [x,z]=r.world(u,v),yaw=r.yaw+q*Math.PI/2
   w.rooms.enter(r);w.p.teleport(x,r.y,z,yaw);w.chase.distance=4.5
   w.chase.place(yaw,pitch);w.update(0,true)
  },{pose,minute})
 }
 const tick=frames=>page.evaluate(n=>{for(let k=0;k<n;k++)walk.update(1/60);walk.render()},frames)
 const click=()=>page.mouse.click(viewport.width/2,viewport.height/2)
 const restart=async()=>{await page.evaluate(()=>walk.things.flush());await page.reload();await ready()}
 async function read(stage){
  const row=await page.evaluate(async()=>{
   const models=await foodLab.wait(),w=walk,{cash,item,history,property:b}=w.city.state.data
   const v=b.food&&w.inventoryQA.service.get(b.food)
   const {units,doses,timers}=foodLab.receipt()
   return {cash,item,id:b.food,place:v?.place,grams:v?.gross,portions:v?.def.portions,models,
    sales:b.receipts.filter(r=>r.sale).length,history:history[0],motion:w.life.motion,
    notice:w.city.message,prompt:document.querySelector('#act').innerText,units,doses,timers}
  })
  console.log(stage,row.cash,row.item?.left,row.grams,row.models.map(m=>m.model),row.doses.length,row.prompt)
  rows.push({stage,...row})
  return row
 }
 async function frames(name,detail=false){
  for(const view of detail?['chase','wide','close','context']:['chase','wide']){
   const image=await page.evaluate(({view,frame})=>{
    const w=walk,c=w.chase.camera,old=c.clone(),r=w.rooms.active
    const at=(u,y,v)=>{const [x,z]=r.world(u,v);return [x,r.y+y,z]}
    try{
     if(view==='wide'){
      c.position.set(...at(...frame));c.lookAt(...at(...frame.slice(3)));c.fov=frame[6]
     }else if(view!=='chase'){
      const obj=w.life.hands.held.children.find(o=>o.name===foodLab.receipt().units.find(u=>u.id===w.city.state.data.property.food).key)
      if(!obj)throw Error('No serving in hand')
      obj.updateWorldMatrix(true,true)
      const vec=(x,y,z)=>obj.position.clone().set(x,y,z),box=obj.name.startsWith('takeout')||obj.name.startsWith('plate')
      const target=obj.localToWorld(vec(0,box?.04:obj.name==='short-1'?.061:.11,0))
      const context=view==='context'
      c.position.copy(obj.localToWorld(context?vec(-1.02,.78,.08):box?vec(.025,.405,.22):vec(-.075,.145,.305)))
      if(context)target.lerp(vec(w.p.x,w.p.y+1.16,w.p.z),.64)
      c.lookAt(target);c.fov=context?66:box?36:50;c.near=context?.05:.04
     }
     c.updateProjectionMatrix();c.updateMatrixWorld(true);w.render()
     return w.renderer.domElement.toDataURL()
    }finally{c.copy(old);c.updateMatrixWorld(true)}
   },{view,frame:current.slice(5)})
   writeFileSync(join(out,name+'-'+view+'.png'),Buffer.from(image.split(',')[1],'base64'))
  }
 }
 try{
  await page.goto(url);await ready()
  await place(market?C:n===6?D:B)
  await tick(60)
  if(probe){
   await probe({page,place,frames,read,click,tick,restart,B,C,D,market,rows,viewport})
  }else if(n>=5){
   await alternatives({n,read,page,tick,click,restart,place,frames})
  }else{
   const before=await read('before')
   assert.equal(before.cash,45)
   await frames('start')
   await page.keyboard.down('e');await tick(1)
   await page.keyboard.down('e');await tick(29);await page.keyboard.up('e');await tick(30)
   const full=await read('collected')
   assert.equal(full.place.slot,'right')
   assert.equal(full.models[0].model,market?'short-1':'bottle-1')
   assert.equal(full.grams,market?370:530)
   await frames('collected',true)
   if(market)await page.keyboard.press('e')
   else await click()
   await tick(60)
   const early=await read('early')
   assert.equal(early.motion,'eat');assert.equal(early.item.left,3)
   if(market)await page.evaluate(async()=>{
    if(!await walk.go(345.5755,-250.51835,.462,-.08))throw Error('outside')
    walk.update(0,true)
   })
   else{
    await click();await tick(60)
    const partial=await read('partial')
    assert.equal(partial.grams,363)
    assert.equal(partial.doses[0].denominator,3)
    await frames('partial',true)
    await place(D)
   }
   await read('away');await restart();await read('reload')
   await place(market?C:D);await tick(1)
   if(market){
    await page.keyboard.press('e');await tick(1)
    const fullBag=await read('full bag')
    assert.match(fullBag.notice,/bag is full/)
   }
   await page.keyboard.press('p')
   const unpack=page.locator('#phonePanel button').filter({hasText:/unpack/i}).first()
   console.log('phone',await page.locator('#phonePanel').innerText())
   await unpack.click({timeout:9000});await tick(30)
   const back=await read('unpacked')
   assert.equal(back.place.slot,'right')
   assert.equal(back.models[0].model,market?'short-1':'bottle-1')
   assert.equal(back.doses.length,market?0:1)
   await frames('unpacked',true)
   if(market){
    // First cancel before mouth contact. Then withdraw the real hand
    // during lowering. Neither attempt may post a portion or a dose.
    await click();await tick(12)
    await page.evaluate(()=>walk.controls.arbitration.cancel('blur'))
    await tick(100)
    const cancelled=await read('cancelled')
    assert.equal(cancelled.item.left,3);assert.equal(cancelled.doses.length,0)
    await click();await tick(72)
    assert(await page.evaluate(()=>walk.city.state.property.equip(false)))
    await tick(30)
    const lost=await read('lost grip')
    assert.equal(lost.item.left,3);assert.equal(lost.doses.length,0)
    assert(await page.evaluate(()=>walk.city.state.property.equip(true)))
    await tick(22)
    await page.evaluate(()=>walk.inventoryQA.fault())
    await click();await tick(88)
    await page.evaluate(()=>walk.update(1.48-88/60))
    assert.equal((await read('1.48')).item.left,3)
    await tick(2)
    assert.equal((await read('past')).item.left,2)
    await page.evaluate(()=>{
     walk.controls.arbitration.cancel('blur')
     walk.inventoryQA.release();walk.things.flush()
    })
    await place(D);await restart()
    assert.equal((await read('durable')).doses.length,1)
   }else{
    await click();await tick(120)
    assert.equal((await read('one left')).grams,196)
    await click();await tick(120)
    const end=await read('empty')
    assert(!end.id&&!end.item);assert.equal(end.doses.length,3)
    assert.equal(new Set(end.doses.map(d=>d.key)).size,3)
    assert.equal(end.units.filter(u=>u.outcome==='shell').length,1)
    const shell=end.units.find(u=>u.outcome==='shell')
    assert.equal(shell.from,full.id)
    assert.equal(await page.evaluate(id=>walk.inventoryQA.service.get(id).gross,shell.id),30)
    await frames('empty')
   }
   for(const row of rows.slice(1)){
    assert.equal(row.cash,43);assert.equal(row.sales,1)
    assert.equal(row.history,full.history)
    if(row.stage!=='empty'){assert.equal(row.id,full.id);assert.equal(row.portions,row.item.left)}
   }
  }
  assert.deepEqual(errors,[])
 }finally{
  writeFileSync(join(out,probe&&market?'central.json':'results.json'),JSON.stringify({rows,errors},null,2))
  await page.context().close()
 }
}

// Freeze just the other bodies, reusing the game's resident rig, conversation,
// contact code and clocks. The 54 mm separation is a supplied fixture fact.
async function resident(page){
 await page.evaluate(()=>{
  const {crowd,p,chase,life}=walk
  const actor=crowd.selected.find(r=>r.actor?.person.group.visible)?.actor
  if(!actor)throw Error('No resident rig')
  const yaw=chase.yaw+Math.PI
  p.heading=yaw;chase.place(yaw,.12)
  const r={id:7,x:p.x-Math.sin(yaw),y:p.y,z:p.z-Math.cos(yaw),a:yaw+Math.PI,actor,action:'standing',rank:0}
  const person=actor.person
  for(const o of crowd.selected)if(o.actor)o.actor.person.group.visible=o.actor===actor
  const pin=()=>{
   crowd.selected=[r];person.group.visible=true
   person.pose({x:r.x,y:r.y,z:r.z,heading:r.a,elapsed:p.elapsed,phase:0,moving:0,land:0,vy:0,
    grounded:true,running:0},()=>r.y,true,'walk')
   person.group.updateMatrixWorld(true)
  }
  crowd.tick=pin;pin()
  const present=life.hands.present.bind(life.hands)
  let offered
  life.hands.present=(body,point,k,obj)=>{
   const hand=present(body,point,k,obj)
   if(obj)offered=hand.clone()
   return !obj&&offered?offered.clone().add(hand.set(.054,0,0)):hand
  }
  walk.update(0,true)
 })
}
async function alternatives({n,page,tick,click,read,frames,place,restart}){
 if(n===5){
  await page.evaluate(()=>{
   const w=walk,{state}=w.city
   if(!state.purchase('half',false,true,{x:264.684954,y:7.755,z:-261.062946,product:'half'}))throw Error('box')
   w.life.product='half';w.life.portions=4
  })
  await tick(12)
  for(let k=0;k<2;k++){await click();await tick(120)}
  const cut=await read('cut')
  assert.equal(cut.grams,350)
  await frames('cut',true)
  // A partial order cannot be converted into a paid lunch.
  assert(await page.evaluate(()=>{
   const state=walk.city.state,d=state.data,prior=d.work,cash=d.cash
   d.work={customer:{id:7},kind:'lunch',collected:true,fee:8}
   try{return !state.handoff(7)&&d.cash===cash&&d.item.left===2}
   finally{d.work=prior}
  }))
  await resident(page)
  await tick(1)
  await page.evaluate(()=>walk.city.talk(walk.crowd.selected[0]))
  console.log(await page.locator('#phonePanel').innerText())
  await page.locator('#phonePanel button').filter({hasText:/offer/i}).first().click({timeout:9000})
  const exchange=await page.evaluate(()=>{
   const w=walk,city=w.city,r=city.crowd.selected[0]
   const details=()=>({id:r.id,facing:city.facing(r),holding:city.crowd.hold,visible:r.actor.person.group.visible,
    allowed:city.allows('use','life'),motion:w.life.motion,held:w.life.hands.held?.visible,grounded:w.p.grounded,
    range:Math.hypot(w.p.x-r.x,w.p.z-r.z),height:w.p.y-r.y,
    sharing:!!city.state.data.item&&city.state.canShare(r.id,city.state.data.item,city.state.data.work),
    elapsed:w.p.elapsed-(city.exchange?.start??0),exchange:city.exchange?.kind})
   const before=details()
   let after
   for(let i=0;i<94;i++){
    w.update(1/60)
    if(!city.exchange&&!after)after={i,...details()}
   }
   return {before,after}
  })
  assert(exchange.before.sharing&&exchange.after&&exchange.after.i>=92&&exchange.after.i<=93)
  const gift=await read('gift')
  assert(!gift.id&&gift.units[0].recipient===7)
  assert.equal(gift.sales,1)
  await frames('gift')
  const ticks=Math.round(gift.timers[0][1]*60)
  await tick(ticks)
  assert.equal((await read('resident bite')).units[0].left,1)
  await tick(60)
  await page.evaluate(()=>walk.crowd.flee.set(7,walk.p.elapsed+30))
  await tick(90)
  const paused=await read('paused')
  assert(Math.abs(paused.timers[0][1]-2)<.00001)
  await frames('paused')
  await restart();await place(B);await resident(page)
  await tick(119)
  assert.equal((await read('resumed')).units[0].left,1)
  await tick(1)
  const end=await read('finished')
  assert.equal(end.units.find(u=>u.id===cut.id).left,0)
  assert.equal(end.doses.length,4);assert.equal(end.sales,1)
  await frames('finished')
 }else{
  await page.evaluate(()=>{
   if(!walk.city.state.purchase('meal',false,true))throw Error('meal')
   walk.life.product='meal';walk.life.portions=4
  })
  await tick(5)
  const fresh=await read('fresh')
  const expose=(delta,celsius,recall=false)=>page.evaluate(({id,until,celsius,recall})=>
   foodLab.interval(id,[{until,celsius,recall}]),{id:fresh.id,until:fresh.units[0].cursor+delta*60000,celsius,recall})
  await expose(60,2)
  await tick(120);await restart();await place(D)
  await expose(135,21);await expose(135,21);await expose(15,30.01)
  assert.equal((await read('fading')).units[0].age,21600000)
  await tick(120);await expose(165,21)
  assert.equal((await read('spent')).units[0].age,28800000)
  await expose(165,21,true)
  assert(await page.evaluate(()=>!walk.city.state.canShare(7,walk.city.state.data.item,undefined)))
  await page.keyboard.press('p');await page.locator('#phonePanel button').filter({hasText:/unpack/i}).first().click({timeout:9000})
  await tick(10);await click();await tick(120)
  const end=await read('recalled')
  assert.equal(end.doses.length,0)
  assert.equal(end.item.left,4)
  assert.equal(await page.evaluate(id=>foodLab.inspect('player',id).qualityAllowsSale,fresh.id),false)
  await frames('recalled',true)
  // Use the phone throw on the recalled meal and check the game impact.
  await page.keyboard.press('p')
  await page.locator('#phonePanel button').filter({hasText:/throw/i}).first().click({timeout:9000})
  await tick(1)
  const flight=await read('launch')
  assert(!flight.id&&flight.units[0].flight)
  await tick(180)
  const landing=await read('impact')
  assert.equal(landing.units.filter(u=>u.outcome==='spent').length,1)
  assert.equal(landing.units.filter(u=>u.outcome==='shell').length,1)
  assert.equal(landing.doses.length,0)
  await frames('impact')
  await place(B)
  await kitchen({page,tick,click,read,frames,restart,place})
 }
}

// Staged supplier and kitchen requests use the production Inventory and
// contact API. The bin opening and free capacity are injected fixture facts.
async function kitchen({page,tick,click,read,frames,restart,place}){
 const issue=(key,raw,ingredient)=>page.evaluate(({key,raw,ingredient})=>{
  const {pack,...base}=foodLab.fixture()
  const q={...base,key,batch:'fixture',to:raw?pack:{actor:'player',slot:'right'},verb:'issue'}
  if(ingredient){
   q.verb='cook';q.quality='good'
   q.ingredients=[{id:ingredient,revision:walk.inventoryQA.service.get(ingredient).revision,portions:1}]
  }
  const token=foodLab.preview(q),r=foodLab.contact(token,{clear:true})
  if(!r?.ok)throw Error(key+' '+r?.reason)
  if(ingredient&&!foodLab.contact(token,{clear:true}).ok)throw Error('cook retry')
  return q.id
 },{key,raw,ingredient})
 const bites=async(count)=>{
  for(let i=0;i<count;i++){await click();await tick(120)}
 }
 const sandwich=await issue('wedge-1')
 await tick(30)
 await bites(3)
 const last=await read('last bite')
 assert.equal(last.id,sandwich);assert.equal(last.item.left,1)
 await frames('sandwich',true)
 await bites(1)
 const empty=await read('wrapper')
 const wrapper=empty.units.find(u=>u.from===sandwich)
 assert.equal(wrapper.outcome,'shell')
 const deposit=await page.evaluate(id=>{
  const {pack,...base}=foodLab.fixture()
  const q={...base,verb:'discard',id,revision:walk.inventoryQA.service.get(id).revision,
   to:{anchor:'test-bin',offsite:true}}
  const accept=capacity=>foodLab.contact(foodLab.preview(q),{clear:true,distance:.7,opening:[200,200,200],capacity})
  return [accept(0).ok,accept(1).ok,accept(1).ok]
 },wrapper.id)
 assert.deepEqual(deposit,[false,true,true])
 await restart();await place(B);await tick(20)
 assert.deepEqual(await page.evaluate(()=>walk.inventoryQA.service.at('test-bin').map(v=>v.id)),[wrapper.id])
 const cup=await issue('coffee-1')
 await tick(30);await bites(1)
 const opened=await read('open cup')
 assert.equal(opened.id,cup);assert.equal(opened.item.left,2)
 await page.keyboard.press('p')
 await page.locator('#phonePanel button').filter({hasText:/throw/i}).first().click({timeout:9000})
 await tick(200)
 await page.evaluate(()=>walk.city.state.food.impact([0,0,0]))
 const landed=await read('cup impact')
 assert.equal(landed.units.filter(u=>u.id===cup&&u.outcome==='spent'&&u.loss===220).length,1)
 assert.equal(landed.units.filter(u=>u.from===cup).length,1)
 assert.equal(landed.doses.filter(d=>d.unit===cup).length,1)
 const raw=await issue('frozen-2',true),plate=await issue('plate-2',false,raw)
 await tick(30);await page.evaluate(()=>foodLab.wait());await tick(6)
 const meal=await read('kitchen')
 assert.equal(meal.id,plate);assert.equal(meal.grams,900)
 assert(await page.evaluate(()=>walk.life.hands.plate&&walk.life.hands.held.fork.visible))
 await frames('plate',true)
 await bites(4)
 const dish=await read('dirty')
 assert(!dish.item)
 assert.equal(dish.units.find(u=>u.id===plate).outcome,'dirty')
 assert.equal(dish.units.filter(u=>u.from===plate).length,0)
 assert.equal(dish.doses.filter(d=>d.unit===plate&&d.quality==='good').length,4)
 assert.equal(dish.sales,1)
 assert.equal(dish.cash,meal.cash)
 const inventory=()=>page.evaluate(({plate,raw})=>{
  const i=walk.inventoryQA.service
  return [i.get(plate).gross,i.get(raw).def.portions,i.at('test-bin').length]
 },{plate,raw})
 assert.deepEqual(await inventory(),[420,3,1])
 await restart()
 assert.deepEqual(await inventory(),[420,3,1])
 assert.equal((await read('recovered')).doses.length,9)
}
