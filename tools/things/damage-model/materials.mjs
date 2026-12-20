import assert from 'node:assert/strict'

function wall(reload){
  const {damageProbe:p,city,phys}=walk,m=city.damage,s=phys.bodies
  const ids=['pane','sheet','stud','neighbour'],profiles=['glass','drywall','wood','glass']
  const group='damage-qa',x=45.899,y=5.52955+1.3,z=42.648
  const shape={kind:'box',half:[.005,.5,.5]}
  function face(id,dx,dz=0){
    const row=s.registerBody({owner:group,id,position:[x+dx,y,z+dz],mode:'static',group,accepts:[group],parts:[{id,shape}]})
    if(!row.ok)throw Error(row.reason)
    return row
  }
  for(const i of reload?[3,2,1,0]:[0,1,2,3]){
    const key=ids[i],row=face(key,i===3?.1:.1+i*.1,i===3?1:0)
    m.registerPart({owner:group,key,profile:profiles[i],kind:i===0||i===3?'glass':'wall',source:'qa/1',removable:true},
      {handle:row.handle,part:key,project:part=>{if(part.broken)row.remove()}})
  }
  const first=(reverse=false,lift=0)=>s.sweep({kind:'sphere',radius:.01},
    {position:[x+(reverse?.5:0),y+lift,z]},{position:[x+(reverse?0:.5),y,z]},{group,accepts:[group]})[0]
  const hits=[]
  if(!reload){
    const closed=face('door',.04)
    hits.push(first().part)
    closed.remove()
    const floor=s.registerBody({owner:group,id:'floor',position:[x,y+.6,z],mode:'static',group,accepts:[group],
      parts:[{id:'floor',shape:{kind:'box',half:[.5,.02,.5]}}]})
    hits.push(first(false,.7).part)
    floor.remove()
    hits.push(first(true).part)
    for(let i=0;i<4;i++){
      if(i)p.advance(i*1000)
      const hit=first()
      const {key}=m.surface(hit.body,hit.part,hit.point)
      hits.push(key)
      p.submit(i?'tool':'fist',{actor:'player',zone:'rightArm',target:key,revision:m.readPart(key).revision,point:hit.point,normal:hit.normal})
    }
  }
  return {hits,cp:ids.map(id=>m.readPart(id).cp),hp:m.hp,clear:!first(),breaks:p.trace().flatMap(t=>
    t.events.filter(e=>e.kind==='partChanged'&&e.broken)).length,storage:m.storage}
}
function fire(){
  const p=walk.damageProbe,m=walk.city.damage
  const ids=['chair','brick','panel','windscreen','side','bumper']
  const profiles=['wood','masonry','metal','laminated','tempered','metal']
  let occupied=false,restores=0
  ids.forEach((key,i)=>m.registerPart({key,profile:profiles[i],kind:i===0?'furniture':i===1?'wall':'vehicle',
    owner:'fixture',source:'qa/1',removable:key==='side'},key==='side'?{
      clear:()=>!occupied,project:q=>{if(!q.broken&&q.revision)restores++}
    }:undefined))
  m.expose('chair','fire',p.producer,10);m.expose('brick','fire',p.producer,10)
  p.advance(2500)
  m.expose('chair','fire',p.producer,0);m.expose('brick','fire',p.producer,0)
  p.advance(10000)
  for(const [target,dose] of [['panel',50],['windscreen',20],['side',20]])p.submit('tool',{target,dose,revision:0})
  p.submit('impact',{target:'bumper',revision:0,impact:{speed:6,mass:75,otherMass:1500,down:false}})
  const cp=()=>ids.map(id=>m.readPart(id).cp)
  const initial=cp()
  p.advance(11000)
  function work(target,phase,job,amount){
    const serial=m.next(p.producer),receipt=job+'/'+phase
    const q={producer:p.producer,serial,actor:'mechanic',target,revision:m.readPart(target).revision,
      incident:job,cause:'repair',phase,job,authorizedBy:'fixture',receipt,...(amount?{amount,clear:true,replacement:target==='side'}:{})}
    const r=m.applyBatch([q])
    if(r.status!=='accepted'&&r.reason!=='occupied')throw Error(JSON.stringify(r))
    return {r,q}
  }
  for(const phase of ['booked','covered','working','cancelled'])work('side',phase,'a')
  const cancelled=cp()[4]
  for(const phase of ['booked','working'])work('side',phase,'b')
  occupied=true
  const {r,q}=work('side','finished','b',100)
  occupied=false
  const done=m.applyBatch([q]),replay=m.applyBatch([q])
  for(const phase of ['booked','working','finished'])work('chair',phase,'c',phase==='finished'?15:0)
  return {initial,final:cp(),cancelled,occupied:r.reason,restores,replayed:done.id===replay.id,char:m.readPart('chair').char,
    storage:m.storage}
}
async function storage(){
  const {city,damageProbe:p,things}=walk,m=city.damage
  const key='chair',def={key,owner:'fixture',kind:'furniture',profile:'wood',source:'qa/1'}
  let off=m.registerPart(def)
  p.submit('tool',{target:key,revision:0,dose:40})
  const name='waterloo.thing.1.damage-model',disk=()=>JSON.parse(localStorage.getItem(name)).data.parts.find(q=>q.key===key).cp
  const set=Storage.prototype.setItem
  Storage.prototype.setItem=function(id,value){
    if(id===name)throw new DOMException('Denied','QuotaExceededError')
    return set.call(this,id,value)
  }
  let failed
  try{
    m.contact(key,'player','fist')
    failed=[m.storage,m.readPart(key).cp,disk()]
  }finally{Storage.prototype.setItem=set}
  things.flush()
  const durable=[m.storage,disk()]
  for(let i=0;i<2;i++){off();off=m.registerPart(def)}
  const before=m.readPart(key)
  const counts={}
  for(const d of m.manifest()){
    const name=d.owner+'/'+d.kind+'/'+d.profile+'/'+d.source
    counts[name]=(counts[name]??0)+1
  }
  const {site,p:feet}=walk,bench=site.furniture.items.filter(item=>item.seats.length)
    .sort((a,b)=>Math.hypot(a.x-feet.x,a.z-feet.z)-Math.hypot(b.x-feet.x,b.z-feet.z))[0]
  const prefix='props:furniture/'+bench.id+'/'+bench.model,wood=prefix+'/timber'
  for(let i=0;i<2;i++)m.contact(wood,'player','tool')
  if(bench.timber||!bench.present||bench.seats.some(q=>city.life.usable(q)))throw Error('Bench still usable')
  const late=()=>m.contact(key,'player','fist')
  things.stop()
  await things.restart()
  let stale
  try{late()}catch(error){stale=error.name}
  const after=city.damage.readPart(key)
  if(bench.timber||!bench.present||city.damage.readPart(wood).cp||city.damage.readPart(prefix+'/frame').cp!==100)
    throw Error('Changed boards or sound frame lost on restart')
  site.furniture.update(feet.x,feet.z)
  return {failed,durable,stale,counts,cp:after.cp,rev:after.revision===before.revision,ready:things.ready}
}
function renderPairs(){
  const {renderer,chase,gfx,city,damageProbe:p}=walk,m=city.damage,c=chase.camera
  const saved=c.clone(),sky=gfx.sky.position.clone(),gl=renderer.getContext()
  const stats=[],baseline=new Map(),detail=window.courtDetail
  const pixels=()=>{
    walk.render()
    const data=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4)
    gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,data)
    return data
  }
  function sample(wide){
    c.copy(saved)
    if(wide){c.position.set(45.899,17.52955,48.648);c.lookAt(45.899,5.52955,42.648)}
    c.fov=55;c.updateProjectionMatrix();c.updateMatrixWorld()
    gfx.sky.position.copy(c.position)
    const times=[],pixel=new Uint8Array(4)
    let counts
    for(let i=-5;i<20;i++){
      const start=performance.now()
      walk.render()
      gl.readPixels(720,450,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
      const ms=performance.now()-start,{calls,triangles,textures}=walk.info()
      if(counts&&counts.join()!==[calls,triangles,textures].join())throw Error('Renderer changed')
      counts=[calls,triangles,textures]
      if(i>=0)times.push(ms)
    }
    times.sort((a,b)=>a-b)
    const a=pixels(),reference=baseline.get(wide)??a
    baseline.set(wide,a)
    const prior=detail.full
    let b
    try{detail.full=true;b=pixels()}finally{detail.full=prior}
    let diff=0,paired=0
    for(let i=0;i<a.length;i++)if(i%4!==3){
      diff=Math.max(diff,Math.abs(a[i]-b[i]))
      paired=Math.max(paired,Math.abs(a[i]-reference[i]))
    }
    return {wide,counts,median:times[9],p95:times[18],diff,paired}
  }
  try{
    stats.push(sample(false),sample(true))
    const batch=[]
    for(let i=0;i<1000;i++){
      const target='benchmark/'+i,event=target+'/damage'
      m.registerPart({key:target,profile:'metal',owner:'load',kind:'vehicle',source:'qa/1'})
      batch.push({target,cause:'tool',revision:0,event,incident:event,actor:'fixture',point:[0,0,0],normal:[1,0,0],
        time:m.now,zone:'torso',producer:p.producer,serial:i+1})
    }
    const result=m.applyBatch(batch)
    if(result.status!=='accepted'||result.changes.length!==1000)throw Error('Panel batch lost')
    const state=JSON.stringify([m.readBody(),m.readPart('benchmark/999')]),n=p.trace().length
    stats.push(sample(false),sample(true))
    if(n!==p.trace().length||state!==JSON.stringify([m.readBody(),m.readPart('benchmark/999')]))throw Error('Draw mutated damage')
    return {stats,storage:m.storage}
  }finally{c.copy(saved);gfx.sky.position.copy(sky)}
}
export async function materials({visit,check,capture}){
  const test=(name,n,run)=>check(name,()=>visit({trial:name},async(page,reload)=>{
    await capture(page,n+'-before')
    await run(page,reload)
    if(n!==10)await capture(page,n+'-after')
  }))
  await test('wall',7,async(page,reload)=>{
    const a=await page.evaluate(wall,false)
    console.log('wall',a)
    assert.deepEqual(a,{hits:['door','floor','stud','pane','sheet','stud','stud'],cp:[0,0,0,100],hp:95,clear:true,breaks:3,storage:'durable'})
    await reload()
    await page.evaluate(()=>walk.damageProbe.skip(43200))
    const b=await page.evaluate(wall,true)
    console.log('reverse bind',b)
    assert.deepEqual(b.cp,a.cp);assert(b.clear&&!b.breaks)
  })
  await test('fire',8,async page=>{
    const result=await page.evaluate(fire)
    console.log('fire',result)
    assert.deepEqual(result,{initial:[60,100,75,50,0,97],final:[75,100,75,50,100,97],cancelled:0,occupied:'occupied',
      restores:1,replayed:true,char:true,storage:'durable'})
  })
  await test('storage',9,async(page,reload)=>{
    const result=await page.evaluate(storage)
    console.log('storage',result)
    assert.deepEqual(result.failed,['pending',40,60])
    assert.deepEqual(result.durable,['durable',40])
    assert(result.ready&&result.cp===40&&result.rev&&result.stale==='AbortError')
    // Check a fresh navigation separately from the in-process host restart.
    // An old renderer can retain ambient shader wrappers after a whole-host restart.
    assert.deepEqual(await page.evaluate(()=>walk.things.trace().filter(e=>e.error)),[])
    await reload()
    assert.equal(await page.evaluate(()=>walk.city.damage.readPart('chair').cp),40)
  })
  await test('panels',10,async page=>{
    const {stats,storage}=await page.evaluate(renderPairs)
    console.log('panels',JSON.stringify({stats,storage}))
    await capture(page,'10-after')
    for(const i of [0,1]){
      const a=stats[i],b=stats[i+2]
      assert.deepEqual(a.counts,b.counts)
      assert(a.diff<=1&&b.diff<=1&&b.paired<=1)
      assert(b.median-a.median<=2&&b.p95-a.p95<=2,'timing over budget')
    }
  })
}
