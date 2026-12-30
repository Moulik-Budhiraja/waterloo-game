import assert from 'node:assert/strict'
import {join} from 'node:path'
import {writeFileSync} from 'node:fs'
export async function coverage(page,out){
 const call=(k,...args)=>page.evaluate(([k,...args])=>walk.homeTablesQA[k](...args),[k,...args])
 const save=(name,data)=>writeFileSync(join(out,name+'.json'),JSON.stringify(data,null,2))
 const image=(name,data)=>writeFileSync(join(out,name+'.jpg'),Buffer.from(data.split(',')[1],'base64'))
 const fixtures=[]
 for(const city of ['Waterloo','Kitchener'])for(const kind of ['default','study','formal','counter']){
  const g=await call('prepare',{kind},city)
  const ids=await Promise.all(g.pieces.map((_,i)=>call('item',i).then(x=>x.id)))
  fixtures.push({city,kind,g,ids});save('fixtures',fixtures)
  console.log(city,kind,g.usable)
  for(const mode of ['close','wide','chase'])image(city+'-'+kind+'-'+mode,(await call('record',mode)).image)
  assert.equal(g.usable,kind==='counter'?2:4)
  assert.equal(new Set(ids).size,ids.length)
  assert.equal((await call('audit',city)).length,1)
  if(kind==='study')assert.equal(new Set(g.seats.map(s=>s.name)).size,4)
 }
 const townhouse=[]
 for(const request of [{},{single:'wood-coffee'},{single:'wood-end'},{single:'wood-end'}]){
  const g=await call('prepare',request)
  for(const i of g.pieces.keys())townhouse.push((await call('item',i)).id)
 }
 assert.equal(new Set(townhouse).size,8);save('townhouse',townhouse)
 await call('reset')
 const events=[]
 const hold=async key=>{
  await page.evaluate(key=>{window.ticket=walk.homeTablesQA.pending(key,true).catch(e=>e.message)},key)
  await page.waitForFunction(()=>walk.homeTablesQA.stats().staged)
 }
 const snapshot=async()=>{const q=await call('stats');events.push(q);save('events',events);return q}
 await hold('late');await call('delay',1000,false);await call('cancel','late');await call('delay',1000,false)
 await call('pending','late',false);await call('delay',1000,false);await call('resume')
 assert.equal((await snapshot()).bindings,1);await call('cancel','late')
 await assert.rejects(call('pending','forbidden',false,false),/Registration denied/)
 await call('fail',true);await assert.rejects(call('pending','deny',false),/Registration denied/);await call('fail',false)
 assert.equal((await snapshot()).bindings,0);await call('pending','deny',false)
 assert.equal(await call('durable',false),false);assert(await call('durable',true));assert(await call('durable',false))
 await call('cancel','deny')
 await hold('hung');await call('delay',1000,false);await call('delay',10000,true);await call('delay',43999,false)
 assert.equal((await snapshot()).pending,1);await call('delay',1,false)
 assert.match(await page.evaluate(()=>window.ticket),/timeout/);await call('resume');await call('pending','hung',false);await call('cancel','hung')
 console.log('Lifecycle settled',await snapshot())
 const comparisons=[],roofs=new Set()
 for(const [label,request] of Object.entries({wood:{},laminate:{construction:'laminate'},glass:{construction:'glass'},folding:{kind:'pair',construction:'folding'},broken:{single:'glass-round'},lounge:{kind:'lounge'}})){
  const g=await call('prepare',request)
  if(label==='broken')assert(await call('impact','top',20,1))
  const modes=['chase','wide','pane','far','flight','roof']
  for(const [i,mode] of [...modes,...[...modes].reverse()].entries()){
   const name=label+'-'+i+'-'+mode
   for(const level of ['full','reduced','auto']){
    const cost=await call('levels',level),{image:data,...frame}=await call('record',mode,level)
    if(data)image(name,data)
    if(data&&mode==='roof')roofs.add(data)
    comparisons.push({name,level,cost,...frame})
   }
  }
  assert.deepEqual((await call('force',request)).blocks,g.blocks)
  save('levels',comparisons);console.log(label,comparisons.at(-1))
 }
 await call('record','wide');await call('reset')
 const cycles=[]
 for(let cycle=1;cycle<=10;cycle++){
  if(cycle===5){
   await page.route('**/tables-and-chairs-home/wood-1800-recent/parts.json',r=>r.fulfill({body:'{'}),{times:1})
   await assert.rejects(call('stress'),/JSON/)
  }
  const cost=await call('stress'),after=await call('stats')
  cycles.push({cost,after});save('stress',cycles);console.log(cycle,cost,after)
  assert.equal(cost.pieces,616)
 }
 await call('dispose');await call('dispose')
 const end=await snapshot()
 for(const k of ['bindings','groups','pending','listeners'])assert.equal(end[k],0)
 assert(comparisons.some(c=>c.cost.full>c.cost.submitted))
 assert(comparisons.every(c=>c.delta<=1))
 assert.equal(roofs.size,1,'Roof must hide every arrangement')
 for(const {cost,after} of cycles){
  assert(cost.calls<=256&&cost.triangles<=341760,'Family colour pass over budget')
  assert.equal(cost.textures,0)
  assert.equal(after.listeners,0)
  assert.equal(after.memory.geometries,cost.before.geometries)
 }
}
