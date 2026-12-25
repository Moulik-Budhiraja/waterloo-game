import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
export async function run(page,out,requested){
 const call=(k,...args)=>page.evaluate(([k,...args])=>walk.homeTablesQA[k](...args),[k,...args])
 const frames=[],records=[]
 async function shot(name,modes=['chase','wide']){
  for(const mode of modes){
   const {image,...stats}=await call('record',mode)
   writeFileSync(join(out,name+'-'+mode+'.jpg'),Buffer.from(image.split(',')[1],'base64'))
   frames.push({name,mode,...stats})
  }
 }
 const enabled=n=>requested==='all'||Number(requested)===n
 const prepare=async r=>{
  const g=await call('prepare',r)
  records.push({r,g})
  return g
 }
 const groups=['default','formal','study','counter']
 if(enabled(1)||enabled(2))for(const [i,kind] of groups.entries()){
  const g=await prepare({kind})
  console.log(kind,g.usable)
  assert.equal(g.usable,[4,4,4,2][i])
  await shot(kind,['chase','wide','close'])
  if(kind==='study'){
   assert.equal(new Set(g.seats.map(p=>p.name)).size,4)
   assert.equal(g.laptops.length,2)
   for(const p of g.laptops)assert.equal((g.blocks[0].d-800-p.d)/2,20)
  }
  if(enabled(2))for(let j=0;j<g.usable;j++)for(const actor of ['player','resident']){
   await call('pose',j,actor)
   const a=await call('traverse')
   await shot(kind+'-'+actor+'-'+j)
   const b=await call('traverse',true)
   assert.deepEqual(a.path,[...b.path].reverse())
   assert.deepEqual(b.position,[4,7.5])
   records.push({a,b})
  }
 }
 if(enabled(1))for(const closed of [false,true])for(const [knee,height,n] of [[349,900,0],[350,900,2],[350,869,0],[350,870,2],[350,910,2],[350,911,0]]){
  const g=await prepare({kind:'counter',knee,height,closed})
  assert.equal(g.usable,closed?0:n)
  await shot('bar-'+[knee,height,closed].join('-'))
 }
 if(enabled(2)){
  for(const kind of ['six','wide']){
   const g=await prepare({kind})
   assert.equal(g.seats[1].paths.length,kind==='six'?0:2)
   await shot(kind)
   if(kind==='wide'){await call('pose',1);await call('traverse');await call('traverse',true)}
  }
  for(const [k,min] of [['withdrawal',750],['through',900]])for(const v of [min,min-1])
   assert.equal((await prepare({[k]:v})).usable,v===min?4:0)
  const access=await prepare({kind:'access'})
  assert.deepEqual(access.bay,{width:900,underside:770,depth:500})
  await shot('access')
  assert.equal((await prepare({kind:'access',underside:759})).usable,0)
  const child=await prepare({age:2})
  assert.deepEqual(child.missing,['high-chair']);assert.equal(child.seats.length,3)
 }
 if(enabled(3)){
  const advance=ms=>call('advance',ms),input=(key,down=true)=>call('input',key,down)
  for(const [mode,fault] of [['E','normal'],['touch','normal'],['resident','normal'],['E','stool'],...['busy','pane','door','wall','floor','move','block','thigh','return'].map(f=>['E',f])]){
   const name=mode+'-'+fault
   console.log(name)
   await prepare({kind:fault==='stool'?'counter':'default'})
   await call('pose',0,mode==='resident'||fault==='busy'?'resident':'player')
   await call('traverse')
   const snap=async ms=>{
    await advance(ms)
    const data=await call('inspect')
    records.push({name,ms,data})
    await shot(name+'-'+ms,['chase','wide','detail'])
    return data
   }
   await snap(0)
   if(['pane','door','wall','floor'].includes(fault)){
    await call('obstacle',fault)
    await advance(100);await input(mode);await input(mode,false)
    assert.equal((await snap(150)).trace.length,0)
    if(fault!=='pane')continue
    await call('obstacle','above')
    await input(mode);assert.equal((await snap(700)).occupied,true);continue
   }
   await advance(100);await input(mode)
   await snap(100)
   await advance(200);await input(mode)
   await advance(500)
   if(fault==='move'||fault==='block'){
    if(fault==='move')await input('W')
    else await call('obstacle','pane')
    const result=await snap(550)
    assert.equal(result.trace.at(-1).event,'cancel');assert(!result.occupied)
    continue
   }
   if(fault==='thigh')await call('obstacle','thigh')
   const hit=await snap(650)
   console.log(JSON.stringify(hit))
   if(fault==='thigh'){
    assert.equal(hit.trace.at(-1).event,'miss')
    assert.equal((await snap(750)).phase,'idle');continue
   }
   assert.deepEqual(hit.trace.map(t=>[t.event,t.time]),[['begin',100],['contact',650],['occupied',650],['commit',650]])
   assert(hit.proof.ok);assert.equal(hit.proof.height,fault==='stool'?.63:.461)
   const settled=await snap(850)
   assert.equal(settled.trace.at(-1).time,850)
   if(fault==='busy'){
    assert.equal(await call('compete','player'),'occupied');continue
   }
   await advance(900);await input(mode,false)
   if(fault==='return'){await advance(1100);await call('obstacle','return')}
   await advance(1200);await input(mode);await advance(1250);await input(mode,false)
   if(fault==='return'){
    assert((await snap(1700)).occupied)
    await call('obstacle','open');await advance(1800);await input(mode);await advance(1850);await input(mode,false)
   }
   const end=fault==='return'?2150:1550,result=await snap(end)
   assert(!result.occupied);assert.deepEqual(result.position,result.original)
   assert.deepEqual(result.trace.filter(e=>e.event==='vacated').map(e=>e.time),[end])
  }
 }
 if(enabled(4)){
  const rows=await page.evaluate(()=>walk.homeTablesQA.catalogue)
  for(const m of rows)for(const wear of ['clean','used','worn']){
   const g=await prepare({single:m.name,era:m.era,wear})
   assert(g.bounds.every((n,i)=>Math.abs(n*1000-m.size[i])<=1),m.model+' '+g.bounds)
   await shot(m.model+'-'+wear,['close','wide','chase'])
  }
  for(const gap of [450,449]){
   const g=await prepare({kind:'lounge',gap})
   assert.equal(g.pieces.length,gap===450?4:3)
   assert.equal(g.pieces.at(-1).x-195,20)
   await shot('lounge-'+gap)
  }
 }
 await (await import('./actions.mjs')).actions(call,prepare,shot,records,requested)
 await call('dispose')
 writeFileSync(join(out,'frames.json'),JSON.stringify({frames,records}))
}
