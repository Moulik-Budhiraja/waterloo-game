import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
export async function run(which,invoke,shot,out){
 let name,who='player',count=0
 const events=[]
 const state=()=>invoke('inspect')
 async function snap(ms,tag=''){
  await invoke('advanceTo',ms)
  const s=await state()
  events.push({name,tag,...s})
  writeFileSync(join(out,'results'+which+'.json'),JSON.stringify(events))
  await shot(name+'-'+ms+tag)
  return s
 }
 async function start(label,p={},actor='player'){
  who=actor;name=label
  console.log(label)
  await invoke('fixture',p)
  return snap(0)
 }
 const press=(key='E',actor=who)=>invoke('input',key,actor)
 async function tap(ms){
  await invoke('advanceTo',ms);await press()
  if(who==='player'){await invoke('advanceTo',ms+50);await press('up')}
 }
 function event(s,event,at){
  assert.equal(s.events.filter(e=>e.event===event&&e.at===at).length,1,JSON.stringify({event,at,s}))
 }
 const sides=[-1049,1049].map(x=>[x,350,-350,20,20,20])
 if(!which||which===1){
  for(const kind of ['bench','cubicle','executive','lift'])for(let finish=0;finish<6;finish++){
   const s=await start(kind+finish,{kind,finish})
   const size=o=>['x','y','z'].map(k=>Math.round(1000*(o.bounds.max[k]-o.bounds.min[k])))
   const [desk,chair]=s.pieces
   assert.deepEqual(size(desk),kind==='executive'?[1900,741,900]:[1600,741,kind==='lift'?751:750])
   assert(Math.abs(chair.bounds.min.y)<.001&&Math.abs(chair.bounds.max.y-1.03)<.001)
   assert(Math.abs(desk.bounds.min.y)<.001)
   if(kind==='cubicle'){
    assert.equal(s.pieces.length,5)
    assert.equal(size(s.pieces[2])[1],finish<3?1600:1200)
   }
   if(kind==='bench'&&finish===0||kind==='cubicle'&&finish===3)await shot(name,['detail'])
   count++
  }
  assert.equal(count,24)
  await start('reference',{reference:true});await shot(name,['reference'])
  await start('triple',{kind:'cubicle',bays:3})
  const run=await snap(1000)
  await shot(name,['run'])
  const returns=run.pieces.filter(p=>p.kind==='return')
  assert.equal(returns.length,4);assert.equal(run.pieces.filter(p=>p.kind==='back').length,3)
  assert.equal(Math.round((returns.at(-1).bounds.max.x-returns[0].bounds.min.x)*1000),6840)
  await start('blocked');await invoke('advanceTo',2000);await invoke('obstacle',sides)
  assert.deepEqual((await snap(2000)).access,[])
  await invoke('obstacle',sides.slice(0,1));assert.deepEqual((await snap(2000,'east')).access,[1])
  for(const gap of [0,1])await start('support'+gap,{gap})
  await assert.rejects(invoke('fixture',{gap:2}),/Unsupported/)
 }
 if(!which||which===2){
  for(const actor of ['player','resident']){
   await start(actor,{},actor);await press()
   if(actor==='player'){await invoke('advanceTo',100);await press('repeat')}
   const s=await snap(550);event(s,'contact',550);event(s,'occupied',550)
   assert.equal(s.occupant,actor);assert.deepEqual(s.physical.flat(),['seat'])
   event(await snap(750),'finish',750)
   if(actor==='player'){await invoke('advanceTo',800);await press('up')}
   await tap(1000);event(await snap(1150),'unload',1150)
   const end=await snap(1350);event(end,'vacated',1350)
   assert.equal(end.events.filter(e=>e.event==='occupied').length,1);assert.deepEqual(end.physical.flat(),[])
  }
  for(const fault of ['glass','move','pelvis']){
   await start(fault);await tap(0);await invoke('advanceTo',500)
   if(fault==='glass')await invoke('obstacle',[[-345,900,-340,10,1800,800]])
   if(fault==='move')await press('move')
   if(fault==='pelvis')await invoke('force',{pelvis:false})
   const s=await snap(550);event(s,fault==='pelvis'?'miss':'cancel',fault==='pelvis'?550:500)
   assert.equal(s.occupant,'');assert.deepEqual(s.physical.flat(),[])
   await invoke('advanceTo',900);await invoke('obstacle',[]);await invoke('force',{pelvis:true});await invoke('pose')
   await tap(1000);event(await snap(1550),'occupied',1550)
   await invoke('advanceTo',1800);await invoke('obstacle',sides);await tap(2000)
   assert.equal((await snap(2050)).occupant,'player')
   await invoke('obstacle',[]);await tap(2500);event(await snap(2850),'vacated',2850)
  }
  await start('race');await press();await press('E','resident')
  const s=await snap(550);event(s,'refusal',0);assert.equal(s.occupant,'player')
  await start('floor');await invoke('force',{level:false});await tap(0);event(await snap(550),'refusal',0)
 }
 if(!which||which===3){
  const p={kind:'lift',park:true,display:5000}
  for(const cut of [false,true]){
   const first=await start(cut?'power':'travel',p);await tap(0)
   event(await snap(450),'contact',450);event(await snap(600),'withdraw',600)
   const mid=await snap(4700);assert.equal(mid.height,910);assert.equal(mid.demand,120)
   if(cut){
    await invoke('force',{power:false});const stopped=await snap(4700,'cut')
    assert.equal(stopped.demand,0);assert(!stopped.running)
    await invoke('advanceTo',5000);await invoke('force',{power:true})
    assert.equal((await snap(5500)).height,910);await tap(5500)
   }
   const end=await snap(cut?10200:8950)
   assert.equal(end.height,1080);assert.equal(Math.round(1000*(end.display-first.display)),340)
   assert.deepEqual(end.plug,first.plug);assert.equal(end.demand,0)
  }
  await start('slack',{...p,slack:339});await tap(0);event(await snap(450),'refusal',0)
  await start('mobility',{kind:'lift',mobility:true});await tap(0)
  for(const [ms,height] of [[450,800],[3950,940],[7450,1080]])assert.equal((await snap(ms)).height,height)
  await start('intrusion',p);await tap(0);await invoke('advanceTo',1000)
  await invoke('obstacle',[[-725,925,675,50,50,50]])
  const s=await snap(1000);event(s,'blocked',1000);assert.equal(s.height,762);assert.equal(s.demand,0)
  assert.equal((await snap(8950)).height,762)
 }
 if(which===4||which===0){
  for(let finish=0;finish<6;finish++){
   const s=await start('meeting'+finish,{kind:'table',finish})
   assert.equal(s.pieces.filter(p=>p.kind==='chair').length,6)
   assert.equal(s.pairs.filter(p=>p.free).length,3)
   for(const [i,p] of s.pairs.entries()){
    assert.equal(p.x,(i-1)*1400);assert.equal(p.clock[0]-p.board[0],380)
   }
   assert(s.physical.every(a=>!a.length))
  }
  await shot('meeting-close',['detail'])
  for(const change of [{width:4199},{depth:4579},{wall:'glass'},{wallGap:2}])assert.equal(await invoke('probe',{kind:'table',...change}),null)
  for(const pitch of [1379,1380,1400])assert.deepEqual(await invoke('transferGap',pitch),{gap:pitch-680,fits:pitch>=1380})
  await invoke('advanceTo',1000);assert(await invoke('reserve',1))
  assert.equal((await snap(1000)).pairs.filter(p=>p.free).length,2)
  await invoke('advanceTo',1010);await press();event(await snap(1010),'refusal',1010)
  await invoke('advanceTo',2000);assert(await invoke('release',1))
  assert.equal((await snap(2000)).pairs.filter(p=>p.free).length,3)
  await start('reference-table',{kind:'table',reference:true})
 }
 if(which===5||which===0){
  const p={kind:'file'},parcel={serial:1,mass:12000,size:[400,250,300]}
  await start('file',p);await tap(0)
  for(const [ms,x] of [[450,0],[650,150],[850,300],[1150,300]]){
   const s=await snap(ms);assert.equal(s.travel,x,JSON.stringify(s))
   if(ms===450)event(s,'contact',450)
   if(ms===1150)event(s,'finish',1150)
  }
  await invoke('advanceTo',1200);assert(await invoke('transfer',parcel))
  const filled=await snap(1200);assert.equal(filled.grams,42000);assert.equal(filled.volume,30000000)
  await invoke('advanceTo',1300);await invoke('input','E','player','lower');event(await snap(1300),'refusal',1300)
  await invoke('advanceTo',1350);await press('up');await tap(1500)
  const closed=await snap(2350);assert.equal(closed.travel,0);assert.equal(closed.grams,42000);assert(!closed.accessible)
  await invoke('advanceTo',3000);const saved=await invoke('checkpoint');await invoke('stop')
  assert(await invoke('restore',saved));assert(await invoke('transfer',parcel));assert.equal((await snap(3000)).count,1)
  await start('locked',{...p,locked:true});await tap(0);event(await snap(450),'refusal',0)
  for(const bad of [{mass:12001},{size:[401,250,300]}]){
   await start(bad.mass?'weight':'oversize',p);await tap(0);assert((await snap(1150)).accessible)
   assert.equal(await invoke('transfer',{...parcel,...bad}),false);assert.equal((await snap(1200)).count,0)
  }
  await start('paused',p);await tap(0);await snap(650)
  const half=await invoke('stop');await invoke('advanceTo',1000);assert(await invoke('restore',half))
  const restored=await snap(1000);assert.equal(restored.travel,150);assert(!restored.accessible)
  await invoke('grant',true);await tap(1500);assert.equal((await snap(2150)).travel,300)
 }
 if(which===6||which===0){
  for(const screen of [undefined,'bank','clinic']){
   const p={kind:'reception',screen},name=screen??'office'
   const front=await start(name+'-visitor',{...p,visitor:'high'})
   assert.equal(front.screen,name);assert.equal(front.pieces.filter(p=>p.kind==='chair').length,2)
   assert(!front.visitor.stores?.length)
   await press();event(await snap(0,'-attempt'),'refusal',0)
   await start(name+'-low',{...p,visitor:'low'});assert.deepEqual((await snap(1000)).approach,[.9,2,1.5])
   await start(name+'-staff',p);await tap(0)
   const seated=await snap(750);assert.equal(seated.occupant,'player',JSON.stringify(seated))
   await invoke('advanceTo',1000);assert(await invoke('ride','motion',true,true))
   assert.equal((await snap(1000)).physical.flat().length,1)
   await invoke('advanceTo',1010);assert.equal(await invoke('ride','other',true,true),false);await snap(1010)
   await invoke('advanceTo',1500);assert(await invoke('ride','motion',true,true,true));assert.equal((await snap(1500)).occupant,'player')
   await invoke('advanceTo',2000);assert(await invoke('damage'));assert.equal(await invoke('damage'),false)
   const broken=await snap(2000);event(broken,'invalidated',2000);assert.equal(broken.physical.flat().length,0)
   await tap(2100);event(await snap(2700),'refusal',2100)
  }
 }
 console.log('Passed',which,events.length,'paired frames')
}
