import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
export async function exercise({n,call,at,page,capture,log,out,enter}){
 const setup=async(desk='full',chair='task',who='resident',options={})=>{
  await call('fixture',desk,chair,who,false,{desk,chair,height:740,leaf:0,drawer:0,target:{},placement:'desk',receipt:0,...options})
 }
 const observe=async(name,t)=>{
  const r=await at(t)
  await capture(name+'-'+t)
  return r
 }
 const press=async(j,t=100)=>{
  await at(t);const r=await call('position',j)
  console.log('offer',j,t,r.winner)
  await page.keyboard.down('e');await at(t+50);await page.keyboard.up('e')
 }
 const travel=async()=>{
  const save=await call('suspend')
  assert(await page.evaluate(()=>walk.go(57.8,58.1,0,.15)))
  await enter()
  return call('restore',save)
 }
 const events=(r,name)=>r.work.events.filter(e=>e.event===name)
 const parked={placement:'park'}
 const report=async name=>{
  log[name]=await call('inspect')
  console.log(name,JSON.stringify(log[name].work.events))
 }
 if(n===4){
  for(const [desk,kind] of [['full','laptop'],['gaming','keyboard'],['lift','laptop']]){
   const standing=desk==='lift'
   await setup(desk,'task','resident',standing?{height:1080,...parked}:{})
   await call('device',kind);await observe(desk,0)
   await at(100);assert(await call('assign'))
   const first=standing?250:1000
   if(!standing)assert((await observe(desk,850)).resident)
   const times=[0,200,400,600,1000,1200,1400,1600].map(t=>t+first)
   for(const t of times){
    const r=await observe(desk,t)
    if(t===1000&&desk==='full'){
      const {data}=await call('capture',false,true,true)
      writeFileSync(join(out,'close.jpg'),Buffer.from(data,'base64'))
    }
    const touch=events(r,'work').at(-1)
    assert.equal(touch?.at,t,JSON.stringify(r.work.events))
    assert(touch.detail.every(h=>h.error<=2))
   }
   await observe(desk,first+2000)
   const r=await observe(desk,first+2150)
   for(const k of ['work','key'])assert.deepEqual(events(r,k).map(e=>e.at),times)
   assert.equal(events(r,'withdrawn')[0].at,first+2150)
   if(!standing)assert.equal((await observe(desk,3500)).trace.find(e=>e.event==='vacated')?.time,3500)
   await report(desk)
  }
  for(const key of ['powered','allowed','open','input','ready']){
   await setup();await call('device','laptop',{[key]:false});await at(100)
   assert(!await call('assign'));assert.equal(events(await at(3050),'key').length,0)
  }
  await setup();await call('device');await at(100);assert(await call('assign',2000,true,1400))
  const r=await observe('revoked',1550)
  assert(r.resident);assert.deepEqual(events(r,'key').map(e=>e.at),[1000,1200])
  await call('permit',true);assert(await call('assign',500,false))
  const retry=await observe('retry',1700)
  assert.equal(events(retry,'key').at(-1).serial,2)
 }
 if(n===5){
  const lift=async()=>{await setup('lift','task','player',parked);await call('device')}
  await lift();await observe('lift',0);await press('height')
  for(const [t,h] of [[550,740],[4800,910],[9050,1080]]){
   const r=await observe('rise',t)
   assert.equal(r.work.s.height,h,JSON.stringify(r.work));assert.equal(r.work.motor,t!==9050)
   assert.equal(r.loadHeight,h)
  }
  await lift();await press('height');const middle=await observe('cut',4800)
  await call('grant',{power:false});await at(4810)
  const restored=await travel()
  assert.equal(restored.work.s.height,910);assert.deepEqual(restored.work.facts.loads,middle.work.facts.loads)
  assert(!restored.work.motor);await observe('restored',0)
  await call('grant',{power:true});await press('height')
  assert.equal((await observe('resumed',4800)).work.s.height,1080)
  for(const f of [{cable:339},{blocks:[[-500,980,100,500,1020,500]]},{occupied:true},{loads:[{grams:50001,id:'weight'}]},{loads:[{grams:50000,id:'weight'}]}]){
   await lift();await call('grant',f);await press('height')
   const r=await at(9050);assert.equal(r.work.s.height,f.loads?.[0].grams===50000?1080:740)
  }
  await setup('lift','task','player',{height:800,...parked});await call('grant',{accessible:true})
  assert(await call('mobility'));await call('grant',{blocks:[[-10,759,100,10,770,200]]});assert(!await call('mobility'))
 }
 if(n===6){
  const closed=()=>setup('secretary','task','player',parked)
  await closed();await observe('closed',0);await press('leaf')
  assert.equal((await observe('opening',750)).work.s.leaf,45)
  assert((await observe('open',950)).work.ready)
  await at(1500);await call('book',true)
  await press('leaf',2000);assert.equal((await observe('book',3000)).work.s.leaf,90)
  await call('book',false);await press('leaf',4000)
  assert.equal((await observe('shut',4850)).work.s.leaf,0)
  await closed();const start=await observe('drawer',0);await press('drawer')
  const half=await observe('drawer',750);await call('stop')
  assert.equal(half.work.s.drawer,97.5);assert(!half.work.access)
  await press('drawer',1500)
  const end=await observe('drawer',2150)
  assert(end.work.access);assert.equal(end.work.s.drawer,195)
  assert.deepEqual(start.inventory.letter,end.inventory.letter)
  assert.equal(end.inventory.letter.place.parent,end.inventory.store.id)
  await setup('secretary','task','player',{leaf:90,...parked})
  assert(await call('impact','stay',0))
  const broken=await observe('stay',0);assert(!broken.work.ready);assert(broken.inventory.store)
 }
 if(n===7){
  const kitchen=()=>setup('full','kitchen','player',parked)
  await kitchen();const start=await observe('kitchen',0)
  for(const [i,step] of ['preview','grip','place','place'].entries()){
   await at(i*1000);assert(await call('transfer',step,1));await capture('chair-'+i)
  }
  const r=await call('inspect')
  assert.equal(events(r,'place').length,1);assert.equal(r.inventory.chair.revision,2)
  assert.equal(r.inventory.chair.owner,start.inventory.chair.owner);assert.equal(r.inventory.chair.def.mass,6000)
  const restored=await travel();assert.deepEqual(restored.inventory.chair,r.inventory.chair)
  await call('pose');await at(100);await page.keyboard.down('e');await at(150);await page.keyboard.up('e')
  assert((await observe('reenter',850)).seat)
  for(const f of [{meal:true},{occupied:true},{rights:false}]){
   await kitchen();await call('grant',f);assert(!await call('transfer','grip',1))
   assert.equal((await call('inspect')).inventory.chair.revision,0)
  }
  for(const c of ['task','racer','kitchen']){
   await setup('full',c);assert.equal((await call('riding')).contacts.length,c==='kitchen'?0:5)
  }
  for(const part of ['tyre','pad']){
   await setup('full',part==='pad'?'racer':'task');await call('device');await at(100);assert(await call('assign'))
   await observe(part,1200);assert(await call('impact',part,0))
   const end=await observe(part,2800)
   await report(part)
   assert.equal(events(end,'key').length,part==='pad'?8:2)
   if(part==='tyre'){
    for(const k of ['invalidated','handoff'])assert.equal(events(end,k).length,1)
    assert(!end.resident);assert(await call('impact',part,100))
    assert((await call('inspect')).work.seat);assert(await call('input','resident'));assert((await at(3550)).resident)
   }
  }
 }
}
