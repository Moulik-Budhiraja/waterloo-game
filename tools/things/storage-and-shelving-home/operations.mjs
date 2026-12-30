import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
export async function operations(page,out,id,image){
 const frames={},hashes=new Map()
 function record(name,shots){
  for(const [view,data] of Object.entries(shots)){
   const hash=createHash('sha256').update(data).digest('hex'),key=name+'-'+view
   if(!hashes.has(hash)){image(key,data);hashes.set(hash,key)}
   frames[key]=hashes.get(hash)
  }
 }
 async function legacy(stop){
  await page.evaluate(async()=>{
   const w=walk,f=w.furnitureQA
   f.reset();w.p.teleport(-379.511470,w.rooms.active.y,81.553753,-.836163)
   w.chase.place(-.836163,.23);w.update(0,true);await f.stage('cupboard');f.record()
  })
  const at=async ms=>{
   const {s,normal,wide}=await page.evaluate(ms=>{
    const w=walk,f=w.furnitureQA,c=w.chase.camera
    f.advanceTo(ms);f.record()
    const old=c.clone(),shown=w.avatar.model.visible
    function snap(){w.render();return w.renderer.domElement.toDataURL('image/jpeg',.93).split(',')[1]}
    const normal=snap()
    c.fov=55;c.updateProjectionMatrix();c.position.set(-382.157532,5.499,81.264962)
    c.lookAt(-378.769394,4.559,80.883438);c.updateMatrixWorld();w.avatar.model.visible=true
    const wide=snap();w.avatar.model.visible=shown;c.copy(old);c.updateMatrixWorld()
    return {s:f.snapshot(),normal,wide}
   },ms)
   record('legacy-'+stop+'-'+ms,{normal,wide});return s
  }
  const initial=await at(0)
  for(const t of [100,150,550,750,...stop?[760,950,1400]:[950,1250],1500,1550,1950,stop?2150:2350,stop?2450:2650]){
   const s=await at(t)
   if(t===100||t===1500)await page.keyboard.down('e')
   if(t===150||t===1550)await page.keyboard.up('e')
   if(t===750){assert.equal(s.state.fraction,.5);if(stop)await page.evaluate(()=>walk.furnitureQA.obstacle('stop'))}
   if(t===950)assert.equal(!!s.accessible,!stop)
   if(t===1400)await page.evaluate(()=>walk.furnitureQA.obstacle('open'))
   if(t===(stop?2450:2650)){
    console.log('legacy',s.trace.map(e=>[e.event,e.time]))
    assert.equal(initial.id,s.id);assert.equal(s.state.fraction,stop?1:0);assert(!s.busy)
    for(const [event,time] of [['begin',100],['contact',550],[stop?'miss':'commit',stop?760:950],['contact',1950],['commit',stop?2150:2350],['finish',t]])
     assert(s.trace.some(e=>e.event===event&&e.time===time),event+time)
   }
  }
 }
 if(id===3){await legacy(false);await legacy(true)}
 async function start(model,line){
  await page.evaluate(async({model,line})=>{const q=storageQA;q.fixture(model,line);await q.prepare()},{model,line})
 }
 const call=(method,...args)=>page.evaluate(([m,...a])=>storageQA[m](...a),[method,...args])
 const cmd=(action,target,patch={})=>call('command',{action,target,...patch})
 const fault=(...args)=>call('fault',...args)
 let name=''
 async function at(t,detail=false){
  const r=await page.evaluate(([t,detail])=>{
   const q=storageQA,s=q.advanceTo(t).state
   const shots={normal:q.capture('normal'),wide:q.capture('wide')}
   if(detail)shots.detail=q.capture('detail')
   return {s,shots}
  },[t,detail])
  record(name+'-'+t,r.shots);return r.s
 }
 if(id===3)for(const model of ['china','narrow'])for(const i of [1,0,3,4]){
  const target='bay-'+i
  for(const stop of [false,true]){
   name=model+'-'+i+'-'+stop
   await start(model,'dining')
   const first=await at(0,true)
   assert.equal(first.goods.length,4)
   for(const g of first.goods){assert(!g.exposed);assert.equal(first.loads[g.bay].remaining,1650)}
   assert(!await cmd('take','saucer-0'))
   await at(100);assert(await cmd('front',target));await at(200);assert(!await cmd('front',target,{repeat:true}))
   await at(550)
   const half=await at(750,true)
   assert(Object.values(half.leaves).some(l=>l.fraction===.5))
   if(stop){await fault('stop');assert.equal((await at(760)).events.at(-1).event,'miss')}
   const end=await at(950,true)
   assert.equal(end.events.filter(e=>e.event==='commit').length,stop?0:1)
   await at(1250)
   if(stop){await at(1400);await fault('stop',false)}
   else{await fault('hand');assert(!await cmd('front',target));await fault('hand',false)}
   await at(1500);assert(await cmd('front',target));await at(1950)
   await at(stop?2150:2350,true)
   const done=await at(stop?2450:2650)
   assert(!done.busy)
   assert.equal(done.events.filter(e=>e.event==='catch').length,2)
   assert.equal(done.events.filter(e=>e.event==='stop').length,stop?1:2)
   assert.equal(done.events.at(-1).event,'finish')
   assert.equal(Object.values(done.leaves).filter(l=>l.fraction===1).length,Number(stop))
   console.log(name,'passed')
  }
  for(const why of ['movement','pane','permission','support','recovery']){
   name=model+'-'+i+'-'+why
   await start(model,'dining');await at(0);await at(100);assert(await cmd('front',target))
   await at(why==='recovery'?1000:500);await fault(why)
   const end=await at(1250)
   assert.equal(end.events.filter(e=>e.event==='commit').length,Number(why==='recovery'))
  }
 }
 if(id===4){
  name='console';await start(name,'media');await at(0,true)
  const s=await at(100)
  assert.deepEqual(s.loads['bay-2'],{mass:1500,count:7,volume:5345000,remaining:10500,free:54767000,slots:9})
  await at(200);assert(!await cmd('take','media-2'))
  await at(300);assert(await cmd('take','media-3'));await at(350)
  const held=await at(750,true)
  assert.equal(held.gross,33400);assert.equal(held.goods[3].held,'P');assert(held.goods[2].exposed)
  await at(1000);assert(await cmd('return','media-3'));await at(1050)
  assert.equal((await at(1450,true)).gross,33500)
  await at(1800);assert(!await cmd('return','media-3',{serial:2}))
  assert(await call('checkpoint'));const after=(await call('reload')).state
  assert.equal(after.gross,33500);assert.equal(new Set(after.goods.map(g=>g.id)).size,7)
  assert(after.goods.every(g=>g.owner==='P'));assert.equal(after.goods[3].id,held.goods[3].id)
  await at(1801)
  for(const reason of ['level','shoulder']){
   await fault(reason);assert(!await cmd('take','media-3'));await fault(reason,false)
  }
  assert(!await cmd('take','media-3',{actor:'V'}))
  assert(await cmd('reserve','media-3',{actor:'R'}));assert(!await cmd('take','media-3'))
  await fault('cancel');assert(await cmd('take','media-3'));assert.equal((await at(2251)).gross,33400)
  for(const [k,line,count] of [['tall','reader',12],['study','student',6],['cube','common',2],['bench','media',7],['wall','media',7]]){
   name=k+'-'+line;await start(k,line);assert.equal((await at(0,true)).goods.length,count)
  }
 }
 if(id===5){
  name='deep';await start(name,'hobby')
  const initial=await at(0,true)
  assert.equal(initial.gross,12500);assert.equal(initial.loads['bay-0'].volume,61152000)
  await at(100);assert(!await cmd('take','kit'))
  await at(200);assert(await cmd('take','tub-0'))
  const held=await at(650,true);assert.equal(held.gross,10500);assert.equal(held.goods[0].mass,2000)
  await at(900);assert(await cmd('place','tub-0'));await at(1350,true);await at(1500)
  await call('checkpoint');await call('reload')
  const back=await at(1501);assert.deepEqual(back.goods[0].place.xyz,[1,0,1]);assert.deepEqual(back.goods[0].children,initial.goods[0].children)
  name='cube';await start(name,'games');await at(0,true);await at(100);assert(await cmd('reserve','game-0'))
  await at(200);await call('hit','bay-0',99);assert.equal((await at(200)).cp[0],1)
  await at(300);await call('hit','bay-0',1);await call('hit','bay-0',1,true)
  const broken=await at(300,true)
  assert.equal(broken.cp[0],0);assert.equal(broken.invalidations,1);assert(broken.goods[0].pending&&broken.goods[1].exposed)
  assert(await call('spill','game-0'));assert(!await call('checkpoint',true));assert(await call('checkpoint'))
  await call('reload');await at(301,true);assert(await call('repair','bay-0'))
  const repaired=await at(302,true);assert.equal(repaired.cp[0],100);assert(!repaired.goods[0].stored)
  const late=await page.evaluate(async()=>{
   const q=storageQA;q.fixture('china','dining');const stale=q.prepare().then(()=>false,e=>e.name)
   q.fixture('cube','games');await q.prepare();return [await stale,q.inspect().state.events.length]
  })
  assert.deepEqual(late,['AbortError',0])
 }
 writeFileSync(join(out,'frames-'+id+'.json'),JSON.stringify(frames))
 console.log('passed case',id,Object.keys(frames).length,hashes.size)
}
