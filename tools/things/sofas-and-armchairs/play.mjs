import assert from 'node:assert/strict'
export async function play(n,page,snap){
 const report={}
 let t=0,name='',aim
 const call=(method,...args)=>page.evaluate(([method,args])=>walk.softSeatingQA[method](...args),[method,args])
 const state=()=>call('inspect')
 async function frame(key,model='track',point='bay1'){
  name=n+'-'+key;t=0
  await call('prepare',model)
  aim=await call('aim',point)
  await see(0)
 }
 async function to(ms){
  assert(ms>=t)
  await call('advance',ms-t);t=ms
 }
 async function see(ms){
  await to(ms)
  const key=name+'-'+String(t).padStart(4,'0')
  for(const v of ['C','W'])await snap(key+'-'+v,v)
  const s=await state()
  report[key]={measurements:s.measurements,motion:s.motion,occupants:s.state.occupants,history:s.history}
  return s
 }
 async function press(ms,key='e',hold=50){
  await to(ms);await call('pose')
  if(key==='touch')await call('touch',...aim)
  else{
   await page.keyboard.down(key)
   if(hold>100){await to(ms+100);await page.keyboard.down(key)}
   await to(ms+hold);await page.keyboard.up(key)
  }
 }
 const event=(s,key,ms)=>assert(s.motion.events.some(e=>e.event===key&&e.time===ms),JSON.stringify(s.motion))
 const lie=async(model,key)=>{await frame(key,model,'lie');await press(100,'touch');event(await see(650),'contact',650);await see(850)}
 if(n===4){
  await frame('shift');await to(100);await call('pose')
  await page.keyboard.down('e');await to(200);await page.keyboard.down('e')
  event(await see(650),'contact',650)
  const s=await see(850)
  assert.equal(s.motion.actors[0].compression,12)
  await to(1000);await page.keyboard.up('e')
  await press(1100,'d');assert.equal((await see(1264)).motion.actors[0].lift,149)
  event(await see(1428),'shift',1428)
  await frame('busy');assert(await call('actor','resident','bay2'));await press(100);await press(1100,'d')
  assert.deepEqual((await see(1428)).state.occupants,['bay1','bay2'])
  await frame('routine');await to(100);assert(await call('actor','resident','bay1',1200))
  event(await see(1550),'vacated',1550)
 }else if(n===5){
  for(const k of ['pane','wall','door','slab','walk']){
   await frame(k);await press(100);await to(500)
   if(k==='walk')await press(500,'w',0)
   else await call('obstacle',[{id:k,kind:'solid',type:'box',size:[1,k==='slab'?.05:2,.05],center:[4,k==='slab'?1.374:1,3.48],rotation:[0,0,0,1]}])
   const s=await see(510);assert(!s.motion.actors.length);assert(!s.motion.events.some(e=>e.event==='contact'))
  }
  await frame('miss');await press(100);await to(649);await call('flags',{fit:false})
  event(await see(650),'miss',650);event(await see(750),'finish',750)
  await frame('reserved');assert(await call('actor','resident','lie'));await press(100);assert.equal((await state()).motion.events.length,1)
  await frame('retry');await press(100);await see(850);await call('flags',{returns:false});await press(1200)
  assert.deepEqual((await see(1700)).state.occupants,['bay1']);await call('flags',{returns:true});await press(1800)
  const returned=await see(2150);event(returned,'vacated',2150)
  assert.deepEqual(returned.measurements,report['5-retry-0000'].measurements)
  await frame('loss');await press(100);await see(850)
  assert(await call('receipt',{kind:'heat',amount:25,serial:1,part:'pad1'}))
  const s=await see(860);event(s,'handoff',860);event(s,'cancel',860)
 }else if(n===6){
  await lie('left','reader');event(await see(1330),'knees',1330);event(await see(1990),'commit',1990)
  await to(2000);assert(await call('actor','reader','chaise'));await to(2010);assert(!await call('actor','guest','bay1'))
  await press(2200,'Space');await see(2800);event(await see(3690),'vacated',3690)
  await lie('left','sleep');await to(2100);assert(!await call('nap'));await call('flags',{sleep:true});assert(await call('nap'))
  await see(2100);await to(3100);await call('wake');const s=await see(3100);assert.equal(s.requests,1);assert.deepEqual(s.state.occupants,['lie'])
  await frame('denied','left','lie');await press(100,'touch');await to(640);await call('flags',{grant:false});await to(2100);assert(!await call('nap'));assert.equal((await state()).requests,0)
 }else if(n===7){
  await lie('recliner','full');assert.equal((await see(1330)).motion.joint.extension,838)
  const j=(await see(1990)).motion.joint;assert.equal(j.slide,300);assert.equal(j.angle,50)
  await press(2200,'Space');event(await see(3690),'vacated',3690)
  await lie('recliner','half');assert.equal((await see(1090)).motion.joint.extension,419);await press(1090,'w')
  event(await see(1680),'vacated',1680)
  await frame('open','futon','operate');await press(100,'touch');event(await see(550),'contact',550)
  assert.equal((await see(950)).motion.joint.slide,430);event(await see(1350),'commit',1350)
  assert(await call('actor','resident','lie'));await to(3400);await press(3400,'touch');assert.deepEqual((await see(3500)).state.occupants,['lie'])
  await frame('pause','futon','operate');await press(100,'touch');await to(750);await call('interrupt')
  assert.equal((await see(750)).motion.joint.slide,215)
  await call('restore',await call('checkpoint'));await call('advance',750)
  assert.deepEqual((await see(1990)).state.available,['operate']);await press(2000,'touch');event(await see(3050),'commit',3050)
 }else if(n===8){
  await frame('marks','floral');await call('force',{recipe:3,colour:9})
  const tea={part:'pad0',amount:50,kind:'tea',serial:1},burn={part:'pad2',amount:1,kind:'heat',serial:2}
  for(const q of [tea,tea,burn,burn])assert(await call('receipt',q))
  const s=await see(1);await snap('8-spill','detail');assert.equal(s.state.grade,96);assert.equal(s.history.marks.length,2)
  await to(1000);assert(!await call('move',['player']));await to(2000);assert(await call('move',['player','reader']))
  await see(2000);await call('restore',await call('checkpoint'));await call('advance',2000)
  const after=await see(3000);assert.deepEqual(after.history,s.history);assert.deepEqual(after.input,s.input);assert.equal(after.state.place.room,'second')
  await to(4000);assert(await call('receipt',{...tea,kind:'clean',authorized:true,serial:3}));assert.equal((await see(4000)).history.marks.length,1)
  await to(5000);assert(await call('receipt',{...burn,amount:24,serial:4}));assert.deepEqual((await see(5000)).state.available,['bay0','bay1'])
  assert(await call('receipt',{...burn,kind:'replace',authorized:true,serial:5}));assert.equal((await see(5001)).state.grade,100)
  for(const [amount,r] of [[0,0],[1,25],[49,25],[199,60],[200,110]]){
   await call('prepare','floral');assert(await call('receipt',{...tea,amount}));assert.equal((await state()).history.marks[0]?.radius??0,r)
  }
 }else throw Error('Unknown milestone case')
 console.log('passed',n)
 return report
}
