import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
export async function verify({which,page,out,args,observe,views,prepare,ready,enter,change}){
 const save=(name,o)=>{writeFileSync(join(out,name+'.json'),JSON.stringify(o,null,2));console.log(name,JSON.stringify(o).slice(0,1600))}
 await page.evaluate(()=>{
  const qa=labQA,m=qa.damage,producer='teaching-lab-kit'
  window.events=[]
  qa.subscribe(e=>events.push(e))
  window.station=(i=0)=>qa.observe().stations[i]
  window.hit=(part,dose=20,i=0)=>{
   const target=qa.key(station(i).id,part),serial=m.next(producer)
   const q={target,producer,serial,actor:'fixture',event:'strike'+serial,incident:'strike'+serial,revision:m.readPart(target).revision,
    point:[0,1,0],normal:[0,0,-1],zone:'torso',time:0,cause:'explicit',dose}
   window.repeat=()=>m.applyBatch([q])
   const receipt=repeat()
   if(receipt.status!=='accepted')throw Error(JSON.stringify(receipt))
   return station(i).condition[part]
  }
  window.point=(x,y,z)=>{const r=walk.rooms.active,[u,v]=r.world(x,z);return [u,r.y+y,v]}
  window.ray=(a,b)=>qa.solver.ray(point(...a),point(...b),{actors:false,sensors:false}).slice(0,4).map(h=>[h.body.id,h.part,h.fraction])
 })
 const fixture=async (fixture,options={})=>{await prepare({fixture,...options});await ready()}
 if(which===4){
  await views('Q')
  const rows=(await observe()).stations
  assert.deepEqual(['pane','cabinet','electronics'].map(k=>rows.filter(p=>p.model===k).length),[14,4,3])
  const probe=()=>page.evaluate(()=>{
   const x=station(7).x,z=-6.354
   return {glass:ray([x,2.06,-7],[x,2.06,-5]),reverse:ray([x,2.06,-6],[x,2.06,-7]),sill:ray([x,.6,-7],[x,.6,-5]),
    posts:Array.from({length:15},(_,i)=>ray([-16.202+i*1.449,2,-7],[-16.202+i*1.449,2,-6.2])[0]),
    sealed:station(0).seal,panes:labQA.observe().stations.filter(p=>p.condition.pane).length,events:events.slice()}
  })
  save('intact',await probe())
  assert.equal(await page.evaluate(()=>hit('pane',20,7)),50)
  await views('Q-cracked')
  const cracked=await probe();save('cracked',cracked)
  assert.equal(cracked.glass[0]?.[1],'pane')
  assert.equal(await page.evaluate(()=>hit('pane',20,7)),0)
  await page.evaluate(()=>repeat())
  await views('Q-open')
  const open=await probe();save('open',open)
  assert.equal(open.panes,13);assert(!open.sealed&&open.sill.length&&open.posts.every(Boolean))
  assert(!open.glass.some(h=>h[1]==='pane')&&!open.reverse.some(h=>h[1]==='pane'))
  await enter(false,true);await views('Q-return')
  const after=await probe();save('after',after)
  assert.equal(after.panes,13);assert.equal(after.events.filter(e=>e.cause==='seal'&&e.kind==='failed').length,1)
  return
 }
 if(which===5){
  await views('S')
  const hatch=await page.evaluate(()=>labQA.solver.sweep({kind:'sphere',radius:.055},{position:point(64.68,1.3,110)},
    {position:point(61.773,1.045,109.685)},{actors:false,sensors:false}).map(h=>[h.body.owner,h.body.id,h.part,h.fraction]))
  save('hatch',hatch);assert.equal(hatch[0][0],'world')
  assert(Object.values((await observe()).stations[0].condition).every(v=>v===100))
  await change('C2')
  for(const m of ['fabrication','drill','lathe','mill']){await fixture(m);await views(m)}
  const mill=await page.evaluate(()=>[hit('column'),hit('housing'),labQA.solver.states().find(b=>b.id===station().id)?.mode])
  save('mill-result',mill);assert.deepEqual(mill,[95,90,'static']);await views('marked')
  return
 }
 await stroke({page,which,args,fixture,save,views,enter})
}
async function stroke({page,which,args,fixture,save,views,enter}){
 const mode=args.find(s=>s.startsWith('--stroke='))?.slice(9)??'break'
 if(mode==='all'){
  const failures=[]
  for(const trial of ['break','cancel','miss','guard','queue']){
   await page.evaluate(()=>{walk.city.melee.travel();walk.p.elapsed+=3;walk.update(0,true)})
   try{await stroke({page,which,args:['--stroke='+trial],fixture,save,views:(name)=>views(trial+'-'+name),enter})}catch(e){console.error(e);failures.push(trial)}
  }
  assert.deepEqual(failures,[])
  return
 }
 const options={distance:mode==='miss'?1.5:.45,guard:mode==='guard',trial:mode}
 await fixture('filtered',options)
 await views('hood')
 const result=await page.evaluate(mode=>{
  const {ctx,damage}=labQA,{player:p,avatar,physics,controls,city}=ctx
  const a=controls.arbitration,melee=city.melee,log=[],samples=[]
  const start=p.elapsed*1000-3000
  const off=melee.subscribe(e=>log.push({...e,time:Math.round(e.time-start)}))
  const s=station(),token=labQA.book(s.id,'research',s.revision)
  if(!token)throw Error('No booking')
  function step(ms){
   p.elapsed=(start+ms)/1000
   a.service.advance(p.elapsed);a.present(walk.chase.bearing,true)
   if(ms===4000||mode==='break'&&ms===6000||mode==='queue'&&ms===4460)a.edge('primary',true,'Mouse0','mouse')
   if(ms===4080||mode==='break'&&ms===6080||mode==='queue'&&ms===4540)a.edge('primary',false,'Mouse0','mouse')
   if(mode==='cancel'&&ms===4120)melee.travel()
   city.life.pose(p,avatar,physics,city.cam)
   melee.step();a.present(walk.chase.bearing,true)
   if([4000,4180,4530,6180,6530].includes(ms))samples.push([ms,station().condition.sash,damage.readBody().hp,a.service.current().primary?.key])
  }
  for(let ms=3990;ms<=6540;ms+=10)step(ms)
  off()
  return {log,samples,sounds:walk.audioQA.trace().filter(e=>JSON.stringify(e).includes('melee-punching')),guard:station(4)?.condition.plate,events:events.filter(e=>e.kind==='invalidated'),
   stale:labQA.commitWork(token,s.revision),fault:station().fault,first:ray([-64,1.3,15],[-64,1.3,16])}
 },mode)
 save('contacts-'+mode,result)
 await views('after-'+mode)
 const times=e=>result.log.filter(x=>x.event===e).map(x=>x.time)
 if(mode==='cancel'){assert.deepEqual(times('cancel'),[4120]);assert(!times('contact').length)}
 if(mode==='miss')assert.deepEqual(times('miss'),[4230])
 if(mode==='guard'){assert.equal(result.guard,90);assert.equal(result.samples.at(-1)[1],100)}
 if(mode==='queue'){assert.equal(times('queue').length,1);assert.equal(times('prepare').length,2)}
 if(mode!=='break')return
 assert.deepEqual(times('contact'),[4180,6180]);assert.deepEqual(times('finish'),[4530,6530])
 assert.deepEqual(result.samples.map(s=>s[1]),[100,50,50,0,0])
 assert.equal(result.samples[3][2],95);assert.equal(result.events.length,1);assert(result.fault&&!result.stale)
 assert.equal(result.log.filter(e=>e.event==='contact'&&e.surface==='solid'&&e.knock===true).length,2)
 if(which!==7)return
 await page.evaluate(()=>labQA.ctx.checkpoint())
 await enter(false,true);await fixture('filtered',options);await views('return')
 const repair=await page.evaluate(()=>{
  const {damage:m,key}=labQA,producer='teaching-lab-kit',id=station().id
  const work=(k,amount,occupied=false)=>{
   const target=key(id,k),job='job'+m.next(producer)
   const terms=()=>({target,job,producer,actor:'crew',authorizedBy:producer,incident:job,serial:m.next(producer),
    receipt:'repair'+m.next(producer),revision:m.readPart(target).revision})
   const begin=m.beginRepair(terms()),advance=m.advanceRepair({...terms(),phase:'working'})
   const finish=()=>m.finishRepair({...terms(),amount,replacement:amount===100,clear:true})
   if(occupied)labQA.setHost(id,{occupied:true})
   const refusal=occupied?finish().reason:null
   labQA.setHost(id,{occupied:false})
   return [begin.status,advance.status,refusal,finish().status,station().condition[k],station().available]
  }
  const initial=[station().condition.sash,station().fault,m.readBody().hp,events.filter(e=>e.kind==='invalidated').length]
  const first=work('sash',100,true),solid=ray([-64,1.3,15],[-64,1.3,16])
  hit('sash',40);hit('valves',76)
  const second=work('sash',100),control=work('valves',1)
  const power=[false,true].map(power=>{labQA.setHost(id,{power});return [station().pilot,station().booking]})
  return {initial,first,solid,second,control,power}
 })
 save('repairs',repair);await views('repaired')
 assert.deepEqual(repair.initial,[0,true,95,1]);assert.deepEqual(repair.first,['accepted','accepted','occupied','accepted',100,true])
 assert.equal(repair.solid[0][1],'sash');assert.deepEqual(repair.second.slice(-2),[100,false])
 assert.deepEqual(repair.control.slice(-2),[25,true]);assert.deepEqual(repair.power.map(s=>s[0]),[false,true])
 for(const part of ['gas','bottle0','cover','rack','partial']){
  const model=part==='cover'?'electronics':'wet'
  await fixture(model,{trial:part})
  const test=await page.evaluate(k=>{
   if(k==='partial')hit('bottle0')
   hit(k==='partial'?'rack':k,200)
   if(k==='partial'||k==='rack')hit('rack',200)
   const s=station()
   return {cp:s.condition,gas:s.gas,water:s.water,pilot:s.pilot,released:labQA.observe().lost.filter(t=>t.includes(s.id+'/')).length}
  },part)
  save('fault-'+part,test);await views(part)
  if(part==='gas')assert(!test.gas&&test.water)
  if(part==='cover')assert(!test.pilot)
  if(part==='bottle0')assert.equal(test.cp.bottle0,0)
  if(part==='rack'||part==='partial')assert.equal(test.released,part==='rack'?11:10)
  await fixture(model,{trial:part})
  assert.equal(await page.evaluate(()=>labQA.observe().lost.filter(t=>t.includes(station().id+'/')).length),test.released)
 }
}
